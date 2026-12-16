import React, { useRef, useState } from 'react';
import { X, FileText, Download, Printer, Loader2 } from 'lucide-react';
import { GroupedHisab } from '../types';
import { exportDomToPdf } from '../util/pdfUtils';
import { Utils } from '../util/utils';

interface PdfReportModalProps {
  groupedList: GroupedHisab[];
  onClose: () => void;
}

export const PdfReportModal: React.FC<PdfReportModalProps> = ({
  groupedList,
  onClose
}) => {
  const reportRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);

  const totalBill = groupedList.reduce((acc, g) => acc + g.totalBill, 0);
  const totalPaid = groupedList.reduce((acc, g) => acc + g.totalPaid, 0);
  const totalDue = groupedList.reduce((acc, g) => acc + g.totalDue, 0);

  const generatePdf = async () => {
    if (!reportRef.current) return;
    setIsExporting(true);
    try {
      const today = new Date().toISOString().split('T')[0];
      await exportDomToPdf(reportRef.current, `HisabBook_Full_Report_${today}.pdf`);
    } catch {
      alert('পিডিএফ তৈরি করতে সমস্যা হয়েছে');
    } finally {
      setIsExporting(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 z-50 overflow-y-auto animate-fade-in">
      <div className="bg-white rounded-2xl max-w-4xl w-full shadow-2xl border border-slate-100 my-4 flex flex-col max-h-[92vh] overflow-hidden">
        {/* Modal Header */}
        <div className="bg-[#1B5E20] text-white px-4 py-3.5 flex items-center justify-between shrink-0" style={{ backgroundColor: '#1B5E20' }}>
          <div className="flex items-center space-x-2">
            <FileText size={20} className="text-emerald-300" />
            <h2 className="text-base font-bold text-white">হিসাব খাতা সর্বমোট রিপোর্ট (Full Report)</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/10 text-white transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Report Content Paper Box */}
        <div className="p-3 sm:p-5 overflow-y-auto flex-1 space-y-4 bg-slate-100/80">
          <div
            ref={reportRef}
            data-pdf-content="true"
            className="bg-[#ffffff] p-6 sm:p-8 rounded-2xl border-2 border-emerald-800/20 space-y-5 shadow-md w-full"
            style={{ backgroundColor: '#ffffff', color: '#1e293b' }}
          >
            <div className="border-b-2 border-green-600/35 pb-4 flex justify-between items-center" style={{ borderBottom: '2px solid rgba(22, 163, 74, 0.35)' }}>
              <div>
                <div className="flex items-center space-x-2">
                  <span className="bg-green-200 text-green-900 border border-green-300 p-1.5 rounded-lg" style={{ backgroundColor: '#bbf7d0', color: '#14532d', borderColor: '#86efac' }}>
                    <FileText size={18} />
                  </span>
                  <h1 className="text-2xl sm:text-3xl font-bold text-[#15803d]" style={{ color: '#15803d' }}>
                    হিসাব খাতা - সার্বিক হিসাব বিবরণী
                  </h1>
                </div>
                <p className="text-sm text-slate-500 mt-1">তারিখ: {new Date().toLocaleDateString('bn-BD')} | সময়: {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</p>
              </div>
              <div className="text-right">
                <div className="bg-green-200 text-green-900 border border-green-300 text-sm font-bold px-3.5 py-1.5 rounded-lg shadow-xs inline-block" style={{ backgroundColor: '#bbf7d0', color: '#14532d', borderColor: '#86efac' }}>
                  সর্বমোট এন্ট্রি: {groupedList.flatMap(g => g.items).length} টি
                </div>
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl flex items-center justify-between border border-slate-500 text-center shadow-xs" style={{ backgroundColor: '#ffffff', borderColor: '#64748b', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ flex: 1, textAlign: 'center' }}>
                <div className="text-xs sm:text-sm font-bold text-emerald-900" style={{ color: '#065f46' }}>মোট বিল</div>
                <div className="text-base sm:text-xl font-extrabold text-slate-900 mt-0.5" style={{ color: '#0f172a' }}>৳{Utils.toCleanString(totalBill)}</div>
              </div>
              <div style={{ width: '1px', height: '36px', backgroundColor: '#a7f3d0' }}></div>
              <div style={{ flex: 1, textAlign: 'center' }}>
                <div className="text-xs sm:text-sm font-bold text-emerald-900" style={{ color: '#065f46' }}>মোট পরিশোধিত</div>
                <div className="text-base sm:text-xl font-extrabold text-emerald-700 mt-0.5" style={{ color: '#047857' }}>৳{Utils.toCleanString(totalPaid)}</div>
              </div>
              <div style={{ width: '1px', height: '36px', backgroundColor: '#a7f3d0' }}></div>
              <div style={{ flex: 1, textAlign: 'center' }}>
                <div className="text-xs sm:text-sm font-bold text-emerald-900" style={{ color: '#065f46' }}>মোট বকেয়া</div>
                <div className="text-base sm:text-xl font-extrabold text-red-600 mt-0.5" style={{ color: '#dc2626' }}>৳{Utils.toCleanString(totalDue)}</div>
              </div>
            </div>

            <div className="space-y-4">
              {groupedList.flatMap(g => g.items).map((item) => (
                <div
                  key={item.id}
                  data-pdf-block="true"
                  className="rounded-xl border border-slate-500 overflow-hidden bg-white shadow-xs"
                  style={{ backgroundColor: '#ffffff', borderColor: '#64748b' }}
                >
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
                          <div
                            className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-[13px]"
                            style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '4px 8px' }}
                          >
                            <span className="whitespace-nowrap font-medium text-slate-800" style={{ color: '#1e293b', whiteSpace: 'nowrap' }}>
                              <span className="text-slate-600 font-normal" style={{ color: '#475569' }}>তারিখ:</span>{' '}
                              <span className="font-semibold text-slate-800" style={{ color: '#1e293b' }}>{item.date || '-'}</span>
                            </span>
                            <span className="text-slate-300 select-none" style={{ color: '#cbd5e1' }}>|</span>
                            <span className="whitespace-nowrap font-medium text-slate-800" style={{ color: '#1e293b', whiteSpace: 'nowrap' }}>
                              <span className="text-slate-600 font-normal" style={{ color: '#475569' }}>নাম:</span>{' '}
                              <span className="font-bold text-slate-900" style={{ color: '#0f172a' }}>{item.name || '-'}</span>
                            </span>
                            <span className="text-slate-300 select-none" style={{ color: '#cbd5e1' }}>|</span>
                            <span className="whitespace-nowrap font-medium text-slate-800" style={{ color: '#1e293b', whiteSpace: 'nowrap' }}>
                              <span className="text-slate-600 font-normal" style={{ color: '#475569' }}>ধরন:</span>{' '}
                              <span className="font-semibold text-slate-800" style={{ color: '#1e293b' }}>{item.workDetails || item.hisabType || '-'}</span>
                            </span>
                            <span className="text-slate-300 select-none" style={{ color: '#cbd5e1' }}>|</span>
                            <span className="whitespace-nowrap font-medium text-slate-800" style={{ color: '#1e293b', whiteSpace: 'nowrap' }}>
                              <span className="text-slate-600 font-normal" style={{ color: '#475569' }}>পরিমাণ:</span>{' '}
                              <span className="font-semibold text-slate-800" style={{ color: '#1e293b' }}>{item.unit || '-'}</span>
                            </span>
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
                          </div>
                        </td>
                      </tr>

                      <tr
                        data-pdf-preserve-bg="true"
                        className="bg-white"
                        style={{ backgroundColor: '#ffffff', color: '#1e293b' }}
                      >
                        <td
                          className="px-3 py-3 text-slate-800 text-sm leading-relaxed break-words whitespace-pre-wrap align-middle"
                          style={{ color: '#1e293b', backgroundColor: '#ffffff', verticalAlign: 'middle', lineHeight: '1.55' }}
                        >
                          {(item.stm || '')
                            .split(/\r?\n/)
                            .map((l) => l.trim().replace(/[ \t]*\+$/, '').trim())
                            .filter(Boolean)
                            .join('\n') || '-'}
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
                </div>
              ))}
            </div>

            <div data-pdf-block="true" className="pt-4 border-t border-slate-200 flex justify-between items-center text-xs sm:text-sm text-slate-500">
              <div>সঠিক হিসাব ও স্বচ্ছতা নিশ্চিতকরণে প্রস্তুতকৃত বিবরণী</div>
              <div>স্বাক্ষর: ___________________________</div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between p-3.5 border-t border-slate-100 shrink-0 bg-white">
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
              onClick={generatePdf}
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
