import React, { useState, useEffect, useRef } from 'react';
import { Phone, Plus, Trash2, Lock } from 'lucide-react';
import { Utils } from '../util/utils';

interface MultiMobileInputProps {
  value: string;
  onChange: (formattedValue: string) => void;
  disabled?: boolean;
  label?: string;
  placeholder?: string;
  accentColor?: string;
  labelClassName?: string;
  inputClassName?: string;
  showIconInInput?: boolean;
}

export const MultiMobileInput: React.FC<MultiMobileInputProps> = ({
  value,
  onChange,
  disabled = false,
  label = 'মোবাইল নম্বর',
  placeholder = '০১৭XXXXXXXX',
  accentColor = '#1565C0',
  labelClassName = 'text-xs font-medium text-slate-600 flex items-center justify-between gap-2',
  inputClassName,
  showIconInInput = true
}) => {
  const [rows, setRows] = useState<string[]>(() => {
    const parsed = Utils.parseMobileNumbers(value);
    return parsed.length > 0 ? parsed : [''];
  });

  const rowsRef = useRef<string[]>(rows);
  rowsRef.current = rows;

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const shouldFocusLastRef = useRef(false);

  // Sync local rows when parent value changes externally (e.g., suggestion select, reset, edit switch)
  useEffect(() => {
    const normalizedIncoming = Utils.formatMobileNumbers(Utils.parseMobileNumbers(value));
    const normalizedCurrent = Utils.formatMobileNumbers(rowsRef.current);
    if (normalizedIncoming !== normalizedCurrent) {
      const parsed = Utils.parseMobileNumbers(value);
      setRows(parsed.length > 0 ? parsed : ['']);
    }
  }, [value]);

  useEffect(() => {
    if (shouldFocusLastRef.current) {
      shouldFocusLastRef.current = false;
      const lastInput = inputRefs.current[rows.length - 1];
      if (lastInput) {
        lastInput.focus();
      }
    }
  }, [rows.length]);

  const emitChange = (nextRows: string[]) => {
    const formatted = Utils.formatMobileNumbers(nextRows);
    onChange(formatted);
  };

  const handleRowChange = (index: number, rawVal: string) => {
    // Support pasting multiple numbers separated by comma/semicolon/newline
    if (/[,;\r\n]/.test(rawVal)) {
      const pastedParts = Utils.parseMobileNumbers(rawVal);
      if (pastedParts.length > 1) {
        const nextRows = [...rows];
        nextRows.splice(index, 1, ...pastedParts);
        setRows(nextRows);
        emitChange(nextRows);
        return;
      }
    }

    const nextRows = [...rows];
    nextRows[index] = rawVal;
    setRows(nextRows);
    emitChange(nextRows);
  };

  const handleAddRow = () => {
    if (disabled) return;
    shouldFocusLastRef.current = true;
    setRows((prev) => [...prev, '']);
  };

  const handleRemoveRow = (index: number) => {
    if (disabled) return;
    const nextRows = rows.filter((_, i) => i !== index);
    const safeRows = nextRows.length > 0 ? nextRows : [''];
    setRows(safeRows);
    emitChange(safeRows);
  };

  const displayRows = disabled
    ? (() => {
        const parsed = Utils.parseMobileNumbers(value);
        return parsed.length > 0 ? parsed : [''];
      })()
    : rows;

  const baseInputClass =
    inputClassName ||
    `w-full bg-[#F8FAFC] border border-slate-300 rounded-xl ${
      showIconInInput ? 'pl-9' : 'pl-3'
    } py-2.5 text-sm text-slate-800 focus:outline-none focus:border-[#1565C0]`;

  return (
    <div className="space-y-1.5">
      <div className={labelClassName}>
        <span className="flex items-center gap-1.5">
          <span>{label}</span>
          {displayRows.filter((r) => r.trim().length > 0).length > 1 && (
            <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded-md">
              {displayRows.filter((r) => r.trim().length > 0).length} টি
            </span>
          )}
        </span>

        {disabled ? (
          <Lock size={13} className="text-slate-400 shrink-0" />
        ) : (
          <button
            type="button"
            onClick={handleAddRow}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-bold border border-blue-200 bg-blue-50 hover:bg-blue-100 active:scale-95 transition-all cursor-pointer shrink-0"
            style={{ color: accentColor }}
            title="আরেকটি মোবাইল নম্বর যোগ করুন"
          >
            <Plus size={12} />
            <span>আরও নম্বর</span>
          </button>
        )}
      </div>

      <div className="space-y-2">
        {displayRows.map((num, idx) => {
          const canRemove = !disabled && displayRows.length > 1;
          return (
            <div key={idx} className="relative flex items-center gap-1.5">
              <div className="relative flex items-center flex-1 min-w-0">
                {showIconInInput && (
                  <Phone
                    size={16}
                    className="absolute left-3 shrink-0 pointer-events-none"
                    style={{ color: accentColor }}
                  />
                )}
                <input
                  ref={(el) => {
                    inputRefs.current[idx] = el;
                  }}
                  type="tel"
                  disabled={disabled}
                  value={num}
                  onChange={(e) => handleRowChange(idx, e.target.value)}
                  placeholder={idx === 0 ? placeholder : `নম্বর ${idx + 1} (${placeholder})`}
                  className={`${baseInputClass} ${
                    canRemove ? 'pr-3' : 'pr-3'
                  } ${
                    disabled
                      ? 'bg-slate-100/90 text-slate-600 cursor-not-allowed font-medium'
                      : ''
                  }`}
                />
              </div>

              {canRemove && (
                <button
                  type="button"
                  onClick={() => handleRemoveRow(idx)}
                  className="p-2.5 rounded-xl border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 active:scale-95 transition-all shrink-0 cursor-pointer"
                  title="এই নম্বরটি মুছে ফেলুন"
                  aria-label="মোবাইল নম্বর মুছে ফেলুন"
                >
                  <Trash2 size={15} />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
