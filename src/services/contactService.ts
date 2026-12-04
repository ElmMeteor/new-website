import { contactConfig, contactProviderFields } from "../config/contact.ts";
import type { ContactResult, ContactService } from "../types/contact.ts";

/** 读取第三方错误说明。响应可能不是 JSON，格式异常时使用本站的通用失败提示。 */
async function readErrorMessage(response: Response): Promise<string | undefined> {
  try {
    const data: unknown = await response.json();
    if (data && typeof data === "object" && "error" in data && typeof data.error === "string") {
      return data.error.trim() || undefined;
    }
  } catch {
    // HTTP 错误响应即使没有有效 JSON，也不应误判成网络断开。
  }
  return undefined;
}

/**
 * Formspree 发送实现。请求函数可注入，便于自动化测试模拟 HTTP 响应，
 * 不必向正式邮箱发送测试消息。
 */
export function createFormspreeService(
  endpoint: string = contactConfig.endpoint,
  request: typeof fetch = fetch,
): ContactService {
  return {
    async send(payload, signal): Promise<ContactResult> {
      // 沿用第三方表单原有参数；set 避免重复加入 _next。
      payload.set(contactProviderFields.next, "");
      try {
        // FormData 的 Content-Type 由浏览器自动生成，不能手动覆盖 multipart 边界。
        const response = await request(endpoint, {
          method: "POST",
          body: payload,
          headers: { Accept: "application/json" },
          signal,
        });
        if (response.ok) return { kind: "success" };

        // fetch 对 4xx/5xx 通常不抛异常，单独处理 HTTP 失败。
        const message = await readErrorMessage(response);
        return message ? { kind: "failure", message } : { kind: "failure" };
      } catch (error) {
        // 页面卸载导致的取消不是发送失败；交还控制器判断是否仍需更新 UI。
        if (signal.aborted) throw error;
        return { kind: "networkError" };
      }
    },
  };
}

// 默认实例只在用户提交时发起请求，模块加载不会连接第三方服务。
export const contactService = createFormspreeService();
