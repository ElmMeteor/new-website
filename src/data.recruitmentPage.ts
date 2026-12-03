import { commonText } from "./data/common.ts";
import { getCompanyOverview } from "./data/companyView.ts";
import type { RecruitmentPageData } from "./types/siteData";

export function getRecruitmentPageData(): RecruitmentPageData {
  const company = getCompanyOverview();
  return {
  title: commonText("recruit"),
  noticeTitle: "令和８年度 システムエンジニア・プログラマー募集中",
  noticeLines: [
    "弊社にご関心をお寄せいただき、まことにありがとうございます。",
    "現在、システムエンジニア・プログラマーを募集しています。",
    "募集要項をご確認のうえ、応募書類をご送付ください。採用者が決まり次第、募集を終了します。",
  ],
  rows: [
    {
      label: "職種",
      values: ["システムエンジニア、プログラマー（SE、PG)"],
    },
    {
      label: "業務内容",
      values: ["ソフトウェア開発（C/C++/C#、Java、Oracle、.NET、Python、PHP）"],
    },
    {
      label: "雇用形態",
      values: ["正社員、または契約社員"],
    },
    {
      label: "資格",
      values: [
        "学歴不問。実務経験１年以上とします。",
        "38歳までの上記業務経験者",
      ],
    },
    {
      label: "給与",
      values: ["経験を考慮し、当社規定により決定します。"],
    },
    {
      label: "福利厚生",
      values: ["雇用保険、労災保険、健康保険、厚生年金"],
    },
    {
      label: "勤務地",
      values: [
        "主に福岡市内、北九州市内となります。",
        "※プロジェクトにより異なる場合があります。",
      ],
    },
    {
      label: "就業時間",
      values: ["９：００～１８：００"],
    },
    {
      label: "休日",
      values: [
        "土日祝日、創業記念日、年末年始、夏期休暇、慶弔他",
        "（有休を除き年間休日数１２０日以上）",
      ],
    },
    {
      label: "保険等",
      values: [
        "雇用・労災・健康保険、厚生年金",
        "（契約社員はご相談の上、検討させていただきます）",
      ],
    },
    {
      label: "応募書類",
      values: ["通年（履歴書、職務経歴書）一式"],
    },
    {
      label: "試験",
      values: ["面接試験"],
    },
    {
      label: "応募方法",
      values: [
        "書類ー式を連絡先宛に郵送ください",
        "書類選考後、面接日および場所は追って連絡します。",
      ],
    },
    {
      label: "連絡先",
      values: ["TEL " + company.phone],
    },
    {
      label: "担当者",
      values: [company.recruitmentPerson],
    },
    {
      label: "E-Mail",
      values: [company.recruitmentEmail],
    },
  ],
  inquiryLabel: commonText("contact"),
  };
}
