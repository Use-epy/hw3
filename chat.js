// 作业三 · 调用课程大模型代理（index.html 与 eval.html 共用）
// 请求发到 LAB/api/hw3/chat，服务器用老师的 key 调用 DeepSeek，并记日志（按项目码、版本、对话编号）。

function newSession() {
  return 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

// messages：[{role:'user'|'assistant', content:'...'}, ...]，最后一条必须是用户的提问
async function askAgent(messages, { session, version } = {}) {
  const C = window.CONFIG;
  const keep = messages.slice(-(C.KEEP_TURNS * 2 + 1));          // 只保留最近几轮（记忆窗口）
  const latestUser = [...keep].reverse().find((message) => message.role === 'user');
  const usedCards = typeof window.getUsedCards === 'function'
    ? window.getUsedCards(latestUser?.content || '')
    : [];
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 60000);
  let res;
  try {
    res = await fetch(C.LAB + '/api/hw3/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        project: C.PROJECT,
        system: window.buildSystem(latestUser?.content || ''),
        messages: keep,
        session: session || '',
        version: version || C.VERSION,
        temperature: C.TEMPERATURE,
        max_tokens: C.MAX_TOKENS,
      }),
    });
  } catch (e) {
    if (e.name === 'AbortError') throw new Error('等待超过 60 秒。可能是网络或模型服务繁忙，请稍后重试。');
    throw new Error('连不上课程服务器。请检查网络后重试。');
  } finally {
    clearTimeout(timeout);
  }
  let r;
  try { r = await res.json(); } catch (e) { throw new Error('服务器返回格式错误（HTTP ' + res.status + '）'); }
  if (!r.ok) {
    const raw = r.msg || '';
    if (/项目码|project/i.test(raw)) throw new Error('项目配置错误：请检查 config.js 中的六位项目码。');
    if (/额度|quota|limit/i.test(raw)) throw new Error('今天的课程调用额度已用完，请明天再试。');
    if (/超时|timeout/i.test(raw)) throw new Error('模型服务超时。请稍后重试；若持续出现，可减少回答长度。');
    if (/频繁|rate/i.test(raw)) throw new Error('提问过于频繁，请稍等一分钟再试。');
    if (/提示词|system|40000/i.test(raw)) throw new Error('课程提示词超过平台限制，请联系开发者压缩知识卡。');
    throw new Error(raw || ('请求失败（HTTP ' + res.status + '）'));
  }
  return { ...r, used_cards: usedCards };   // 服务端返回 reply、log_id、latency_ms、usage、quota
}

// 给一条回答打标签（测试页用）：label 如 correct / partial / wrong / refused / ok_refusal / over_refusal
async function labelLog(logId, label, note = '') {
  const C = window.CONFIG;
  const res = await fetch(C.LAB + '/api/hw3/label', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ project: C.PROJECT, log_id: logId, label, note }),
  });
  return res.json();
}

// 把模型回答安全地显示成 HTML：先转义，再处理 **粗体**、`代码`、换行（不执行模型输出里的任何 HTML）
function renderReply(text) {
  const esc = String(text || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  return esc.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\n/g, '<br>');
}

window.askAgent = askAgent; window.labelLog = labelLog; window.renderReply = renderReply; window.newSession = newSession;
