import React from 'react';

export default function PrintStyles() {
  return (
    <style jsx global>{`
      @media print {
        body {
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
          color-adjust: exact !important;
          background-color: #fff !important;
        }

        @page {
          size: landscape;
          margin: 15mm 10mm;
        }

        .dark {
          filter: none !important;
          background: white !important;
        }

        .dark * {
          color: black !important;
          border-color: #ddd !important;
          background-color: transparent !important;
        }

        /* Hide non-essential elements when printing */
        button, 
        input, 
        [role="button"],
        .print-hide {
          display: none !important;
        }

        /* Remove shadows and make borders thinner */
        .shadow-md {
          box-shadow: none !important;
          border: 1px solid #eaeaea !important;
        }

        /* Ensure table fits on page */
        table {
          font-size: 9pt !important;
          width: 100% !important;
          table-layout: fixed !important;
          page-break-inside: avoid !important;
        }

        thead {
          display: table-header-group !important;
        }
        
        tfoot {
          display: table-footer-group !important;
        }
        
        tr {
          page-break-inside: avoid !important;
        }
        
        /* Add * symbol to converted values */
        .converted-value::after {
          content: '*';
          vertical-align: super;
          font-size: 8pt;
        }
      }
    `}</style>
  );
}
