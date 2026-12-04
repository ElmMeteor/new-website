import { siteConfig } from "../config/site.ts";

// 淡入触发阈值和移动端图片/视差判断断点，与现有设计保持一致。
const { revealThreshold: REVEAL_THRESHOLD, mobileBreakpoint: MOBILE_BREAKPOINT } = siteConfig;

/** 每次滚动计算传给页面的环境数据：滚动位置与视口高度。 */
export type ScrollContext = {
  scrollY: number;
  viewportHeight: number;
};

// 页面提供回调，通用调度器不关心具体动画内容。
export type ScrollEffectHandler = (context: ScrollContext) => void;

/** 注册一个滚动监听器，使用 requestAnimationFrame 合并事件并提供清理回调。 */
export function createScrollEffect(handler: ScrollEffectHandler): () => void {
  // 同一动画帧只安排一次处理，减少高频滚动事件产生的重复计算。
  let frameId = 0;

  // 执行时清除帧编号并取得最新滚动位置。
  const runHandler = () => {
    frameId = 0;
    handler({
      scrollY: window.scrollY,
      viewportHeight: window.innerHeight,
    });
  };

  // 已经安排下一帧时直接返回，等待浏览器刷新。
  const onScroll = () => {
    if (frameId !== 0) {
      return;
    }

    frameId = window.requestAnimationFrame(runHandler);
  };

  // passive 表示监听器不会阻止滚动；初始化时立即同步一次状态。
  window.addEventListener("scroll", onScroll, { passive: true });
  runHandler();

  // 页面卸载时取消未执行的帧并解除滚动监听。
  return () => {
    if (frameId !== 0) {
      window.cancelAnimationFrame(frameId);
    }
    window.removeEventListener("scroll", onScroll);
  };
}

/** 判断当前视口是否使用移动端布局，不依赖设备型号。 */
export function isMobileViewport(): boolean {
  return window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT}px)`).matches;
}

/** 根据首页 Logo 或子页滚动距离切换导航栏显示状态。 */
export function toggleHeaderScrolledState(
  header: HTMLElement | null,
  scrollY: number,
): void {
  if (!header) return;

  const logo = document.querySelector<HTMLElement>(
    ".koki-hero-logo, .koki-mobile-wordmark",
  );

  // 首页只有在大 Logo 完全滚过固定导航后，才显示小 Logo。
  if (logo) {
    const logoBottom = logo.getBoundingClientRect().bottom;
    const headerBottom = header.getBoundingClientRect().bottom;

    if (logoBottom <= headerBottom) {
      header.classList.add("scrolled");
    } else {
      header.classList.remove("scrolled");
    }
    return;
  }

  // 子页面没有首屏大 Logo，使用原有的 16px 滚动阈值。
  if (scrollY > siteConfig.subpageHeaderThreshold) {
    header.classList.add("scrolled");
  } else {
    header.classList.remove("scrolled");
  }
}

/** 对进入视口阈值的节点应用显示类，供首页及子页面复用。 */
export function revealFadeUpElements(
  elements: Iterable<HTMLElement>,
  viewportHeight: number,
): void {
  for (const element of elements) {
    const elementTop = element.getBoundingClientRect().top;
    if (elementTop < viewportHeight * REVEAL_THRESHOLD) {
      element.classList.remove("opacity-0", "translate-y-10");
      element.classList.add("opacity-100", "translate-y-0");
    }
  }
}
