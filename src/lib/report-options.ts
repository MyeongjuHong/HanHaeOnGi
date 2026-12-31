/** 신고·문의 화면과 서버가 함께 쓰는 값 */
export const REPORT_KINDS = ["신고", "문의"] as const;
export type ReportKind = (typeof REPORT_KINDS)[number];
export const REPORT_MAX = 500;
