import { contactText } from "../../data.home.ts";

/** 绑定联系表单事件，保留现有输入验证、发送接口及反馈逻辑。
 * 业务验证与外部服务的进一步拆分将在后续阶段处理。
 */
export function initContactFormHandler(): void {
  // 原实现延迟绑定表单事件；其定时器与请求清理在第六阶段完善。
  setTimeout(() => {
    const form = document.getElementById("contact-form");
    if (!form) return;

    // 类型断言：明确当前 DOM 元素为 HTML 表单。
    const formElement = form as HTMLFormElement;

    // 阻止浏览器默认提交，改为异步发送，并在当前页面显示处理结果。
    formElement.addEventListener("submit", async function (event) {
      event.preventDefault();

      // 缓存状态提示节点及按钮原文字，完成后恢复。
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
      // 保留现有请求参数，避免更改第三方表单服务行为。
      formData.append("_next", "");

      try {
        // 请求第三方 Formspree 接口，发送 FormData，并要求返回 JSON。
        const response = await fetch("https://formspree.io/f/xqegyzrb", {
          method: "POST",
          body: formData,
          headers: {
            Accept: "application/json",
          },
        });

        // 成功时提示完成并清空输入；失败时显示服务返回的错误。
        if (response.ok) {
          if (statusDiv) {
            statusDiv.textContent = contactText("success");
            statusDiv.className = "mt-4 text-sm text-green-600";
          }
          formElement.reset();
        } else {
          // HTTP 错误与网络异常不同，优先采用服务端错误说明。
          const errorData = await response.json();
          if (statusDiv) {
            statusDiv.textContent =
              errorData.error || contactText("failure");
            statusDiv.className = "mt-4 text-sm text-red-600";
          }
        }
      // 无法完成请求或解析响应时，显示网络异常提示。
      } catch (error) {
        if (statusDiv) {
          statusDiv.textContent =
            contactText("networkError");
          statusDiv.className = "mt-4 text-sm text-red-600";
        }
      // 无论成功失败都恢复按钮文字，稍后隐藏状态消息。
      } finally {
        if (submitBtn) submitBtn.textContent = originalText;
        setTimeout(() => {
          if (statusDiv) statusDiv.classList.add("hidden");
        }, 5000);
      }
    });
  }, 100);
}
