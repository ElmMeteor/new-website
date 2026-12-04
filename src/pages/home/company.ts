import { getCurrentLanguage } from "../../i18n/language.ts";
import { routeId } from "../../router/routes.ts";
import { getCompanyOverview } from "../../data/companyView.ts";
import { escapeHtml } from "../../utils/escapeHtml.ts";
import { CONTENT_SHELL_CLASS } from "../../utils/page.ts";
import { HOME_SECTION_CLASS } from "./shared.ts";

/** 生成公司概要，统一使用公司数据及其显示格式。 */
export function renderCompanyOverviewSection(): string {
  // 读取已格式化的公司视图：金额、日期、地址及业务名称均已选取语言。
  const company = getCompanyOverview();
  // 字段标题与对应值使用同一数据来源，避免各页面另行翻译。
  const { labels } = company;
  const language = getCurrentLanguage();
  // 英文列表使用逗号及空格，日语/中文沿用顿号分隔。
  // 保留原定义列表布局，地址换行与公司名称两行样式由 CSS 处理。
  return `
    <section id="${routeId("company")}" class="koki-company ${HOME_SECTION_CLASS}">
      <div class="${CONTENT_SHELL_CLASS} koki-company-grid">
        <div class="fade-up opacity-0 translate-y-10">
          <p class="koki-eyebrow">${escapeHtml(labels.eyebrow)}</p>
          <h2 class="koki-company-name">${company.nameLines.map((line) => `<span>${escapeHtml(line)}</span>`).join("")}</h2>
          ${language === "en" ? "" : `<p class="koki-company-en">${escapeHtml(company.englishName)}</p>`}
        </div>
        <dl class="koki-company-list fade-up opacity-0 translate-y-10">
          <div><dt>${escapeHtml(labels.companyName)}</dt><dd>${escapeHtml(company.name)}</dd></div>
          <div><dt>${escapeHtml(labels.location)}</dt><dd class="break-keep">${escapeHtml(company.location)}</dd></div>
          <div><dt>${escapeHtml(labels.established)}</dt><dd>${escapeHtml(company.established)}</dd></div>
          <div><dt>${escapeHtml(labels.representative)}</dt><dd>${escapeHtml(company.ceo)}</dd></div>
          <div><dt>${escapeHtml(labels.capital)}</dt><dd>${escapeHtml(company.capital)}</dd></div>
          <div><dt>${escapeHtml(labels.phone)}</dt><dd>${escapeHtml(company.phone)}</dd></div>
          <div><dt>${escapeHtml(labels.email)}</dt><dd>${escapeHtml(company.email)}</dd></div>
          <div><dt>${escapeHtml(labels.services)}</dt><dd class="break-keep text-balance">${company.services.map(escapeHtml).join(language === "en" ? ", <wbr>" : "、<wbr>")}</dd></div>
          <div>
            <dt>${escapeHtml(labels.partner)}</dt>
            <dd>${escapeHtml(company.partnerCompany)}<br>${escapeHtml(company.partnerWebsite)}</dd>
          </div>
        </dl>
      </div>
    </section>
  `;
}
