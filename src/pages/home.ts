import { renderHeader } from "../components/header";
import { renderFooter } from "../components/footer";
import { initHeaderMobileMenu } from "../utils/headerMenu";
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

// 首页仅负责区域组装、事件初始化及页面切换时的清理。
let cleanupHomeScrollEffect: (() => void) | null = null;
let cleanupHomeHeaderMenu: (() => void) | null = null;
let cleanupHomeAnchorNavigation: (() => void) | null = null;

/** 渲染首页，保留原区域顺序；返回路由切换时调用的清理函数。 */
export function renderHomePage(app: HTMLDivElement): () => void {
  cleanupHomeScrollEffect?.();
  cleanupHomeScrollEffect = null;
  cleanupHomeHeaderMenu?.();
  cleanupHomeHeaderMenu = null;
  cleanupHomeAnchorNavigation?.();
  cleanupHomeAnchorNavigation = null;

  app.innerHTML = `
    ${renderHeader(true)}
    ${renderHeroSection()}
    ${renderWorksSection()}
    ${renderAboutSection()}
    ${renderMessageSection()}
    ${renderCompanyOverviewSection()}
    ${renderRecruitSection()}
    ${renderContactSection()}
    ${renderFooter()}
  `;

  cleanupHomeScrollEffect = initHomeScrollEffects();
  cleanupHomeHeaderMenu = initHeaderMobileMenu();
  cleanupHomeAnchorNavigation = initHomeAnchorNavigation();
  initContactFormHandler();

  return () => {
    cleanupHomeScrollEffect?.();
    cleanupHomeScrollEffect = null;
    cleanupHomeHeaderMenu?.();
    cleanupHomeHeaderMenu = null;
    cleanupHomeAnchorNavigation?.();
    cleanupHomeAnchorNavigation = null;
  };
}
