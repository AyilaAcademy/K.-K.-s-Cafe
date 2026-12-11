import React, { useState } from 'react';
import { 
  X, 
  Printer, 
  Download, 
  Copy, 
  Check, 
  FileText, 
  Info,
  ExternalLink,
  Sparkles
} from 'lucide-react';
import { printHtmlContent, downloadHtmlFile, buildPrintableHtml } from '../utils/printHelper';

interface PrintModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  htmlContent: string;
  plainTextContent: string;
  documentType: 'recipe' | 'grocery' | 'gift_tags';
}

export const PrintModal: React.FC<PrintModalProps> = ({
  isOpen,
  onClose,
  title,
  subtitle = '',
  htmlContent,
  plainTextContent,
  documentType,
}) => {
  const [copied, setCopied] = useState(false);
  const [printedStatus, setPrintedStatus] = useState<string | null>(null);

  if (!isOpen) return null;

  const handlePrintClick = () => {
    const result = printHtmlContent(title, subtitle, htmlContent);
    if (result.method === 'download') {
      setPrintedStatus('Downloaded printable sheet directly! Open it to print.');
    } else {
      setPrintedStatus('Print command sent to browser!');
    }
    setTimeout(() => setPrintedStatus(null), 4000);
  };

  const handleDownloadClick = () => {
    const fullHtml = buildPrintableHtml(title, subtitle, htmlContent);
    const safeName = title.toLowerCase().replace(/[^a-z0-9]/g, '_');
    downloadHtmlFile(fullHtml, `${safeName}_kk_cafe.html`);
    setPrintedStatus('File downloaded! Double click to open & print.');
    setTimeout(() => setPrintedStatus(null), 4000);
  };

  const handleCopyClick = () => {
    navigator.clipboard.writeText(plainTextContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const modalHeading = 
    documentType === 'recipe' 
      ? 'Print & Export Recipe Card' 
      : documentType === 'gift_tags' 
        ? 'Print Bakery Gift Tags & Treat Box Labels' 
        : 'Print & Export Grocery Sheet';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 backdrop-blur-xs p-3 sm:p-5 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-stone-200 animate-in fade-in zoom-in-95 duration-150 flex flex-col">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between bg-stone-50/80 rounded-t-3xl">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-pink-600 text-white flex items-center justify-center shadow-xs">
              <Printer className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-stone-900 font-display">
                {modalHeading}
              </h2>
              <p className="text-xs text-stone-500">
                Print directly or download a clean printable document
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Buttons Toolbar */}
        <div className="p-4 bg-pink-50/50 border-b border-pink-100 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handlePrintClick}
              className="flex items-center gap-2 px-4 py-2.5 bg-pink-600 hover:bg-pink-700 active:bg-pink-800 text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer"
              title="Open browser print dialog"
            >
              <Printer className="w-4 h-4" />
              <span>Print Now</span>
            </button>

            <button
              onClick={handleDownloadClick}
              className="flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-stone-50 border border-stone-200 text-stone-800 text-xs font-bold rounded-xl shadow-2xs transition-colors cursor-pointer"
              title="Download standalone HTML file that opens and prints easily in any browser"
            >
              <Download className="w-4 h-4 text-pink-600" />
              <span>Download Printable File</span>
            </button>

            <button
              onClick={handleCopyClick}
              className="flex items-center gap-1.5 px-3 py-2.5 bg-white hover:bg-stone-50 border border-stone-200 text-stone-700 text-xs font-semibold rounded-xl shadow-2xs transition-colors cursor-pointer"
              title="Copy plain text with checkboxes for notes or messages"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-stone-400" />}
              <span>{copied ? 'Copied Text!' : 'Copy Text'}</span>
            </button>
          </div>

          {printedStatus && (
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 animate-in fade-in">
              ✓ {printedStatus}
            </span>
          )}
        </div>

        {/* Sandbox Note */}
        <div className="px-6 py-2.5 bg-amber-50/70 border-b border-amber-200/60 text-[11px] text-amber-900 flex items-center gap-2">
          <Info className="w-4 h-4 text-amber-600 shrink-0" />
          <span>
            <strong>Printing Tip:</strong> In web previews, if your browser's print dialog does not pop up, click <strong>&ldquo;Download Printable File&rdquo;</strong> to save a clean HTML file you can open and print anytime!
          </span>
        </div>

        {/* Paper Sheet Preview */}
        <div className="p-6 bg-stone-100/70 flex-1 overflow-y-auto">
          <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-stone-200/80 mx-auto max-w-xl text-stone-900">
            {/* Header in Preview */}
            <div className="border-b-2 border-pink-500 pb-3 mb-5 flex justify-between items-end">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-pink-600 font-display">
                  🧁 K. K. Café Treat Studio
                </div>
                <h1 className="text-xl sm:text-2xl font-bold text-stone-900 mt-1 font-display">
                  {title}
                </h1>
                {subtitle && <p className="text-xs text-stone-500 mt-0.5">{subtitle}</p>}
              </div>
              <div className="text-right text-[11px] text-stone-400">
                <div>Chef K. K.</div>
                <div>{new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</div>
              </div>
            </div>

            {/* Document Content Rendered */}
            <div 
              className="prose prose-sm max-w-none text-xs text-stone-800 leading-relaxed"
              dangerouslySetInnerHTML={{ __html: htmlContent }} 
            />

            {/* Footer in Preview */}
            <div className="mt-8 pt-4 border-t border-stone-100 flex justify-between text-[10px] text-stone-400">
              <span>K. K. Café - Family Baking & Treat Planner</span>
              <span>Happy Baking! ✨</span>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 border-t border-stone-200 bg-stone-50 flex items-center justify-between rounded-b-3xl">
          <span className="text-xs text-stone-500">
            Previewing sheet for {title}
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-bold text-stone-700 hover:text-stone-900 hover:bg-stone-200/60 rounded-xl transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
};
