import records from './store-audit.json';

export type Grade = 'A' | 'B' | 'C' | 'N';
export type AuditItem = { ko: string; name: string; price: string; grade: Grade; section?: string; description?: string; sourceUrl?: string; originalTextChecked?: boolean; referencePrice?: string; representative?: string };
export type StoreAudit = {
  reviewedAt: string; verifiedAt: string | null; overallGrade: Grade; userNaverVerified?: boolean;
  corrections: { ko?: string; address?: string; description?: string };
  photo: { show: boolean; grade: Grade; confirmed: boolean; label: string; url: string; sourceUrl: string; networkStatus: string };
  schedule: { days: string[]; grade: Grade; closed: string; breakTime: string; lastOrder: string; reference: string; notice: string };
  menu: AuditItem[]; menuGrade: Grade; menuNote: string; priceDate: string;
  products: AuditItem[];
  recommendations: (AuditItem & { reason: string })[];
  addressGrade: Grade; notes: string[];
  sources: { url: string; label: string; grade: Grade; scope: string; reviewedAt: string }[];
  pending: string[];
};
export const storeAudit = records as Record<string, StoreAudit>;
export const gradeText: Record<Grade, string> = { A: '官方資料確認', B: '公開資料交叉確認', C: '尚未完成可靠核實', N: 'NAVER 地圖已核實（使用者）' };
