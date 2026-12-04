import { routeId } from "../router/routes.ts";
import { commonText } from "../data/common.ts";
import { getLocalizedContent } from "../data/content.ts";
import { escapeHtml } from "../utils/escapeHtml.ts";
import { renderHeader } from "../components/header";
import { renderFooter } from "../components/footer";
import { systemDevelopment } from "../data";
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
function presentation() { return getLocalizedContent<{ presentation: Record<"heroLead" | "imageAlt" | "servicesHeading" | "strengthEyebrow" | "strengthHeading", string> }>("system").presentation; }

const BASE = import.meta.env.BASE_URL;
let cleanupSystemScrollEffect: (() => void) | null = null;
let cleanupSystemHeaderMenu: (() => void) | null = null;

function renderHeroSection(): string {
  return renderUnifiedHero({
    id: routeId("systemDevelopment"),
    eyebrow: commonText("systemEyebrow"),
    title: systemDevelopment.title,
    lead: presentation().heroLead,
    description: systemDevelopment.vision[0],
    image: `${BASE}assets/service-system.jpg`,
    imageAlt: presentation().imageAlt,
  });
}

function renderServicesSection(): string {
  return `
    <section class="${PAGE_SECTION_CLASS} dx-services">
      <div class="${CONTENT_SHELL_CLASS} dx-content-shell">
        ${renderUnifiedSectionHeading(commonText("ourService"), presentation().servicesHeading)}
        <div class="dx-service-grid">
          ${systemDevelopment.services
            .map(
              (service) => `
                <article class="dx-service-card fade-up opacity-0 translate-y-10">
                  <h3>${escapeHtml(service.title)}</h3>
                  <div class="unified-card-copy">
                    ${service.content.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join("")}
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

function renderStrengthSection(): string {
  return `
    <section class="${PAGE_SECTION_CLASS} dx-closing">
      <div class="${CONTENT_SHELL_CLASS} dx-content-shell">
        <div class="dx-closing-panel fade-up opacity-0 translate-y-10">
          <p class="dx-eyebrow">${escapeHtml(presentation().strengthEyebrow)}</p>
          <h2>${escapeHtml(presentation().strengthHeading)}</h2>
          <div class="unified-closing-copy">
            ${systemDevelopment.vision.slice(1).map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join("")}
          </div>
        </div>
      </div>
    </section>
  `;
}

export function renderSystemDevelopmentPage(): () => void {
  cleanupSystemScrollEffect?.();
  cleanupSystemHeaderMenu?.();

  const app = document.querySelector<HTMLDivElement>("#app")!;
  app.innerHTML = `
    ${renderHeader(false)}
    ${renderHeroSection()}
    ${renderServicesSection()}
    ${renderStrengthSection()}
    ${renderFooter()}
  `;

  cleanupSystemScrollEffect = createStandardPageScrollEffect();
  cleanupSystemHeaderMenu = initHeaderMobileMenu();

  return () => {
    cleanupSystemScrollEffect?.();
    cleanupSystemScrollEffect = null;
    cleanupSystemHeaderMenu?.();
    cleanupSystemHeaderMenu = null;
  };
}
