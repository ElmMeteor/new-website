import type { CompanyData } from "../types/company.ts";

export interface CompanyRepository {
  getCompany(): Promise<CompanyData>;
}
