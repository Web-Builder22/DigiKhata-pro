import { Invoice } from '../types';
import { Printer, Download, CreditCard, User, Tag, FileText } from 'lucide-react';

interface InvoicePrinterProps {
  invoice: Invoice;
  businessName: string;
  lang: 'en' | 'ur';
  onClose: () => void;
}

export default function InvoicePrinter({ invoice, businessName, lang, onClose }: InvoicePrinterProps) {
  const triggerPrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-900/60 backdrop-blur-sm flex justify-center items-center p-4">
      <div className="bg-white text-gray-800 rounded-2xl w-full max-w-3xl shadow-2xl border border-gray-100 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header toolbar */}
        <div className="bg-zinc-900 text-white p-4 flex justify-between items-center print:hidden">
          <div className="flex items-center gap-2">
            <FileText className="h-[18px] w-[18px] text-emerald-400" />
            <span className="font-semibold text-sm">
              {lang === 'en' ? `Invoice Preview: ${invoice.invoiceNumber}` : `بل کا معائنہ: ${invoice.invoiceNumber}`}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              id="print-btn"
              onClick={triggerPrint}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors"
            >
              <Printer className="h-4 w-4" />
              <span>{lang === 'en' ? 'Print / Save PDF' : 'پرنٹ / پی ڈی ایف'}</span>
            </button>
            <button
              id="close-preview-btn"
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-gray-300 hover:text-white text-xs font-semibold"
            >
              {lang === 'en' ? 'Dismiss' : 'بند کریں'}
            </button>
          </div>
        </div>

        {/* Invoice Sheets (Actual Printable Paper) */}
        <div id="printable-invoice-sheet" className="p-8 overflow-y-auto flex-1 bg-white print:p-0">
          {/* Store Title */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-gray-100 pb-6 mb-6 gap-4">
            <div>
              <h2 className="text-2xl font-black text-emerald-950 tracking-tight select-all">
                {businessName}
              </h2>
              <p className="text-xs text-gray-500 mt-1 select-all font-mono">
                {lang === 'en' ? 'Authorized Invoice Receipt' : 'لیجر تصدیق شدہ رسید'}
              </p>
            </div>
            <div className="text-left md:text-right font-mono">
              <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold uppercase mb-2 ${
                invoice.isPaid 
                  ? 'bg-emerald-100 text-emerald-800 border-emerald-200' 
                  : 'bg-amber-100 text-amber-800 border-amber-200'
              }`}>
                {invoice.isPaid ? (lang === 'en' ? 'PAID' : 'ادا شدہ') : (lang === 'en' ? 'PENDING' : 'بقایا')}
              </span>
              <p className="text-xs text-gray-500">{lang === 'en' ? 'Invoice' : 'بل نمبر'}: <strong className="text-gray-900">{invoice.invoiceNumber}</strong></p>
              <p className="text-xs text-gray-500">{lang === 'en' ? 'Date' : 'تاریخ'}: {invoice.date}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-stone-50 p-4 rounded-xl border border-stone-100 select-all">
              <span className="text-[10px] uppercase tracking-wider text-gray-400 font-bold block mb-2">{lang === 'en' ? 'Bill To:' : 'بل بنام:'}</span>
              <h4 className="font-bold text-gray-800 flex items-center gap-1.5 text-sm">
                <User id="invoice-user-icon" className="h-4 w-4 text-emerald-600" />
                {invoice.customerName}
              </h4>
              {invoice.customerPhone && (
                <p className="text-xs text-gray-500 mt-1 font-mono">Ph: {invoice.customerPhone}</p>
              )}
            </div>
            <div className="bg-stone-50 p-4 rounded-xl border border-stone-100 font-mono text-xs">
              <span className="text-[10px] uppercase tracking-wider text-gray-400 font-bold block mb-2">{lang === 'en' ? 'Ledger Metadata:' : 'لیجر معلومات:'}</span>
              <p className="text-gray-600">{lang === 'en' ? 'Issued By' : 'جاری کنندہ'}: {invoice.createdBy}</p>
              <p className="text-gray-600 mt-1">{lang === 'en' ? 'Terms' : 'شروط'}: {lang === 'en' ? 'Due on Receipt / 10 Days' : '۱۰ یوم کے اندر ادائیگی لازمی ہے'}</p>
            </div>
          </div>

          {/* Items Table */}
          <table className="w-full text-left mb-8 border-collapse">
            <thead>
              <tr className="border-b border-gray-200 text-gray-400 text-[10px] uppercase font-bold tracking-wider">
                <th className="py-2.5 px-2">{lang === 'en' ? 'Item Name' : 'اشیاء'}</th>
                <th className="py-2.5 px-2 text-right">{lang === 'en' ? 'Qty' : 'تعداد'}</th>
                <th className="py-2.5 px-2 text-right">{lang === 'en' ? 'Price (Rs)' : 'فروخت قیمت'}</th>
                <th className="py-2.5 px-2 text-right">{lang === 'en' ? 'Total (Rs)' : 'کل رقم'}</th>
              </tr>
            </thead>
            <tbody>
              {invoice.items.map((item, index) => (
                <tr key={index} className="border-b border-gray-100 text-sm">
                  <td className="py-3 px-2 font-medium text-gray-900">{item.name}</td>
                  <td className="py-3 px-2 text-right text-gray-600 font-mono">{item.quantity}</td>
                  <td className="py-3 px-2 text-right text-gray-600 font-mono">Rs {item.price.toLocaleString()}</td>
                  <td className="py-3 px-2 text-right font-semibold text-emerald-950 font-mono">Rs {item.total.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Sums */}
          <div className="flex justify-end font-mono">
            <div className="w-full max-w-xs text-right text-sm space-y-2 select-all">
              <div className="flex justify-between border-b border-stone-100 pb-2 text-gray-500">
                <span>{lang === 'en' ? 'Subtotal' : 'سب ٹوٹل'}:</span>
                <span>Rs {invoice.subTotal.toLocaleString()}</span>
              </div>
              {invoice.discount > 0 && (
                <div className="flex justify-between border-b border-stone-100 pb-2 text-emerald-600">
                  <span className="flex items-center gap-1 justify-end">
                    <Tag id="discount-invoice-tag" className="h-3 w-3" />
                    {lang === 'en' ? 'Discount:-' : 'رعایت:-'}
                  </span>
                  <span>- Rs {invoice.discount.toLocaleString()}</span>
                </div>
              )}
              {invoice.tax > 0 && (
                <div className="flex justify-between border-b border-stone-100 pb-2 text-gray-500">
                  <span>{lang === 'en' ? 'Tax/VAT' : 'ٹیکس'}:</span>
                  <span>+ Rs {invoice.tax.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between font-black text-lg text-emerald-950 border-t-2 border-emerald-950 pt-2 text-right leading-none">
                <span>{lang === 'en' ? 'Total' : 'کل رقم'}:</span>
                <span>Rs {invoice.total.toLocaleString()}</span>
              </div>
            </div>
          </div>

          <div className="mt-12 text-center text-[10px] text-gray-400 border-t border-gray-100 pt-6 font-mono select-none">
            <p>{lang === 'en' ? 'Thank you for your business! Powered by DigiKhata' : 'کاروبار کا شکریہ! ڈیجی کھاتا لیجر کی تصدیق شدہ رسید'}</p>
            <p className="mt-1">Generated electronically at {new Date().toLocaleString()}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
