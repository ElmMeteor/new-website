import type { CompanyData } from "../types/company.ts";
import type { CompanyRepository } from "../repositories/companyRepository.ts";

let company: CompanyData | undefined;

/** Load once before rendering; all pages use the same validated snapshot. */
export async function initializeCompanyData(repository: CompanyRepository): Promise<void> {
  company = await repository.getCompany();
}

export function getCompanyData(): CompanyData {
  if (!company) throw new Error("Company data has not been initialized");
  return company;
}
