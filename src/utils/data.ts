import { 
  FinancialRecord, 
  NormalizedRecord, 
  ProjectType, 
  PivotResult, 
  CustomerSummary,
  WeekRange
} from '@/types';
import { parse, format, startOfWeek, endOfWeek, addDays, isWithinInterval } from 'date-fns';
import { tr } from 'date-fns/locale';

/**
 * Parse a Turkish formatted date string (DD/MM/YYYY) to a Date object
 */
export const parseDate = (dateStr: string): Date => {
  try {
    return parse(dateStr, 'dd/MM/yyyy', new Date());
  } catch (e) {
    console.error('Error parsing date:', dateStr, e);
    return new Date();
  }
};

/**
 * Format a date to Turkish format (DD/MM/YYYY)
 */
export const formatDate = (date: Date): string => {
  return format(date, 'dd/MM/yyyy', { locale: tr });
};

/**
 * Determine project type based on account name
 */
export const mapProject = (hesapAdi: string | undefined | null): ProjectType => {
  if (!hesapAdi) return 'Diğer';
  
  const accountName = hesapAdi.toUpperCase();
  
  if (accountName.includes('KAPAKLI')) {
    return 'MSM';
  } else if (accountName.includes('KUYUM')) {
    return 'MKM';
  }
  
  return 'Diğer';
};

/**
 * Parse a number from a string, handling Turkish formatting
 */
export const parseNumber = (numStr: string | null | undefined): number | null => {
  if (!numStr || numStr.trim() === '') return null;
  
  // Remove any commas and spaces
  const cleanedStr = numStr.replace(/,/g, '.').replace(/\s/g, '');
  const num = parseFloat(cleanedStr);
  
  return isNaN(num) ? null : num;
};

/**
 * Convert a record to USD amount based on the currency rules
 */
export const toUSD = (row: NormalizedRecord, manualRate?: number, tcmbRate?: number): { 
  amount: number | null; 
  isConverted: boolean; 
  conversionSource: 'manual' | 'tcmb' | 'direct';
  rateUsed?: number;
} => {
  if (row.receivableCurrency === 'USD' && row.receivableAmount !== null) {
    return { 
      amount: row.receivableAmount, 
      isConverted: false, 
      conversionSource: 'direct'
    };
  } else if (row.paidCurrency === 'USD' && row.paidAmount !== null) {
    return { 
      amount: row.paidAmount, 
      isConverted: false, 
      conversionSource: 'direct'
    };
  } else if (row.paidCurrency === 'TL' && row.paidAmount !== null) {
    // First try TCMB rate, then manual rate
    if (tcmbRate) {
      return {
        amount: row.paidAmount / tcmbRate,
        isConverted: true,
        conversionSource: 'tcmb',
        rateUsed: tcmbRate
      };
    } else if (manualRate) {
      return {
        amount: row.paidAmount / manualRate,
        isConverted: true,
        conversionSource: 'manual',
        rateUsed: manualRate
      };
    }
  }
  
  return { 
    amount: null, 
    isConverted: false, 
    conversionSource: 'direct'
  };
};

/**
 * Normalize a financial record to standardized format
 */
export const normalizeRecord = (record: FinancialRecord, manualRate?: number, tcmbRates?: Map<string, number>): NormalizedRecord => {
  try {
    const project = mapProject(record['Hesap Adı']);
    const date = parseDate(record['Tarih']);
    
    const normalized: NormalizedRecord = {
      customerName: record['Müşteri Adı Soyadı'] || '',
      salesPerson: record['Satış Personeli'] || '',
      activityNo: record['Aktivite No(14)'] || '',
      date,
      paymentMethod: record['Tahsilat Şekli'] || '',
      accountName: record['Hesap Adı'] || '',
      receivableAmount: parseNumber(record['Alacak Tutarı(Σ:91,784.18)']),
      receivableCurrency: record['Alacak Dovizi'] || '',
      paidAmount: parseNumber(record['Ödenen Tutar(Σ:753,339.00)']),
      paidCurrency: record['Ödenen Döviz'] || '',
      project,
      usdAmount: null,
      isConverted: false,
      conversionSource: 'direct'
    };
    
    // Get TCMB rate for this date if available
    const dateKey = format(date, 'yyyy-MM-dd');
    const tcmbRate = tcmbRates?.get(dateKey);
    
    // Calculate USD amount
    const conversion = toUSD(normalized, manualRate, tcmbRate);
    normalized.usdAmount = conversion.amount;
    normalized.isConverted = conversion.isConverted;
    normalized.conversionSource = conversion.conversionSource;
    normalized.tcmbRate = conversion.rateUsed;
    
    return normalized;
  } catch (error) {
    console.error('Error normalizing record:', record, error);
    // Return a minimal normalized record to prevent app crash
    return {
      customerName: '',
      salesPerson: '',
      activityNo: '',
      date: new Date(),
      paymentMethod: '',
      accountName: '',
      receivableAmount: null,
      receivableCurrency: '',
      paidAmount: null,
      paidCurrency: '',
      project: 'Diğer',
      usdAmount: null,
      isConverted: false,
      conversionSource: 'direct'
    };
  }
};

/**
 * Detect week range (Monday-Sunday) from a list of records
 */
export const detectWeekRange = (records: NormalizedRecord[]): WeekRange => {
  if (!records.length) {
    const today = new Date();
    const monday = startOfWeek(today, { weekStartsOn: 1 });
    const sunday = endOfWeek(today, { weekStartsOn: 1 });
    return { monday, sunday };
  }
  
  // Find min and max dates in the records
  const dates = records.map(r => r.date).filter(Boolean);
  const minDate = new Date(Math.min(...dates.map(d => d.getTime())));
  
  // Get the Monday of that week
  const monday = startOfWeek(minDate, { weekStartsOn: 1 });
  const sunday = endOfWeek(monday, { weekStartsOn: 1 });
  
  return { monday, sunday };
};

/**
 * Generate an array of 7 dates (Monday-Sunday) for a given week
 */
export const getWeekDates = (monday: Date): Date[] => {
  const dates: Date[] = [];
  for (let i = 0; i < 7; i++) {
    dates.push(addDays(monday, i));
  }
  return dates;
};

/**
 * Get day of week index (0 = Monday, 6 = Sunday)
 */
export const getDayOfWeekIndex = (date: Date): number => {
  const day = date.getDay();
  // Convert Sunday (0) to 6, and others to 0-5
  return day === 0 ? 6 : day - 1;
};

/**
 * Pivot data for the report
 */
export const pivot = (records: NormalizedRecord[], weekStart: Date, includeOthers: boolean = true): PivotResult => {
  // Generate week dates
  const weekDates = getWeekDates(weekStart);
  const weekEnd = weekDates[6];
  
  // Filter records that fall within the week
  const weeklyRecords = records.filter(record => 
    isWithinInterval(record.date, { start: weekStart, end: weekEnd }) &&
    record.usdAmount !== null &&
    (includeOthers || record.project !== 'Diğer')
  );
  
  // Group by customer
  const customerMap = new Map<string, CustomerSummary>();
  
  // Process records
  weeklyRecords.forEach(record => {
    const { customerName, project, date, usdAmount } = record;
    if (usdAmount === null) return;
    
    const dayIndex = getDayOfWeekIndex(date);
    
    // Get or create customer summary
    if (!customerMap.has(customerName)) {
      customerMap.set(customerName, {
        customerName,
        project,
        dailyTotals: {},
        totalAmount: 0
      });
    }
    
    const customer = customerMap.get(customerName)!;
    
    // Add amount to daily total
    if (!customer.dailyTotals[dayIndex]) {
      customer.dailyTotals[dayIndex] = 0;
    }
    customer.dailyTotals[dayIndex] += usdAmount;
    customer.totalAmount += usdAmount;
  });
  
  // Convert to array and sort
  const customers = Array.from(customerMap.values())
    .sort((a, b) => {
      // First sort by project type (MSM first, then MKM, then Diğer)
      const projectOrder = { 'MSM': 0, 'MKM': 1, 'Diğer': 2 };
      const projectDiff = projectOrder[a.project] - projectOrder[b.project];
      if (projectDiff !== 0) return projectDiff;
      
      // Then sort by total amount (descending)
      return b.totalAmount - a.totalAmount;
    });
  
  // Calculate daily totals
  const dailyTotals: { [dayIndex: number]: number } = {};
  let grandTotal = 0;
  
  customers.forEach(customer => {
    Object.entries(customer.dailyTotals).forEach(([dayIndexStr, amount]) => {
      const dayIndex = parseInt(dayIndexStr);
      dailyTotals[dayIndex] = (dailyTotals[dayIndex] || 0) + amount;
      grandTotal += amount;
    });
  });
  
  return {
    customers,
    dailyTotals,
    grandTotal,
    weekDates
  };
};

/**
 * Format USD currency
 */
export const formatUSD = (amount: number | null): string => {
  if (amount === null || amount === 0) return '';
  
  // Check if amount has decimal part
  const hasDecimal = amount % 1 !== 0;
  
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: hasDecimal ? 2 : 0,
    maximumFractionDigits: hasDecimal ? 2 : 0
  }).format(amount);
};

/**
 * Format a date to display the day name (Turkish)
 */
export const formatDayName = (date: Date): string => {
  return format(date, 'EEEE', { locale: tr });
};

/**
 * Format a week range as a string (e.g., "18.08.2025–24.08.2025")
 */
export const formatWeekRange = (monday: Date, sunday: Date): string => {
  return `${format(monday, 'dd.MM.yyyy')}–${format(sunday, 'dd.MM.yyyy')}`;
};
