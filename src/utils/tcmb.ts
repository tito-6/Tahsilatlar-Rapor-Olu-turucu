import { format, parse } from 'date-fns';

export interface TCMBRate {
  date: Date;
  usdRate: number;
}

/**
 * Fetch USD exchange rate from TCMB for a specific date
 */
export const fetchTCMBRate = async (date: Date): Promise<number | null> => {
  try {
    // Format date as DDMMYYYY for TCMB API
    const dateStr = format(date, 'ddMMyyyy');
    
    // TCMB XML API endpoint
    const url = `https://www.tcmb.gov.tr/kurlar/${dateStr.slice(4)}/${dateStr}.xml`;
    
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`TCMB API error: ${response.status}`);
    }
    
    const xmlText = await response.text();
    
    // Parse XML to get USD rate
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlText, 'text/xml');
    
    // Find USD currency element
    const currencies = xmlDoc.getElementsByTagName('Currency');
    
    for (let i = 0; i < currencies.length; i++) {
      const currency = currencies[i];
      const code = currency.getAttribute('CurrencyCode');
      
      if (code === 'USD') {
        const banknoteSelling = currency.querySelector('BanknoteSelling');
        if (banknoteSelling) {
          const rate = parseFloat(banknoteSelling.textContent || '0');
          return rate;
        }
      }
    }
    
    return null;
  } catch (error) {
    console.error('Error fetching TCMB rate:', error);
    return null;
  }
};

/**
 * Fetch multiple TCMB rates for different dates
 */
export const fetchTCMBRatesForDates = async (dates: Date[]): Promise<Map<string, number>> => {
  const rates = new Map<string, number>();
  
  // Get unique dates to avoid duplicate requests
  const uniqueDates = Array.from(new Set(dates.map(d => format(d, 'yyyy-MM-dd'))));
  
  for (const dateStr of uniqueDates) {
    const date = parse(dateStr, 'yyyy-MM-dd', new Date());
    const rate = await fetchTCMBRate(date);
    
    if (rate) {
      rates.set(dateStr, rate);
    }
  }
  
  return rates;
};

/**
 * Get cached rate or fetch from TCMB
 */
export const getTCMBRate = async (date: Date, cache?: Map<string, number>): Promise<number | null> => {
  const dateKey = format(date, 'yyyy-MM-dd');
  
  // Check cache first
  if (cache && cache.has(dateKey)) {
    return cache.get(dateKey)!;
  }
  
  // Fetch from TCMB
  const rate = await fetchTCMBRate(date);
  
  // Update cache if provided
  if (cache && rate) {
    cache.set(dateKey, rate);
  }
  
  return rate;
};
