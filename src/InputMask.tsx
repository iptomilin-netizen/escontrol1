import React from 'react';

interface InputMaskProps {
  mask: 'phone' | 'passport-series' | 'passport-number' | 'date' | 'money';
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export default function InputMask({ mask, value, onChange, placeholder, className = '' }: InputMaskProps) {
  const formatValue = (raw: string): string => {
    const digits = raw.replace(/\D/g, '');
    
    switch (mask) {
      case 'phone':
        // +7 (999) 123-45-67
        if (digits.length === 0) return '';
        if (digits.length <= 1) return '+7';
        if (digits.length <= 4) return `+7 (${digits.slice(1, 4)}`;
        if (digits.length <= 7) return `+7 (${digits.slice(1, 4)}) ${digits.slice(4, 7)}`;
        if (digits.length <= 9) return `+7 (${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7, 9)}`;
        return `+7 (${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7, 9)}-${digits.slice(9, 11)}`;
      
      case 'passport-series':
        // 0000
        return digits.slice(0, 4);
      
      case 'passport-number':
        // 000000
        return digits.slice(0, 6);
      
      case 'money':
        // Форматирование с разделителями тысяч
        if (!digits) return '';
        return Number(digits).toLocaleString('ru-RU');
      
      default:
        return raw;
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatValue(e.target.value);
    onChange(formatted);
  };

  const getPlaceholder = () => {
    if (placeholder) return placeholder;
    switch (mask) {
      case 'phone': return '+7 (999) 123-45-67';
      case 'passport-series': return '0000';
      case 'passport-number': return '000000';
      case 'money': return '0';
      default: return '';
    }
  };

  return (
    <input
      type="text"
      value={value}
      onChange={handleChange}
      placeholder={getPlaceholder()}
      className={className}
    />
  );
}
