import { renderSiteError } from "../components/siteError.ts";
import { getCurrentLanguage, getDocumentLanguage, isLanguage, setCurrentLanguage, saveLanguagePreference } from "../i18n/language.ts";
import { languageControlId, languageNoticeId } from "../components/languageSelector.ts";
import { commonText } from "../data/common.ts";
import { getCompanyOverview } from "../data/companyView.ts";
import { contactFormIds } from "../config/contact.ts";
import { captureContactDraft, restoreContactDraft } from "../pages/home/contactDraft.ts";
import { captureScrollPosition, restoreScrollPosition } from "./scrollPosition.ts";
import type { ScrollPosition } from "./scrollPosition.ts";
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

  const render = (position?: ScrollPosition) => {
    // 防止旧页面的延迟滚动任务作用于新页面。
    if (frameId !== undefined) window.cancelAnimationFrame(frameId);
    frameId = undefined;
    cleanup?.();
    cleanup = undefined;
    // 先卸载旧页面，再通过注册表选取新页面渲染器。
    const hash = window.location.hash;
    // 更新 HTML 语言与浏览器标题，再使用当前语言渲染页面。
    document.documentElement.lang = getDocumentLanguage();
    document.title = getCompanyOverview().spacedName;
    cleanup = renderers[resolvePage(hash)](app);

    // 等待新 DOM 挂载后执行滚动定位，避免访问旧节点。
    frameId = window.requestAnimationFrame(() => {
      frameId = undefined;
      if (position) {
        restoreScrollPosition(app, position);
        return;
      }
      const targetId = hash.replace("#", "").trim();
      const target = targetId ? document.getElementById(targetId) : null;
      // 匹配到元素时对齐顶部；空地址或不存在的锚点回到顶部。
      if (target) target.scrollIntoView({ block: "start", behavior: "auto" });
      else window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    });
  };

  // 语言控件随页面重建，监听器绑定在持久存在的 app 上，避免重复绑定。
  const onLanguageChange = (event: Event) => {
    const select = event.target;
    if (!(select instanceof HTMLSelectElement) || select.id !== languageControlId) return;
    const next = select.value;
    const previous = getCurrentLanguage();
    if (!isLanguage(next) || next === previous) {
      select.value = previous;
      return;
    }

    // 正在发送时暂不重建表单，避免主动取消请求后引发重复邮件。
    const form = app.querySelector<HTMLFormElement>("#" + contactFormIds.form);
    if (form?.getAttribute("aria-busy") === "true") {
      select.value = previous;
      const notice = app.querySelector<HTMLElement>("#" + languageNoticeId);
      if (notice) {
        notice.textContent = commonText("languageBusy");
        notice.hidden = false;
      }
      return;
    }

    // 记录当前区域与未提交输入，只在这次切换过程中保留，不写入 localStorage。
    const position = captureScrollPosition(app);
    const draft = captureContactDraft(app);
    const hadFocus = document.activeElement === select;
    setCurrentLanguage(next);
    try {
      render(position);
      restoreContactDraft(app, draft);
      // 只有成功渲染后才保存偏好，刷新及后续导航继续使用新语言。
      saveLanguagePreference();
    } catch (error) {
      console.error("Language change failed", error);
      setCurrentLanguage(previous);
      // 若旧语言也无法重新渲染，则显示安全的错误画面，不留下半挂载页面。
      try {
        render(position);
        restoreContactDraft(app, draft);
        const notice = app.querySelector<HTMLElement>("#" + languageNoticeId);
        if (notice) {
          notice.textContent = commonText("languageFailure");
          notice.hidden = false;
        }
      } catch (rollbackError) {
        showRouteError(rollbackError);
      }
    }
    // 键盘用户切换后仍聚焦同一控件，不让浏览器额外滚动。
    if (hadFocus) app.querySelector<HTMLSelectElement>("#" + languageControlId)?.focus({ preventScroll: true });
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

  // 普通路由切换按 hash 定位；语言切换不改变 hash 或浏览历史。
  const onHashChange = () => {
    try {
      render();
    } catch (error) {
      showRouteError(error);
    }
  };
  render();
  window.addEventListener("hashchange", onHashChange);
  app.addEventListener("change", onLanguageChange);
  // 停止路由器时同时清理事件、待执行任务及当前页面。
  return () => {
    window.removeEventListener("hashchange", onHashChange);
    app.removeEventListener("change", onLanguageChange);
    if (frameId !== undefined) window.cancelAnimationFrame(frameId);
    cleanup?.();
    cleanup = undefined;
  };
}
