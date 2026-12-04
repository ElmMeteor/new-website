import { contactText } from "../../data.home.ts";

/** 绑定联系表单事件，保留现有输入验证、发送接口及反馈逻辑。
 * 业务验证与外部服务的进一步拆分将在后续阶段处理。
 */
export function initContactFormHandler(): void {
  setTimeout(() => {
    const form = document.getElementById("contact-form");
    if (!form) return;

    // 类型断言：明确当前 DOM 元素为 HTML 表单。
    const formElement = form as HTMLFormElement;

    formElement.addEventListener("submit", async function (event) {
      event.preventDefault();

      const statusDiv = document.getElementById("form-status");
      const submitBtn = formElement.querySelector('button[type="submit"]');
      const originalText = submitBtn?.textContent || contactText("submit");

      // ========== 取得输入值 ==========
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

      // ========== 1. 检查必填项 ==========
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

      // ========== 2. 检查邮箱格式 ==========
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

      // ========== 3. 检查日本手机或固定电话号码格式 ==========
      // 日本电话号码格式：0XX-XXXX-XXXX 或 0XXXXXXXXXX。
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

      // ========== 4. 检查是否同意隐私政策 ==========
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

      // 更新发送中的状态提示。
      if (statusDiv) {
        statusDiv.classList.remove("hidden");
        statusDiv.textContent = contactText("sending");
        statusDiv.className = "mt-4 text-sm text-blue-600";
      }
      if (submitBtn) submitBtn.textContent = contactText("sending");

      // 取得表单数据，保持原有 Formspree 请求参数。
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
