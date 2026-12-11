// 作业三 · 配置（公开信息，可以提交到 GitHub）
// ⚠ 这里只能放「项目码」。下载密钥、任何 API key 都不能写进前端代码。
window.CONFIG = {
  LAB: 'https://attention-lab-production.up.railway.app',  // 课程大模型代理所在的服务器
  PROJECT: 'MLC8JU',      // 公开项目码；下载密钥和任何 API key 都不应出现在前端
  VERSION: 'v2',          // 第二版：修正标准方向、低流行率 Precision 与 W5 检索
  TEMPERATURE: 0.25,      // 知识问答优先稳定；过低会让表达僵硬
  MAX_TOKENS: 1100,       // 单次回答上限（≤ 2000）
  KEEP_TURNS: 8,          // 多轮诊断时保留足够的上下文
};
