'use client';

import { useState } from 'react';
import * as XLSX from 'xlsx';
import { sampleData } from '@/data/sample';

export default function ExcelTemplate() {
  const [isCreating, setIsCreating] = useState(false);
  
  const createTemplate = () => {
    setIsCreating(true);
    
    try {
      // Create a new workbook
      const wb = XLSX.utils.book_new();
      
      // Convert sample data to worksheet
      const ws = XLSX.utils.json_to_sheet(sampleData);
      
      // Add worksheet to workbook
      XLSX.utils.book_append_sheet(wb, ws, 'Örnek Veri');
      
      // Save and download the file
      XLSX.writeFile(wb, 'TahsilatlarŞablonu.xlsx');
    } catch (error) {
      console.error('Excel şablonu oluşturulamadı:', error);
    } finally {
      setIsCreating(false);
    }
  };
  
  return (
    <button
      onClick={createTemplate}
      disabled={isCreating}
      className="text-sm text-green-600 dark:text-green-400 hover:underline ml-4 flex items-center"
    >
      {isCreating ? (
        <>
          <span className="animate-spin mr-1">⟳</span> Hazırlanıyor...
        </>
      ) : (
        <>
          <span className="mr-1">⬇️</span> Excel şablonu indir
        </>
      )}
    </button>
  );
}
