import { routeId } from "../router/routes.ts";
import { getLocalizedContent } from "../data/content.ts";
import { commonText, interpolateText } from "../data/common.ts";
import { getCompanyOverview } from "../data/companyView.ts";
import { escapeHtml } from "../utils/escapeHtml.ts";
import { renderHeader } from "../components/header";
import { renderFooter } from "../components/footer";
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

const BASE = import.meta.env.BASE_URL;
let cleanupPrivacyScrollEffect: (() => void) | null = null;
let cleanupPrivacyHeaderMenu: (() => void) | null = null;

type PolicyContent = {
  eyebrow: string;
  lead: string;
  description: string;
  imageAlt: string;
  policyEyebrow: string;
  policyHeading: string;
  sections: { title: string; body: string; items?: string[]; showContact?: boolean }[];
};

function policyContent(): PolicyContent {
  return getLocalizedContent<PolicyContent>("privacyPolicy");
}

// JSON 仅保存文字，列表与联系方式由程序渲染。
// 所有外部文本都在生成 HTML 前进行转义。
function getPolicySections() {
  const company = getCompanyOverview();
  return policyContent().sections.map(section => {
    let content = escapeHtml(section.body);
    if (section.items) {
      content = `<p>${content}</p><ul>${section.items.map(item => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`;
    }
    if (section.showContact) {
      const rows = [
        [commonText("address"), company.location.replace(/\n/g, " ")],
        [company.labels.companyName, company.name],
        [company.labels.representative, company.ceo],
        [commonText("phone"), company.phone],
      ];
      content = `<p>${content}</p>${rows.map(([label, value]) => `<p>${escapeHtml(label)}：${escapeHtml(value)}</p>`).join("")}`;
    }
    return { title: section.title, content };
  });
}

function renderHeroSection(): string {
  return renderUnifiedHero({
    id: routeId("privacyPolicy"),
    eyebrow: policyContent().eyebrow,
    title: commonText("privacy"),
    lead: policyContent().lead,
    description: interpolateText(policyContent().description, { company: getCompanyOverview().name }),
    image: `${BASE}assets/vision-technology.jpg`,
    imageAlt: policyContent().imageAlt,
    longTitle: true,
  });
}

function renderPolicySection(): string {
  return `
    <section class="${PAGE_SECTION_CLASS} dx-services unified-policy-section">
      <div class="${CONTENT_SHELL_CLASS} dx-content-shell">
        ${renderUnifiedSectionHeading(policyContent().policyEyebrow, policyContent().policyHeading)}
        <div class="unified-policy-grid">
          ${getPolicySections()
            .map(
              (section) => `
                <article class="unified-policy-card fade-up opacity-0 translate-y-10">
                  <h2>${escapeHtml(section.title)}</h2>
                  <div class="unified-policy-copy">${section.content}</div>
                </article>
              `,
            )
            .join("")}
        </div>
      </div>
    </section>
  `;
}

export function renderPrivacyPolicyPage(): () => void {
  cleanupPrivacyScrollEffect?.();
  cleanupPrivacyHeaderMenu?.();

  const app = document.querySelector<HTMLDivElement>("#app")!;
  app.innerHTML = `
    ${renderHeader(false)}
    ${renderHeroSection()}
    ${renderPolicySection()}
    ${renderFooter()}
  `;

  cleanupPrivacyScrollEffect = createStandardPageScrollEffect();
  cleanupPrivacyHeaderMenu = initHeaderMobileMenu();

  return () => {
    cleanupPrivacyScrollEffect?.();
    cleanupPrivacyScrollEffect = null;
    cleanupPrivacyHeaderMenu?.();
    cleanupPrivacyHeaderMenu = null;
  };
}
