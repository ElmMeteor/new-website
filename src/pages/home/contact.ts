import { routeId } from "../../router/routes.ts";
import { getCompanyOverview } from "../../data/companyView.ts";
import { escapeHtml } from "../../utils/escapeHtml.ts";
import { CONTENT_SHELL_CLASS, renderSectionHeading } from "../../utils/page.ts";
import { HOME_SECTION_CLASS } from "./shared.ts";
import { contact, contactText } from "../../data/contact.ts";
import { contactFields, contactFormIds, contactProviderFields } from "../../config/contact.ts";
import { getCurrentLanguage } from "../../i18n/language.ts";
import { commonText } from "../../data/common.ts";

/** 生成联系资料、地图与表单 HTML；不负责发送请求。 */
export function renderContactSection(): string {
  // 电话、地址、营业时间和地图 URL 均由公司资料提供。
  const company = getCompanyOverview();
  // 表单字段的 name/id 保持既有接口契约，提交逻辑由 contactForm.ts 绑定。
  // 可翻译文本由 contact.json 提供，字段契约统一来自 contact 配置。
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
            <!-- 地图：使用公司资料中已经验证的 Google Maps 地址。 -->
            <div class="rounded-2xl overflow-hidden shadow-sm border border-gray-200 w-full h-80">
              <iframe 
                src="${escapeHtml(company.mapEmbedUrl)}" 
                width="100%" 
                height="100%" 
                title="${escapeHtml(contactText("mapTitle"))}"
                class="home-map-iframe" 
                loading="lazy"
              ></iframe>
            </div>
          </div>
          <div class="fade-up opacity-0 translate-y-10 bg-white rounded-2xl p-8 sm:p-10 md:p-8 shadow-sm border border-gray-200 w-full order-2 md:order-none home-contact-form-reveal">            <h3 class="text-2xl sm:text-2xl md:text-lg font-bold text-gray-800 mb-6">
              ${escapeHtml(contactText("formTitle"))}
            </h3>
            <form id="${contactFormIds.form}" class="space-y-6 md:space-y-4">
              <input type="hidden" name="${contactProviderFields.language}" value="${getCurrentLanguage()}">
              <input type="hidden" name="${contactProviderFields.subject}" value="${escapeHtml(commonText("contact"))}">

              <div>
                <label for="${contactFields.company.id}" class="block text-base md:text-sm text-gray-600 mb-2 md:mb-1">
                  ${escapeHtml(contactText("companyName"))} <span class="text-red-400">*</span>
                </label>
                <input type="text" name="${contactFields.company.name}" id="${contactFields.company.id}"
                  class="w-full border border-gray-300 rounded px-4 py-3.5 md:py-2 text-base md:text-sm focus:outline-none focus:border-primary"
                  placeholder="${escapeHtml(contactText("companyPlaceholder"))}" required>
              </div>
              <div>
                <label for="${contactFields.name.id}" class="block text-base md:text-sm text-gray-600 mb-2 md:mb-1">
                  ${escapeHtml(contactText("name"))} <span class="text-red-400">*</span>
                </label>
                <input type="text" name="${contactFields.name.name}" id="${contactFields.name.id}"
                  class="w-full border border-gray-300 rounded px-4 py-3.5 md:py-2 text-base md:text-sm focus:outline-none focus:border-primary"
                  placeholder="${escapeHtml(contactText("namePlaceholder"))}" required>
              </div>
              <div>
                <label for="${contactFields.email.id}" class="block text-base md:text-sm text-gray-600 mb-2 md:mb-1">
                  ${escapeHtml(commonText("email"))} <span class="text-red-400">*</span>
                </label>
                <input type="email" name="${contactFields.email.name}" id="${contactFields.email.id}"
                  class="w-full border border-gray-300 rounded px-4 py-3.5 md:py-2 text-base md:text-sm focus:outline-none focus:border-primary"
                  placeholder="${escapeHtml(contactText("emailPlaceholder"))}" required>
              </div>
              <div>
                <label for="${contactFields.phone.id}" class="block text-base md:text-sm text-gray-600 mb-2 md:mb-1">
                  ${escapeHtml(commonText("phone"))}
                </label>
                <input type="tel" name="${contactFields.phone.name}" id="${contactFields.phone.id}"
                  class="w-full border border-gray-300 rounded px-4 py-3.5 md:py-2 text-base md:text-sm focus:outline-none focus:border-primary"
                  placeholder="${escapeHtml(contactText("phonePlaceholder"))}">
              </div>
              <div>
                <label for="${contactFields.message.id}" class="block text-base md:text-sm text-gray-600 mb-2 md:mb-1">
                  ${escapeHtml(contactText("message"))}
                </label>
                <textarea name="${contactFields.message.name}" id="${contactFields.message.id}" rows="5"
                  class="w-full border border-gray-300 rounded px-4 py-3.5 md:py-2 text-base md:text-sm focus:outline-none focus:border-primary resize-none"
                  placeholder="${escapeHtml(contactText("messagePlaceholder"))}"></textarea>
              </div>
              <div class="pt-2">
                <label class="inline-flex items-start gap-2 text-base md:text-sm text-gray-700">
                  <input
                    type="checkbox"
                    id="${contactFields.privacyConsent.id}"
                    name="${contactFields.privacyConsent.name}"
                    value="${contactProviderFields.consentValue}"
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
            <div id="${contactFormIds.status}" role="status" aria-live="polite" class="mt-4 text-sm hidden"></div>
          </div>
        </div>
      </div>
    </section>
  `;
}
