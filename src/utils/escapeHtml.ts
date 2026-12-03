/** 将外部字符串安全插入 HTML 文本或带引号的属性，避免被解释为标签。
 * 注意：URL、CSS、JavaScript 上下文仍需各自的安全检查。
 */
export function escapeHtml(value: string): string {
  // 全局匹配五种 HTML 特殊字符，逐个替换成对应的实体编码。
  return value.replace(/[&<>"']/g, (character) => {
    switch (character) {
      // & 必须转义，避免原字符串中的实体被浏览器再次解释。
      case "&": return "&amp;";
      // 尖括号转义，防止形成 HTML 标签。
      case "<": return "&lt;";
      case ">": return "&gt;";
      // 单引号和双引号转义，防止提前结束属性值。
      case '"': return "&quot;";
      default: return "&#39;";
    }
  });
}
