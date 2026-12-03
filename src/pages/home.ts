import { commonText, interpolateText } from "../data/common.ts";
import { getCompanyOverview } from "../data/companyView.ts";
import { escapeHtml } from "../utils/escapeHtml.ts";
import { renderHeader } from "../components/header";
import { renderFooter } from "../components/footer";
import {
  contact,
  hero,
  presidentMessage,
  vision,
  getWorks,
  getHomeContent,
  contactText,
} from "../data";
import {
  createScrollEffect,
  isMobileViewport,
  revealFadeUpElements,
  toggleHeaderScrolledState,
} from "../utils/scroll";
import { initHeaderMobileMenu } from "../utils/headerMenu";
import { CONTENT_SHELL_CLASS, renderSectionHeading } from "../utils/page.ts";

const BASE = import.meta.env.BASE_URL;

let cleanupHomeScrollEffect: (() => void) | null = null;
let cleanupHomeHeaderMenu: (() => void) | null = null;
let cleanupHomeAnchorNavigation: (() => void) | null = null;

const HOME_SECTION_CLASS = "py-16 md:py-24";

// 仅在程序中生成强调标签，JSON 保持纯文本。不同语言可调整占位符的位置。
function renderHighlight(line: string, keyword: string): string {
  return escapeHtml(line).split("{future}").join('<span class="koki-keyword">' + escapeHtml(keyword) + '</span>');
}

function renderHeroTitle(): string {
  const { hero, future } = getHomeContent();
  return `<span>${renderHighlight(hero.firstLine, future)}</span><span>${renderHighlight(hero.secondLine, future)}</span>`;
}

/* --- ヒーローセクション --- */
function renderHeroSection(): string {
  const company = getCompanyOverview();
  const renderImages = !isMobileViewport();

  return `
    <section id="hero" class="hero-section koki-hero bg-white relative overflow-hidden">
      <div class="koki-mobile-gold-flow" aria-hidden="true">
        <span class="koki-mobile-gold-curve koki-mobile-gold-curve-a"></span>
        <span class="koki-mobile-gold-curve koki-mobile-gold-curve-b"></span>
        <span class="koki-mobile-gold-curve koki-mobile-gold-curve-c"></span>
      </div>
      <div class="koki-hero-grid">
        <div class="hero-copy koki-hero-copy fade-up opacity-0 translate-y-10 home-hero-copy-reveal">
          <div class="hero-copy-panel">
            ${renderImages ? `<img src="${hero.logo}" alt="${escapeHtml(company.name)}" class="koki-hero-logo select-none home-hero-logo-img" draggable="false">` : ""}
            <div class="koki-mobile-wordmark" aria-label="${escapeHtml(company.brand)}">
              <span>${escapeHtml(company.brandParts[0])}</span>
              <small>${escapeHtml(company.brandParts[1])}</small>
            </div>
            <p class="koki-eyebrow">${escapeHtml(company.englishName)}</p>
            <h1 class="hero-text koki-hero-title">
              ${renderHeroTitle()}
            </h1>
            <div class="koki-accent-line"></div>
            <p class="koki-hero-slogan">${hero.slogan
                .split("\n")
                .map((line) => `<span class=\"block\">${escapeHtml(line)}</span>`)
                .join("")}</p>
          </div>
        </div>
        ${renderImages ? `
          <div class="koki-hero-media fade-up opacity-0 translate-y-10 home-hero-media-reveal">
            <img src="${hero.image}" alt="${escapeHtml(interpolateText(getHomeContent().hero.imageAlt, { name: company.nameLines.at(-1) ?? company.name }))}" class="hero-bg">
          </div>` : ""}
      </div>
    </section>
  `;
}

/* --- OUR VISION --- */
function renderAboutSection(): string {
  const renderImages = !isMobileViewport();

  return `
    <section id="about" class="koki-vision ${HOME_SECTION_CLASS}">
      <div class="${CONTENT_SHELL_CLASS} koki-vision-grid">
        ${renderImages ? `
          <div class="koki-vision-image fade-up opacity-0 translate-y-10">
            <img src="${vision.image}" alt="${escapeHtml(getHomeContent().vision.imageAlt)}">
          </div>` : ""}
        <div class="koki-vision-copy fade-up opacity-0 translate-y-10">
          <p class="koki-eyebrow">${escapeHtml(getHomeContent().vision.eyebrow)}</p>
          <h2>${escapeHtml(vision.title)}</h2>
          <div class="koki-vision-keywords">
            ${vision.keywords.map((word) => `<span>${escapeHtml(word)}</span>`).join("<i>×</i>")}
          </div>
          <blockquote>${escapeHtml(getHomeContent().vision.quotation)}</blockquote>
          <div class="koki-body-copy">
            ${vision.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("")}
          </div>
        </div>
      </div>
    </section>
  `;
}

/* --- 事業内容（詳細リスト） --- */
function renderWorksSection(): string {
  const renderImages = !isMobileViewport();

  return `
    <section id="works" class="koki-services ${HOME_SECTION_CLASS}">
      <div class="${CONTENT_SHELL_CLASS}">
        <div class="koki-section-intro fade-up opacity-0 translate-y-10">
          <p class="koki-eyebrow">${escapeHtml(getHomeContent().services.eyebrow)}</p>
          <h2>${escapeHtml(getHomeContent().services.heading)}</h2>
          <p>${escapeHtml(getHomeContent().services.introduction)}</p>
        </div>
        <div class="koki-service-grid home-works-list">
          ${getWorks()
            .map(
              (work) => `
            <article class="koki-service-card work-item opacity-0 translate-y-10">
                ${renderImages ? `
                  <div class="koki-service-image work-img">
                    <img src="${work.image}" alt="${escapeHtml(work.title)}" class="work-media-image">
                  </div>` : ""}
                <div class="koki-service-copy home-work-text-reveal">
                  <span>${escapeHtml(work.englishTitle ?? work.title)}</span>
                  <h3>${escapeHtml(work.title)}</h3>
                  ${work.lead ? `<h4>${escapeHtml(work.lead)}</h4>` : ""}
                  <p>${escapeHtml(work.description)}</p>
                  ${work.items ? `<ul>${work.items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>` : ""}
                </div>
            </article>
          `,
            )
            .join("")}
        </div>
      </div>
    </section>
  `;
}

/* --- 会社概要 --- */
function renderCompanyOverviewSection(): string {
  const company = getCompanyOverview();
  const { labels } = company;
  return `
    <section id="company" class="koki-company ${HOME_SECTION_CLASS}">
      <div class="${CONTENT_SHELL_CLASS} koki-company-grid">
        <div class="fade-up opacity-0 translate-y-10">
          <p class="koki-eyebrow">${escapeHtml(labels.eyebrow)}</p>
          <h2 class="koki-company-name">${company.nameLines.map((line) => `<span>${escapeHtml(line)}</span>`).join("")}</h2>
          <p class="koki-company-en">${escapeHtml(company.englishName)}</p>
        </div>
        <dl class="koki-company-list fade-up opacity-0 translate-y-10">
          <div><dt>${escapeHtml(labels.companyName)}</dt><dd>${escapeHtml(company.name)}</dd></div>
          <div><dt>${escapeHtml(labels.location)}</dt><dd class="break-keep">${escapeHtml(company.location)}</dd></div>
          <div><dt>${escapeHtml(labels.established)}</dt><dd>${escapeHtml(company.established)}</dd></div>
          <div><dt>${escapeHtml(labels.representative)}</dt><dd>${escapeHtml(company.ceo)}</dd></div>
          <div><dt>${escapeHtml(labels.capital)}</dt><dd>${escapeHtml(company.capital)}</dd></div>
          <div><dt>${escapeHtml(labels.phone)}</dt><dd>${escapeHtml(company.phone)}</dd></div>
          <div><dt>${escapeHtml(labels.email)}</dt><dd>${escapeHtml(company.email)}</dd></div>
          <div><dt>${escapeHtml(labels.services)}</dt><dd class="break-keep text-balance">${company.services.map(escapeHtml).join("、<wbr>")}</dd></div>
          <div>
            <dt>${escapeHtml(labels.partner)}</dt>
            <dd>${escapeHtml(company.partnerCompany)}<br>${escapeHtml(company.partnerWebsite)}</dd>
          </div>
        </dl>
      </div>
    </section>
  `;
}

/* --- 社長メッセージ --- */
function renderMessageSection(): string {
  return `
    <section id="message" data-eyebrow="${escapeHtml(getHomeContent().message.eyebrow)}" class="koki-message ${HOME_SECTION_CLASS}">
      <div class="${CONTENT_SHELL_CLASS} koki-message-inner">
        <div class="koki-message-heading fade-up opacity-0 translate-y-10">
          <p class="koki-eyebrow">${escapeHtml(getHomeContent().message.eyebrow)}</p>
          <p class="koki-section-jp">${escapeHtml(getHomeContent().message.heading)}</p>
          <h2><span>${renderHighlight(getHomeContent().message.firstLine, getHomeContent().future)}</span><span>${renderHighlight(getHomeContent().message.secondLine, getHomeContent().future)}</span></h2>
          <div class="koki-message-line" aria-hidden="true"></div>
        </div>
        <div data-company-name="${escapeHtml(getCompanyOverview().englishName)}" class="koki-message-copy koki-message-letter fade-up opacity-0 translate-y-10">
          ${presidentMessage.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("")}
          <p class="koki-message-signature">${escapeHtml(presidentMessage.signature)}</p>
        </div>
      </div>
    </section>`;
}

/* --- 採用導線 --- */
function renderRecruitSection(): string {
  const renderImages = !isMobileViewport();

  return `
    <section id="recruit" class="koki-recruit">
      <div class="koki-recruit-copy fade-up opacity-0 translate-y-10">
        <p class="koki-eyebrow">${escapeHtml(commonText("recruitEyebrow"))}</p>
        <h2><span>${renderHighlight(getHomeContent().recruit.firstLine, getHomeContent().future)}</span><span>${renderHighlight(getHomeContent().recruit.secondLine, getHomeContent().future)}</span></h2>
        <p>${escapeHtml(getHomeContent().recruit.description)}</p>
        <div class="koki-recruit-tags">${[getHomeContent().recruit.tags[0], getCompanyOverview().serviceNames.system, ...getHomeContent().recruit.tags.slice(1)].map(tag => `<span>${escapeHtml(tag)}</span>`).join("")}</div>
        <a href="${BASE}#recruitment" class="btn-primary">${escapeHtml(getHomeContent().recruit.link)}</a>
      </div>
      ${renderImages ? `<div class="koki-recruit-image"><img src="${BASE}assets/recruit-team.jpg" alt="${escapeHtml(getHomeContent().recruit.imageAlt)}"></div>` : ""}
    </section>
  `;
}

/* --- お問い合わせ --- */
function renderContactSection(): string {
  const company = getCompanyOverview();
  return `
    <section id="contact" class="${HOME_SECTION_CLASS} bg-gray-50">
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

function initHomeAnchorNavigation(): () => void {
  const anchors = Array.from(
    document.querySelectorAll<HTMLAnchorElement>("a[href*='#']"),
  );
  const listeners: Array<{ anchor: HTMLAnchorElement; handler: (event: MouseEvent) => void }> = [];

  anchors.forEach((anchor) => {
    const targetId = anchor.hash.replace("#", "").trim();
    const target = targetId ? document.getElementById(targetId) : null;
    if (!target) return;

    const handler = (event: MouseEvent) => {
      event.preventDefault();
      const header = document.getElementById("header");
      const headerHeight = header?.getBoundingClientRect().height ?? 0;
      const targetTop = target.getBoundingClientRect().top + window.scrollY;
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      window.history.pushState(null, "", `#${targetId}`);
      window.scrollTo({
        top: Math.max(0, targetTop - headerHeight - 12),
        behavior: reduceMotion ? "auto" : "smooth",
      });
    };

    anchor.addEventListener("click", handler);
    listeners.push({ anchor, handler });
  });

  return () => {
    listeners.forEach(({ anchor, handler }) => {
      anchor.removeEventListener("click", handler);
    });
  };
}

/* --- スクロールエフェクト初期化 --- */
function initHomeScrollEffects(): void {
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

  cleanupHomeScrollEffect = createScrollEffect(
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

// AJAXでフォームを送信（ページ遷移なし）
function initContactFormHandler(): void {
  setTimeout(() => {
    const form = document.getElementById("contact-form");
    if (!form) return;

    // 型アサーション: TypeScriptにフォーム要素であることを伝える
    const formElement = form as HTMLFormElement;

    formElement.addEventListener("submit", async function (event) {
      event.preventDefault();

      const statusDiv = document.getElementById("form-status");
      const submitBtn = formElement.querySelector('button[type="submit"]');
      const originalText = submitBtn?.textContent || contactText("submit");

      // ========== 入力値の取得 ==========
      const company =
        (
          document.getElementById("contact-company") as HTMLInputElement
        )?.value.trim() || "";
      const name =
        (document.getElementById("name") as HTMLInputElement)?.value.trim() ||
        "";
      const email =
        (document.getElementById("email") as HTMLInputElement)?.value.trim() ||
        "";
      const phone =
        (document.getElementById("phone") as HTMLInputElement)?.value.trim() ||
        "";
      const isPrivacyConsentChecked =
        (document.getElementById("privacy-consent") as HTMLInputElement)
          ?.checked || false;

      // ========== 1. 必須項目チェック ==========
      if (!company || !name || !email) {
        if (statusDiv) {
          statusDiv.classList.remove("hidden");
          statusDiv.textContent =
            contactText("required");
          statusDiv.className = "mt-4 text-sm text-red-600";
          setTimeout(() => statusDiv.classList.add("hidden"), 3000);
        }
        return;
      }

      // ========== 2. メール形式チェック ==========
      const emailRegex = /^[^\s@]+@([^\s@]+\.)+[^\s@]+$/;
      if (!emailRegex.test(email)) {
        if (statusDiv) {
          statusDiv.classList.remove("hidden");
          statusDiv.textContent =
            contactText("invalidEmail");
          statusDiv.className = "mt-4 text-sm text-red-600";
          setTimeout(() => statusDiv.classList.add("hidden"), 3000);
        }
        return;
      }

      // ========== 3. 電話番号形式チェック（日本の携帯/固定電話） ==========
      // 日本の電話形式: 0XX-XXXX-XXXX または 0XXXXXXXXXX
      const phoneRegex = /^0\d{1,4}-\d{1,4}-\d{4}$|^0\d{9,10}$/;
      if (phone && !phoneRegex.test(phone)) {
        if (statusDiv) {
          statusDiv.classList.remove("hidden");
          statusDiv.textContent =
            contactText("invalidPhone");
          statusDiv.className = "mt-4 text-sm text-red-600";
          setTimeout(() => statusDiv.classList.add("hidden"), 3000);
        }
        return;
      }

      // ========== 4. プライバシーポリシー同意確認 ==========
      if (!isPrivacyConsentChecked) {
        if (statusDiv) {
          statusDiv.classList.remove("hidden");
          statusDiv.textContent =
            contactText("consentRequired");
          statusDiv.className = "mt-4 text-sm text-red-600";
          setTimeout(() => statusDiv.classList.add("hidden"), 3000);
        }
        return;
      }

      // 送信中の表示
      if (statusDiv) {
        statusDiv.classList.remove("hidden");
        statusDiv.textContent = contactText("sending");
        statusDiv.className = "mt-4 text-sm text-blue-600";
      }
      if (submitBtn) submitBtn.textContent = contactText("sending");

      // フォームデータの取得
      const formData = new FormData(formElement);
      formData.append("_next", "");

      try {
        const response = await fetch("https://formspree.io/f/xqegyzrb", {
          method: "POST",
          body: formData,
          headers: {
            Accept: "application/json",
          },
        });

        if (response.ok) {
          if (statusDiv) {
            statusDiv.textContent = contactText("success");
            statusDiv.className = "mt-4 text-sm text-green-600";
          }
          formElement.reset();
        } else {
          const errorData = await response.json();
          if (statusDiv) {
            statusDiv.textContent =
              errorData.error || contactText("failure");
            statusDiv.className = "mt-4 text-sm text-red-600";
          }
        }
      } catch (error) {
        if (statusDiv) {
          statusDiv.textContent =
            contactText("networkError");
          statusDiv.className = "mt-4 text-sm text-red-600";
        }
      } finally {
        if (submitBtn) submitBtn.textContent = originalText;
        setTimeout(() => {
          if (statusDiv) statusDiv.classList.add("hidden");
        }, 5000);
      }
    });
  }, 100);
}

// renderHomePage 内で初期化
export function renderHomePage(app: HTMLDivElement): () => void {
  cleanupHomeScrollEffect?.();
  cleanupHomeScrollEffect = null;
  cleanupHomeHeaderMenu?.();
  cleanupHomeHeaderMenu = null;
  cleanupHomeAnchorNavigation?.();
  cleanupHomeAnchorNavigation = null;

  app.innerHTML = `
    ${renderHeader(true)}
    ${renderHeroSection()}
    ${renderWorksSection()}
    ${renderAboutSection()}
    ${renderMessageSection()}
    ${renderCompanyOverviewSection()}
    ${renderRecruitSection()}
    ${renderContactSection()}
    ${renderFooter()}
  `;

  initHomeScrollEffects();
  cleanupHomeHeaderMenu = initHeaderMobileMenu();
  cleanupHomeAnchorNavigation = initHomeAnchorNavigation();
  initContactFormHandler();

  return () => {
    cleanupHomeScrollEffect?.();
    cleanupHomeScrollEffect = null;
    cleanupHomeHeaderMenu?.();
    cleanupHomeHeaderMenu = null;
    cleanupHomeAnchorNavigation?.();
    cleanupHomeAnchorNavigation = null;
  };
}
