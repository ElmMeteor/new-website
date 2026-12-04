import { siteConfig } from "../../config/site.ts";
import { findHomeAnchor, routeHash, routeId } from "../../router/routes.ts";

// 首页内部跳转保留平滑滚动，无需重新渲染整个首页。

/** 绑定首页锚点事件，并返回解除监听的清理函数。 */
export function initHomeAnchorNavigation(): () => void {
  // 收集已挂载的链接；仅注册同一文档内已登记的首页锚点。
  const anchors = Array.from(
    document.querySelectorAll<HTMLAnchorElement>("a[href*='#']"),
  );
  // 记录节点与对应回调，卸载时可以准确移除同一监听器。
  const listeners: Array<{ anchor: HTMLAnchorElement; handler: (event: MouseEvent) => void }> = [];

  anchors.forEach((anchor) => {
    // 外部地址及独立子页面交还浏览器和主路由处理。
    const key = findHomeAnchor(anchor.href, window.location.href);
    if (!key) return;
    const target = document.getElementById(routeId(key));
    if (!target) return;

    const handler = (event: MouseEvent) => {
      // 保留浏览器原生的新标签页、修饰键点击及下载操作。
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || (anchor.target && anchor.target !== "_self") || anchor.hasAttribute("download")) return;
      event.preventDefault();
      // 从目标位置扣除固定导航高度，防止滚动后标题被导航遮挡。
      const header = document.getElementById("header");
      const headerHeight = header?.getBoundingClientRect().height ?? 0;
      const targetTop = target.getBoundingClientRect().top + window.scrollY;
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      // pushState 更新地址但不触发 hashchange，从而保留当前首页 DOM。
      window.history.pushState(null, "", routeHash(key));
      // 尊重用户减少动画的系统设置，必要时立即定位。
      window.scrollTo({
        top: Math.max(0, targetTop - headerHeight - siteConfig.homeAnchorGap),
        behavior: reduceMotion ? "auto" : "smooth",
      });
    };

    anchor.addEventListener("click", handler);
    listeners.push({ anchor, handler });
  });

  // 页面退出时移除本次绑定的所有点击事件。
  return () => {
    listeners.forEach(({ anchor, handler }) => {
      anchor.removeEventListener("click", handler);
    });
  };
}
