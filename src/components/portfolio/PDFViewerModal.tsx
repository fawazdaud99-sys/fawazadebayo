'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { pdfjs, Document, Page } from 'react-pdf';
import {
  Download,
  FileText,
  AlertCircle,
  X,
  Loader2,
  ZoomIn,
  ZoomOut,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

// ─── Configure PDF.js worker ──────────────────────────────────────
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

// ─── Types ────────────────────────────────────────────────────────
interface CVData {
  id: string;
  filename: string;
  originalName: string;
  version: string;
  active: boolean;
  downloadCount: number;
  createdAt: string;
  updatedAt: string;
}

// ─── PDF Viewer Modal (client-only) ───────────────────────────────
// Note: Parent should pass a `key` that changes when the modal opens
// to reset all internal state automatically via React remounting.
export default function PDFViewerModal({
  isOpen,
  onClose,
  cvData,
}: {
  isOpen: boolean;
  onClose: () => void;
  cvData: CVData | null;
}) {
  const [numPages, setNumPages] = useState<number>(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [scale, setScale] = useState(1.0);
  const [pdfLoading, setPdfLoading] = useState(true);
  const [pdfError, setPdfError] = useState<string | null>(null);

  // Page navigation
  const goToPrevPage = useCallback(() => setPageNumber((prev) => Math.max(prev - 1, 1)), []);
  const goToNextPage = useCallback(() => setPageNumber((prev) => Math.min(prev + 1, numPages)), [numPages]);

  // Zoom controls
  const handleZoomIn = useCallback(() => setScale((prev) => Math.min(prev + 0.25, 3.0)), []);
  const handleZoomOut = useCallback(() => setScale((prev) => Math.max(prev - 0.25, 0.5)), []);
  const handleResetZoom = useCallback(() => setScale(1.0), []);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') goToPrevPage();
      if (e.key === 'ArrowRight') goToNextPage();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, goToPrevPage, goToNextPage]);

  const onDocumentLoadSuccess = useCallback(({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
    setPdfLoading(false);
    setPdfError(null);
  }, []);

  const onDocumentLoadError = useCallback((error: Error) => {
    console.error('PDF load error:', error);
    setPdfError('Failed to load PDF. Please try downloading instead.');
    setPdfLoading(false);
  }, []);

  if (!isOpen || !cvData) return null;

  const pdfUrl = `/uploads/cv/${cvData.filename}`;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex flex-col bg-black/90 backdrop-blur-sm"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 bg-background/95 border-b border-border/50 shrink-0">
          <div className="flex items-center gap-3">
            <FileText className="h-5 w-5 text-[#FF7A00]" />
            <div>
              <h3 className="font-semibold text-foreground text-sm sm:text-base truncate max-w-[200px] sm:max-w-none">
                {cvData.originalName}
              </h3>
              <p className="text-xs text-muted-foreground">v{cvData.version}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {/* Zoom controls */}
            <div className="flex items-center gap-1 bg-muted/50 rounded-lg px-2 py-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={handleZoomOut}
                disabled={scale <= 0.5}
              >
                <ZoomOut className="h-4 w-4" />
              </Button>
              <button
                onClick={handleResetZoom}
                className="text-xs font-medium text-foreground px-2 min-w-[50px] text-center"
              >
                {Math.round(scale * 100)}%
              </button>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={handleZoomIn}
                disabled={scale >= 3.0}
              >
                <ZoomIn className="h-4 w-4" />
              </Button>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={onClose}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* PDF Content */}
        <div className="flex-1 overflow-auto flex flex-col items-center py-4 px-2">
          {pdfError && (
            <div className="flex flex-col items-center justify-center gap-4 py-20">
              <AlertCircle className="h-12 w-12 text-destructive" />
              <p className="text-destructive text-sm text-center max-w-md">{pdfError}</p>
              <Button
                onClick={async () => {
                  const link = document.createElement('a');
                  link.href = `/api/cv/download/${cvData.id}`;
                  link.download = cvData.originalName;
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                  toast.success('CV download started!');
                }}
                className="bg-[#FF7A00] hover:bg-[#FF7A00]/90 text-white gap-2"
              >
                <Download className="h-4 w-4" />
                Download PDF Instead
              </Button>
            </div>
          )}

          {!pdfError && (
            <Document
              file={pdfUrl}
              onLoadSuccess={onDocumentLoadSuccess}
              onLoadError={onDocumentLoadError}
              loading={
                <div className="flex flex-col items-center justify-center py-20 gap-3">
                  <Loader2 className="h-8 w-8 animate-spin text-[#FF7A00]" />
                  <p className="text-muted-foreground text-sm">Loading PDF...</p>
                </div>
              }
              className="flex flex-col items-center"
            >
              <div
                style={{
                  transform: `scale(${scale})`,
                  transformOrigin: 'top center',
                  transition: 'transform 0.2s ease',
                }}
              >
                <Page
                  pageNumber={pageNumber}
                  renderTextLayer={true}
                  renderAnnotationLayer={true}
                  className="shadow-2xl rounded-lg"
                  width={595}
                />
              </div>
            </Document>
          )}
        </div>

        {/* Footer with page navigation + download */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 bg-background/95 border-t border-border/50 shrink-0">
          {/* Page Navigation */}
          <div className="flex items-center gap-2">
            {numPages > 0 && (
              <>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={goToPrevPage}
                  disabled={pageNumber <= 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="text-xs text-muted-foreground min-w-[80px] text-center">
                  Page {pageNumber} of {numPages}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={goToNextPage}
                  disabled={pageNumber >= numPages}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </>
            )}
          </div>

          {/* Download button */}
          <Button
            onClick={async () => {
              const link = document.createElement('a');
              link.href = `/api/cv/download/${cvData.id}`;
              link.download = cvData.originalName;
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
              toast.success('CV download started!');
            }}
            className="bg-[#FF7A00] hover:bg-[#FF7A00]/90 text-white gap-2"
          >
            <Download className="h-4 w-4" />
            Download PDF
          </Button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
