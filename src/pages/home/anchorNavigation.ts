// 首页锚点滚动逻辑，路由统一处理留在后续阶段。

/** 绑定首页锚点事件，并返回解除监听的清理函数。 */
export function initHomeAnchorNavigation(): () => void {
  const anchors = Array.from(
    document.querySelectorAll<HTMLAnchorElement>("a[href*='#']"),
  );
  const listeners: Array<{ anchor: HTMLAnchorElement; handler: (event: MouseEvent) => void }> = [];

  anchors.forEach((anchor) => {
    const targetId = anchor.hash.replace("#", "").trim();
    const target = targetId ? document.getElementById(targetId) : null;
    if (!target) return;

    const handler = (event: MouseEvent) => {
      event.preventDefault();
      const header = document.getElementById("header");
      const headerHeight = header?.getBoundingClientRect().height ?? 0;
      const targetTop = target.getBoundingClientRect().top + window.scrollY;
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      window.history.pushState(null, "", `#${targetId}`);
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
