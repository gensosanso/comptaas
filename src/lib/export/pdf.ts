// Simple print-to-PDF helper using browser's print dialog.
// For more control, integrate jsPDF or print-js later.

export function printElementToPdf(elementId: string, title = 'Report') {
  const originalTitle = document.title;
  const el = document.getElementById(elementId);
  if (!el) return;

  const printWindow = window.open('', 'PRINT', 'height=800,width=1000');
  if (!printWindow) return;

  printWindow.document.write(`<!doctype html><html><head><title>${title}</title>`);
  const styles = Array.from(document.querySelectorAll('link[rel="stylesheet"], style')) as (HTMLLinkElement|HTMLStyleElement)[];
  styles.forEach((s) => printWindow.document.write(s.outerHTML));
  printWindow.document.write('</head><body>');
  printWindow.document.write(el.outerHTML);
  printWindow.document.write('</body></html>');
  printWindow.document.close();
  printWindow.focus();
  printWindow.print();
  printWindow.close();
  document.title = originalTitle;
}
