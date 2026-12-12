/**
 * Utilities for exporting chart containers as PNG images and datasets as CSV.
 */

export function downloadCSV(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number>>,
  notice = 'Sample data - verify with official sources (NRB, MoF, NSO, World Bank)'
) {
  const escapeCell = (cell: string | number) => {
    const str = String(cell ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const csvLines = [
    `# ${notice}`,
    headers.map(escapeCell).join(','),
    ...rows.map((row) => row.map(escapeCell).join(',')),
  ];

  const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function downloadChartAsPng(
  containerElement: HTMLElement | null,
  filename: string,
  isDark: boolean
) {
  if (!containerElement) return;
  const svg = containerElement.querySelector('svg');
  if (!svg) return;

  const rect = svg.getBoundingClientRect();
  const width = Math.max(rect.width, 600);
  const height = Math.max(rect.height, 340);

  const clonedSvg = svg.cloneNode(true) as SVGSVGElement;
  clonedSvg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clonedSvg.setAttribute('width', String(width));
  clonedSvg.setAttribute('height', String(height));

  const serializer = new XMLSerializer();
  const svgString = serializer.serializeToString(clonedSvg);
  const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  const img = new Image();
  img.onload = () => {
    const scale = 2;
    const canvas = document.createElement('canvas');
    canvas.width = width * scale;
    canvas.height = (height + 40) * scale;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      URL.revokeObjectURL(url);
      return;
    }

    ctx.scale(scale, scale);
    ctx.fillStyle = isDark ? '#0F172A' : '#FFFFFF';
    ctx.fillRect(0, 0, width, height + 40);
    ctx.drawImage(img, 0, 0, width, height);

    // Subtle sample-data attribution footer in exported chart PNG
    ctx.fillStyle = isDark ? '#94A3B8' : '#78716C';
    ctx.font = '11px sans-serif';
    ctx.fillText(
      'Sample data - verify with official sources (NRB, MoF, NSO, World Bank)',
      16,
      height + 24
    );

    canvas.toBlob((pngBlob) => {
      if (!pngBlob) return;
      const pngUrl = URL.createObjectURL(pngBlob);
      const link = document.createElement('a');
      link.href = pngUrl;
      link.download = filename.endsWith('.png') ? filename : `${filename}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(pngUrl);
    }, 'image/png');

    URL.revokeObjectURL(url);
  };
  img.src = url;
}
