import { renderSiteError } from "../components/siteError.ts";
import { getCompanyOverview } from "../data/companyView.ts";
import { renderHomePage } from "../pages/home.ts";
import { renderSystemDevelopmentPage } from "../pages/systemDevelopment.ts";
import { renderItDxSupportPage } from "../pages/itDxSupport.ts";
import { renderInternationalTradePage } from "../pages/internationalTrade.ts";
import { renderRecyclingBusinessPage } from "../pages/recyclingBusiness.ts";
import { renderRecruitmentPage } from "../pages/recruitment.ts";
import { renderPrivacyPolicyPage } from "../pages/privacyPolicy.ts";
import { resolvePage } from "./routes.ts";
import type { PageKey } from "./routes.ts";

// 页面渲染器必须返回清理函数，由路由器负责释放本次挂载的监听。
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
  // 保存当前页面的清理回调及待执行滚动任务的帧编号。
  let cleanup: Cleanup | undefined;
  let frameId: number | undefined;

  const render = () => {
    // 防止旧页面的延迟滚动任务作用于新页面。
    if (frameId !== undefined) window.cancelAnimationFrame(frameId);
    frameId = undefined;
    cleanup?.();
    cleanup = undefined;
    // 先卸载旧页面，再通过注册表选取新页面渲染器。
    const hash = window.location.hash;
    // 更新浏览器标题并渲染页面。
    document.title = getCompanyOverview().spacedName;
    cleanup = renderers[resolvePage(hash)](app);

    // 等待新 DOM 挂载后执行滚动定位，避免访问旧节点。
    frameId = window.requestAnimationFrame(() => {
      frameId = undefined;
      const targetId = hash.replace("#", "").trim();
      const target = targetId ? document.getElementById(targetId) : null;
      // 匹配到元素时对齐顶部；空地址或不存在的锚点回到顶部。
      if (target) target.scrollIntoView({ block: "start", behavior: "auto" });
      else window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    });
  };

  /** 页面切换失败时释放现有事件并显示本地后备文案；仍允许通过浏览器历史返回。 */
  function showRouteError(error: unknown): void {
    console.error("Page rendering failed", error);
    if (frameId !== undefined) window.cancelAnimationFrame(frameId);
    frameId = undefined;
    cleanup?.();
    cleanup = undefined;
    renderSiteError(app, "pageFailure");
  }

  // 路由切换按 hash 定位。
  const onHashChange = () => {
    try {
      render();
    } catch (error) {
      showRouteError(error);
    }
  };
  render();
  window.addEventListener("hashchange", onHashChange);
  // 停止路由器时同时清理事件、待执行任务及当前页面。
  return () => {
    window.removeEventListener("hashchange", onHashChange);
    if (frameId !== undefined) window.cancelAnimationFrame(frameId);
    cleanup?.();
    cleanup = undefined;
  };
}
