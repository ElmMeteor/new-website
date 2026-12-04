import type { CompanyData } from "../types/company.ts";
import { parseCompanyData } from "../validators/companyData.ts";
import type { CompanyRepository } from "./companyRepository.ts";
import { readJson } from "../data/readJson.ts";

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
    // 公司与业务文案共用网络、HTTP 及 JSON 解析错误处理。
    return parseCompanyData(await readJson(this.url, "company.json"));
  }
}
