import bootstrapText from "../data/bootstrap.json";
import { getCurrentLanguage } from "../i18n/language.ts";

/** 统一错误画面。使用随程序打包的文案，即使外部 JSON 加载或页面渲染失败也能显示。 */
export function renderSiteError(root: HTMLElement, kind: "failure" | "pageFailure", retry: () => void = () => window.location.reload()): void {
  const language = getCurrentLanguage();
  const panel = document.createElement("section");
  panel.className = "min-h-screen flex flex-col items-center justify-center gap-5 px-5 text-center";
  const message = document.createElement("p");
  message.setAttribute("role", "alert");
  // 不显示原始异常、服务器内部信息或用户输入，避免泄露细节。
  message.textContent = bootstrapText[kind][language];
  const button = document.createElement("button");
  button.type = "button";
  button.className = "btn-primary";
  button.textContent = bootstrapText.retry[language];
  // 重新加载前只触发一次，避免连续点击造成多个重试。
  button.addEventListener("click", retry, { once: true });
  panel.append(message, button);
  root.replaceChildren(panel);
}
