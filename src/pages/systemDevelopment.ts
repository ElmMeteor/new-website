import { routeId } from "../router/routes.ts";
import { commonText } from "../data/common.ts";
import { getLocalizedContent } from "../data/content.ts";
import { systemDevelopment } from "../data.system.ts";
import { renderUnifiedHero } from "../utils/unifiedPage.ts";
import { renderServiceSection, renderClosingSection } from "../components/businessSections.ts";
import { mountSubpage } from "../components/pageLayout.ts";

const BASE = import.meta.env.BASE_URL;

/** systemDevelopment 详情页：只负责取得业务数据和配置各公共组件，不再直接管理页面事件。 */
export function renderSystemDevelopmentPage(app: HTMLDivElement): () => void {
  // 从同一业务 JSON 取得页面专用标题，业务正文仍由数据模块提供。
  const view = getLocalizedContent<{ presentation: Record<"heroLead" | "imageAlt" | "servicesHeading" | "strengthEyebrow" | "strengthHeading", string> }>("system").presentation;
  const data = systemDevelopment;
  return mountSubpage(app, [
    // 首屏：路由 ID、标题、简介与图片。
    renderUnifiedHero({
      id: routeId("systemDevelopment"),
      eyebrow: commonText("systemEyebrow"),
      title: data.title,
      lead: view.heroLead,
      description: data.vision[0],
      image: `${BASE}assets/service-system.jpg`,
      imageAlt: view.imageAlt,
    }),
    // 业务卡片：只传入数据，布局由统一网格组件控制。
    renderServiceSection({
      eyebrow: commonText("ourService"),
      title: view.servicesHeading,
      cards: data.services.map(service => ({ title: service.title, paragraphs: service.content })),
    }),
    // 结尾介绍：保留原有段落及按钮配置。
    renderClosingSection({
      eyebrow: view.strengthEyebrow,
      title: view.strengthHeading,
      copy: { paragraphs: data.vision.slice(1) },
    }),
  ]);
}
