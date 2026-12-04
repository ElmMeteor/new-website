import { getFooterColumns } from "../router/navigation.ts";
import type { NavigationLink } from "../router/navigation.ts";
import { commonText, interpolateText } from "../data/common.ts";
import { getCompanyOverview } from "../data/companyView.ts";
import { escapeHtml } from "../utils/escapeHtml.ts";
// src/components/footer.ts
import { CONTENT_SHELL_CLASS } from "../utils/page.ts";

function renderFooterLinks(links: NavigationLink[]): string {
  return `<ul class="space-y-2">${links
    .map(
      (link) =>
        `<li><a href="${link.href}" class="text-gray-500 hover:text-primary transition-colors text-sm">${escapeHtml(link.label)}</a></li>`,
    )
    .join("")}</ul>`;
}

export function renderFooter(): string {
  const [service, company, recruit, contact, information] = getFooterColumns();
  const companyInfo = getCompanyOverview();

  return `
<footer class="bg-gray-800 text-white pt-16 pb-8">
  <div class="${CONTENT_SHELL_CLASS}">
    <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-8 mb-12">
      <div class="sm:col-span-2 md:col-span-1">
        <p class="text-white font-bold text-sm mb-1">${escapeHtml(companyInfo.brand)}</p>
        <p class="text-gray-400 text-xs mb-4">${escapeHtml(companyInfo.spacedName)}</p>
      </div>
      <div>
        <h3 class="text-white font-semibold text-sm mb-4 tracking-wide">${escapeHtml(service.title)}</h3>
        ${renderFooterLinks(service.links)}
      </div>
      <div>
        <h3 class="text-white font-semibold text-sm mb-4 tracking-wide">${escapeHtml(company.title)}</h3>
        ${renderFooterLinks(company.links)}
        <h3 class="text-white font-semibold text-sm mt-6 mb-4 tracking-wide">${escapeHtml(recruit.title)}</h3>
        ${renderFooterLinks(recruit.links)}
      </div>
      <div>
        <h3 class="text-white font-semibold text-sm mb-4 tracking-wide">${escapeHtml(contact.title)}</h3>
        ${renderFooterLinks(contact.links)}
      </div>
      <div>
        <h3 class="text-white font-semibold text-sm mb-4 tracking-wide">${escapeHtml(information.title)}</h3>
        ${renderFooterLinks(information.links)}
      </div>
    </div>
    <div class="border-t border-gray-700 pt-6 text-center">
      <p class="text-gray-500 text-xs">${escapeHtml(interpolateText(commonText("copyright"), { year: companyInfo.copyrightStartYear, company: companyInfo.name }))}</p>
    </div>
  </div>
</footer>
  `;
}
