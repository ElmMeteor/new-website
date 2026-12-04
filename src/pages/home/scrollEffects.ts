import { siteConfig } from "../../config/site.ts";
import { createScrollEffect, isMobileViewport, revealFadeUpElements, toggleHeaderScrolledState } from "../../utils/scroll.ts";

/** 初始化首页视差与滚动显示效果，将清理函数交给首页统一管理。 */
export function initHomeScrollEffects(): () => void {
  // 缓存本次页面的导航和图片节点，避免每次滚动重复查找。
  const header = document.getElementById("header");
  const heroBg = document.querySelector<HTMLElement>(".hero-bg");
  const workImages = document.querySelectorAll<HTMLElement>(".work-img");
  // 集合仅保存尚未显示的元素，完成淡入后从集合移除。
  const pendingFadeItems = new Set(
    document.querySelectorAll<HTMLElement>(".fade-up, .work-item"),
  );
  // 移动端禁用视差，降低滚动开销并保留现有表现。
  const enableParallax = !isMobileViewport();

  // 元素到达视口约 85% 高度时显示；同一元素只触发一次。
  const revealPendingItems = (viewportHeight: number) => {
    const revealedItems: HTMLElement[] = [];

    pendingFadeItems.forEach((item) => {
      const itemTop = item.getBoundingClientRect().top;
      if (itemTop < viewportHeight * siteConfig.revealThreshold) {
        item.classList.remove("opacity-0", "translate-y-10");
        item.classList.add("opacity-100", "translate-y-0");
        revealedItems.push(item);
      }
    });

    // 遍历完成后再删除，避免遍历过程修改待处理集合。
    revealedItems.forEach((item) => pendingFadeItems.delete(item));
  };

  // 复用通用滚动调度器，退出页面时由 mountPage 清理。
  return createScrollEffect(
    ({ scrollY, viewportHeight }) => {
      toggleHeaderScrolledState(header, scrollY);

      // 根据页面滚动距离调整首屏图片位置，形成原有视差效果。
      if (enableParallax && heroBg) {
        heroBg.style.transform = `translateY(${scrollY * siteConfig.heroParallaxFactor}px) scale(${siteConfig.heroParallaxScale})`;
      }

      // 业务图片根据自身页面位置计算偏移，而不是使用统一的绝对距离。
      if (enableParallax) {
        workImages.forEach((image) => {
          const offset = image.getBoundingClientRect().top + scrollY;
          image.style.transform = `translateY(${(scrollY - offset) * siteConfig.workParallaxFactor}px)`;
        });
      }

      revealPendingItems(viewportHeight);
      const heroText = document.querySelector<HTMLElement>(".hero-text");
      if (heroText) {
        revealFadeUpElements([heroText], viewportHeight);
      }
    },
  );
}
