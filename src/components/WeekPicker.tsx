'use client';

import { useState } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { tr } from 'date-fns/locale';
import { startOfWeek, endOfWeek } from 'date-fns';
import { WeekRange } from '@/types';

interface WeekPickerProps {
  weekRange: WeekRange;
  onChange: (weekRange: WeekRange) => void;
}

export default function WeekPicker({ weekRange, onChange }: WeekPickerProps) {
  const [startDate, setStartDate] = useState<Date>(weekRange.monday);

  const handleDateChange = (date: Date | null) => {
    if (!date) return;
    
    // Always set to Monday of the week
    const monday = startOfWeek(date, { weekStartsOn: 1 });
    const sunday = endOfWeek(monday, { weekStartsOn: 1 });
    
    setStartDate(monday);
    onChange({ monday, sunday });
  };

  return (
    <div className="flex flex-col">
      <label htmlFor="weekStart" className="mb-1 text-sm font-medium text-gray-700 dark:text-gray-300">
        Hafta Başlangıcı (Pazartesi)
      </label>
      <DatePicker
        id="weekStart"
        selected={startDate}
        onChange={handleDateChange}
        locale={tr}
        dateFormat="dd/MM/yyyy"
        className="px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:border-gray-600 dark:text-white w-full"
        showWeekNumbers
        calendarStartDay={1} // Monday
      />
    </div>
  );
}
