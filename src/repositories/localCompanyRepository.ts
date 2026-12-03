import type { CompanyData } from "../types/company.ts";
import { parseCompanyData } from "../validators/companyData.ts";
import type { CompanyRepository } from "./companyRepository.ts";

/** 本地 JSON 数据访问实现：通过 HTTP 读取公开文件，无需数据库或登录凭据。 */
export class LocalCompanyRepository implements CompanyRepository {
  // 保存 JSON 请求地址，构造之后不可重新赋值。
  private readonly url: string;

  // 由外部传入地址，避免在类中写死部署路径。
  constructor(url: string) {
    this.url = url;
  }

  /** 请求、检查并解析公司资料，失败时由调用方处理异常。 */
  async getCompany(): Promise<CompanyData> {
    // no-cache 要求浏览器重新验证缓存，便于读取更新后的资料。
    const response = await fetch(this.url, { cache: "no-cache" });
    // fetch 遇到 HTTP 404/500 不一定抛异常，因此显式检查状态。
    if (!response.ok) throw new Error("Company data request failed: " + response.status);
    // JSON 解析后进行运行时结构验证，再返回强类型数据。
    return parseCompanyData(await response.json());
  }
}
