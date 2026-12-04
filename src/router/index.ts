import { renderHomePage } from "../pages/home.ts";
import { renderSystemDevelopmentPage } from "../pages/systemDevelopment.ts";
import { renderItDxSupportPage } from "../pages/itDxSupport.ts";
import { renderInternationalTradePage } from "../pages/internationalTrade.ts";
import { renderRecyclingBusinessPage } from "../pages/recyclingBusiness.ts";
import { renderRecruitmentPage } from "../pages/recruitment.ts";
import { renderPrivacyPolicyPage } from "../pages/privacyPolicy.ts";
import { resolvePage } from "./routes.ts";
import type { PageKey } from "./routes.ts";

type Cleanup = () => void;
type PageRenderer = (app: HTMLDivElement) => Cleanup;

// 每种实际页面只注册一次，首页各锚点共享首页渲染器。
const renderers: Record<PageKey, PageRenderer> = {
  home: renderHomePage,
  systemDevelopment: renderSystemDevelopmentPage,
  itDxSupport: renderItDxSupportPage,
  internationalTrade: renderInternationalTradePage,
  recyclingBusiness: renderRecyclingBusinessPage,
  recruitment: renderRecruitmentPage,
  privacyPolicy: renderPrivacyPolicyPage,
};

/** 管理页面切换、事件清理及 DOM 挂载后的滚动定位。 */
export function startRouter(app: HTMLDivElement): Cleanup {
  let cleanup: Cleanup | undefined;
  let frameId: number | undefined;

  const render = () => {
    // 防止旧页面的延迟滚动任务作用于新页面。
    if (frameId !== undefined) window.cancelAnimationFrame(frameId);
    cleanup?.();
    cleanup = undefined;
    const hash = window.location.hash;
    cleanup = renderers[resolvePage(hash)](app);

    frameId = window.requestAnimationFrame(() => {
      frameId = undefined;
      const targetId = hash.replace("#", "").trim();
      const target = targetId ? document.getElementById(targetId) : null;
      if (target) target.scrollIntoView({ block: "start", behavior: "auto" });
      else window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    });
  };

  render();
  window.addEventListener("hashchange", render);
  return () => {
    window.removeEventListener("hashchange", render);
    if (frameId !== undefined) window.cancelAnimationFrame(frameId);
    cleanup?.();
    cleanup = undefined;
  };
}
