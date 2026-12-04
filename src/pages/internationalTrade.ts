import { routeId } from "../router/routes.ts";
import { commonText } from "../data/common.ts";
import { getLocalizedContent } from "../data/content.ts";
import { escapeHtml } from "../utils/escapeHtml.ts";
import { renderHeader } from "../components/header";
import { renderFooter } from "../components/footer";
import { internationalTradeData } from "../data";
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
function presentation() { return getLocalizedContent<{ presentation: Record<"imageAlt" | "wholesaleTitle" | "consultingTitle" | "servicesHeading" | "approachEyebrow", string> }>("internationalTrade").presentation; }

const BASE = import.meta.env.BASE_URL;
let cleanupInternationalScrollEffect: (() => void) | null = null;
let cleanupInternationalHeaderMenu: (() => void) | null = null;

function renderHeroSection(): string {
  return renderUnifiedHero({
    id: routeId("internationalTrade"),
    eyebrow: commonText("globalEyebrow"),
    title: internationalTradeData.title,
    lead: internationalTradeData.lead,
    description: internationalTradeData.sourcingDescription,
    image: `${BASE}assets/service-global.jpg`,
    imageAlt: presentation().imageAlt,
  });
}

function renderServicesSection(): string {
  const services = [
    {
      title: presentation().wholesaleTitle,
      // 与顶部介绍共用采购代理说明，不再维护第二份文本。
      paragraphs: [internationalTradeData.sourcingDescription],
    },
    {
      title: presentation().consultingTitle,
      paragraphs: internationalTradeData.consultingParagraphs,
    },
  ];

  return `
    <section class="${PAGE_SECTION_CLASS} dx-services">
      <div class="${CONTENT_SHELL_CLASS} dx-content-shell">
        ${renderUnifiedSectionHeading(commonText("ourService"), presentation().servicesHeading)}
        <div class="dx-service-grid unified-two-column-grid">
          ${services
            .map(
              (service) => `
                <article class="dx-service-card fade-up opacity-0 translate-y-10">
                  <h3>${escapeHtml(service.title)}</h3>
                  <div class="unified-card-copy">
                    ${service.paragraphs.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join("")}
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

function renderClosingSection(): string {
  return `
    <section class="${PAGE_SECTION_CLASS} dx-closing">
      <div class="${CONTENT_SHELL_CLASS} dx-content-shell">
        <div class="dx-closing-panel fade-up opacity-0 translate-y-10">
          <p class="dx-eyebrow">${escapeHtml(presentation().approachEyebrow)}</p>
          <h2>${escapeHtml(internationalTradeData.closingTitle)}</h2>
          <div class="unified-closing-copy">
            ${internationalTradeData.consultingParagraphs.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join("")}
          </div>
        </div>
      </div>
    </section>
  `;
}

export function renderInternationalTradePage(): () => void {
  cleanupInternationalScrollEffect?.();
  cleanupInternationalHeaderMenu?.();

  const app = document.querySelector<HTMLDivElement>("#app")!;
  app.innerHTML = `
    ${renderHeader(false)}
    ${renderHeroSection()}
    ${renderServicesSection()}
    ${renderClosingSection()}
    ${renderFooter()}
  `;

  cleanupInternationalScrollEffect = createStandardPageScrollEffect();
  cleanupInternationalHeaderMenu = initHeaderMobileMenu();

  return () => {
    cleanupInternationalScrollEffect?.();
    cleanupInternationalScrollEffect = null;
    cleanupInternationalHeaderMenu?.();
    cleanupInternationalHeaderMenu = null;
  };
}
