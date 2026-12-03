import { LocalCompanyRepository } from "./localCompanyRepository.ts";
import type { CompanyRepository } from "./companyRepository.ts";

// Replace only this binding with an API implementation in the future.
export const companyRepository: CompanyRepository =
  new LocalCompanyRepository(import.meta.env.BASE_URL + "data/company.json");
