import { routeId, routeHref } from "../router/routes.ts";
import { commonText } from "../data/common.ts";
import { getLocalizedContent } from "../data/content.ts";
import { itDxSupportData } from "../data.itDxSupport.ts";
import { renderUnifiedHero } from "../utils/unifiedPage.ts";
import { renderServiceSection, renderClosingSection } from "../components/businessSections.ts";
import { mountSubpage } from "../components/pageLayout.ts";

const BASE = import.meta.env.BASE_URL;

/** itDxSupport 详情页：只负责取得业务数据和配置各公共组件，不再直接管理页面事件。 */
export function renderItDxSupportPage(app: HTMLDivElement): () => void {
  // 从同一业务 JSON 取得页面专用标题，业务正文仍由数据模块提供。
  const view = getLocalizedContent<{ presentation: Record<"imageAlt" | "supportEyebrow" | "servicesHeading" | "closingHeading", string> }>("itDxSupport").presentation;
  const data = itDxSupportData;
  return mountSubpage(app, [
    // 首屏：路由 ID、标题、简介与图片。
    renderUnifiedHero({
      id: routeId("itDxSupport"),
      eyebrow: data.englishTitle,
      title: data.title,
      lead: data.lead,
      description: data.introduction,
      image: `${BASE}assets/service-dx.jpg`,
      imageAlt: view.imageAlt,
    }),
    // 业务卡片：只传入数据，布局由统一网格组件控制。
    renderServiceSection({
      eyebrow: view.supportEyebrow,
      title: view.servicesHeading,
      cards: data.services,
    }),
    // 结尾介绍：保留原有段落及按钮配置。
    renderClosingSection({
      eyebrow: commonText("consultation"),
      title: view.closingHeading,
      copy: { description: data.closing },
      action: { href: routeHref("contact"), label: commonText("contact") },
    }),
  ]);
}
