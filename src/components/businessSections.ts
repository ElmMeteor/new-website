import { escapeHtml } from "../utils/escapeHtml.ts";
import { CONTENT_SHELL_CLASS, PAGE_SECTION_CLASS } from "../utils/page.ts";
import { renderUnifiedSectionHeading } from "../utils/unifiedPage.ts";

/** 一张业务卡片的数据。使用联合类型，避免单段描述和多段描述同时传入。 */
export type ServiceCard = { title: string } & (
  { description: string; paragraphs?: never } |
  { paragraphs: readonly string[]; description?: never }
);

export type ServiceSectionOptions = {
  // 小标题、区域主标题与需要显示的卡片列表。
  eyebrow: string;
  title: string;
  cards: readonly ServiceCard[];
  // 国际贸易页保留两列布局；其他页面沿用默认网格。
  twoColumns?: boolean;
};

/** 统一将纯文本段落转换成安全 HTML。段落内容不允许直接注入标签。 */
export function renderParagraphs(paragraphs: readonly string[]): string {
  return paragraphs.map(paragraph => `<p>${escapeHtml(paragraph)}</p>`).join("");
}

/** 根据原有样式选择单段或多段卡片结构；保持 CSS 类名和 DOM 层级不变。 */
export function renderServiceCard(card: ServiceCard): string {
  const body = card.paragraphs !== undefined
    ? `<div class="unified-card-copy">${renderParagraphs(card.paragraphs)}</div>`
    : `<p>${escapeHtml(card.description)}</p>`;
  return `
    <article class="dx-service-card fade-up opacity-0 translate-y-10">
      <h3>${escapeHtml(card.title)}</h3>
      ${body}
    </article>`;
}

/** 业务网格组件：各业务页只传入标题与卡片数据，不再重复网格 HTML。 */
export function renderServiceSection(options: ServiceSectionOptions): string {
  return `
    <section class="${PAGE_SECTION_CLASS} dx-services">
      <div class="${CONTENT_SHELL_CLASS} dx-content-shell">
        ${renderUnifiedSectionHeading(options.eyebrow, options.title)}
        <div class="dx-service-grid${options.twoColumns ? " unified-two-column-grid" : ""}">
          ${options.cards.map(renderServiceCard).join("")}
        </div>
      </div>
    </section>
  `;
}

export type ClosingSectionOptions = {
  eyebrow: string;
  title: string;
  // 单段正文保留直接 p，多段正文使用统一段落容器。
  copy: { description: string; paragraphs?: never } | { paragraphs: readonly string[]; description?: never };
  // 可选按钮仅用于原来有按钮的页面；地址必须是程序生成的站内路径。
  action?: { href: string; label: string };
  // 招聘状态区域复用模板时保留专用 CSS 类。
  recruitmentStatus?: boolean;
};

/** 统一结尾介绍/咨询区域，同时保留各页面原有的布局差异。 */
export function renderClosingSection(options: ClosingSectionOptions): string {
  const copy = options.copy.paragraphs !== undefined
    ? `<div class="unified-closing-copy">${renderParagraphs(options.copy.paragraphs)}</div>`
    : `<p>${escapeHtml(options.copy.description)}</p>`;
  const action = options.action
    ? `<a href="${escapeHtml(options.action.href)}" class="btn-primary">${escapeHtml(options.action.label)}</a>`
    : "";
  return `
    <section class="${PAGE_SECTION_CLASS} dx-closing${options.recruitmentStatus ? " recruitment-status-section" : ""}">
      <div class="${CONTENT_SHELL_CLASS} dx-content-shell">
        <div class="dx-closing-panel fade-up opacity-0 translate-y-10">
          <p class="dx-eyebrow">${escapeHtml(options.eyebrow)}</p>
          <h2>${escapeHtml(options.title)}</h2>
          ${copy}
          ${action}
        </div>
      </div>
    </section>
  `;
}
