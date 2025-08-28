'use client';

import { useMemo } from 'react';
import { PivotResult, WeekRange } from '@/types';
import { formatDate, formatUSD, formatDayName, formatWeekRange } from '@/utils/data';

interface ReportTableProps {
  pivotResult: PivotResult | null;
  weekRange: WeekRange;
  isLoading?: boolean;
}

export default function ReportTable({ pivotResult, weekRange, isLoading = false }: ReportTableProps) {
  const weekRangeText = useMemo(
    () => formatWeekRange(weekRange.monday, weekRange.sunday),
    [weekRange]
  );

  if (isLoading) {
    return (
      <div className="w-full h-96 flex items-center justify-center">
        <div className="animate-spin w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full"></div>
        <p className="ml-3 text-gray-700 dark:text-gray-300">Rapor oluşturuluyor...</p>
      </div>
    );
  }

  if (!pivotResult) {
    return (
      <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-6 w-full">
        <div className="text-center py-10 text-gray-500 dark:text-gray-400">
          <svg
            className="w-16 h-16 mx-auto mb-4 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
          <h3 className="text-lg font-medium mb-2">Rapor Hazır Değil</h3>
          <p>Veri dosyasını yükleyerek raporu görüntüleyebilirsiniz.</p>
        </div>
      </div>
    );
  }

  const { customers, dailyTotals, grandTotal, weekDates } = pivotResult;

  return (
    <div className="overflow-hidden bg-white dark:bg-gray-800 shadow-md rounded-lg">
      <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row justify-between items-center">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white text-center sm:text-left">
          MODEL KUYUM MERKEZİ – MODEL SANAYİ MERKEZİ TAHSİLATLAR TABLOSU
        </h2>
        <div className="mt-2 sm:mt-0 text-sm font-medium text-gray-500 dark:text-gray-400">
          {weekRangeText}
        </div>
      </div>
      
      <div className="px-4 py-2 border-b border-gray-200 dark:border-gray-700">
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
          Banka Havalesi – Nakit
        </h3>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-700">
            <tr>
              <th scope="col" className="px-3 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Sıra
              </th>
              <th scope="col" className="px-3 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Müşteri Adı Soyadı
              </th>
              <th scope="col" className="px-3 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Proje
              </th>
              {weekDates.map((date, i) => (
                <th 
                  key={i}
                  scope="col" 
                  className="px-3 py-2 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
                >
                  <div>{formatDayName(date)}</div>
                  <div>{formatDate(date)}</div>
                </th>
              ))}
              <th scope="col" className="px-3 py-2 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Genel Toplam
              </th>
            </tr>
          </thead>
          
          <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
            {customers.map((customer, index) => (
              <tr 
                key={index}
                className={index % 2 === 0 ? '' : 'bg-gray-50 dark:bg-gray-900/30'}
              >
                <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                  {index + 1}
                </td>
                <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                  {customer.customerName}
                </td>
                <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                  {customer.project}
                </td>
                {weekDates.map((_, dayIndex) => (
                  <td 
                    key={dayIndex}
                    className="px-3 py-2 whitespace-nowrap text-sm text-right text-gray-900 dark:text-gray-100"
                  >
                    {customer.dailyTotals[dayIndex] ? (
                      <span className="relative">
                        {formatUSD(customer.dailyTotals[dayIndex])}
                        {/* Show asterisk for converted amounts */}
                        {/* This would need additional logic to track conversion per day */}
                      </span>
                    ) : ''}
                  </td>
                ))}
                <td className="px-3 py-2 whitespace-nowrap text-sm text-right font-medium text-gray-900 dark:text-gray-100">
                  {formatUSD(customer.totalAmount)}
                </td>
              </tr>
            ))}
          </tbody>
          
          <tfoot className="bg-gray-50 dark:bg-gray-700">
            <tr>
              <th scope="row" colSpan={2} className="px-3 py-2 text-left text-xs font-medium text-gray-900 dark:text-white uppercase tracking-wider">
                Genel Toplam
              </th>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-900 dark:text-white uppercase tracking-wider">
                &nbsp;
              </th>
              {weekDates.map((_, dayIndex) => (
                <th 
                  key={dayIndex}
                  scope="col" 
                  className="px-3 py-2 text-right text-xs font-medium text-gray-900 dark:text-white uppercase tracking-wider"
                >
                  {dailyTotals[dayIndex] ? formatUSD(dailyTotals[dayIndex]) : ''}
                </th>
              ))}
              <th scope="col" className="px-3 py-2 text-right text-xs font-medium text-gray-900 dark:text-white uppercase tracking-wider">
                {formatUSD(grandTotal)}
              </th>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
