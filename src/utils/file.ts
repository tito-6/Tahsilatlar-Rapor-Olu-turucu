import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { CustomerSummary, FinancialRecord, PivotResult } from '@/types';
import { formatDate, formatUSD } from './data';

/**
 * Parse an Excel file to extract financial records
 */
export const parseExcel = (file: File): Promise<FinancialRecord[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        
        // Assume first sheet
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        
        // Convert to JSON with headers
        const records = XLSX.utils.sheet_to_json<FinancialRecord>(worksheet);
        resolve(records);
      } catch (error) {
        reject(error);
      }
    };
    
    reader.onerror = (error) => {
      reject(error);
    };
    
    reader.readAsArrayBuffer(file);
  });
};

/**
 * Parse a JSON file to extract financial records
 */
export const parseJSON = (file: File): Promise<FinancialRecord[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const records = JSON.parse(content) as FinancialRecord[];
        resolve(records);
      } catch (error) {
        reject(error);
      }
    };
    
    reader.onerror = (error) => {
      reject(error);
    };
    
    reader.readAsText(file);
  });
};

/**
 * Export the pivot result to Excel
 */
export const exportToExcel = (pivotResult: PivotResult): void => {
  const { customers, dailyTotals, grandTotal, weekDates } = pivotResult;
  
  // Create a new workbook
  const wb = XLSX.utils.book_new();
  
  // Headers
  const headers = [
    'Sıra',
    'Müşteri Adı Soyadı',
    'Proje',
    ...weekDates.map(date => `${formatDate(date)}`),
    'Genel Toplam'
  ];
  
  // Data rows
  const rows = customers.map((customer, index) => {
    const row = [
      index + 1,
      customer.customerName,
      customer.project,
      ...weekDates.map((_, dayIndex) => customer.dailyTotals[dayIndex] || ''),
      customer.totalAmount
    ];
    return row;
  });
  
  // Totals row
  const totalsRow = [
    '',
    'Genel Toplam',
    '',
    ...weekDates.map((_, dayIndex) => dailyTotals[dayIndex] || ''),
    grandTotal
  ];
  
  // Combine headers and rows
  const data = [headers, ...rows, totalsRow];
  
  // Create worksheet
  const ws = XLSX.utils.aoa_to_sheet(data);
  
  // Add worksheet to workbook
  XLSX.utils.book_append_sheet(wb, ws, 'Rapor');
  
  // Generate Excel file and trigger download
  XLSX.writeFile(wb, 'TahsilatlarTablosu.xlsx');
};

interface AutoTableColumn {
  header: string;
  dataKey: string;
}

/**
 * Export the pivot result to PDF
 */
export const exportToPDF = (pivotResult: PivotResult, title: string, weekRange: string): void => {
  const { customers, dailyTotals, grandTotal, weekDates } = pivotResult;
  
  // Create a new PDF document (landscape A4)
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4'
  });
  
  // Add title
  doc.setFontSize(16);
  doc.text(title, doc.internal.pageSize.width / 2, 15, { align: 'center' });
  
  // Add week range
  doc.setFontSize(12);
  doc.text(weekRange, doc.internal.pageSize.width / 2, 22, { align: 'center' });
  
  // Add section caption
  doc.setFontSize(12);
  doc.text('Banka Havalesi – Nakit', 14, 30);
  
  // Define columns for autotable
  const columns: AutoTableColumn[] = [
    { header: 'Sıra', dataKey: 'sira' },
    { header: 'Müşteri Adı Soyadı', dataKey: 'customerName' },
    { header: 'Proje', dataKey: 'project' },
    ...weekDates.map((date, index) => ({
      header: formatDate(date),
      dataKey: `day${index}`
    })),
    { header: 'Genel Toplam', dataKey: 'total' }
  ];
  
  // Prepare rows for autotable
  const rows = customers.map((customer, index) => {
    const row: Record<string, string | number> = {
      sira: index + 1,
      customerName: customer.customerName,
      project: customer.project,
      total: formatUSD(customer.totalAmount)
    };
    
    // Add daily amounts
    weekDates.forEach((_, dayIndex) => {
      const amount = customer.dailyTotals[dayIndex];
      row[`day${dayIndex}`] = amount ? formatUSD(amount) : '';
    });
    
    return row;
  });
  
  // Prepare totals row
  const totalsRow: Record<string, string | number> = {
    sira: '',
    customerName: 'Genel Toplam',
    project: '',
    total: formatUSD(grandTotal)
  };
  
  // Add daily totals
  weekDates.forEach((_, dayIndex) => {
    const amount = dailyTotals[dayIndex];
    totalsRow[`day${dayIndex}`] = amount ? formatUSD(amount) : '';
  });
  
  // Create the table
  autoTable(doc, {
    startY: 35,
    head: [columns.map(col => col.header)],
    body: rows.map(row => columns.map(col => row[col.dataKey])),
    foot: [[...columns.map(col => totalsRow[col.dataKey])]],
    theme: 'grid',
    headStyles: { fillColor: [220, 220, 220], textColor: [0, 0, 0], fontStyle: 'bold' },
    footStyles: { fillColor: [240, 240, 240], textColor: [0, 0, 0], fontStyle: 'bold' },
    styles: { fontSize: 8, cellPadding: 2 },
    columnStyles: {
      0: { cellWidth: 10 }, // Sıra
      1: { cellWidth: 40 }, // Müşteri Adı Soyadı
      2: { cellWidth: 15 }, // Proje
    }
  });
  
  // Save PDF
  doc.save('TahsilatlarTablosu.pdf');
};

/**
 * Copy the formatted table to clipboard
 */
export const copyToClipboard = (pivotResult: PivotResult): void => {
  const { customers, dailyTotals, grandTotal, weekDates } = pivotResult;
  
  // Headers
  const headers = [
    'Sıra',
    'Müşteri Adı Soyadı',
    'Proje',
    ...weekDates.map(date => formatDate(date)),
    'Genel Toplam'
  ].join('\t');
  
  // Data rows
  const rows = customers.map((customer, index) => {
    const row = [
      index + 1,
      customer.customerName,
      customer.project,
      ...weekDates.map(
        (_, dayIndex) => customer.dailyTotals[dayIndex] ? 
          formatUSD(customer.dailyTotals[dayIndex]) : ''
      ),
      formatUSD(customer.totalAmount)
    ].join('\t');
    return row;
  });
  
  // Totals row
  const totalsRow = [
    '',
    'Genel Toplam',
    '',
    ...weekDates.map((_, dayIndex) => dailyTotals[dayIndex] ? 
      formatUSD(dailyTotals[dayIndex]) : ''),
    formatUSD(grandTotal)
  ].join('\t');
  
  // Combine headers and rows
  const clipboardContent = [headers, ...rows, totalsRow].join('\n');
  
  // Copy to clipboard
  navigator.clipboard.writeText(clipboardContent)
    .then(() => {
      console.log('Table copied to clipboard');
    })
    .catch(err => {
      console.error('Failed to copy table to clipboard:', err);
    });
};
