import type { CompanyData } from "../types/company.ts";

/** 公司数据访问接口：页面不依赖 JSON 或 API 的具体实现。 */
export interface CompanyRepository {
  // 异步取得公司数据；Promise 表示等待读取操作完成。
  getCompany(): Promise<CompanyData>;
}
