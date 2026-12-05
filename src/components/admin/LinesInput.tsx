import React from 'react';
import { inputClass, InputLabel } from '@/components/ui/Primitives';

export function linesToArray(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

export function arrayToLines(items: string[]): string {
  return items.join('\n');
}

export const LinesTextarea: React.FC<{
  label: string;
  hint?: string;
  rows?: number;
  value: string[];
  onChange: (items: string[]) => void;
  placeholder?: string;
}> = ({ label, hint = 'Um item por linha', rows = 4, value, onChange, placeholder }) => {
  return (
    <InputLabel label={label} hint={hint}>
      <textarea
        rows={rows}
        value={arrayToLines(value)}
        onChange={(e) => onChange(linesToArray(e.target.value))}
        placeholder={placeholder}
        className={inputClass}
      />
    </InputLabel>
  );
};
