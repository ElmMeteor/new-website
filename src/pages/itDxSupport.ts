import { routeId, routeHref } from "../router/routes.ts";
import { commonText } from "../data/common.ts";
import { getLocalizedContent } from "../data/content.ts";
import { escapeHtml } from "../utils/escapeHtml.ts";
import { renderHeader } from "../components/header";
import { renderFooter } from "../components/footer";
import { itDxSupportData } from "../data";
import { initHeaderMobileMenu } from "../utils/headerMenu";
import {
  CONTENT_SHELL_CLASS,
  PAGE_SECTION_CLASS,
  createStandardPageScrollEffect,
} from "../utils/page.ts";
import {
  renderUnifiedHero,
  renderUnifiedSectionHeading,
} from "../utils/unifiedPage.ts";

// 页面专用标题与图片说明来自同一业务 JSON。
function presentation() { return getLocalizedContent<{ presentation: Record<"imageAlt" | "supportEyebrow" | "servicesHeading" | "closingHeading", string> }>("itDxSupport").presentation; }

const BASE = import.meta.env.BASE_URL;
let cleanupItDxScrollEffect: (() => void) | null = null;
let cleanupItDxHeaderMenu: (() => void) | null = null;

function renderHeroSection(): string {
  return renderUnifiedHero({
    id: routeId("itDxSupport"),
    eyebrow: itDxSupportData.englishTitle,
    title: itDxSupportData.title,
    lead: itDxSupportData.lead,
    description: itDxSupportData.introduction,
    image: `${BASE}assets/service-dx.jpg`,
    imageAlt: presentation().imageAlt,
  });
}

function renderServicesSection(): string {
  return `
    <section class="${PAGE_SECTION_CLASS} dx-services">
      <div class="${CONTENT_SHELL_CLASS} dx-content-shell">
        ${renderUnifiedSectionHeading(presentation().supportEyebrow, presentation().servicesHeading)}
        <div class="dx-service-grid">
          ${itDxSupportData.services
            .map(
              (service) => `
                <article class="dx-service-card fade-up opacity-0 translate-y-10">
                  <h3>${escapeHtml(service.title)}</h3>
                  <p>${escapeHtml(service.description)}</p>
                </article>
              `,
            )
            .join("")}
        </div>
      </div>
    </section>
  `;
}

function renderClosingSection(): string {
  return `
    <section class="${PAGE_SECTION_CLASS} dx-closing">
      <div class="${CONTENT_SHELL_CLASS} dx-content-shell">
        <div class="dx-closing-panel fade-up opacity-0 translate-y-10">
          <p class="dx-eyebrow">${escapeHtml(commonText("consultation"))}</p>
          <h2>${escapeHtml(presentation().closingHeading)}</h2>
          <p>${escapeHtml(itDxSupportData.closing)}</p>
          <a href="${routeHref("contact")}" class="btn-primary">${escapeHtml(commonText("contact"))}</a>
        </div>
      </div>
    </section>
  `;
}

export function renderItDxSupportPage(): () => void {
  cleanupItDxScrollEffect?.();
  cleanupItDxHeaderMenu?.();

  const app = document.querySelector<HTMLDivElement>("#app")!;
  app.innerHTML = `
    ${renderHeader(false)}
    ${renderHeroSection()}
    ${renderServicesSection()}
    ${renderClosingSection()}
    ${renderFooter()}
  `;

  cleanupItDxScrollEffect = createStandardPageScrollEffect();
  cleanupItDxHeaderMenu = initHeaderMobileMenu();

  return () => {
    cleanupItDxScrollEffect?.();
    cleanupItDxScrollEffect = null;
    cleanupItDxHeaderMenu?.();
    cleanupItDxHeaderMenu = null;
  };
}
