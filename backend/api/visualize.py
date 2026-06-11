from fastapi import APIRouter, HTTPException
from backend.models.schemas import CodeRequest, VisualizationResponse, ChatRequest, ChatResponse
from backend.services.zhipu_client import ZhipuClient
from backend.services.prompt_builder import build_prompt, SYSTEM_PROMPT
import os
import logging

logger = logging.getLogger("visualize")
logger.setLevel(logging.DEBUG)

router = APIRouter(prefix="/api", tags=["visualize"])

API_KEY = os.getenv("ZHIPU_API_KEY", "529aed6f74094081aad3858bf9c9a373.SGVbuRl7h7M9hi55")
MIMO_API_KEY = os.getenv("MIMO_API_KEY", "sk-cgtp2h4vhqo5wczc5hddexxxn7tjpnn4dbovczj6wd5gpax6")
client = ZhipuClient(api_key=API_KEY)

CHAT_SYSTEM_PROMPT = """你是一个专业的算法教学助手，帮助学生理解算法可视化过程。
你的职责：
1. 解释算法每一步的操作含义
2. 回答学生关于算法执行过程的疑问
3. 用简洁易懂的中文回答
4. 如果用户问某一步做了什么，结合当前步骤的描述和变量来解释
5. 回答要简洁，不超过150字
6. 当用户要求提供代码时，使用markdown代码块格式（```python ... ```），并添加关键步骤注释"""


@router.get("/health")
async def health_check():
    return {"status": "ok"}


@router.post("/visualize", response_model=VisualizationResponse)
async def visualize_code(req: CodeRequest):
    if not req.code.strip():
        raise HTTPException(status_code=400, detail="代码不能为空")

    prompt = build_prompt(req.code, req.language, req.algorithm_type)
    logger.info(f"收到可视化请求, language={req.language}, code_length={len(req.code)}")

    try:
        logger.info("正在调用智谱API...")
        result = await client.call_model(SYSTEM_PROMPT + "\n\n" + prompt)
        logger.info(f"智谱API返回成功, type={type(result).__name__}")

        if isinstance(result, list):
            steps = result
        elif isinstance(result, dict) and "steps" in result:
            steps = result["steps"]
        else:
            steps = [result]

        validated_steps = []
        for i, step in enumerate(steps):
            validated_steps.append({
                "step": step.get("step", i + 1),
                "line": step.get("line", 1),
                "description": step.get("description", "执行中..."),
                "variables": step.get("variables", {}),
                "data_structure": step.get("data_structure", {
                    "type": "array",
                    "name": "data",
                    "data": [],
                    "highlights": [],
                    "compare": []
                })
            })

        logger.info(f"返回 {len(validated_steps)} 个步骤")
        return VisualizationResponse(success=True, steps=validated_steps)

    except Exception as e:
        logger.error(f"可视化生成失败: {str(e)}")
        return VisualizationResponse(
            success=False,
            steps=[],
            error=f"可视化生成失败: {str(e)}。请检查代码格式后重试。"
        )


@router.post("/chat", response_model=ChatResponse)
async def chat_with_ai(req: ChatRequest):
    if not req.message.strip():
        raise HTTPException(status_code=400, detail="消息不能为空")

    # 构建上下文信息
    context_parts = []
    if req.algorithm_name:
        context_parts.append(f"当前算法: {req.algorithm_name}")

    if req.all_steps:
        steps_summary = []
        for s in req.all_steps:
            step_num = s.get("step", "?")
            desc = s.get("description", "")
            steps_summary.append(f"第{step_num}步: {desc}")
        context_parts.append("所有步骤:\n" + "\n".join(steps_summary))

    if req.current_step:
        step_num = req.current_step.get("step", "?")
        desc = req.current_step.get("description", "")
        vars_str = ", ".join(f"{k}={v}" for k, v in req.current_step.get("variables", {}).items())
        context_parts.append(f"当前正在看第{step_num}步: {desc}，变量: {vars_str}")

    context = "\n".join(context_parts) if context_parts else "暂无算法上下文"
    full_prompt = f"算法上下文:\n{context}\n\n用户问题: {req.message}"

    try:
        logger.info(f"收到AI聊天请求: {req.message[:50]}...")
        import httpx
        headers = {
            "Content-Type": "application/json",
            "Authorization": f"Bearer {MIMO_API_KEY}"
        }
        payload = {
            "model": "mimo-v2.5-pro",
            "messages": [
                {"role": "system", "content": CHAT_SYSTEM_PROMPT},
                {"role": "user", "content": full_prompt}
            ],
            "temperature": 1.0,
            "max_tokens": 1024,
            "top_p": 0.95
        }
        mimo_url = os.getenv("MIMO_API_URL", "https://api.xiaomimimo.com/v1/chat/completions")
        async with httpx.AsyncClient(timeout=60.0) as http_client:
            resp = await http_client.post(mimo_url, json=payload, headers=headers)
            logger.info(f"Mimo API响应状态码: {resp.status_code}")
            if resp.status_code != 200:
                error_text = resp.text[:300]
                logger.error(f"API错误响应: {error_text}")
                return ChatResponse(success=False, reply="", error=f"API返回错误 {resp.status_code}: {error_text}")
            data = resp.json()
            logger.info(f"API响应: {str(data)[:500]}")
            if "choices" not in data or len(data["choices"]) == 0:
                logger.error(f"API响应格式异常: {str(data)[:200]}")
                return ChatResponse(success=False, reply="", error="API响应格式异常")
            content = data["choices"][0].get("message", {}).get("content", "")
            if not content or content.strip() == "":
                # 尝试从reasoning_content获取
                content = data["choices"][0].get("message", {}).get("reasoning_content", "")
            if not content or content.strip() == "":
                logger.error(f"API返回空内容: {str(data)[:300]}")
                return ChatResponse(success=False, reply="", error="AI返回了空内容，请重试")
            logger.info(f"AI回复成功, 长度={len(content)}")
            return ChatResponse(success=True, reply=content)

    except httpx.TimeoutException:
        logger.error("AI聊天请求超时")
        return ChatResponse(success=False, reply="", error="请求超时，请稍后重试")
    except Exception as e:
        logger.error(f"AI聊天失败: {type(e).__name__}: {str(e)}")
        return ChatResponse(success=False, reply="", error=f"AI响应失败: {type(e).__name__}: {str(e)}")
