'use client';

import { useState, useCallback } from 'react';
import { FinancialRecord } from '@/types';
import { parseExcel, parseJSON } from '@/utils/file';

interface FilePickerProps {
  onDataLoaded: (data: FinancialRecord[]) => void;
  onError: (message: string) => void;
}

export default function FilePicker({ onDataLoaded, onError }: FilePickerProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    async (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);
      setLoading(true);

      try {
        const file = e.dataTransfer.files[0];
        if (!file) {
          onError('Dosya bulunamadı.');
          return;
        }

        await processFile(file);
      } catch (error) {
        onError(`Hata oluştu: ${(error as Error).message}`);
      } finally {
        setLoading(false);
      }
    },
    [onError, onDataLoaded]
  );

  const handleFileChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      setLoading(true);
      try {
        await processFile(file);
      } catch (error) {
        onError(`Hata oluştu: ${(error as Error).message}`);
      } finally {
        setLoading(false);
      }
    },
    [onError, onDataLoaded]
  );

  const processFile = async (file: File) => {
    const fileType = file.name.split('.').pop()?.toLowerCase();
    
    let data: FinancialRecord[];
    
    if (fileType === 'xlsx') {
      data = await parseExcel(file);
    } else if (fileType === 'json') {
      data = await parseJSON(file);
    } else {
      throw new Error('Desteklenmeyen dosya formatı. Lütfen .xlsx veya .json dosyası yükleyin.');
    }
    
    if (data.length === 0) {
      throw new Error('Dosya boş veya uygun veri bulunamadı.');
    }
    
    onDataLoaded(data);
  };

  return (
    <div className="w-full">
      <div
        className={`border-2 border-dashed p-6 rounded-lg text-center cursor-pointer transition-colors ${
          isDragging
            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
            : 'border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800'
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => document.getElementById('fileInput')?.click()}
      >
        {loading ? (
          <div className="py-2">
            <div className="animate-spin w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full mx-auto mb-2"></div>
            <p>Dosya yükleniyor...</p>
          </div>
        ) : (
          <>
            <svg
              className="w-10 h-10 mx-auto mb-2 text-gray-500 dark:text-gray-400"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
              />
            </svg>
            <p className="mb-1 text-sm font-medium">
              Excel veya JSON dosyasını buraya sürükleyin veya tıklayın
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              (XLSX, JSON)
            </p>
          </>
        )}
      </div>
      <input
        id="fileInput"
        type="file"
        accept=".xlsx,.json"
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
}
