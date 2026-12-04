import { routeId } from "../router/routes.ts";
import { commonText } from "../data/common.ts";
import { getLocalizedContent } from "../data/content.ts";
import { escapeHtml } from "../utils/escapeHtml.ts";
import { renderHeader } from "../components/header";
import { renderFooter } from "../components/footer";
import { recyclingBusinessData } from "../data";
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
function presentation() { return getLocalizedContent<{ presentation: Record<"imageAlt", string> }>("recyclingBusiness").presentation; }

const BASE = import.meta.env.BASE_URL;
let cleanupRecyclingScrollEffect: (() => void) | null = null;
let cleanupRecyclingHeaderMenu: (() => void) | null = null;

function renderHeroSection(): string {
  return renderUnifiedHero({
    id: routeId("recyclingBusiness"),
    eyebrow: commonText("recyclingEyebrow"),
    title: recyclingBusinessData.title,
    lead: recyclingBusinessData.leadLines[0],
    description: recyclingBusinessData.leadLines.slice(1).join(" "),
    image: `${BASE}assets/service-recycling.jpg`,
    imageAlt: presentation().imageAlt,
  });
}

function renderServicesSection(): string {
  return `
    <section class="${PAGE_SECTION_CLASS} dx-services">
      <div class="${CONTENT_SHELL_CLASS} dx-content-shell">
        ${renderUnifiedSectionHeading(commonText("ourService"), recyclingBusinessData.mainTitle)}
        <div class="dx-service-grid">
          ${recyclingBusinessData.sections
            .map(
              (section) => `
                <article class="dx-service-card fade-up opacity-0 translate-y-10">
                  <h3>${escapeHtml(section.title)}</h3>
                  <div class="unified-card-copy">
                    ${section.paragraphs.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join("")}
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
          <p class="dx-eyebrow">${escapeHtml(commonText("consultation"))}</p>
          <h2>${escapeHtml(recyclingBusinessData.closingTitle)}</h2>
          <div class="unified-closing-copy">
            ${recyclingBusinessData.closingParagraphs.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join("")}
          </div>
        </div>
      </div>
    </section>
  `;
}

export function renderRecyclingBusinessPage(): () => void {
  cleanupRecyclingScrollEffect?.();
  cleanupRecyclingHeaderMenu?.();

  const app = document.querySelector<HTMLDivElement>("#app")!;
  app.innerHTML = `
    ${renderHeader(false)}
    ${renderHeroSection()}
    ${renderServicesSection()}
    ${renderClosingSection()}
    ${renderFooter()}
  `;

  cleanupRecyclingScrollEffect = createStandardPageScrollEffect();
  cleanupRecyclingHeaderMenu = initHeaderMobileMenu();

  return () => {
    cleanupRecyclingScrollEffect?.();
    cleanupRecyclingScrollEffect = null;
    cleanupRecyclingHeaderMenu?.();
    cleanupRecyclingHeaderMenu = null;
  };
}
