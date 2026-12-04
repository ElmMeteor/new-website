import { routeId } from "../../router/routes.ts";
import { escapeHtml } from "../../utils/escapeHtml.ts";
import { isMobileViewport } from "../../utils/scroll.ts";
import { CONTENT_SHELL_CLASS } from "../../utils/page.ts";
import { HOME_SECTION_CLASS } from "./shared.ts";
import { vision, getHomeContent } from "../../data.home.ts";

/** 生成企业理念、关键词及论语引用区域。 */
export function renderAboutSection(): string {
  // 移动端省略理念配图，引用及正文不受影响。
  const renderImages = !isMobileViewport();

  // 理念关键词、论语原文及段落来自同一 JSON；程序负责排版和转义。
  return `
    <section id="${routeId("vision")}" class="koki-vision ${HOME_SECTION_CLASS}">
      <div class="${CONTENT_SHELL_CLASS} koki-vision-grid">
        ${renderImages ? `
          <div class="koki-vision-image fade-up opacity-0 translate-y-10">
            <img src="${vision.image}" alt="${escapeHtml(getHomeContent().vision.imageAlt)}">
          </div>` : ""}
        <div class="koki-vision-copy fade-up opacity-0 translate-y-10">
          <p class="koki-eyebrow">${escapeHtml(getHomeContent().vision.eyebrow)}</p>
          <h2>${escapeHtml(vision.title)}</h2>
          <div class="koki-vision-keywords">
            ${vision.keywords.map((word) => `<span>${escapeHtml(word)}</span>`).join("<i>×</i>")}
          </div>
          <blockquote>${escapeHtml(getHomeContent().vision.quotation)}</blockquote>
          <div class="koki-body-copy">
            ${vision.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("")}
          </div>
        </div>
      </div>
    </section>
  `;
}
