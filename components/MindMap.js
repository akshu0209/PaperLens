import { useState } from 'react';

const BRANCH_COLORS = ['#6366f1', '#34d399', '#fbbf24', '#fb7185', '#38bdf8', '#c084fc'];

function BranchNode({ branch, angle, radius, cx, cy, expanded, onToggle, index }) {
  const rad = (angle * Math.PI) / 180;
  const x = cx + radius * Math.cos(rad);
  const y = cy + radius * Math.sin(rad);

  const color = branch.color || BRANCH_COLORS[index % BRANCH_COLORS.length];
  const children = branch.children || [];
  const childCount = children.length;

  return (
    <g>
      {/* Connector line */}
      <line
        x1={cx} y1={cy} x2={x} y2={y}
        stroke={color} strokeWidth="1.5" strokeOpacity="0.4"
        strokeDasharray="4,3"
      />

      {/* Branch label node */}
      <g transform={`translate(${x},${y})`} className="mind-node" onClick={onToggle} style={{ cursor: 'pointer' }}>
        <rect
          x={-55} y={-16} width={110} height={32}
          rx={16}
          fill={color}
          fillOpacity="0.15"
          stroke={color}
          strokeOpacity="0.5"
          strokeWidth="1"
        />
        <text
          textAnchor="middle"
          dy="5"
          fill={color}
          fontSize="11"
          fontFamily="DM Sans, system-ui, sans-serif"
          fontWeight="500"
        >
          {branch.label}
        </text>

        {/* Expand indicator */}
        {childCount > 0 && (
          <text textAnchor="middle" dy="5" x={52} fill={color} fillOpacity="0.6" fontSize="8" fontFamily="monospace">
            {expanded ? '−' : '+'}
          </text>
        )}
      </g>

      {/* Children when expanded */}
      {expanded && children.map((child, ci) => {
        const childAngle = angle + (ci - (childCount - 1) / 2) * (28 / Math.max(childCount, 1));
        const crad = (childAngle * Math.PI) / 180;
        const cx2 = x + 110 * Math.cos(crad);
        const cy2 = y + 110 * Math.sin(crad);

        return (
          <g key={ci}>
            <line
              x1={x} y1={y} x2={cx2} y2={cy2}
              stroke={color} strokeWidth="1" strokeOpacity="0.25"
            />
            <g transform={`translate(${cx2},${cy2})`}>
              <rect
                x={-45} y={-12} width={90} height={24}
                rx={12}
                fill={color}
                fillOpacity="0.07"
                stroke={color}
                strokeOpacity="0.25"
                strokeWidth="1"
              />
              <text
                textAnchor="middle"
                dy="4"
                fill="white"
                fillOpacity="0.55"
                fontSize="9.5"
                fontFamily="DM Sans, system-ui, sans-serif"
              >
                {typeof child === 'string' ? (child.length > 18 ? child.slice(0, 16) + '…' : child) : child}
              </text>
            </g>
          </g>
        );
      })}
    </g>
  );
}

export default function MindMap({ data }) {
  const [expandedBranches, setExpandedBranches] = useState(new Set([0, 1, 2, 3]));

  if (!data || !data.branches) {
    return (
      <div className="flex items-center justify-center h-40 text-white/30 text-sm font-body">
        No mind map data available
      </div>
    );
  }

  const { root, branches } = data;
  const branchCount = branches.length;
  const cx = 370;
  const cy = 240;
  const radius = 140;

  const toggle = (i) => {
    setExpandedBranches(prev => {
      const next = new Set(prev);
      next.has(i) ? next.delete(i) : next.add(i);
      return next;
    });
  };

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox="0 0 740 480"
        className="w-full max-w-3xl mx-auto"
        style={{ minWidth: '480px' }}
      >
        {/* Background circles */}
        <circle cx={cx} cy={cy} r={radius + 60} fill="none" stroke="rgba(99,102,241,0.06)" strokeWidth="1" />
        <circle cx={cx} cy={cy} r={radius} fill="none" stroke="rgba(99,102,241,0.04)" strokeWidth="1" strokeDasharray="4,8" />

        {/* Branch nodes */}
        {branches.map((branch, i) => {
          const angle = (i / branchCount) * 360 - 90;
          return (
            <BranchNode
              key={i}
              branch={branch}
              angle={angle}
              radius={radius}
              cx={cx}
              cy={cy}
              expanded={expandedBranches.has(i)}
              onToggle={() => toggle(i)}
              index={i}
            />
          );
        })}

        {/* Center node */}
        <g transform={`translate(${cx},${cy})`}>
          <circle r={52} fill="rgba(99,102,241,0.12)" stroke="rgba(99,102,241,0.4)" strokeWidth="1.5" />
          <circle r={46} fill="rgba(99,102,241,0.08)" stroke="rgba(99,102,241,0.2)" strokeWidth="1" />

          {/* Root text (wrapped) */}
          {root && root.split(' ').reduce((lines, word) => {
            const last = lines[lines.length - 1];
            if (last && (last + ' ' + word).length <= 12) {
              lines[lines.length - 1] = last + ' ' + word;
            } else {
              lines.push(word);
            }
            return lines;
          }, []).map((line, li, arr) => (
            <text
              key={li}
              textAnchor="middle"
              dy={`${(li - (arr.length - 1) / 2) * 14 + 5}px`}
              fill="white"
              fillOpacity="0.9"
              fontSize="11"
              fontFamily="Playfair Display, Georgia, serif"
              fontWeight="700"
            >
              {line}
            </text>
          ))}
        </g>

        {/* Legend */}
        <g transform="translate(16, 440)">
          <text fill="rgba(255,255,255,0.2)" fontSize="9" fontFamily="JetBrains Mono, monospace">
            Click branches to expand/collapse
          </text>
        </g>
      </svg>
    </div>
  );
}
