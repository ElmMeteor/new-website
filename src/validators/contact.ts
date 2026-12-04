import type { ContactInput, ContactValidationError } from "../types/contact.ts";

// 保留现有邮箱及日本电话号码的基础格式检查，不保证号码实际存在。
const emailPattern = /^[^\s@]+@([^\s@]+\.)+[^\s@]+$/;
const phonePattern = /^0\d{1,4}-\d{1,4}-\d{4}$|^0\d{9,10}$/;

/** 纯验证函数：按原有优先级返回首个问题，合法输入返回 undefined。 */
export function validateContact(input: ContactInput): ContactValidationError | undefined {
  // 去除首尾空白后检查必填项，避免只填写空格。
  if (!input.company.trim() || !input.name.trim() || !input.email.trim()) return "required";
  if (!emailPattern.test(input.email.trim())) return "invalidEmail";

  // 电话为选填，只有用户填写内容时才检查原有日本号码格式。
  const phone = input.phone.trim();
  if (phone && !phonePattern.test(phone)) return "invalidPhone";

  // 用户必须明确勾选隐私政策同意项才允许发送。
  if (!input.privacyConsent) return "consentRequired";
  return undefined;
}
