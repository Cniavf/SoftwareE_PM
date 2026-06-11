import httpx
import json
import os
import logging

logger = logging.getLogger("zhipu_client")


class ZhipuClient:
    def __init__(self, api_key: str):
        self.api_key = api_key
        self.base_url = "https://open.bigmodel.cn/api/paas/v4/chat/completions"

    async def call_model(self, prompt: str, max_retries: int = 2) -> dict:
        headers = {
            "Content-Type": "application/json",
            "Authorization": f"Bearer {self.api_key}"
        }
        payload = {
            "model": "glm-4-flash",
            "messages": [
                {"role": "system", "content": "你是一个专业的算法教学助手，擅长将代码转化为可视化的执行步骤。输出简洁，步骤不超过15步。"},
                {"role": "user", "content": prompt}
            ],
            "temperature": 0.1,
            "max_tokens": 2048
        }

        for attempt in range(max_retries + 1):
            try:
                logger.info(f"调用智谱API (尝试 {attempt + 1}/{max_retries + 1})...")
                async with httpx.AsyncClient(timeout=90.0) as client:
                    resp = await client.post(self.base_url, json=payload, headers=headers)
                    logger.info(f"智谱API响应状态码: {resp.status_code}")

                    if resp.status_code != 200:
                        logger.error(f"API错误响应: {resp.text}")
                        raise RuntimeError(f"API返回错误状态码 {resp.status_code}: {resp.text[:200]}")

                    data = resp.json()
                    content = data["choices"][0]["message"]["content"]
                    logger.info(f"API返回内容长度: {len(content)}")
                    logger.debug(f"API返回内容: {content[:500]}...")
                    json_str = self._extract_json(content)
                    try:
                        result = json.loads(json_str)
                        logger.info("JSON解析成功")
                        return result
                    except json.JSONDecodeError as e:
                        logger.error(f"JSON解析失败: {str(e)}")
                        logger.error(f"提取的JSON: {json_str[:300]}...")
                        raise
            except httpx.TimeoutException as e:
                logger.warning(f"请求超时 (尝试 {attempt + 1}): {str(e)}")
                if attempt == max_retries:
                    raise RuntimeError("智谱API请求超时，请稍后重试")
                continue
            except Exception as e:
                logger.error(f"API调用异常 (尝试 {attempt + 1}): {str(e)}")
                if attempt == max_retries:
                    raise RuntimeError(f"智谱API调用失败: {str(e)}")
                continue

    def _extract_json(self, text: str) -> str:
        # 移除markdown代码块标记
        text = text.strip()
        if text.startswith("```json"):
            text = text[7:]
        elif text.startswith("```"):
            text = text[3:]
        if text.endswith("```"):
            text = text[:-3]
        text = text.strip()

        # 尝试直接解析
        try:
            json.loads(text)
            return text
        except json.JSONDecodeError:
            pass

        # 尝试提取JSON数组
        start = text.find("[")
        end = text.rfind("]")
        if start != -1 and end != -1 and end > start:
            candidate = text[start:end + 1]
            try:
                json.loads(candidate)
                return candidate
            except json.JSONDecodeError:
                pass

        # 尝试提取JSON对象
        start = text.find("{")
        end = text.rfind("}")
        if start != -1 and end != -1 and end > start:
            candidate = text[start:end + 1]
            try:
                json.loads(candidate)
                return candidate
            except json.JSONDecodeError:
                pass

        return text
