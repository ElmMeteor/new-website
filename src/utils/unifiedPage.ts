import { escapeHtml } from "./escapeHtml.ts";
import { CONTENT_SHELL_CLASS, PAGE_BANNER_OFFSET_CLASS } from "./page.ts";
import { isMobileViewport } from "./scroll.ts";

/** 统一子页面首屏配置：内容由调用方提供，组件只负责 HTML 结构。 */
export type UnifiedHeroOptions = {
  // 与路由表一致的 DOM ID，支持直接打开子页面。
  id: string;
  // 英文小标题、主标题及业务摘要（纯文本，组件负责转义）。
  eyebrow: string;
  title: string;
  lead: string;
  description: string;
  // 程序控制的图片路径与可翻译的无障碍描述。
  image: string;
  imageAlt: string;
  // 隐私政策等较长标题使用原有长标题样式。
  longTitle?: boolean;
};

/** 生成统一首屏；移动端不生成图片节点，保持现有轻量布局。 */
export function renderUnifiedHero(options: UnifiedHeroOptions): string {
  const heroImage = isMobileViewport()
    ? ""
    : `
        <div class="dx-hero-image fade-up opacity-0 translate-y-10">
          <img src="${escapeHtml(options.image)}" alt="${escapeHtml(options.imageAlt)}">
        </div>`;

  return `
    <section id="${escapeHtml(options.id)}" class="${PAGE_BANNER_OFFSET_CLASS} dx-hero unified-subpage-hero">
      <div class="${CONTENT_SHELL_CLASS} dx-hero-grid">
        <div class="dx-hero-copy fade-up opacity-0 translate-y-10">
          <p class="dx-eyebrow">${escapeHtml(options.eyebrow)}</p>
          <h1 class="subpage-title${options.longTitle ? " subpage-title-long" : ""}">${escapeHtml(options.title)}</h1>
          <p class="dx-hero-lead">${escapeHtml(options.lead)}</p>
          <div class="dx-gold-line" aria-hidden="true"></div>
          <p class="dx-hero-introduction">${escapeHtml(options.description)}</p>
        </div>
        ${heroImage}
      </div>
    </section>
  `;
}

/** 生成子页面的两级标题及进入视口时的淡入动画类。 */
export function renderUnifiedSectionHeading(
  eyebrow: string,
  title: string,
): string {
  return `
    <div class="dx-section-heading fade-up opacity-0 translate-y-10">
      <p>${escapeHtml(eyebrow)}</p>
      <h2>${escapeHtml(title)}</h2>
    </div>
  `;
}
