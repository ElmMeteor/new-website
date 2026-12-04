import { createScrollEffect, isMobileViewport, revealFadeUpElements, toggleHeaderScrolledState } from "../../utils/scroll.ts";

/** 初始化首页视差与滚动显示效果，将清理函数交给首页统一管理。 */
export function initHomeScrollEffects(): () => void {
  const header = document.getElementById("header");
  const heroBg = document.querySelector<HTMLElement>(".hero-bg");
  const workImages = document.querySelectorAll<HTMLElement>(".work-img");
  const pendingFadeItems = new Set(
    document.querySelectorAll<HTMLElement>(".fade-up, .work-item"),
  );
  const enableParallax = !isMobileViewport();

  const revealPendingItems = (viewportHeight: number) => {
    const revealedItems: HTMLElement[] = [];

    pendingFadeItems.forEach((item) => {
      const itemTop = item.getBoundingClientRect().top;
      if (itemTop < viewportHeight * 0.85) {
        item.classList.remove("opacity-0", "translate-y-10");
        item.classList.add("opacity-100", "translate-y-0");
        revealedItems.push(item);
      }
    });

    revealedItems.forEach((item) => pendingFadeItems.delete(item));
  };

  return createScrollEffect(
    ({ scrollY, viewportHeight }) => {
      toggleHeaderScrolledState(header, scrollY);

      if (enableParallax && heroBg) {
        heroBg.style.transform = `translateY(${scrollY * 0.1}px) scale(1.05)`;
      }

      if (enableParallax) {
        workImages.forEach((image) => {
          const offset = image.getBoundingClientRect().top + scrollY;
          image.style.transform = `translateY(${(scrollY - offset) * 0.15}px)`;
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
