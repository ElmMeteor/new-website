import { routeId } from "../router/routes.ts";
import { commonText } from "../data/common.ts";
import { getLocalizedContent } from "../data/content.ts";
import { recyclingBusinessData } from "../data.recyclingBusiness.ts";
import { renderUnifiedHero } from "../utils/unifiedPage.ts";
import { renderServiceSection, renderClosingSection } from "../components/businessSections.ts";
import { mountSubpage } from "../components/pageLayout.ts";

const BASE = import.meta.env.BASE_URL;

/** recyclingBusiness 详情页：只负责取得业务数据和配置各公共组件，不再直接管理页面事件。 */
export function renderRecyclingBusinessPage(app: HTMLDivElement): () => void {
  // 从同一业务 JSON 取得页面专用标题，业务正文仍由数据模块提供。
  const view = getLocalizedContent<{ presentation: Record<"imageAlt", string> }>("recyclingBusiness").presentation;
  const data = recyclingBusinessData;
  return mountSubpage(app, [
    // 首屏：路由 ID、标题、简介与图片。
    renderUnifiedHero({
      id: routeId("recyclingBusiness"),
      eyebrow: commonText("recyclingEyebrow"),
      title: data.title,
      lead: data.leadLines[0],
      description: data.leadLines.slice(1).join(" "),
      image: `${BASE}assets/service-recycling.jpg`,
      imageAlt: view.imageAlt,
    }),
    // 业务卡片：只传入数据，布局由统一网格组件控制。
    renderServiceSection({
      eyebrow: commonText("ourService"),
      title: data.mainTitle,
      cards: data.sections,
    }),
    // 结尾介绍：保留原有段落及按钮配置。
    renderClosingSection({
      eyebrow: commonText("consultation"),
      title: data.closingTitle,
      copy: { paragraphs: data.closingParagraphs },
    }),
  ]);
}
