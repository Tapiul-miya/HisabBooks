import React, { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { Edit2, Trash2, AlertTriangle, Phone, MapPin, Filter, FileText } from 'lucide-react';
import { VehicleHisab, GroupedHisab, GroupByMode, CustomerFilter, DateWorkFilter } from '../types';
import { Utils } from '../util/utils';
import { SingleGroupPdfPreviewModal } from './SingleGroupPdfPreviewModal';

interface GroupChildItemRowProps {
  item: VehicleHisab;
  mode: GroupByMode;
  isHighlighted?: boolean;
  onDelete: (id: number) => void;
  onEdit: (item: VehicleHisab) => void;
  onCustomerClick?: (filter: CustomerFilter) => void;
  onDateClick?: (filter: DateWorkFilter) => void;
  isSelected?: boolean;
  onToggleSelection?: (id: number) => void;
}

export const GroupChildItemRow: React.FC<GroupChildItemRowProps> = ({
  item,
  mode,
  isHighlighted,
  onDelete,
  onEdit,
  onCustomerClick,
  onDateClick,
  isSelected,
  onToggleSelection
}) => {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showPdfPreview, setShowPdfPreview] = useState(false);

  const singleItemGroup = useMemo<GroupedHisab>(() => ({
    name: item.name || '',
    date: item.date || '',
    hisabType: item.hisabType || '',
    address: item.address || '',
    mobile: item.mobile || '',
    workDetails: item.workDetails || '',
    totalBill: item.bill || 0,
    totalPaid: item.paid || 0,
    totalDue: item.due || 0,
    totalQty: item.qty || 0,
    totalSpend: item.spend || 0,
    totalProfit: item.profit || 0,
    totalCashout: item.cashout || 0,
    totalCredit: item.credit || 0,
    itemCount: (item.qty || 0) > 0 ? 1 : 0,
    minDate: item.date || '',
    maxDate: item.date || '',
    dateCount: item.date ? 1 : 0,
    ymd: item.unit || '',
    items: [item],
  }), [item]);

  // Dynamic measurement summary
  const getMeasurementText = () => {
    const type = item.hisabType.toLowerCase();
    const hasJoinEnd = Utils.hasJoinEndDateBlocks(item.stm || '');
    if (type.includes('trip')) {
      return `ট্রিপ: ${Math.round(item.qty)} × ৳${Utils.toCleanString(item.rate)} = ৳${Utils.toCleanString(item.amount)}`;
    } else if (type.includes('hour')) {
      return `(${Utils.toCleanString(item.qty)}M = ${item.unit}) × ৳${Utils.toCleanString(item.rate)} = ৳${Utils.toCleanString(item.amount)}`;
    } else if (type.includes('bigha')) {
      return `কাঠা: ${Math.round(item.qty)} বিঘা:${item.unit} × ৳${Utils.toCleanString(item.rate)} = ৳${Utils.toCleanString(item.amount)}`;
    } else if (type.includes('driver')) {
      return `মোট দিন: ${Math.round(item.qty)} (${item.unit || Utils.formatDaysToYMD(item.qty)}) × ৳${Utils.toCleanString(item.rate)} = ৳${Utils.toCleanString(item.amount)}`;
    } else if (type.includes('monthly') || type.includes('month') || hasJoinEnd) {
      return `বছর: ${item.unit || item.qty} × ৳${Utils.toCleanString(item.rate)} = ৳${Utils.toCleanString(item.amount)}`;
    } else {
      return `পরিমাণ: ${item.qty} × ৳${Utils.toCleanString(item.rate)} = ৳${Utils.toCleanString(item.amount)}`;
    }
  };

  const isDue = (item.due || 0) > 0;

  // Rich, attractive gradient styling for child card
  const childCardTheme = isSelected
    ? 'bg-gradient-to-br from-amber-50 via-white to-amber-100 border-amber-400 shadow-md ring-2 ring-amber-500/30'
    : isHighlighted
    ? 'animate-blur-float ring-4 ring-blue-400 bg-gradient-to-br from-blue-50 via-white to-indigo-50 border-blue-400 shadow-md'
    : isDue
    ? 'bg-gradient-to-br from-[#FFFFFF] via-[#FFF9F9] to-[#FFE4E6]/50 border-rose-300/80 shadow-[0_2px_10px_-2px_rgba(244,63,94,0.14)] hover:border-rose-400 hover:shadow-md'
    : 'bg-gradient-to-br from-[#FFFFFF] via-[#F6FCF8] to-[#DCFCE7]/50 border-emerald-300/80 shadow-[0_2px_10px_-2px_rgba(16,185,129,0.14)] hover:border-emerald-400 hover:shadow-md';

  return (
    <div
      className={`w-full rounded-xl border p-3 sm:p-3.5 transition-all duration-300 ${childCardTheme}`}
    >
      <div className="flex items-start justify-between mb-1.5 gap-2">
        <div className="min-w-0 flex-1">
          {mode === GroupByMode.BY_DATE_WORK && item.name ? (
            <button
              type="button"
              onClick={() => onCustomerClick?.({
                name: item.name,
                mobile: item.mobile,
                address: item.address,
                hisabType: item.hisabType
              })}
              className="inline-flex items-center space-x-1 text-xs font-bold text-slate-800 hover:text-emerald-800 hover:underline cursor-pointer group text-left break-words whitespace-normal"
              title="একই নাম, মোবাইল, ঠিকানা ও হিসাবের ধরন অনুযায়ী ফিল্টার করুন"
            >
              <span className="break-words">👤 {item.name}</span>
              <Filter size={10} className="text-slate-400 group-hover:text-emerald-700 transition-colors shrink-0" />
            </button>
          ) : mode === GroupByMode.BY_USER_DETAILS && item.date ? (
            <button
              type="button"
              onClick={() => onDateClick?.({
                date: item.date,
              })}
              className="inline-flex items-center space-x-1 text-xs font-bold text-slate-800 hover:text-blue-800 hover:underline cursor-pointer group text-left break-words whitespace-normal"
              title="এই তারিখ অনুযায়ী ফিল্টার করুন"
            >
              <span>📅 {item.date}</span>
              <Filter size={10} className="text-slate-400 group-hover:text-blue-700 transition-colors shrink-0" />
            </button>
          ) : (
            <span className="text-xs font-bold text-slate-800 break-words whitespace-normal inline-flex items-center gap-1.5">
              <span>{mode === GroupByMode.BY_DATE_WORK ? '👤 নাম ছাড়া' : `📅 ${item.date}`}</span>
            </span>
          )}
          {mode === GroupByMode.BY_DATE_WORK && (item.mobile || item.address) && (
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 mt-0.5 text-[11px] text-[#455A64]">
              {Utils.parseMobileNumbers(item.mobile).map((num, idx) => (
                <a
                  key={`${num}_${idx}`}
                  href={`tel:${num}`}
                  className="flex items-center space-x-1 text-emerald-700 hover:text-emerald-800 hover:underline active:opacity-75 font-medium cursor-pointer shrink-0"
                  title="সরাসরি কল করুন"
                >
                  <Phone size={10} className="text-emerald-600 shrink-0" />
                  <span>{num}</span>
                </a>
              ))}
              {item.address && (
                <span className="flex items-center space-x-1 text-slate-500 break-words whitespace-normal">
                  <MapPin size={10} className="text-slate-400 shrink-0" />
                  <span className="break-words">{item.address}</span>
                </span>
              )}
            </div>
          )}
        </div>
        <div className="flex items-center space-x-1.5 shrink-0">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={() => onToggleSelection?.(item.id)}
            className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
            onClick={(e) => e.stopPropagation()}
          />
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setShowPdfPreview(true);
            }}
            className="p-1 text-emerald-700 hover:bg-emerald-100/70 rounded-md transition-colors"
            title="PDF প্রাকদর্শন"
          >
            <FileText size={15} />
          </button>
          <button
            type="button"
            onClick={() => onEdit(item)}
            className="p-1 text-blue-600 hover:bg-blue-100/70 rounded-md transition-colors"
            title="সম্পাদনা করুন"
          >
            <Edit2 size={15} />
          </button>
          <button
            onClick={() => setShowDeleteDialog(true)}
            className="p-1 text-red-600 hover:bg-red-100/70 rounded-md transition-colors"
            title="মুছে ফেলুন"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      {item.workDetails && (
        <div className="text-[11px] font-medium text-[#0D47A1] bg-gradient-to-r from-blue-50 via-indigo-50/80 to-sky-50 border border-blue-200/80 px-2.5 py-1.5 rounded-lg my-1.5 break-words whitespace-normal leading-relaxed shadow-2xs">
          {item.workDetails}
        </div>
      )}

      {/* Measurement / Calculation Box with smooth translucent gradient */}
      <div className="bg-gradient-to-r from-slate-50 to-white border border-slate-200/60 rounded-lg px-2.5 py-2 shadow-2xs">
        <div className="text-[11px] font-bold text-slate-700">
          {getMeasurementText()}
        </div>
        {(item.qty !== undefined || item.stm) && (
          <div className="flex justify-between items-center text-[9px] font-bold text-slate-400 mt-1 px-1 italic tracking-tighter">
            <span>পরিমাণ: {item.qty}</span>
            {item.stm && <span className="text-right">সূত্র: {item.stm}</span>}
          </div>
        )}
      </div>

      {/* Financial Details Row */}
      <div className="flex items-center justify-between text-[9.5px] font-bold text-slate-500 mt-2 px-0.5 border-t border-slate-100 pt-1">
        <span>Spend: <span className="text-rose-600">৳{Utils.toCleanString(item.spend || 0)}</span></span>
        <span>Profit: <span className="text-blue-600">৳{Utils.toCleanString(item.profit || 0)}</span></span>
        <span>Out: <span className="text-slate-600">৳{Utils.toCleanString(item.cashout || 0)}</span></span>
        <span>Cash: <span className="text-[#15803D]">৳{Utils.toCleanString((item.profit || 0) - (item.cashout || 0))}</span></span>
      </div>

      <div className={`flex items-center justify-between text-[10.5px] font-semibold text-slate-800 mt-1 pt-1.5 border-t ${isDue ? 'border-rose-100' : 'border-emerald-100'} px-0.5`}>
        <span>
          বিল: <span className="font-bold text-slate-900">৳{Utils.toCleanString(item.bill)}</span>
        </span>
        <span className="text-[#15803D]">
          পরিশোধিত: <span className="font-bold text-[#15803D]">৳{Utils.toCleanString(item.paid)}</span>
        </span>
        <span>
          {isDue ? (
            <span className="text-[9.5px] font-bold text-rose-600 bg-rose-50 border border-rose-200 px-1.5 py-0.2 rounded-md whitespace-nowrap inline-block shadow-2xs">
              বকেয়া: ৳{Utils.toCleanString(item.due)}
            </span>
          ) : (
            <span className="text-[9.5px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-200 px-1.5 py-0.2 rounded-md whitespace-nowrap inline-block shadow-2xs">
              বকেয়া: ৳{Utils.toCleanString(item.due)}
            </span>
          )}
        </span>
      </div>

      {showDeleteDialog && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl border border-slate-100">
            <div className="flex items-center space-x-3 text-red-600 mb-3">
              <AlertTriangle size={24} />
              <h3 className="text-lg font-bold text-slate-900">মুছে ফেলার নিশ্চিতকরণ</h3>
            </div>
            <p className="text-sm text-slate-600 mb-5">
              আপনি কি নিশ্চিত যে এই হিসাবটি মুছে ফেলতে চান?
            </p>
            <div className="flex items-center justify-end space-x-3">
              <button
                onClick={() => setShowDeleteDialog(false)}
                className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100 transition-colors"
              >
                বাতিল
              </button>
              <button
                onClick={() => {
                  setShowDeleteDialog(false);
                  onDelete(item.id);
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-red-600 text-white hover:bg-red-700 transition-colors shadow-xs"
              >
                হ্যাঁ, ডিলিট করুন
              </button>
            </div>
          </div>
        </div>
      )}
      {showPdfPreview && createPortal(
        <SingleGroupPdfPreviewModal
          group={singleItemGroup}
          mode={mode}
          onClose={() => setShowPdfPreview(false)}
        />,
        document.body
      )}
    </div>
  );
};
