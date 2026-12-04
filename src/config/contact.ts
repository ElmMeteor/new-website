/** 联系表单的公司后端接口及交互配置。仅保存公开配置，不保存密钥。 */
export const contactConfig = {
  // 默认未启用：正式接口由接手者实现并验证后，填写站点内相对路径，例如 "api/contact"。
  // 不绑定域名、后端语言或个人账号；null 时禁止发送。
  endpoint: null as string | null,
  // 保持原有错误提示及发送结果的可见时间（毫秒）。
  validationNoticeMs: 3000,
  resultNoticeMs: 5000,
} as const;

// 表单控件 ID 与字段名统一定义；DOM 字段和 HTTP 请求模型由各自模块管理。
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

