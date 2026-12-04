/** 表单输入模型：验证逻辑只依赖此结构，不读取 DOM。 */
export interface ContactInput {
  // 公司、姓名及邮件必填；电话、咨询内容沿用原有可选规则。
  company: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  privacyConsent: boolean;
}

/** 验证返回文案键而非固定日语字符串，为下一阶段语言切换做好准备。 */
export type ContactValidationError = "required" | "invalidEmail" | "invalidPhone" | "consentRequired";

/** 发送结果：HTTP 拒绝与无法取得响应的网络异常分别处理。 */
export type ContactResult =
  | { kind: "success" }
  | { kind: "failure"; message?: string }
  | { kind: "networkError" };

/** 可替换的发送接口。页面不需要知道 Formspree 的地址或请求实现。 */
export interface ContactService {
  send(payload: FormData, signal: AbortSignal): Promise<ContactResult>;
}
