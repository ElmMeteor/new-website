import { contactConfig } from "../config/contact.ts";
import { publicUrl } from "../config/site.ts";
import type { ContactResult, ContactService } from "../types/contact.ts";

/**
 * 解析公司后端接口路径。只允许站点内的普通相对路径，例如 api/contact.php；
 * 禁止绝对网址、协议相对地址、目录穿越、查询参数与片段，避免个人资料发往外部站点。
 * 未配置或配置无效时安全关闭发送，不影响其余网站页面。
 */
export function resolveContactEndpoint(endpoint: string | null): string | undefined {
  if (!endpoint || !/^(?:[a-zA-Z0-9_-]+(?:\.[a-zA-Z0-9_-]+)*\/)*[a-zA-Z0-9_-]+(?:\.[a-zA-Z0-9_-]+)*$/.test(endpoint)) return undefined;
  return publicUrl(endpoint);
}

/**
 * 正式 HTTP 发送服务。接口由公司维护，前端不依赖具体服务器技术。
 * request 参数仅供自动化测试注入受控的 HTTP 响应，不存在运行时演示服务。
 */
export function createContactService(
  endpoint: string | null = contactConfig.endpoint,
  request: typeof fetch = fetch,
): ContactService {
  const url = resolveContactEndpoint(endpoint);
  return {
    available: url !== undefined,
    async send(payload, signal): Promise<ContactResult> {
      // 即使绕过页面上的禁用按钮，也不能向未配置或非法地址发送资料。
      if (!url) return { kind: "unavailable" };

      let response: Response;
      try {
        response = await request(url, {
          method: "POST",
          headers: { Accept: "application/json", "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          // 禁止跨域请求及重定向，避免将客户资料提交到意外的服务器。
          mode: "same-origin",
          credentials: "same-origin",
          redirect: "error",
          cache: "no-store",
          signal,
        });
      } catch (error) {
        // 页面卸载取消交给控制器处理，不对已离开的页面显示失败。
        if (signal.aborted) throw error;
        return { kind: "networkError" };
      }

      // HTTP 错误不一定抛异常；HTML、空响应和业务失败均不得当成成功。
      if (!response.ok) return { kind: "failure" };
      try {
        const data: unknown = await response.json();
        if (data !== null && typeof data === "object" && !Array.isArray(data) &&
            "success" in data && data.success === true) return { kind: "success" };
      } catch (error) {
        if (signal.aborted) throw error;
        // 后端响应不符合 JSON 契约时使用本站统一失败提示。
      }
      return { kind: "failure" };
    },
  };
}

// 模块初始化不发送请求。正式接口配置完成后才启用同一份实现。
export const contactService = createContactService();
