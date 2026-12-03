import type { CompanyData } from "../types/company.ts";
import { parseCompanyData } from "../validators/companyData.ts";
import type { CompanyRepository } from "./companyRepository.ts";

/** Public JSON; no database, credentials or server-side dependency required. */
export class LocalCompanyRepository implements CompanyRepository {
  private readonly url: string;

  constructor(url: string) {
    this.url = url;
  }

  async getCompany(): Promise<CompanyData> {
    const response = await fetch(this.url, { cache: "no-cache" });
    if (!response.ok) throw new Error("Company data request failed: " + response.status);
    return parseCompanyData(await response.json());
  }
}
