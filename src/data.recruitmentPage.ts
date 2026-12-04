import { commonText } from "./data/common.ts";
import { getCompanyOverview } from "./data/companyView.ts";
import { getLocalizedContent } from "./data/content.ts";
import type { RecruitmentDetailRow, RecruitmentPageData } from "./types/siteData";

// 招聘文案与显示标题统一从招聘 JSON 获取。
type RecruitmentContent = {
  // 招聘状态、公告段落、图片说明与招聘表格字段。
  noticeTitle: string;
  noticeLines: string[];
  imageAlt: string;
  statusEyebrow: string;
  statusTitle: string;
  requirementsEyebrow: string;
  requirementsTitle: string;
  contactPersonLabel: string;
  contactEmailLabel: string;
  rows: RecruitmentDetailRow[];
};

/** 取得当前语言的招聘原始展示资料。 */
export function getRecruitmentContent(): RecruitmentContent {
  return getLocalizedContent<RecruitmentContent>("recruitment");
}

// 联系人、电话、邮箱直接引用公司资料，不在招聘文件重复保存。
export function getRecruitmentPageData(): RecruitmentPageData {
  const company = getCompanyOverview();
  const content = getRecruitmentContent();
  return {
    title: commonText("recruit"),
    noticeTitle: content.noticeTitle,
    noticeLines: content.noticeLines,
    // 在招聘条件后追加公司联系方式，保证电话及邮箱变更能同步反映。
    rows: [
      ...content.rows,
      { label: company.labels.phone, values: [commonText("telephoneLabel") + " " + company.phone] },
      { label: content.contactPersonLabel, values: [company.recruitmentPerson] },
      { label: content.contactEmailLabel, values: [company.recruitmentEmail] },
    ],
    inquiryLabel: commonText("contact"),
  };
}
