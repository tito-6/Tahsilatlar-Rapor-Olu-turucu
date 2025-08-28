export interface FinancialRecord {
  'Müşteri Adı Soyadı': string;
  'Satış Personeli': string;
  'Aktivite No(14)': string;
  'Tarih': string;
  'Tahsilat Şekli': string;
  'Hesap Adı': string;
  'Alacak Tutarı(Σ:91,784.18)': string;
  'Alacak Dovizi': string;
  'Ödenen Tutar(Σ:753,339.00)': string;
  'Ödenen Döviz': string;
}

export type ProjectType = 'MSM' | 'MKM' | 'Diğer';

export interface NormalizedRecord {
  customerName: string;
  salesPerson: string;
  activityNo: string;
  date: Date;
  paymentMethod: string;
  accountName: string;
  receivableAmount: number | null;
  receivableCurrency: string;
  paidAmount: number | null;
  paidCurrency: string;
  project: ProjectType;
  usdAmount: number | null;
  isConverted: boolean;
  tcmbRate?: number; // TCMB rate used for conversion
  conversionSource: 'manual' | 'tcmb' | 'direct'; // Source of conversion
}

export interface DailyTotal {
  [dayIndex: number]: number;
}

export interface CustomerSummary {
  customerName: string;
  project: ProjectType;
  dailyTotals: DailyTotal;
  totalAmount: number;
}

export interface PivotResult {
  customers: CustomerSummary[];
  dailyTotals: DailyTotal;
  grandTotal: number;
  weekDates: Date[];
}

export interface WeekRange {
  monday: Date;
  sunday: Date;
}
