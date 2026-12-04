import { assets } from "../config/assets.ts";
import { mountSubpage } from "../components/pageLayout.ts";
import { renderClosingSection, renderParagraphs } from "../components/businessSections.ts";
import { routeId, routeHref } from "../router/routes.ts";
import { commonText } from "../data/common.ts";
import { getRecruitmentPageData, getRecruitmentContent } from "../data.recruitmentPage.ts";
import type { RecruitmentPageData } from "../types/siteData";
import { escapeHtml } from "../utils/escapeHtml.ts";
import {
  CONTENT_SHELL_CLASS,
  PAGE_SECTION_CLASS,
} from "../utils/page.ts";
import {
  renderUnifiedHero,
  renderUnifiedSectionHeading,
} from "../utils/unifiedPage.ts";


/** 生成招聘首屏，第一条招聘说明作为简介。 */
function renderHeroSection(recruitmentPageData: RecruitmentPageData): string {
  return renderUnifiedHero({
    id: routeId("recruitment"),
    eyebrow: commonText("recruitEyebrow"),
    title: recruitmentPageData.title,
    lead: recruitmentPageData.noticeTitle,
    description: recruitmentPageData.noticeLines[0],
    image: assets.recruit,
    // 与首页招聘区域共用实际办公大楼的描述。
    imageAlt: commonText("recruitImageAlt"),
  });
}

/** 招聘状态与业务结尾共享布局，保留招聘专用样式类。 */
function renderNoticeSection(recruitmentPageData: RecruitmentPageData): string {
  const view = getRecruitmentContent();
  return renderClosingSection({
    eyebrow: view.statusEyebrow,
    title: view.statusTitle,
    copy: { paragraphs: recruitmentPageData.noticeLines.slice(1) },
    recruitmentStatus: true,
  });
}

/** 招聘条件表具有专用行结构，因此保留独立组件；正文段落使用公共渲染器。 */
function renderRecruitmentTable(recruitmentPageData: RecruitmentPageData): string {
  return `
    <section class="${PAGE_SECTION_CLASS} dx-services unified-recruitment-section">
      <div class="${CONTENT_SHELL_CLASS} dx-content-shell">
        ${renderUnifiedSectionHeading(getRecruitmentContent().requirementsEyebrow, getRecruitmentContent().requirementsTitle)}
        <div class="unified-recruitment-table fade-up opacity-0 translate-y-10">
          ${recruitmentPageData.rows
            .map(
              (row) => `
                <div class="unified-recruitment-row">
                  <div class="unified-recruitment-label">${escapeHtml(row.label)}</div>
                  <div class="unified-recruitment-value">
                    ${renderParagraphs(row.values)}
                  </div>
                </div>
              `,
            )
            .join("")}
        </div>
        <div class="unified-page-cta fade-up opacity-0 translate-y-10">
          <a href="${routeHref("contact")}" class="btn-primary">${escapeHtml(recruitmentPageData.inquiryLabel)}</a>
        </div>
      </div>
    </section>
  `;
}

/** 由路由器提供挂载节点，公共模板负责初始化及清理。 */
export function renderRecruitmentPage(app: HTMLDivElement): () => void {
  const recruitmentPageData = getRecruitmentPageData();
  return mountSubpage(app, [
    renderHeroSection(recruitmentPageData),
    renderNoticeSection(recruitmentPageData),
    renderRecruitmentTable(recruitmentPageData),
  ]);
}
