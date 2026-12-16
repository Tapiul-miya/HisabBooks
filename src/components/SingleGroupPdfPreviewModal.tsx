import React, { useRef, useState } from 'react';
import { X, FileText, Download, Printer, User, Phone, MapPin, Calendar, Wrench, Loader2 } from 'lucide-react';
import { GroupedHisab, GroupByMode } from '../types';
import { exportDomToPdf, exportSingleGroupPdf } from '../util/pdfUtils';
import { Utils } from '../util/utils';

interface SingleGroupPdfPreviewModalProps {
  group: GroupedHisab;
  mode?: GroupByMode;
  onClose: () => void;
}

export const SingleGroupPdfPreviewModal: React.FC<SingleGroupPdfPreviewModalProps> = ({
  group,
  mode = GroupByMode.BY_USER_DETAILS,
  onClose
}) => {
  const reportRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [withBill, setWithBill] = useState(false);

  const handleDownload = async () => {
    if (!reportRef.current) return;
    setIsExporting(true);
    try {
      const filename = exportSingleGroupPdf(group, mode);
      await exportDomToPdf(reportRef.current, filename);
    } catch {
      alert('পিডিএফ ডাউনলোড করতে সমস্যা হয়েছে');
    } finally {
      setIsExporting(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const isDateWorkMode = mode === GroupByMode.BY_DATE_WORK;
  const entryCount = group.itemCount ?? group.items.filter(item => (item.qty || 0) > 0).length;

  const workQtyText = (() => {
    const type = (group.hisabType || '').toLowerCase();
    if (type.includes('trip')) {
      return `${Math.round(group.totalQty)} ট্রিপ`;
    } else if (type.includes('hour')) {
      return Utils.minuteToHour(group.totalQty);
    } else if (type.includes('bigha')) {
      return Utils.formatKathaToBigha(group.totalQty);
    } else if (type.includes('monthly') || type.includes('month')) {
      return group.ymd && group.ymd !== '00D'
        ? group.ymd
        : Utils.formatDaysToYMD(group.totalQty);
    } else if (type.includes('driver')) {
      const ymdVal = group.ymd && group.ymd !== '00D'
        ? group.ymd
        : Utils.formatDaysToYMD(group.totalQty);
      return `${Math.round(group.totalQty)} দিন (${ymdVal})`;
    }
    return Utils.toCleanString(group.totalQty);
  })();

  const formattedGroupWorkDetails = group.workDetails
    ? Utils.formatGroupWorkDetails(group.workDetails)
    : '';

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 z-50 overflow-y-auto animate-fade-in">
      <div className="bg-white rounded-2xl max-w-4xl w-full shadow-2xl border border-slate-100 my-4 flex flex-col max-h-[92vh] overflow-hidden">
        {/* Modal Header */}
        <div className="bg-[#1B5E20] text-white px-4 py-3.5 flex items-center justify-between shrink-0" style={{ backgroundColor: '#1B5E20' }}>
          <div className="flex items-center space-x-2">
            <FileText size={20} className="text-emerald-300" />
            <h2 className="font-bold text-base text-white">পিডিএফ রিপোর্ট প্রাকদর্শন (Preview)</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/10 text-white transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Preview Options Toolbar (Preview-only, not included in PDF) */}
        <div className="bg-emerald-50/90 border-b border-emerald-200/80 px-4 py-2 flex flex-wrap items-center justify-between gap-2 shrink-0 print:hidden">
          <div className="text-xs font-semibold text-emerald-900">রিপোর্ট অপশন:</div>

          <label
            className={`inline-flex items-center space-x-2 px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer transition-all select-none shadow-2xs ${
              withBill
                ? 'bg-emerald-100 text-emerald-950 border-emerald-600'
                : 'bg-white text-slate-700 border-emerald-200 hover:bg-emerald-50'
            }`}
          >
            <input
              type="checkbox"
              checked={withBill}
              onChange={(e) => setWithBill(e.target.checked)}
              className="w-3.5 h-3.5 rounded accent-[#1B5E20] cursor-pointer"
            />
            <span>with bill</span>
          </label>
        </div>

        {/* Printable Document Preview Container */}
        <div className="p-3 sm:p-5 overflow-y-auto space-y-4 bg-slate-100/80 flex-1">
          {/* Virtual PDF Document Paper */}
          <div
            ref={reportRef}
            data-pdf-content="true"
            className="bg-[#ffffff] p-6 sm:p-8 rounded-2xl shadow-md border-2 border-emerald-800/20 text-slate-800 space-y-5 font-sans print:shadow-none print:border-none w-full"
            style={{ backgroundColor: '#ffffff', color: '#1e293b' }}
          >
            {/* Header / Brand */}
            <div className="border-b-2 border-green-600/35 pb-4 flex justify-between items-start" style={{ borderBottom: '2px solid rgba(22, 163, 74, 0.35)' }}>
              <div>
                <div className="flex items-center space-x-2">
                  <span className="bg-green-200 text-green-900 border border-green-300 p-1.5 rounded-lg" style={{ backgroundColor: '#bbf7d0', color: '#14532d', borderColor: '#86efac' }}>
                    <FileText size={18} />
                  </span>
                  <h1 className="text-2xl sm:text-3xl font-bold text-[#15803d]" style={{ color: '#15803d' }}>
                    হিসাব খাতা রিপোর্ট (Hisab Statement)
                  </h1>
                </div>
                <p className="text-sm text-slate-500 mt-1">
                  মোড: {isDateWorkMode ? 'তারিখ ও কাজ অনুযায়ী' : 'ব্যক্তি বা বিষয় অনুযায়ী'} | তারিখ: {new Date().toLocaleDateString('bn-BD')}
                </p>
              </div>
              <div className="text-right">
                <span className="bg-green-200 text-green-900 border border-green-300 text-sm font-bold px-3.5 py-1.5 rounded-lg shadow-xs inline-block" style={{ backgroundColor: '#bbf7d0', color: '#14532d', borderColor: '#86efac' }}>
                  হিসাব বিবরণী
                </span>
              </div>
            </div>

            {/* Customer / Group Details Box */}
            <div className="bg-[#f0fdf4] p-4 rounded-xl border border-slate-500 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm shadow-xs" style={{ backgroundColor: '#f0fdf4', borderColor: '#64748b' }}>
              {isDateWorkMode ? (
                <>
                  <div className="flex items-center space-x-2 font-bold text-slate-900 col-span-1 sm:col-span-2">
                    <Calendar size={15} className="text-[#1B5E20]" />
                    <span>তারিখ: {group.date || 'নির্দিষ্ট নেই'}</span>
                  </div>
                  {(group.hisabType || formattedGroupWorkDetails) && (
                    <div className="flex items-center space-x-2 text-slate-700 col-span-1 sm:col-span-2">
                      <Wrench size={15} className="text-emerald-700" />
                      <span>কাজ / বিবরণ: {group.hisabType} {formattedGroupWorkDetails ? `(${formattedGroupWorkDetails})` : ''}</span>
                    </div>
                  )}
                </>
              ) : (
                <>
                  {group.name && (
                    <div className="flex items-center space-x-2 font-bold text-slate-900">
                      <User size={15} className="text-[#1B5E20]" />
                      <span>নাম: {group.name}</span>
                    </div>
                  )}
                  {group.mobile && (
                    <div className="flex items-center space-x-2 text-slate-700">
                      <Phone size={15} className="text-emerald-700" />
                      <span>মোবাইল: {group.mobile}</span>
                    </div>
                  )}
                  {group.address && (
                    <div className="flex items-center space-x-2 text-slate-700 col-span-1 sm:col-span-2">
                      <MapPin size={15} className="text-emerald-700 shrink-0" />
                      <span>ঠিকানা: {group.address}</span>
                    </div>
                  )}
                  {group.hisabType && (
                    <div className="col-span-1 sm:col-span-2 text-slate-600">
                      <span className="font-semibold text-slate-700">ধরন / বিবরণ:</span> {group.hisabType} {formattedGroupWorkDetails ? `(${formattedGroupWorkDetails})` : ''}
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Summary Highlights */}
            <div className="bg-white p-3 sm:p-4 rounded-xl flex items-center justify-between gap-1 border border-slate-500 text-center shadow-xs" style={{ backgroundColor: '#ffffff', borderColor: '#64748b', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ flex: 1, textAlign: 'center', minWidth: 0, padding: '0 4px' }}>
                <div className="text-xs sm:text-sm font-bold text-emerald-900" style={{ color: '#065f46' }}>এন্ট্রি সংখ্যা</div>
                <div className="text-sm sm:text-lg font-extrabold text-blue-800 mt-0.5 break-words" style={{ color: '#1e40af' }}>{entryCount} টি</div>
              </div>
              <div style={{ width: '1px', height: '36px', backgroundColor: '#a7f3d0', flexShrink: 0 }}></div>
              <div style={{ flex: 1, textAlign: 'center', minWidth: 0, padding: '0 4px' }}>
                <div className="text-xs sm:text-sm font-bold text-emerald-900" style={{ color: '#065f46' }}>কাজের পরিমাণ</div>
                <div className="text-sm sm:text-lg font-extrabold text-amber-800 mt-0.5 break-words" style={{ color: '#92400e' }}>{workQtyText}</div>
              </div>
              {withBill && (
                <>
                  <div style={{ width: '1px', height: '36px', backgroundColor: '#a7f3d0', flexShrink: 0 }}></div>
                  <div style={{ flex: 1, textAlign: 'center', minWidth: 0, padding: '0 4px' }}>
                    <div className="text-xs sm:text-sm font-bold text-emerald-900" style={{ color: '#065f46' }}>মোট বিল</div>
                    <div className="text-sm sm:text-lg font-extrabold text-slate-900 mt-0.5 break-words" style={{ color: '#0f172a' }}>৳{Utils.toCleanString(group.totalBill)}</div>
                  </div>
                  <div style={{ width: '1px', height: '36px', backgroundColor: '#a7f3d0', flexShrink: 0 }}></div>
                  <div style={{ flex: 1, textAlign: 'center', minWidth: 0, padding: '0 4px' }}>
                    <div className="text-xs sm:text-sm font-bold text-emerald-900" style={{ color: '#065f46' }}>মোট পরিশোধিত</div>
                    <div className="text-sm sm:text-lg font-extrabold text-emerald-700 mt-0.5 break-words" style={{ color: '#047857' }}>৳{Utils.toCleanString(group.totalPaid)}</div>
                  </div>
                  <div style={{ width: '1px', height: '36px', backgroundColor: '#a7f3d0', flexShrink: 0 }}></div>
                  <div style={{ flex: 1, textAlign: 'center', minWidth: 0, padding: '0 4px' }}>
                    <div className="text-xs sm:text-sm font-bold text-emerald-900" style={{ color: '#065f46' }}>মোট বকেয়া</div>
                    <div className="text-sm sm:text-lg font-extrabold text-red-600 mt-0.5 break-words" style={{ color: '#dc2626' }}>৳{Utils.toCleanString(group.totalDue)}</div>
                  </div>
                </>
              )}
            </div>

            {/* Items List: Both headers repeated cleanly above every row */}
            <div className="space-y-4">
              {group.items.map((item) => {
                const isHourItem = (item.hisabType || group.hisabType || '').toLowerCase().includes('hour');
                const hasJoinEndDate = !isHourItem && Utils.hasJoinEndDateBlocks(item.stm || '');
                const cleanLineEndPlus = (line: string) => line.trim().replace(/[ \t]*\+$/, '').trim();
                const cleanMultiLineStm = (text: string) =>
                  text
                    .split(/\r?\n/)
                    .map(cleanLineEndPlus)
                    .filter(Boolean)
                    .join('\n');

                const hourDetails =
                  isHourItem && item.stm
                    ? Utils.parseStartStopDetails(item.stm)
                    : '';
                const formattedHourDetails = hourDetails
                  ? cleanMultiLineStm(hourDetails.replace(/ \+ /g, '\n'))
                  : '';
                const cleanRawStm = item.stm ? cleanMultiLineStm(item.stm) : '';
                const workStatementDisplay = formattedHourDetails || cleanRawStm || '-';

                const stmLines = (item.stm || '')
                  .split(/\r?\n/)
                  .map(cleanLineEndPlus)
                  .filter(Boolean);
                const rawPeriodDetails =
                  isHourItem && item.stm
                    ? Utils.parseStartStopDetails(item.stm, false)
                    : hasJoinEndDate && item.stm
                    ? Utils.parseJoinEndDateDetails(item.stm)
                    : '';
                const periodDetailLines = rawPeriodDetails
                  ? rawPeriodDetails.split(/\r?\n/).map(cleanLineEndPlus).filter(Boolean)
                  : [];

                const pairedRows: { left: string; right: string }[] = (() => {
                  if (isHourItem && stmLines.length > 0) {
                    if (periodDetailLines.length === stmLines.length) {
                      return stmLines.map((line, idx) => ({
                        left: `${idx + 1}. ${line}`,
                        right: `${idx + 1}. ${periodDetailLines[idx]}`,
                      }));
                    }
                    return stmLines.map((line, idx) => {
                      const perLineDetail = cleanLineEndPlus(Utils.parseStartStopDetails(line, false));
                      return {
                        left: `${idx + 1}. ${line}`,
                        right: perLineDetail ? `${idx + 1}. ${perLineDetail}` : '',
                      };
                    });
                  }
                  if (hasJoinEndDate && stmLines.length > 0) {
                    const joinDetailLines = rawPeriodDetails
                      ? rawPeriodDetails.split(/\r?\n/).map(cleanLineEndPlus).filter(Boolean)
                      : [];
                    return stmLines.map((line, idx) => ({
                      left: `${idx + 1}. ${line}`,
                      right: joinDetailLines[idx] || (idx === 0 && joinDetailLines.length === 0 ? cleanMultiLineStm(rawPeriodDetails) : ''),
                    }));
                  }
                  return [{
                    left: cleanRawStm || '-',
                    right: '-',
                  }];
                })();

                const metaLeftContent = (
                  <div
                    className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-[13px]"
                    style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '4px 8px' }}
                  >
                    {isDateWorkMode ? (
                      <span className="whitespace-nowrap font-medium text-slate-800" style={{ color: '#1e293b', whiteSpace: 'nowrap' }}>
                        <span className="text-slate-600 font-normal" style={{ color: '#475569' }}>গ্রাহকের নাম:</span>{' '}
                        <span className="font-bold text-slate-900" style={{ color: '#0f172a' }}>{item.name || '-'}</span>
                      </span>
                    ) : (
                      <span className="whitespace-nowrap font-medium text-slate-800" style={{ color: '#1e293b', whiteSpace: 'nowrap' }}>
                        <span className="text-slate-600 font-normal" style={{ color: '#475569' }}>তারিখ:</span>{' '}
                        <span className="font-semibold text-slate-800" style={{ color: '#1e293b' }}>{item.date || '-'}</span>
                      </span>
                    )}
                    <span className="text-slate-300 select-none" style={{ color: '#cbd5e1' }}>|</span>
                    <span className="whitespace-nowrap font-medium text-slate-800" style={{ color: '#1e293b', whiteSpace: 'nowrap' }}>
                      <span className="text-slate-600 font-normal" style={{ color: '#475569' }}>পরিমাণ:</span>{' '}
                      <span className="font-semibold text-slate-800" style={{ color: '#1e293b' }}>{item.unit || '-'}</span>
                    </span>
                    {withBill && (
                      <>
                        <span className="text-slate-300 select-none" style={{ color: '#cbd5e1' }}>|</span>
                        <span className="whitespace-nowrap font-medium text-slate-800" style={{ color: '#1e293b', whiteSpace: 'nowrap' }}>
                          <span className="text-slate-600 font-normal" style={{ color: '#475569' }}>দর:</span>{' '}
                          <span className="font-semibold text-slate-800" style={{ color: '#1e293b' }}>৳{Utils.toCleanString(item.rate || 0)}</span>
                        </span>
                        <span className="text-slate-300 select-none" style={{ color: '#cbd5e1' }}>|</span>
                        <span className="whitespace-nowrap font-bold text-slate-900" style={{ color: '#0f172a', whiteSpace: 'nowrap' }}>
                          <span className="text-slate-600 font-normal" style={{ color: '#475569' }}>বিল:</span>{' '}
                          <span className="font-bold text-slate-900" style={{ color: '#0f172a' }}>৳{Utils.toCleanString(item.bill || 0)}</span>
                        </span>
                        <span className="text-slate-300 select-none" style={{ color: '#cbd5e1' }}>|</span>
                        <span className="whitespace-nowrap font-bold text-emerald-700" style={{ color: '#047857', whiteSpace: 'nowrap' }}>
                          <span className="font-semibold" style={{ color: '#047857' }}>পরিশোধিত:</span>{' '}
                          <span className="font-bold" style={{ color: '#047857' }}>৳{Utils.toCleanString(item.paid || 0)}</span>
                        </span>
                        <span className="text-slate-300 select-none" style={{ color: '#cbd5e1' }}>|</span>
                        <span className="whitespace-nowrap font-bold text-red-600" style={{ color: '#dc2626', whiteSpace: 'nowrap' }}>
                          <span className="font-semibold" style={{ color: '#dc2626' }}>বকেয়া:</span>{' '}
                          <span className="font-bold" style={{ color: '#dc2626' }}>৳{Utils.toCleanString(item.due || 0)}</span>
                        </span>
                      </>
                    )}
                  </div>
                );

                return (
                  <div
                    key={item.id}
                    data-pdf-block="true"
                    className="rounded-xl border border-slate-500 overflow-hidden bg-white shadow-xs"
                    style={{ backgroundColor: '#ffffff', borderColor: '#64748b' }}
                  >
                    {withBill ? (
                      <table
                        data-pdf-card-table="true"
                        className="w-full text-left text-sm border-collapse"
                        style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}
                      >
                        <colgroup>
                          <col style={{ width: '40%' }} />
                          <col style={{ width: '28%' }} />
                          <col style={{ width: '32%' }} />
                        </colgroup>
                        <thead>
                          <tr className="bg-green-200 text-green-900 border-b border-green-300" style={{ backgroundColor: '#bbf7d0', color: '#14532d' }}>
                            <th
                              className="px-3 py-2.5 font-bold text-green-900 border-r border-green-300"
                              style={{ backgroundColor: '#bbf7d0', color: '#14532d', borderRight: '1px solid #86efac', borderBottom: '1px solid #86efac' }}
                            >
                              কাজের বক্তব্য
                            </th>
                            <th
                              className="px-3 py-2.5 font-bold text-green-900 border-r border-green-300"
                              style={{ backgroundColor: '#bbf7d0', color: '#14532d', borderRight: '1px solid #86efac', borderBottom: '1px solid #86efac' }}
                            >
                              অতিরিক্ত বিলের তথ্য
                            </th>
                            <th
                              className="px-3 py-2.5 font-bold text-green-900"
                              style={{ backgroundColor: '#bbf7d0', color: '#14532d', borderBottom: '1px solid #86efac' }}
                            >
                              টাকা পরিশোধের বিবরণ
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {/* Second Header: Row Metadata Summary Bar */}
                          <tr
                            data-pdf-preserve-bg="true"
                            className="bg-slate-50 border-b border-slate-300"
                            style={{ backgroundColor: '#f8fafc' }}
                          >
                            <td
                              colSpan={3}
                              data-pdf-meta-bar="true"
                              className="px-3 py-2 border-b border-slate-300 text-slate-700"
                              style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #cbd5e1', color: '#334155' }}
                            >
                              {metaLeftContent}
                            </td>
                          </tr>

                          {/* Row Data (3 Columns) */}
                          <tr
                            data-pdf-preserve-bg="true"
                            className="bg-white"
                            style={{ backgroundColor: '#ffffff', color: '#1e293b' }}
                          >
                            <td
                              className="px-3 py-3 text-slate-800 text-sm leading-relaxed break-words whitespace-pre-wrap align-middle"
                              style={{ color: '#1e293b', backgroundColor: '#ffffff', verticalAlign: 'middle', lineHeight: '1.55' }}
                            >
                              {workStatementDisplay}
                            </td>
                            <td
                              className="px-3 py-3 text-slate-700 text-sm leading-relaxed break-words whitespace-pre-wrap align-middle"
                              style={{ color: '#334155', backgroundColor: '#ffffff', verticalAlign: 'middle', lineHeight: '1.55' }}
                            >
                              {item.billStm || '-'}
                            </td>
                            <td
                              className="px-3 py-3 text-slate-700 text-sm leading-relaxed break-words whitespace-pre-wrap align-middle"
                              style={{ color: '#334155', backgroundColor: '#ffffff', verticalAlign: 'middle', lineHeight: '1.55' }}
                            >
                              {item.paidStm || '-'}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    ) : (
                      <table
                        data-pdf-card-table="true"
                        className="w-full text-left text-sm border-collapse"
                        style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}
                      >
                        <colgroup>
                          <col style={{ width: '60%' }} />
                          <col style={{ width: '40%' }} />
                        </colgroup>
                        <thead>
                          <tr className="bg-green-200 text-green-900 border-b border-green-300" style={{ backgroundColor: '#bbf7d0', color: '#14532d' }}>
                            <th
                              className="px-3 py-2.5 font-bold text-green-900 border-r border-green-300"
                              style={{ backgroundColor: '#bbf7d0', color: '#14532d', borderRight: '1px solid #86efac', borderBottom: '1px solid #86efac' }}
                            >
                              কাজের বক্তব্য
                            </th>
                            <th
                              className="px-3 py-2.5 font-bold text-green-900"
                              style={{ backgroundColor: '#bbf7d0', color: '#14532d', borderBottom: '1px solid #86efac' }}
                            >
                              মেয়াদের বিস্তারিত
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {/* Second Header: Row Metadata Summary Bar */}
                          <tr
                            data-pdf-preserve-bg="true"
                            className="bg-slate-50 border-b border-slate-300"
                            style={{ backgroundColor: '#f8fafc' }}
                          >
                            <td
                              data-pdf-meta-bar="true"
                              className="px-3 py-2 border-b border-r border-slate-300 text-slate-700"
                              style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #cbd5e1', borderRight: '1px solid #cbd5e1', color: '#334155' }}
                            >
                              {metaLeftContent}
                            </td>
                            <td
                              data-pdf-meta-bar="true"
                              className="px-3 py-2 border-b border-slate-300 text-slate-700"
                              style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #cbd5e1', color: '#334155' }}
                            >
                            </td>
                          </tr>

                          {/* Paired Row Data (Each numbered line aligned horizontally across both columns) */}
                          {pairedRows.map((row, rowIdx) => {
                            const isFirst = rowIdx === 0;
                            const isLast = rowIdx === pairedRows.length - 1;
                            const isSingle = pairedRows.length === 1;
                            const cellPadding = isSingle
                              ? '12px'
                              : `${isFirst ? 10 : 3}px 12px ${isLast ? 10 : 3}px 12px`;

                            return (
                              <tr
                                key={rowIdx}
                                data-pdf-preserve-bg="true"
                                className="bg-white"
                                style={{ backgroundColor: '#ffffff', color: '#1e293b' }}
                              >
                                <td
                                  data-pdf-compact-cell="true"
                                  className="text-slate-800 text-sm leading-relaxed break-words whitespace-pre-wrap align-top border-r border-slate-300"
                                  style={{
                                    padding: cellPadding,
                                    color: '#1e293b',
                                    backgroundColor: '#ffffff',
                                    verticalAlign: 'top',
                                    lineHeight: '1.55',
                                    borderRight: '1px solid #cbd5e1',
                                  }}
                                >
                                  {row.left}
                                </td>
                                <td
                                  data-pdf-compact-cell="true"
                                  className="text-slate-800 text-sm leading-relaxed break-words whitespace-pre-wrap align-top"
                                  style={{
                                    padding: cellPadding,
                                    color: '#1e293b',
                                    backgroundColor: '#ffffff',
                                    verticalAlign: 'top',
                                    lineHeight: '1.55',
                                  }}
                                >
                                  {row.right}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    )}
                  </div>
                );
              })}
            </div>

            <div data-pdf-block="true" className="pt-4 border-t border-slate-200 flex justify-between items-center text-xs sm:text-sm text-slate-500">
              <div>সঠিক হিসাব ও স্বচ্ছতা নিশ্চিতকরণে প্রস্তুতকৃত বিবরণী</div>
              <div>স্বাক্ষর: ___________________________</div>
            </div>
          </div>
        </div>

        {/* Modal Actions */}
        <div className="bg-white border-t border-slate-100 p-3.5 shrink-0 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors"
          >
            বন্ধ করুন
          </button>
          <div className="flex items-center space-x-2">
            <button
              onClick={handlePrint}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors flex items-center space-x-1.5"
            >
              <Printer size={15} />
              <span>প্রিন্ট করুন</span>
            </button>
            <button
              onClick={handleDownload}
              disabled={isExporting}
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#1B5E20] hover:bg-emerald-900 disabled:opacity-60 transition-all flex items-center space-x-1.5 shadow-xs"
              style={{ backgroundColor: '#1B5E20' }}
            >
              {isExporting ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  <span>তৈরি হচ্ছে...</span>
                </>
              ) : (
                <>
                  <Download size={15} />
                  <span>PDF ডাউনলোড</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
