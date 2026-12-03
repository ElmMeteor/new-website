import bootstrapText from "./data/bootstrap.json";
import "./style.css";
import { initializeContent } from "./data/content.ts";
import { initializeCompanyData } from "./data/company.ts";
import { getCompanyOverview } from "./data/companyView.ts";
import { companyRepository } from "./repositories/index.ts";
import { renderHomePage } from "./pages/home";
import { renderSystemDevelopmentPage } from "./pages/systemDevelopment";
import { renderRecruitmentPage } from "./pages/recruitment";
import { renderItDxSupportPage } from "./pages/itDxSupport";
import { renderInternationalTradePage } from "./pages/internationalTrade";
import { renderRecyclingBusinessPage } from "./pages/recyclingBusiness";
import { renderPrivacyPolicyPage } from "./pages/privacyPolicy";

const app = document.querySelector<HTMLDivElement>("#app")!;
let cleanupCurrentPage: (() => void) | null = null;

function scrollToHashTarget(hash: string): void {
  const targetId = hash.replace("#", "").trim();

  // Wait until the new page DOM is mounted, then align to the hash anchor.
  window.requestAnimationFrame(() => {
    if (!targetId) {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
      return;
    }

    const targetElement = document.getElementById(targetId);
    if (targetElement) {
      targetElement.scrollIntoView({ block: "start", behavior: "auto" });
      return;
    }

    // Fallback for unknown hashes: keep users at top instead of jumping to bottom.
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  });
}

// ルーティング制御
function renderPage() {
  cleanupCurrentPage?.();
  cleanupCurrentPage = null;

  const hash = window.location.hash;

  if (hash === "#system-development") {
    cleanupCurrentPage = renderSystemDevelopmentPage();
  } else if (hash === "#it-dx-support") {
    cleanupCurrentPage = renderItDxSupportPage();
  } else if (hash === "#international-trade") {
    cleanupCurrentPage = renderInternationalTradePage();
  } else if (hash === "#recycling-business") {
    cleanupCurrentPage = renderRecyclingBusinessPage();
  } else if (hash === "#recruitment") {
    cleanupCurrentPage = renderRecruitmentPage();
  } else if (hash === "#privacy-policy") {
    cleanupCurrentPage = renderPrivacyPolicyPage();
  } else {
    cleanupCurrentPage = renderHomePage(app);
  }

  scrollToHashTarget(hash);
}

// Load the current company snapshot before rendering any route.
async function start(): Promise<void> {
  // 加载失败时也需要显示提示，因此启动文案随程序打包，不依赖远程 JSON。
  app.textContent = bootstrapText.loading.ja;
  try {
    await Promise.all([
      initializeCompanyData(companyRepository),
      initializeContent(import.meta.env.BASE_URL),
    ]);
    document.title = getCompanyOverview().spacedName;
    renderPage();
    window.addEventListener("hashchange", renderPage);
  } catch (error) {
    console.error("Company initialization failed", error);
    const message = document.createElement("p");
    message.setAttribute("role", "alert");
    message.textContent = bootstrapText.failure.ja;
    const retry = document.createElement("button");
    retry.type = "button";
    retry.textContent = bootstrapText.retry.ja;
    retry.addEventListener("click", () => window.location.reload());
    app.replaceChildren(message, retry);
  }
}

void start();
