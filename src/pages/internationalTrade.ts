import { routeId } from "../router/routes.ts";
import { commonText } from "../data/common.ts";
import { getLocalizedContent } from "../data/content.ts";
import { internationalTradeData } from "../data.internationalTrade.ts";
import { renderUnifiedHero } from "../utils/unifiedPage.ts";
import { renderServiceSection, renderClosingSection } from "../components/businessSections.ts";
import { mountSubpage } from "../components/pageLayout.ts";

const BASE = import.meta.env.BASE_URL;

/** internationalTrade 详情页：只负责取得业务数据和配置各公共组件，不再直接管理页面事件。 */
export function renderInternationalTradePage(app: HTMLDivElement): () => void {
  // 从同一业务 JSON 取得页面专用标题，业务正文仍由数据模块提供。
  const view = getLocalizedContent<{ presentation: Record<"imageAlt" | "wholesaleTitle" | "consultingTitle" | "servicesHeading" | "approachEyebrow", string> }>("internationalTrade").presentation;
  const data = internationalTradeData;
  return mountSubpage(app, [
    // 首屏：路由 ID、标题、简介与图片。
    renderUnifiedHero({
      id: routeId("internationalTrade"),
      eyebrow: commonText("globalEyebrow"),
      title: data.title,
      lead: data.lead,
      description: data.sourcingDescription,
      image: `${BASE}assets/service-global.jpg`,
      imageAlt: view.imageAlt,
    }),
    // 业务卡片：只传入数据，布局由统一网格组件控制。
    renderServiceSection({
      eyebrow: commonText("ourService"),
      title: view.servicesHeading,
      cards: [
        // 采购代理说明与顶部介绍共享；咨询内容与结尾区域共享。
        { title: view.wholesaleTitle, paragraphs: [data.sourcingDescription] },
        { title: view.consultingTitle, paragraphs: data.consultingParagraphs },
      ],
      twoColumns: true,
    }),
    // 结尾介绍：保留原有段落及按钮配置。
    renderClosingSection({
      eyebrow: view.approachEyebrow,
      title: data.closingTitle,
      copy: { paragraphs: data.consultingParagraphs },
    }),
  ]);
}
