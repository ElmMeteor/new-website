import { routeId } from "../../router/routes.ts";
import { escapeHtml } from "../../utils/escapeHtml.ts";
import { isMobileViewport } from "../../utils/scroll.ts";
import { CONTENT_SHELL_CLASS } from "../../utils/page.ts";
import { HOME_SECTION_CLASS } from "./shared.ts";
import { getWorks, getHomeContent } from "../../data.home.ts";

/** 生成四项业务摘要及业务卡片，继续使用统一业务资料。 */
export function renderWorksSection(): string {
  // 仅桌面端生成业务图片；文字、项目列表始终显示。
  const renderImages = !isMobileViewport();

  // 业务卡片使用 getWorks() 组合的数据；每项文字在插入 HTML 前转义。
  return `
    <section id="${routeId("services")}" class="koki-services ${HOME_SECTION_CLASS}">
      <div class="${CONTENT_SHELL_CLASS}">
        <div class="koki-section-intro fade-up opacity-0 translate-y-10">
          <p class="koki-eyebrow">${escapeHtml(getHomeContent().services.eyebrow)}</p>
          <h2>${escapeHtml(getHomeContent().services.heading)}</h2>
          <p>${escapeHtml(getHomeContent().services.introduction)}</p>
        </div>
        <div class="koki-service-grid home-works-list">
          ${getWorks()
            .map(
              (work) => `
            <article class="koki-service-card work-item opacity-0 translate-y-10" data-business="${work.key}">
                ${renderImages ? `
                  <div class="koki-service-image work-img">
                    <img src="${work.image}" alt="${escapeHtml(work.imageAlt)}" class="work-media-image">
                  </div>` : ""}
                <div class="koki-service-copy home-work-text-reveal">
                  <span>${escapeHtml(work.englishTitle ?? work.title)}</span>
                  <h3>${escapeHtml(work.title)}</h3>
                  ${work.lead ? `<h4>${escapeHtml(work.lead)}</h4>` : ""}
                  <p>${escapeHtml(work.description)}</p>
                  ${work.items ? `<ul>${work.items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>` : ""}
                </div>
            </article>
          `,
            )
            .join("")}
        </div>
      </div>
    </section>
  `;
}
