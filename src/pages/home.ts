import { mountPage } from "../components/pageLayout.ts";
import { renderHeroSection } from "./home/hero.ts";
import { renderWorksSection } from "./home/services.ts";
import { renderAboutSection } from "./home/vision.ts";
import { renderMessageSection } from "./home/message.ts";
import { renderCompanyOverviewSection } from "./home/company.ts";
import { renderRecruitSection } from "./home/recruit.ts";
import { renderContactSection } from "./home/contact.ts";
import { initHomeAnchorNavigation } from "./home/anchorNavigation.ts";
import { initHomeScrollEffects } from "./home/scrollEffects.ts";
import { initContactFormHandler } from "./home/contactForm.ts";

/** 首页只决定区域顺序与专用交互；公共模板统一负责导航和生命周期。 */
export function renderHomePage(app: HTMLDivElement): () => void {
  return mountPage(app, [
    renderHeroSection(),
    renderWorksSection(),
    renderAboutSection(),
    renderMessageSection(),
    renderCompanyOverviewSection(),
    renderRecruitSection(),
    renderContactSection(),
  ], {
    isHome: true,
    // 首页保留视差效果，不使用子页面的标准滚动处理。
    initializeScroll: initHomeScrollEffects,
    initializeExtras: [
      initHomeAnchorNavigation,
      () => {
        // 表单内部定时器与请求的生命周期将在第六阶段统一完善。
        initContactFormHandler();
        return () => {};
      },
    ],
  });
}
