// AI Chat Module
const AIChat = (function () {
  let algorithmName = '';
  let currentStep = null;
  let allSteps = [];
  let isExpanded = false;

  const messagesEl = () => document.getElementById('ai-chat-messages');
  const inputEl = () => document.getElementById('ai-chat-input');
  const panelEl = () => document.getElementById('ai-chat-panel');

  function init() {
    const btnToggle = document.getElementById('btn-toggle-chat');
    const btnSend = document.getElementById('btn-send-chat');
    const chatInput = inputEl();
    const headerEl = document.querySelector('.ai-chat-header');

    if (headerEl) {
      headerEl.addEventListener('click', togglePanel);
    }
    if (btnSend) {
      btnSend.addEventListener('click', sendMessage);
    }
    if (chatInput) {
      chatInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          sendMessage();
        }
      });
    }
  }

  function togglePanel() {
    isExpanded = !isExpanded;
    const panel = panelEl();
    if (panel) {
      panel.classList.toggle('expanded', isExpanded);
    }
  }

  function setContext(algoName, step, steps) {
    algorithmName = algoName || '';
    currentStep = step || null;
    allSteps = steps || [];
  }

  function escapeHtml(str) {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function formatMessage(text) {
    // 处理代码块 ```lang\n...\n```
    let html = escapeHtml(text);
    html = html.replace(/```(\w*)\n([\s\S]*?)```/g, function (match, lang, code) {
      const label = lang ? `<div class="code-lang">${lang}</div>` : '';
      return `${label}<pre class="code-block"><code>${code.trim()}</code></pre>`;
    });
    // 处理行内代码 `...`
    html = html.replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>');
    // 处理换行
    html = html.replace(/\n/g, '<br>');
    return html;
  }

  function appendMessage(text, isUser) {
    const container = messagesEl();
    if (!container) return;

    const wrapper = document.createElement('div');
    wrapper.className = isUser ? 'user-msg' : 'ai-msg';

    const bubble = document.createElement('div');
    bubble.className = isUser ? 'user-msg-bubble' : 'ai-msg-bubble';
    if (isUser) {
      bubble.textContent = text;
    } else {
      bubble.innerHTML = formatMessage(text);
    }

    wrapper.appendChild(bubble);
    container.appendChild(wrapper);
    container.scrollTop = container.scrollHeight;
  }

  function showTyping() {
    const container = messagesEl();
    if (!container) return;

    const el = document.createElement('div');
    el.className = 'ai-msg';
    el.id = 'ai-typing-indicator';
    el.innerHTML = '<div class="ai-msg-bubble ai-typing">正在思考...</div>';
    container.appendChild(el);
    container.scrollTop = container.scrollHeight;
  }

  function hideTyping() {
    const el = document.getElementById('ai-typing-indicator');
    if (el) el.remove();
  }

  async function sendMessage() {
    const input = inputEl();
    if (!input) return;

    const text = input.value.trim();
    if (!text) return;

    input.value = '';
    appendMessage(text, true);
    showTyping();

    // 构建请求数据
    const body = {
      message: text,
      algorithm_name: algorithmName,
      current_step: currentStep ? {
        step: currentStep.step,
        description: currentStep.description,
        variables: currentStep.variables || {}
      } : null,
      all_steps: allSteps.map(s => ({
        step: s.step,
        description: s.description
      }))
    };

    try {
      const resp = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      const data = await resp.json();
      console.log('AI Chat response:', data);
      hideTyping();

      if (data.success && data.reply) {
        appendMessage(data.reply, false);
      } else {
        appendMessage('抱歉，暂时无法回答：' + (data.error || '未知错误'), false);
      }
    } catch (err) {
      hideTyping();
      appendMessage('网络错误，请检查后端服务是否启动。', false);
      console.error('AI Chat error:', err);
    }
  }

  // Auto-init when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  return {
    setContext,
    togglePanel
  };
})();
