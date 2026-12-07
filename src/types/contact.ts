/** 表单输入模型：验证逻辑只依赖此结构，不读取 DOM。 */
export interface ContactInput {
  // 保留现有必填规则：公司、姓名及邮箱必填；电话和咨询内容选填。
  company: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  privacyConsent: boolean;
}

/** 验证返回文案键，而不是固定语言的字符串。 */
export type ContactValidationError = "required" | "invalidEmail" | "invalidPhone" | "consentRequired";

/** 公司后端的 JSON 请求契约；保留固定日语标识以兼容后端契约。 */
export interface ContactRequest extends ContactInput {
  language: "ja";
}

/** 后端必须显式报告业务成功；HTTP 2xx 本身不代表咨询已经被接收。 */
export type ContactApiResponse =
  | { success: true }
  | { success: false; errorCode?: string };

/** 页面只使用结果类型，不直接显示服务器返回的内部错误。 */
export type ContactResult =
  | { kind: "success" }
  | { kind: "failure" }
  | { kind: "networkError" }
  | { kind: "unavailable" };

/** 独立发送契约。未配置接口时 available 为 false，send 也不得发出请求。 */
export interface ContactService {
  readonly available: boolean;
  send(payload: ContactRequest, signal: AbortSignal): Promise<ContactResult>;
}
