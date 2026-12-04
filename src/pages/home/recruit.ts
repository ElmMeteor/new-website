import { routeId, routeHref } from "../../router/routes.ts";
import { getCompanyOverview } from "../../data/companyView.ts";
import { escapeHtml } from "../../utils/escapeHtml.ts";
import { isMobileViewport } from "../../utils/scroll.ts";
import { renderHighlight } from "./shared.ts";
import { getHomeContent } from "../../data.home.ts";
import { commonText } from "../../data/common.ts";

// Vite 根路径仅用于图片资源，页面链接由路由表生成。
const BASE = import.meta.env.BASE_URL;

/** 生成首页招聘导览及招聘页面入口。 */
export function renderRecruitSection(): string {
  // 移动端不生成图片，招聘入口及文字仍可操作。
  const renderImages = !isMobileViewport();

  // 招聘标签复用公司业务名称；按钮跳转到统一注册的招聘详情页。
  return `
    <section id="${routeId("recruit")}" class="koki-recruit">
      <div class="koki-recruit-copy fade-up opacity-0 translate-y-10">
        <p class="koki-eyebrow">${escapeHtml(commonText("recruitEyebrow"))}</p>
        <h2><span>${renderHighlight(getHomeContent().recruit.firstLine, getHomeContent().future)}</span><span>${renderHighlight(getHomeContent().recruit.secondLine, getHomeContent().future)}</span></h2>
        <p>${escapeHtml(getHomeContent().recruit.description)}</p>
        <div class="koki-recruit-tags">${[getHomeContent().recruit.tags[0], getCompanyOverview().serviceNames.system, ...getHomeContent().recruit.tags.slice(1)].map(tag => `<span>${escapeHtml(tag)}</span>`).join("")}</div>
        <a href="${routeHref("recruitment")}" class="btn-primary">${escapeHtml(getHomeContent().recruit.link)}</a>
      </div>
      ${renderImages ? `<div class="koki-recruit-image"><img src="${BASE}assets/recruit-team.jpg" alt="${escapeHtml(getHomeContent().recruit.imageAlt)}"></div>` : ""}
    </section>
  `;
}
