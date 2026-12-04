import { publicUrl } from "../config/site.ts";
import { LocalCompanyRepository } from "./localCompanyRepository.ts";
import type { CompanyRepository } from "./companyRepository.ts";

// 统一创建当前使用的数据访问实现。未来接入 API 时在这里替换实现即可。
// 资源根路径由实际部署位置决定，根目录及任意子目录均读取同一份 JSON。
export const companyRepository: CompanyRepository =
  new LocalCompanyRepository(publicUrl("data/company.json"));
