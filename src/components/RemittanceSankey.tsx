import React, { useRef, useState } from 'react';
import { Download, FileSpreadsheet } from 'lucide-react';
import {
  REMITTANCE_FLOW_NODES,
  REMITTANCE_FLOW_LINKS,
  Language,
} from '../data/economyData';
import { downloadChartAsPng, downloadCSV } from '../utils/exportUtils';

interface RemittanceSankeyProps {
  lang: Language;
  isDark: boolean;
}

interface PositionedNode {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export const RemittanceSankey: React.FC<RemittanceSankeyProps> = ({ lang, isDark }) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const svgWrapRef = useRef<HTMLDivElement>(null);

  // Compute deterministic Sankey layout in 860 x 340 viewBox
  const colX: Record<0 | 1 | 2, number> = { 0: 36, 1: 330, 2: 630 };
  const nodeWidth = 190;
  const totalHeight = 250;
  const topOffset = 42;

  const nodesByCol: Record<0 | 1 | 2, typeof REMITTANCE_FLOW_NODES> = {
    0: REMITTANCE_FLOW_NODES.filter((n) => n.column === 0),
    1: REMITTANCE_FLOW_NODES.filter((n) => n.column === 1),
    2: REMITTANCE_FLOW_NODES.filter((n) => n.column === 2),
  };

  const nodePositions: Record<string, PositionedNode> = {};

  ([0, 1, 2] as const).forEach((col) => {
    const list = nodesByCol[col];
    const gap = 14;
    const availH = totalHeight - gap * (list.length - 1);
    let currentY = topOffset;
    list.forEach((node) => {
      const h = Math.max(38, Math.round((node.sharePct / 100) * availH));
      nodePositions[node.id] = {
        id: node.id,
        x: colX[col],
        y: currentY,
        w: nodeWidth,
        h,
      };
      currentY += h + gap;
    });
  });

  // Track vertical attachment offsets so bands stack cleanly without overlap
  const sourceOutOffset: Record<string, number> = {};
  const targetInOffset: Record<string, number> = {};
  REMITTANCE_FLOW_NODES.forEach((n) => {
    sourceOutOffset[n.id] = 0;
    targetInOffset[n.id] = 0;
  });

  const handleExportCsv = () => {
    downloadCSV(
      'nepal-remittance-flow-sample.csv',
      ['From Stage', 'To Stage', 'Illustrative Share (%)'],
      REMITTANCE_FLOW_LINKS.map((link) => {
        const fromNode = REMITTANCE_FLOW_NODES.find((n) => n.id === link.from);
        const toNode = REMITTANCE_FLOW_NODES.find((n) => n.id === link.to);
        return [fromNode?.label.en ?? link.from, toNode?.label.en ?? link.to, link.sharePct];
      })
    );
  };

  const activeNode = REMITTANCE_FLOW_NODES.find((n) => n.id === hoveredId);

  return (
    <div className="bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-xl p-5 sm:p-7 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-200 dark:border-slate-800 pb-4">
        <div>
          <p className="text-xs font-medium text-stone-500 dark:text-slate-400">
            {lang === 'en'
              ? 'Remittance Flow Diagram (Sankey · Sample Model)'
              : 'विप्रेषण प्रवाह चित्र (स्याङ्की · नमूना मोडेल)'}
          </p>
          <h3 className="text-lg sm:text-xl font-semibold text-stone-900 dark:text-slate-50 mt-0.5">
            {lang === 'en'
              ? 'How Remittance Inflows Circulate Through Nepal’s Economy'
              : 'विप्रेषण रकम नेपाली अर्थतन्त्रमा कसरी प्रवाह हुन्छ'}
          </h3>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() =>
              downloadChartAsPng(svgWrapRef.current, 'nepal-remittance-sankey.png', isDark)
            }
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-stone-200 dark:border-slate-700 text-stone-700 dark:text-slate-200 hover:bg-stone-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>PNG</span>
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-stone-200 dark:border-slate-700 text-stone-700 dark:text-slate-200 hover:bg-stone-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" aria-hidden="true" />
            <span>CSV</span>
          </button>
        </div>
      </div>

      {/* Responsive SVG Sankey Diagram */}
      <div ref={svgWrapRef} className="w-full overflow-x-auto">
        <svg
          viewBox="0 0 860 335"
          className="w-full min-w-[660px] h-auto"
          role="img"
          aria-label={
            lang === 'en'
              ? 'Sankey diagram showing remittance flow from inflows to household spending, savings, imports, and domestic economy'
              : 'विप्रेषण प्रवाह देखाउने स्याङ्की चित्र'
          }
        >
          {/* Column Titles */}
          <text x={36} y={22} fontSize="12" fontWeight="600" fill={isDark ? '#94A3B8' : '#78716C'}>
            {lang === 'en' ? '1. Inflow Pool' : '१. कुल आप्रवाह'}
          </text>
          <text x={330} y={22} fontSize="12" fontWeight="600" fill={isDark ? '#94A3B8' : '#78716C'}>
            {lang === 'en' ? '2. Household Allocation' : '२. घरायसी बाँडफाँड'}
          </text>
          <text x={630} y={22} fontSize="12" fontWeight="600" fill={isDark ? '#94A3B8' : '#78716C'}>
            {lang === 'en' ? '3. Macroeconomic Outcome' : '३. आर्थिक प्रभाव'}
          </text>

          {/* Flow Ribbons */}
          {REMITTANCE_FLOW_LINKS.map((link, idx) => {
            const srcNode = REMITTANCE_FLOW_NODES.find((n) => n.id === link.from)!;
            const dstNode = REMITTANCE_FLOW_NODES.find((n) => n.id === link.to)!;
            const srcPos = nodePositions[link.from];
            const dstPos = nodePositions[link.to];

            const bandSrcH = (link.sharePct / srcNode.sharePct) * srcPos.h;
            const bandDstH = (link.sharePct / dstNode.sharePct) * dstPos.h;

            const y1Top = srcPos.y + sourceOutOffset[link.from];
            const y1Bot = y1Top + bandSrcH;
            sourceOutOffset[link.from] += bandSrcH;

            const y2Top = dstPos.y + targetInOffset[link.to];
            const y2Bot = y2Top + bandDstH;
            targetInOffset[link.to] += bandDstH;

            const x1 = srcPos.x + srcPos.w;
            const x2 = dstPos.x;
            const cx = (x1 + x2) / 2;

            const isHighlighted =
              hoveredId === null || hoveredId === link.from || hoveredId === link.to;

            const pathD = `M ${x1} ${y1Top} C ${cx} ${y1Top}, ${cx} ${y2Top}, ${x2} ${y2Top} L ${x2} ${y2Bot} C ${cx} ${y2Bot}, ${cx} ${y1Bot}, ${x1} ${y1Bot} Z`;

            return (
              <path
                key={idx}
                d={pathD}
                fill={link.color}
                fillOpacity={isHighlighted ? (isDark ? 0.36 : 0.28) : 0.07}
                className="transition-opacity duration-200"
              />
            );
          })}

          {/* Nodes */}
          {REMITTANCE_FLOW_NODES.map((node) => {
            const pos = nodePositions[node.id];
            const isActive = hoveredId === node.id;
            return (
              <g
                key={node.id}
                onMouseEnter={() => setHoveredId(node.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => setHoveredId((prev) => (prev === node.id ? null : node.id))}
                className="cursor-pointer"
              >
                <rect
                  x={pos.x}
                  y={pos.y}
                  width={pos.w}
                  height={pos.h}
                  rx={8}
                  fill={isDark ? '#1E293B' : '#F8FAFC'}
                  stroke={isActive ? node.color : isDark ? '#334155' : '#D6D3D1'}
                  strokeWidth={isActive ? 2 : 1}
                />
                <rect
                  x={pos.x}
                  y={pos.y}
                  width={6}
                  height={pos.h}
                  rx={3}
                  fill={node.color}
                />
                <text
                  x={pos.x + 14}
                  y={pos.y + Math.min(22, pos.h / 2 - 2)}
                  fontSize="12"
                  fontWeight="600"
                  fill={isDark ? '#F1F5F9' : '#1C1917'}
                >
                  {node.label[lang]}
                </text>
                <text
                  x={pos.x + 14}
                  y={pos.y + Math.min(39, pos.h / 2 + 14)}
                  fontSize="11"
                  fontFamily="monospace"
                  fill={isDark ? '#94A3B8' : '#57534E'}
                >
                  {node.sharePct}% {lang === 'en' ? 'sample share' : 'नमूना हिस्सा'}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Interactive Detail Footnote */}
      <div className="p-3.5 rounded-lg bg-stone-50 dark:bg-slate-800/50 border border-stone-200/70 dark:border-slate-800 text-xs text-stone-600 dark:text-slate-300 flex flex-wrap items-center justify-between gap-2">
        <span>
          {activeNode ? (
            <>
              <strong className="text-stone-900 dark:text-slate-100">
                {activeNode.label[lang]} ({activeNode.sharePct}%):
              </strong>{' '}
              {activeNode.note[lang]}
            </>
          ) : lang === 'en' ? (
            'Hover or click any stage node above to trace how remittance spending splits between imported goods and domestic liquidity.'
          ) : (
            'आयातित वस्तु र आन्तरिक अर्थतन्त्रबीच विप्रेषण कसरी विभाजित हुन्छ भनी हेर्न माथिका कुनै पनि चरणमा थिच्नुहोस्।'
          )}
        </span>
        <span className="text-stone-400 dark:text-slate-500">
          {lang === 'en' ? 'Source: NRB & NSO (Sample Model)' : 'स्रोत: राष्ट्र बैंक र तथ्याङ्क कार्यालय (नमूना)'}
        </span>
      </div>
    </div>
  );
};
