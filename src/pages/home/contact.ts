import { routeId } from "../../router/routes.ts";
import { getCompanyOverview } from "../../data/companyView.ts";
import { escapeHtml } from "../../utils/escapeHtml.ts";
import { CONTENT_SHELL_CLASS, renderSectionHeading } from "../../utils/page.ts";
import { HOME_SECTION_CLASS } from "./shared.ts";
import { contact, contactText } from "../../data.home.ts";
import { commonText } from "../../data/common.ts";

/** 生成联系资料、地图与表单 HTML；不负责发送请求。 */
export function renderContactSection(): string {
  // 电话、地址、营业时间和地图 URL 均由公司资料提供。
  const company = getCompanyOverview();
  // 表单字段的 name/id 保持既有接口契约，提交逻辑由 contactForm.ts 绑定。
  // 可翻译标签和提示来自 contact.json，隐藏字段与 Formspree 参数暂按原值保留。
  return `
    <section id="${routeId("contact")}" class="${HOME_SECTION_CLASS} bg-gray-50">
      <div class="${CONTENT_SHELL_CLASS}">
        ${renderSectionHeading(contact.title, contactText("subtitle"))}
        <div class="mt-8 flex flex-col gap-10 md:grid md:grid-cols-2 md:gap-8 w-full max-w-5xl mx-auto">
          <div class="fade-up opacity-0 translate-y-10 w-full order-1 md:order-none">
            <p class="text-gray-600 leading-relaxed mb-8">${escapeHtml(contact.info)}</p>
            <div class="space-y-4 text-left mb-8">
              <div class="flex items-start gap-4">
                <span class="text-primary font-semibold w-20 text-sm flex-shrink-0">${escapeHtml(commonText("telephoneLabel"))}</span>
                <span class="text-gray-700">${escapeHtml(company.phone)}</span>
              </div>
              <div class="flex items-start gap-4">
                <span class="text-primary font-semibold w-20 text-sm flex-shrink-0">${escapeHtml(contactText("addressLabel"))}</span>
                <span class="text-gray-700 whitespace-pre-line text-sm">${escapeHtml(company.location)}</span>
              </div>
              <div class="flex items-start gap-4">
                <span class="text-primary font-semibold w-20 text-sm flex-shrink-0">${escapeHtml(contactText("hoursLabel"))}</span>
                <span class="text-gray-700 text-sm">${escapeHtml(company.hours)}</span>
              </div>
            </div>
            <!-- 地図 -->
            <div class="rounded-2xl overflow-hidden shadow-sm border border-gray-200 w-full h-80">
              <iframe 
                src="${escapeHtml(company.mapEmbedUrl)}" 
                width="100%" 
                height="100%" 
                class="home-map-iframe" 
                loading="lazy"
              ></iframe>
            </div>
          </div>
          <div class="fade-up opacity-0 translate-y-10 bg-white rounded-2xl p-8 sm:p-10 md:p-8 shadow-sm border border-gray-200 w-full order-2 md:order-none home-contact-form-reveal">            <h3 class="text-2xl sm:text-2xl md:text-lg font-bold text-gray-800 mb-6">
              ${escapeHtml(contactText("formTitle"))}
            </h3>
            <form id="contact-form" class="space-y-6 md:space-y-4">
              <input type="hidden" name="_language" value="ja">
              <input type="hidden" name="_subject" value="${escapeHtml(commonText("contact"))}">

              <div>
                <label class="block text-base md:text-sm text-gray-600 mb-2 md:mb-1">
                  ${escapeHtml(contactText("companyName"))} <span class="text-red-400">*</span>
                </label>
                <input type="text" name="company" id="contact-company"
                  class="w-full border border-gray-300 rounded px-4 py-3.5 md:py-2 text-base md:text-sm focus:outline-none focus:border-primary"
                  placeholder="${escapeHtml(contactText("companyPlaceholder"))}" required>
              </div>
              <div>
                <label class="block text-base md:text-sm text-gray-600 mb-2 md:mb-1">
                  ${escapeHtml(contactText("name"))} <span class="text-red-400">*</span>
                </label>
                <input type="text" name="name" id="name"
                  class="w-full border border-gray-300 rounded px-4 py-3.5 md:py-2 text-base md:text-sm focus:outline-none focus:border-primary"
                  placeholder="${escapeHtml(contactText("namePlaceholder"))}" required>
              </div>
              <div>
                <label class="block text-base md:text-sm text-gray-600 mb-2 md:mb-1">
                  ${escapeHtml(commonText("email"))} <span class="text-red-400">*</span>
                </label>
                <input type="email" name="email" id="email"
                  class="w-full border border-gray-300 rounded px-4 py-3.5 md:py-2 text-base md:text-sm focus:outline-none focus:border-primary"
                  placeholder="${escapeHtml(contactText("emailPlaceholder"))}" required>
              </div>
              <div>
                <label class="block text-base md:text-sm text-gray-600 mb-2 md:mb-1">
                  ${escapeHtml(commonText("phone"))}
                </label>
                <input type="tel" name="phone" id="phone"
                  class="w-full border border-gray-300 rounded px-4 py-3.5 md:py-2 text-base md:text-sm focus:outline-none focus:border-primary"
                  placeholder="${escapeHtml(contactText("phonePlaceholder"))}">
              </div>
              <div>
                <label class="block text-base md:text-sm text-gray-600 mb-2 md:mb-1">
                  ${escapeHtml(contactText("message"))}
                </label>
                <textarea name="message" id="contact-message" rows="5"
                  class="w-full border border-gray-300 rounded px-4 py-3.5 md:py-2 text-base md:text-sm focus:outline-none focus:border-primary resize-none"
                  placeholder="${escapeHtml(contactText("messagePlaceholder"))}"></textarea>
              </div>
              <div class="pt-2">
                <label class="inline-flex items-start gap-2 text-base md:text-sm text-gray-700">
                  <input
                    type="checkbox"
                    id="privacy-consent"
                    name="privacyConsent"
                    value="agreed"
                    class="mt-1 h-5 w-5 md:h-4 md:w-4 rounded border-gray-300 text-primary"
                    required
                  >
                  <span>
                    ${escapeHtml(contactText("consent")).split("{privacy}").join(`<span class="text-primary">${escapeHtml(commonText("privacy"))}</span>`)}
                  </span>
                </label>
              </div>
              <button type="submit"
                class="btn-primary w-full justify-center text-base md:text-sm py-3.5 md:py-2">
                ${escapeHtml(contactText("submit"))}
              </button>
            </form>
            <div id="form-status" class="mt-4 text-sm hidden"></div>
          </div>
        </div>
      </div>
    </section>
  `;
}
