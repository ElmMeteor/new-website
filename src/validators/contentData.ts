/**
 * 业务文案的运行时结构契约。
 * 与 public/data 中的实际文案分离：这里只定义字段、类型、必填规则与占位符，
 * 不复制任何显示文本。新增字段时同时更新本契约及调用方。
 */
type Validator = (value: unknown, path: string) => void;
type Fields = Record<string, Validator>;

const languages = ["ja", "zh", "en"] as const;

/** 错误包含完整字段路径，不包含原始资料，便于维护者定位且避免泄露。 */
function invalid(path: string, reason: string): never {
  throw new Error("Invalid content: " + path + " (" + reason + ")");
}

/** JSON 对象与数组、null、标量明确区分。 */
function record(value: unknown, path: string): Record<string, unknown> {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return invalid(path, "expected object");
  }
  return value as Record<string, unknown>;
}

/**
 * 提取模板参数并检测残留的大括号；占位符仅允许当前模板实际提供的名称。
 * 返回排序后的名称列表，保留重复次数，允许不同语言调整语序。
 */
function parameters(value: string, path: string): string[] {
  const tokens = Array.from(value.matchAll(/\{([a-zA-Z][a-zA-Z0-9]*)\}/g), match => match[1]);
  if (/[{}]/.test(value.replace(/\{[a-zA-Z][a-zA-Z0-9]*\}/g, ""))) {
    invalid(path, "malformed placeholder");
  }
  return tokens.sort();
}

/**
 * 三语文本检查：要求三个非空字符串，拒绝拼错的语言键。
 * required 为必须出现的参数；optional 仅用于部分段落才使用参数的数组。
 * 各语言的参数集合和出现次数必须一致，翻译时可以改变排列顺序。
 */
function localized(required: readonly string[] = [], optional: readonly string[] = []): Validator {
  return (value, path) => {
    const entry = record(value, path);
    for (const key of Object.keys(entry)) {
      if (!languages.some(language => language === key)) invalid(path + "." + key, "unexpected language");
    }
    let expected: string | undefined;
    for (const language of languages) {
      const field = path + "." + language;
      const translation = entry[language];
      if (!Object.hasOwn(entry, language) || typeof translation !== "string" || !translation.trim()) {
        invalid(field, "expected non-empty translation");
      }
      const names = parameters(translation, field);
      for (const name of names) {
        if (!required.includes(name) && !optional.includes(name)) invalid(field, "unknown placeholder " + name);
      }
      for (const name of required) {
        if (!names.includes(name)) invalid(field, "missing placeholder " + name);
      }
      const signature = names.join(",");
      if (expected !== undefined && signature !== expected) invalid(field, "placeholder mismatch between languages");
      expected = signature;
    }
  };
}

const text = localized();
/** 生成一组普通文本字段，避免每个字段重复声明相同规则。 */
function texts<const K extends string>(...keys: K[]): Record<K, Validator> {
  return Object.fromEntries(keys.map(key => [key, text])) as Record<K, Validator>;
}

/** 必填对象、可选字段以及未知字段检查。拼写错误不应悄悄被忽略。 */
function object(required: Fields, optional: Fields = {}): Validator {
  return (value, path) => {
    const entry = record(value, path);
    for (const [key, validate] of Object.entries(required)) {
      if (!Object.hasOwn(entry, key)) invalid(path + "." + key, "missing required field");
      validate(entry[key], path + "." + key);
    }
    for (const key of Object.keys(entry)) {
      if (Object.hasOwn(required, key)) continue;
      if (!Object.hasOwn(optional, key)) invalid(path + "." + key, "unexpected field");
      optional[key](entry[key], path + "." + key);
    }
  };
}

/** 数组允许正常增减内容；只约束页面实际需要的最少条目数。 */
function list(item: Validator, minimum = 1): Validator {
  return (value, path) => {
    if (!Array.isArray(value) || value.length < minimum) invalid(path, "expected array with at least " + minimum + " item(s)");
    value.forEach((entry, index) => item(entry, path + "." + index));
  };
}

const boolean: Validator = (value, path) => {
  if (typeof value !== "boolean") invalid(path, "expected boolean");
};

/** 段落允许调整顺序和数量；关键引用不得从整组段落中消失。 */
function referencedParagraphs(parameter: string): Validator {
  const validate = list(localized([], [parameter]));
  return (value, path) => {
    validate(value, path);
    // 前一步已经检查数组及每个三语文本，因此可以安全读取日语参数。
    const paragraphs = value as { ja: string }[];
    if (!paragraphs.some(entry => parameters(entry.ja, path).includes(parameter))) {
      invalid(path, "missing paragraph reference " + parameter);
    }
  };
}

// 公共文本及联系表单的字段键同时用于编译期访问限制与运行时检查。
const commonFields = {
  ...texts("home", "company", "recruit", "contact", "privacy", "message", "menuOpen", "mobileNav",
    "serviceEyebrow", "recruitEyebrow", "contactEyebrow", "informationEyebrow", "ourService", "consultation",
    "phone", "address", "email", "telephoneLabel", "systemEyebrow", "globalEyebrow", "recyclingEyebrow",
    "languageLabel", "languageBusy", "languageFailure", "systemImageAlt", "dxImageAlt", "recruitImageAlt"),
  copyright: localized(["year", "company"]),
};
const contactFields = {
  ...texts("info", "subtitle", "addressLabel", "hoursLabel", "formTitle", "companyName", "name",
    "companyPlaceholder", "namePlaceholder", "emailPlaceholder", "phonePlaceholder", "message",
    "messagePlaceholder", "submit", "required", "invalidEmail", "invalidPhone", "consentRequired",
    "sending", "success", "failure", "networkError", "unavailable", "mapTitle"),
  consent: localized(["privacy"]),
};
export type CommonText = keyof typeof commonFields;
export type ContactText = keyof typeof contactFields;

// 每个业务文件只在这里注册一次；启动加载列表由同一注册表取得。
const schemas = {
  system: object({
    title: text,
    vision: list(text, 2), // 首段用于首屏，剩余段落用于结尾。
    services: list(object({ title: text, content: list(text) })),
    presentation: object(texts("heroLead", "servicesHeading", "strengthEyebrow", "strengthHeading")),
  }),
  internationalTrade: object({
    ...texts("title", "lead", "sourcingDescription", "closingTitle"),
    consultingParagraphs: list(text),
    presentation: object(texts("imageAlt", "wholesaleTitle", "consultingTitle", "servicesHeading", "approachEyebrow")),
  }),
  itDxSupport: object({
    ...texts("englishTitle", "lead", "introduction", "closing"),
    services: list(object(texts("title", "description"))),
    presentation: object(texts("supportEyebrow", "servicesHeading", "closingHeading")),
  }),
  recyclingBusiness: object({
    ...texts("title", "mainTitle", "closingTitle"),
    leadLines: list(text, 2),
    sections: list(object({ title: text, paragraphs: list(text) })),
    closingParagraphs: list(text),
    presentation: object(texts("imageAlt")),
  }),
  common: object(commonFields),
  home: object({
    hero: object({ ...texts("firstLine", "imageAlt"), secondLine: localized(["future"]), slogan: localized(["company"]) }),
    future: text,
    vision: object({
      ...texts("title", "eyebrow", "imageAlt", "quotation"),
      keywords: list(text),
      paragraphs: referencedParagraphs("quotation"),
    }),
    message: object({
      ...texts("eyebrow", "heading", "firstLine"),
      secondLine: localized(["future"]),
      signature: localized(["role", "ceo"]),
      paragraphs: referencedParagraphs("company"),
    }),
    services: object({
      ...texts("eyebrow", "heading", "introduction"),
      system: object({ description: text, items: list(text) }),
      dx: object(texts("description")),
      international: object(texts("description")),
      recycling: object({ ...texts("lead", "description"), items: list(text) }),
    }),
    recruit: object({
      firstLine: localized(["future"]),
      ...texts("secondLine", "description", "link"),
      tags: list(text), // 首页会取 tags[0]，必须至少有一个标签。
    }),
  }),
  contact: object(contactFields),
  recruitment: object({
    ...texts("noticeTitle", "statusEyebrow", "statusTitle", "requirementsEyebrow",
      "requirementsTitle", "contactPersonLabel", "contactEmailLabel"),
    noticeLines: list(text, 2),
    rows: list(object({ label: text, values: list(text) })),
  }),
  privacyPolicy: object({
    ...texts("eyebrow", "lead", "imageAlt", "policyEyebrow", "policyHeading"),
    description: localized(["company"]),
    // 部分政策段落有列表或公司联系资料，其余段落不要求这些可选字段。
    sections: list(object(texts("title", "body"), { items: list(text), showContact: boolean })),
  }),
} satisfies Record<string, Validator>;

export type ContentFile = keyof typeof schemas;
export const contentFiles: readonly ContentFile[] = Object.freeze(Object.keys(schemas) as ContentFile[]);

/** 按文件名执行完整结构契约，数据通过验证前不得进入缓存。 */
export function validateContentFile(file: ContentFile, value: unknown): void {
  schemas[file](value, file);
}
