@import "tailwindcss";

@theme {
  --color-slate-50: #f8fafc;
  --color-slate-100: #f1f5f9;
  --color-slate-200: #e2e8f0;
  --color-slate-300: #cbd5e1;
  --color-slate-400: #94a3b8;
  --color-slate-500: #64748b;
  --color-slate-600: #475569;
  --color-slate-700: #334155;
  --color-slate-800: #1e293b;
  --color-slate-900: #0f172a;
  
  --color-blue-50: #eff6ff;
  --color-blue-100: #dbeafe;
  --color-blue-200: #bfdbfe;
  --color-blue-300: #93c5fd;
  --color-blue-400: #60a5fa;
  --color-blue-500: #3b82f6;
  --color-blue-600: #2563eb;
  --color-blue-700: #1d4ed8;

  --color-emerald-500: #10b981;
  --color-red-500: #ef4444;
  --color-amber-500: #f59e0b;
  --color-amber-200: #fde68a;
  --color-amber-50: #fffbeb;
}

/* Reset KaTeX overrides to avoid breaking internal alignment in the app */
.katex .frac-line {
  background-color: currentColor !important;
}

/* Targeted fixes for PDF generation visibility in html2canvas */
#pdf-content .katex .frac-line {
  min-height: 1.5px !important; /* Slightly thicker for the PDF export */
  height: 1.5px !important;    /* Force height for html2canvas */
  background-color: #000000 !important; /* Solid black for PDF */
  transform: translateY(0.21em) !important; /* Lowered further specifically for PDF export */
  position: relative !important;
}

#pdf-content .katex .overline-line,
#pdf-content .katex .underline-line {
  border-bottom-width: 1.5px !important;
}

/* Ensure math blocks have enough vertical space to avoid clipping tall symbols */
.katex-display {
  margin: 1em 0 !important;
  padding: 1em 0 !important; /* Ample vertical space */
  overflow-x: auto !important;
  overflow-y: visible !important;
}

/* Global KaTeX font size and spacing adjustment for better legibility */
.katex {
  font-size: 1.05em !important;
}

@layer utilities {
  @media print {
    @page { 
      margin: 2cm;
      size: auto;
    }
    
    body {
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
  }
}