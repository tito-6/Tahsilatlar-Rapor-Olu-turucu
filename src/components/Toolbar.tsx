'use client';

import { PivotResult } from "@/types";
import { exportToExcel, exportToPDF, copyToClipboard } from "@/utils/file";
import { formatWeekRange } from "@/utils/data";

interface ToolbarProps {
  pivotResult: PivotResult | null;
  includeOthers: boolean;
  setIncludeOthers: (include: boolean) => void;
  weekRange: { monday: Date; sunday: Date };
}

export default function Toolbar({ 
  pivotResult, 
  includeOthers, 
  setIncludeOthers,
  weekRange
}: ToolbarProps) {
  const handleExcelExport = () => {
    if (!pivotResult) return;
    exportToExcel(pivotResult);
  };

  const handlePdfExport = () => {
    if (!pivotResult) return;
    const title = "MODEL KUYUM MERKEZİ – MODEL SANAYİ MERKEZİ TAHSİLATLAR TABLOSU";
    const weekRangeText = formatWeekRange(weekRange.monday, weekRange.sunday);
    exportToPDF(pivotResult, title, weekRangeText);
  };

  const handleCopyToClipboard = () => {
    if (!pivotResult) return;
    copyToClipboard(pivotResult);
  };

  return (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-gray-800 shadow-md rounded-lg p-4">
      <div className="flex items-center">
        <input
          id="includeOthers"
          type="checkbox"
          checked={includeOthers}
          onChange={(e) => setIncludeOthers(e.target.checked)}
          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
        />
        <label htmlFor="includeOthers" className="ml-2 block text-sm text-gray-700 dark:text-gray-300">
          "Diğer" kategorisini dahil et
        </label>
      </div>
      
      <div className="flex flex-wrap gap-2">
        <button
          onClick={handleExcelExport}
          disabled={!pivotResult}
          className={`flex items-center px-3 py-1.5 text-sm font-medium rounded-md ${
            pivotResult
              ? 'bg-green-600 text-white hover:bg-green-700'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed dark:bg-gray-700 dark:text-gray-400'
          }`}
        >
          <svg className="w-4 h-4 mr-1.5" fill="currentColor" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zm1 14h-3v4h-2v-4H7v-2h3V9h2v5h3v2zm-1-7V3.5L19.5 9H14z"/>
          </svg>
          Excel'e Aktar
        </button>
        
        <button
          onClick={handlePdfExport}
          disabled={!pivotResult}
          className={`flex items-center px-3 py-1.5 text-sm font-medium rounded-md ${
            pivotResult
              ? 'bg-red-600 text-white hover:bg-red-700'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed dark:bg-gray-700 dark:text-gray-400'
          }`}
        >
          <svg className="w-4 h-4 mr-1.5" fill="currentColor" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
            <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-9.5 8.5h-3v1h3V15h-3v1h4.5v-5h-1.5v.5zM16 15h-3v1h4.5v-5H16v4zm0-8H7v1.5h9V7zm-4.5 3h-3v1h3v2.5h-3v1h4.5V10z"/>
          </svg>
          PDF'e Aktar
        </button>
        
        <button
          onClick={handleCopyToClipboard}
          disabled={!pivotResult}
          className={`flex items-center px-3 py-1.5 text-sm font-medium rounded-md ${
            pivotResult
              ? 'bg-blue-600 text-white hover:bg-blue-700'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed dark:bg-gray-700 dark:text-gray-400'
          }`}
        >
          <svg className="w-4 h-4 mr-1.5" fill="currentColor" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
            <path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/>
          </svg>
          Panoya Kopyala
        </button>
      </div>
    </div>
  );
}
