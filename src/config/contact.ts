/** 联系表单的第三方服务及交互配置。公开表单地址不是 API 密钥。 */
export const contactConfig = {
  endpoint: "https://formspree.io/f/xqegyzrb",
  // 保持原有错误提示及发送结果的可见时间（毫秒）。
  validationNoticeMs: 3000,
  resultNoticeMs: 5000,
} as const;

// 表单控件 ID 与提交字段名统一定义；name 必须保持原有 Formspree 契约。
export const contactFormIds = {
  form: "contact-form",
  status: "form-status",
} as const;

export const contactFields = {
  company: { id: "contact-company", name: "company" },
  name: { id: "name", name: "name" },
  email: { id: "email", name: "email" },
  phone: { id: "phone", name: "phone" },
  message: { id: "contact-message", name: "message" },
  privacyConsent: { id: "privacy-consent", name: "privacyConsent" },
} as const;

export const contactProviderFields = {
  language: "_language",
  subject: "_subject",
  next: "_next",
  consentValue: "agreed",
} as const;
