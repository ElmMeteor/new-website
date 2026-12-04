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
    cleanup?.();
    cleanup = undefined;
    // 先卸载旧页面，再通过注册表选取新页面渲染器。
    const hash = window.location.hash;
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

  // 首次直接访问子页面也需要立即渲染，之后监听 hashchange。
  render();
  window.addEventListener("hashchange", render);
  // 停止路由器时同时清理事件、待执行任务及当前页面。
  return () => {
    window.removeEventListener("hashchange", render);
    if (frameId !== undefined) window.cancelAnimationFrame(frameId);
    cleanup?.();
    cleanup = undefined;
  };
}
