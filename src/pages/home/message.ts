import { routeId } from "../../router/routes.ts";
import { getCompanyOverview } from "../../data/companyView.ts";
import { escapeHtml } from "../../utils/escapeHtml.ts";
import { CONTENT_SHELL_CLASS } from "../../utils/page.ts";
import { HOME_SECTION_CLASS } from "./shared.ts";
import { renderHighlight } from "./shared.ts";
import { presidentMessage, getHomeContent } from "../../data.home.ts";

/** 生成社长致辞及签名，保留原有排版和背景文字。 */
export function renderMessageSection(): string {
  // 背景标题和英文公司名通过 data 属性传给 CSS，避免样式文件重复写文案。
  // 正文及签名由数据模块组合，关键词强调复用 shared.ts。
  return `
    <section id="${routeId("message")}" data-eyebrow="${escapeHtml(getHomeContent().message.eyebrow)}" class="koki-message ${HOME_SECTION_CLASS}">
      <div class="${CONTENT_SHELL_CLASS} koki-message-inner">
        <div class="koki-message-heading fade-up opacity-0 translate-y-10">
          <p class="koki-eyebrow">${escapeHtml(getHomeContent().message.eyebrow)}</p>
          <p class="koki-section-jp">${escapeHtml(getHomeContent().message.heading)}</p>
          <h2><span>${renderHighlight(getHomeContent().message.firstLine, getHomeContent().future)}</span><span>${renderHighlight(getHomeContent().message.secondLine, getHomeContent().future)}</span></h2>
          <div class="koki-message-line" aria-hidden="true"></div>
        </div>
        <div data-company-name="${escapeHtml(getCompanyOverview().englishName)}" class="koki-message-copy koki-message-letter fade-up opacity-0 translate-y-10">
          ${presidentMessage.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("")}
          <p class="koki-message-signature">${escapeHtml(presidentMessage.signature)}</p>
        </div>
      </div>
    </section>`;
}
