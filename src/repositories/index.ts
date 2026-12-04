import { publicUrl } from "../config/site.ts";
import { LocalCompanyRepository } from "./localCompanyRepository.ts";
import type { CompanyRepository } from "./companyRepository.ts";

// 统一创建当前使用的数据访问实现。未来接入 API 时在这里替换实现即可。
// BASE_URL 由 Vite 提供，确保本地及 GitHub Pages 子路径下都能正确读取 JSON。
export const companyRepository: CompanyRepository =
  new LocalCompanyRepository(publicUrl("data/company.json"));
