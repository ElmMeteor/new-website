import { findHomeAnchor, routeHash, routeId } from "../../router/routes.ts";

// 首页内部跳转保留平滑滚动，无需重新渲染整个首页。

/** 绑定首页锚点事件，并返回解除监听的清理函数。 */
export function initHomeAnchorNavigation(): () => void {
  const anchors = Array.from(
    document.querySelectorAll<HTMLAnchorElement>("a[href*='#']"),
  );
  const listeners: Array<{ anchor: HTMLAnchorElement; handler: (event: MouseEvent) => void }> = [];

  anchors.forEach((anchor) => {
    const key = findHomeAnchor(anchor.href, window.location.href);
    if (!key) return;
    const target = document.getElementById(routeId(key));
    if (!target) return;

    const handler = (event: MouseEvent) => {
      // 保留浏览器原生的新标签页、修饰键点击及下载操作。
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || (anchor.target && anchor.target !== "_self") || anchor.hasAttribute("download")) return;
      event.preventDefault();
      const header = document.getElementById("header");
      const headerHeight = header?.getBoundingClientRect().height ?? 0;
      const targetTop = target.getBoundingClientRect().top + window.scrollY;
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      window.history.pushState(null, "", routeHash(key));
      window.scrollTo({
        top: Math.max(0, targetTop - headerHeight - 12),
        behavior: reduceMotion ? "auto" : "smooth",
      });
    };

    anchor.addEventListener("click", handler);
    listeners.push({ anchor, handler });
  });

  return () => {
    listeners.forEach(({ anchor, handler }) => {
      anchor.removeEventListener("click", handler);
    });
  };
}
