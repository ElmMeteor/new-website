import { routeId } from "../../router/routes.ts";
import { getCompanyOverview } from "../../data/companyView.ts";
import { escapeHtml } from "../../utils/escapeHtml.ts";
import { isMobileViewport } from "../../utils/scroll.ts";
import { hero, getHomeContent } from "../../data.home.ts";
import { interpolateText } from "../../data/common.ts";
import { renderHighlight } from "./shared.ts";

function renderHeroTitle(): string {
  const { hero, future } = getHomeContent();
  return `<span>${renderHighlight(hero.firstLine, future)}</span><span>${renderHighlight(hero.secondLine, future)}</span>`;
}


/** 生成首页首屏：保留桌面图片、移动端品牌标识及标题强调样式。 */
export function renderHeroSection(): string {
  const company = getCompanyOverview();
  const renderImages = !isMobileViewport();

  return `
    <section id="${routeId("hero")}" class="hero-section koki-hero bg-white relative overflow-hidden">
      <div class="koki-mobile-gold-flow" aria-hidden="true">
        <span class="koki-mobile-gold-curve koki-mobile-gold-curve-a"></span>
        <span class="koki-mobile-gold-curve koki-mobile-gold-curve-b"></span>
        <span class="koki-mobile-gold-curve koki-mobile-gold-curve-c"></span>
      </div>
      <div class="koki-hero-grid">
        <div class="hero-copy koki-hero-copy fade-up opacity-0 translate-y-10 home-hero-copy-reveal">
          <div class="hero-copy-panel">
            ${renderImages ? `<img src="${hero.logo}" alt="${escapeHtml(company.name)}" class="koki-hero-logo select-none home-hero-logo-img" draggable="false">` : ""}
            <div class="koki-mobile-wordmark" aria-label="${escapeHtml(company.brand)}">
              <span>${escapeHtml(company.brandParts[0])}</span>
              <small>${escapeHtml(company.brandParts[1])}</small>
            </div>
            <p class="koki-eyebrow">${escapeHtml(company.englishName)}</p>
            <h1 class="hero-text koki-hero-title">
              ${renderHeroTitle()}
            </h1>
            <div class="koki-accent-line"></div>
            <p class="koki-hero-slogan">${hero.slogan
                .split("\n")
                .map((line) => `<span class=\"block\">${escapeHtml(line)}</span>`)
                .join("")}</p>
          </div>
        </div>
        ${renderImages ? `
          <div class="koki-hero-media fade-up opacity-0 translate-y-10 home-hero-media-reveal">
            <img src="${hero.image}" alt="${escapeHtml(interpolateText(getHomeContent().hero.imageAlt, { name: company.nameLines.at(-1) ?? company.name }))}" class="hero-bg">
          </div>` : ""}
      </div>
    </section>
  `;
}
