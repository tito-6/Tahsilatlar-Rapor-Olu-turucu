'use client';

import { useState, useEffect } from 'react';

interface RateInputProps {
  value: number | null;
  onChange: (rate: number | null) => void;
}

export default function RateInput({ value, onChange }: RateInputProps) {
  const [inputValue, setInputValue] = useState<string>(value?.toString() || '');

  useEffect(() => {
    setInputValue(value?.toString() || '');
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setInputValue(val);
    
    // Parse value as number or set to null if empty
    const numValue = val.trim() === '' ? null : parseFloat(val.replace(',', '.'));
    
    // Only update if it's a valid number
    if (numValue === null || !isNaN(numValue)) {
      onChange(numValue);
    }
  };

  return (
    <div className="flex flex-col">
      <label htmlFor="rate" className="mb-1 text-sm font-medium text-gray-700 dark:text-gray-300">
        TL→USD Kur
      </label>
      <div className="relative">
        <input
          id="rate"
          type="text"
          inputMode="decimal"
          value={inputValue}
          onChange={handleChange}
          placeholder="TL/USD kurunu giriniz"
          className="pl-8 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:border-gray-600 dark:text-white w-full"
        />
        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
          <span className="text-gray-500 dark:text-gray-400">₺/$</span>
        </div>
      </div>
      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
        {value ? `1 USD = ${value} TL` : 'TL tutarları USD\'ye çevirmek için'}
      </p>
    </div>
  );
}
