'use client';

import React from 'react';
import { FieldDefinition } from '../../config/category-templates';

interface TemplateFieldRendererProps {
  fields: FieldDefinition[];
  values: Record<string, any>;
  onChange: (key: string, value: any) => void;
  errors?: Record<string, string>;
  disabled?: boolean;
}

export const TemplateFieldRenderer: React.FC<TemplateFieldRendererProps> = ({
  fields,
  values,
  onChange,
  errors = {},
  disabled = false,
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {fields.map((field) => {
        const fieldError = errors[field.key];
        const val = values[field.key] ?? '';

        return (
          <div key={field.key} className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-surface-700 dark:text-surface-300 flex items-center justify-between">
              <span>{field.labelTr}</span>
              {field.required && (
                <span className="text-[10px] text-rose-500 font-normal">Zorunlu</span>
              )}
            </label>

            {field.type === 'select' && field.options ? (
              <select
                value={val}
                onChange={(e) => onChange(field.key, e.target.value)}
                disabled={disabled}
                className="w-full px-3 py-2 text-sm bg-white text-black border border-surface-300 dark:border-surface-600 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-500 min-h-touch disabled:opacity-50"
              >
                <option value="">Seçiniz...</option>
                {field.options.map((opt) => (
                  <option key={opt.value} value={opt.value} className="text-black bg-white">
                    {opt.labelTr}
                  </option>
                ))}
              </select>
            ) : field.type === 'boolean' ? (
              <label className="flex items-center gap-2 cursor-pointer min-h-touch">
                <input
                  type="checkbox"
                  checked={Boolean(val)}
                  onChange={(e) => onChange(field.key, e.target.checked)}
                  disabled={disabled}
                  className="w-4 h-4 rounded border-surface-300 text-brand-600 focus:ring-brand-500"
                />
                <span className="text-sm text-surface-700 dark:text-surface-300">{field.labelTr}</span>
              </label>
            ) : (
              <input
                type={field.type === 'number' ? 'number' : 'text'}
                value={val}
                placeholder={field.placeholderTr}
                onChange={(e) =>
                  onChange(field.key, field.type === 'number' ? (e.target.value === '' ? '' : Number(e.target.value)) : e.target.value)
                }
                disabled={disabled}
                className="w-full px-3 py-2 text-sm bg-white text-black border border-surface-300 dark:border-surface-600 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-500 min-h-touch disabled:opacity-50"
              />
            )}

            {fieldError && (
              <p className="text-xs text-rose-600 dark:text-rose-400">{fieldError}</p>
            )}
          </div>
        );
      })}
    </div>
  );
};
