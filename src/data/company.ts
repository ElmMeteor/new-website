import type { CompanyData } from "../types/company.ts";
import type { CompanyRepository } from "../repositories/companyRepository.ts";
import { parseCompanyData } from "../validators/companyData.ts";

// 保存已经加载的公司原始数据。
// 应用启动前尚未读取 JSON，因此初始值为 undefined。
let company: CompanyData | undefined;

/**
 * 初始化公司数据。
 * 通过统一的数据访问接口异步取得公司资料，并保存在内存中。
 * 当前实现从 JSON 文件读取；未来可替换为 API 实现。
 * 正常启动时由 main.ts 调用一次，各页面共用同一份数据。
 */
export async function initializeCompanyData(repository: CompanyRepository): Promise<void> {
  // 所有 Repository（包含将来 API 实现）返回的数据都必须经过验证，失败时保留旧快照。
  company = parseCompanyData(await repository.getCompany());
}

/**
 * 获取已经加载的公司原始数据。
 * 此函数不会再次读取 JSON，也不负责语言选择或显示格式转换。
 * 若初始化尚未完成，则抛出异常，防止页面使用未加载的数据。
 */
export function getCompanyData(): CompanyData {
  if (!company) throw new Error("Company data has not been initialized");
  return company;
}
