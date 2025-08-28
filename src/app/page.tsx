'use client';

import { useState, useEffect } from 'react';
import { FinancialRecord, NormalizedRecord, PivotResult, WeekRange } from '@/types';
import { 
  FilePicker,
  WeekPicker,
  RateInput,
  ReportTable,
  Toolbar,
  ThemeToggle,
  Toast,
  ExcelTemplate
} from '@/components';
import {
  detectWeekRange,
  normalizeRecord,
  pivot,
} from '@/utils/data';
import { fetchTCMBRatesForDates } from '@/utils/tcmb';
import { sampleData } from '@/data/sample';

interface ToastMessage {
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
  id: number;
}

export default function Home() {
  // State for raw data and normalized records
  const [records, setRecords] = useState<FinancialRecord[]>([]);
  const [normalizedRecords, setNormalizedRecords] = useState<NormalizedRecord[]>([]);
  
  // State for UI controls
  const [weekRange, setWeekRange] = useState<WeekRange>({
    monday: new Date(),
    sunday: new Date()
  });
  const [exchangeRate, setExchangeRate] = useState<number | null>(null);
  const [includeOthers, setIncludeOthers] = useState<boolean>(true);
  const [tcmbRates, setTcmbRates] = useState<Map<string, number>>(new Map());
  const [fetchingRates, setFetchingRates] = useState<boolean>(false);
  
  // State for UI feedback
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  
  // State for pivoted data
  const [pivotResult, setPivotResult] = useState<PivotResult | null>(null);

  // Initialize with default week range
  useEffect(() => {
    // Set default week range to current week
    const today = new Date();
    const monday = new Date(today);
    monday.setDate(today.getDate() - (today.getDay() || 7) + 1);
    monday.setHours(0, 0, 0, 0);
    
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    sunday.setHours(23, 59, 59, 999);
    
    setWeekRange({ monday, sunday });
  }, []);

  // Handle data loading
  const handleDataLoaded = async (data: FinancialRecord[]) => {
    setIsLoading(true);
    setRecords(data);

    try {
      // Detect week range from loaded data
      const detectedWeekRange = detectWeekRange(
        data.map(record => normalizeRecord(record))
      );
      
      // Update week range based on the data
      setWeekRange(detectedWeekRange);
      
      // Extract all unique dates from the data for TCMB rate fetching
      const dates = data.map(record => {
        try {
          const [day, month, year] = record['Tarih'].split('/');
          return new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
        } catch {
          return new Date();
        }
      });
      
      // Fetch TCMB rates for all dates
      setFetchingRates(true);
      showToast('TCMB kurları getiriliyor...', 'info');
      
      try {
        const rates = await fetchTCMBRatesForDates(dates);
        setTcmbRates(rates);
        
        if (rates.size > 0) {
          showToast(`${rates.size} gün için TCMB kurları yüklendi.`, 'success');
        } else {
          showToast('TCMB kurları alınamadı. Manuel kur girişi yapabilirsiniz.', 'warning');
        }
      } catch (error) {
        showToast('TCMB kurları alınırken hata oluştu. Manuel kur girişi yapabilirsiniz.', 'warning');
      } finally {
        setFetchingRates(false);
      }
      
      showToast(`${data.length} kayıt başarıyla yüklendi.`, 'success');
    } catch (error) {
      showToast(`Veri yüklenirken bir hata oluştu: ${(error as Error).message}`, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // Normalize records whenever raw data, exchange rate, or TCMB rates change
  useEffect(() => {
    if (records.length === 0) return;

    setIsLoading(true);
    
    try {
      const normalized = records.map(record => normalizeRecord(record, exchangeRate ?? undefined, tcmbRates));
      setNormalizedRecords(normalized);
      
      // Check if there are any USD amounts
      const hasUsdAmounts = normalized.some(r => r.usdAmount !== null);
      
      if (!hasUsdAmounts && !exchangeRate && tcmbRates.size === 0) {
        showToast('USD veri bulunamadı. TL tutarlar için kur giriniz veya TCMB kurları yüklensin.', 'warning');
      }
      
      // Show conversion statistics
      const tcmbConversions = normalized.filter(r => r.conversionSource === 'tcmb').length;
      const manualConversions = normalized.filter(r => r.conversionSource === 'manual').length;
      
      if (tcmbConversions > 0) {
        showToast(`${tcmbConversions} kayıt TCMB kurları ile dönüştürüldü.`, 'info');
      }
      if (manualConversions > 0) {
        showToast(`${manualConversions} kayıt manuel kur ile dönüştürüldü.`, 'info');
      }
    } catch (error) {
      showToast(`Veri işlenirken bir hata oluştu: ${(error as Error).message}`, 'error');
    } finally {
      setIsLoading(false);
    }
  }, [records, exchangeRate, tcmbRates.size]); // Use tcmbRates.size instead of the Map object

  // Generate pivot table data
  useEffect(() => {
    if (normalizedRecords.length === 0) return;

    setIsLoading(true);
    try {
      const result = pivot(normalizedRecords, weekRange.monday, includeOthers);
      setPivotResult(result);
    } catch (error) {
      showToast(`Rapor oluşturulurken bir hata oluştu: ${(error as Error).message}`, 'error');
    } finally {
      setIsLoading(false);
    }
  }, [normalizedRecords, weekRange.monday, includeOthers]);

  // Handle errors
  const handleError = (message: string) => {
    showToast(message, 'error');
  };

  // Load sample data
  const loadSampleData = async () => {
    await handleDataLoaded(sampleData);
  };

  // Show toast message
  const showToast = (message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { message, type, id }]);
  };

  // Remove toast message
  const removeToast = (id: number) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  return (
    <main className="min-h-screen bg-gray-100 dark:bg-gray-900 p-4 sm:p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header with title and theme toggle */}
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Tahsilatlar Rapor Oluşturucu
          </h1>
          <ThemeToggle />
        </div>

        {/* Controls card */}
        <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-4">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
            <div>
              <FilePicker onDataLoaded={handleDataLoaded} onError={handleError} />
              <div className="mt-2 flex">
                <button
                  onClick={loadSampleData}
                  className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
                >
                  Örnek veri yükle
                </button>
                <ExcelTemplate />
              </div>
            </div>
            
            <WeekPicker weekRange={weekRange} onChange={setWeekRange} />
            
            <RateInput value={exchangeRate} onChange={setExchangeRate} />
            
            {/* TCMB Rate Status */}
            <div className="flex flex-col">
              <label className="mb-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                TCMB Kurları
              </label>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                {fetchingRates ? (
                  <div className="flex items-center">
                    <div className="animate-spin w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full mr-2"></div>
                    Kurlar getiriliyor...
                  </div>
                ) : tcmbRates.size > 0 ? (
                  <div className="text-green-600 dark:text-green-400">
                    ✓ {tcmbRates.size} gün için TCMB kurları yüklendi
                  </div>
                ) : (
                  <div className="text-yellow-600 dark:text-yellow-400">
                    ⚠ TCMB kurları bulunamadı
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Toolbar for filters and actions */}
        <Toolbar
          pivotResult={pivotResult}
          includeOthers={includeOthers}
          setIncludeOthers={setIncludeOthers}
          weekRange={weekRange}
        />

        {/* Main report table */}
        <ReportTable
          pivotResult={pivotResult}
          weekRange={weekRange}
          isLoading={isLoading}
        />

        {/* Footer */}
        <div className="text-center text-sm text-gray-500 dark:text-gray-400 pt-4">
          <p>© 2025 Tahsilatlar Rapor Oluşturucu | Tüm hakları saklıdır.</p>
        </div>
      </div>

      {/* Toast messages */}
      <div className="fixed bottom-0 right-0 p-4 space-y-4">
        {toasts.map((toast) => (
          <Toast
            key={toast.id}
            message={toast.message}
            type={toast.type}
            onClose={() => removeToast(toast.id)}
          />
        ))}
      </div>
    </main>
  );
}
