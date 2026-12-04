import { escapeHtml } from "./escapeHtml.ts";
import {
  createScrollEffect,
  revealFadeUpElements,
  toggleHeaderScrolledState,
} from "./scroll.ts";

// 全站共用布局参数：外边距、内容宽度及固定导航栏偏移。
export const CONTENT_SHELL_CLASS = "w-full px-5 sm:px-6 md:px-10";
export const CONTENT_INSET_CLASS = "px-5 sm:px-6 md:px-10";
export const PAGE_SECTION_CLASS = "py-16 md:py-20";
export const PAGE_BANNER_OFFSET_CLASS = "pt-[88px] md:pt-[96px]";
// 通用卡片与图片容器的 Tailwind 类名，保持原有设计。
export const CONTENT_CARD_CLASS =
  "rounded-2xl border border-gray-200 bg-white p-6 md:p-8";
export const CONTENT_CARD_SOFT_CLASS =
  "rounded-2xl border border-gray-200 bg-gray-50 p-6 md:p-8";
export const MEDIA_FRAME_CLASS = "overflow-hidden rounded-2xl shadow-md";

/** 首页等区域的居中标题：副标题可选，所有外部文本先转义。 */
export function renderSectionHeading(title: string, subtitle?: string): string {
  return `
    <div class="text-center mb-2 fade-up opacity-0 translate-y-10">
      <h2 class="section-heading">${escapeHtml(title)}</h2>
      <div class="heading-border"><div class="heading-border-inner"></div></div>
      ${subtitle ? `<p class="text-gray-500 text-sm">${escapeHtml(subtitle)}</p>` : ""}
    </div>
  `;
}

/** 子页面滚动处理：更新导航状态及淡入元素，返回解除事件的函数。 */
export function createStandardPageScrollEffect(
  selector = ".fade-up",
): () => void {
  const header = document.getElementById("header");
  const fadeItems = document.querySelectorAll<HTMLElement>(selector);

  return createScrollEffect(({ scrollY, viewportHeight }) => {
    toggleHeaderScrolledState(header, scrollY);
    revealFadeUpElements(fadeItems, viewportHeight);
  });
}
