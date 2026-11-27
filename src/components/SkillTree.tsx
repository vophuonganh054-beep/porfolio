import React, { useState, useRef, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { getBilingualSkillItems } from '../utils/translations';
import { spawnPixelBurst } from '../utils/fx';

interface NodePos {
  id: string;
  x: number;
  y: number;
  label: string;
  icon: string;
  color: string;
  level: number; // 0=root, 1=branch, 2=leaf
  parent?: string;
}

// Tree layout: root center, branches radiate out
const NODE_DATA: Omit<NodePos, 'label'>[] = [
  // Core/root
  { id: 'core', x: 50, y: 50, icon: '⭐', color: '#f6c833', level: 0 },
  // Level 1 branches
  { id: 'ai-tech',   x: 50,  y: 20, icon: '🤖', color: '#45b7d1', level: 1, parent: 'core' },
  { id: 'teamwork',  x: 80,  y: 35, icon: '🤝', color: '#26c281', level: 1, parent: 'core' },
  { id: 'speech',    x: 80,  y: 65, icon: '🎤', color: '#ff9f43', level: 1, parent: 'core' },
  { id: 'canva',     x: 50,  y: 80, icon: '🎨', color: '#ff6b9d', level: 1, parent: 'core' },
  { id: 'it-basic',  x: 20,  y: 65, icon: '💻', color: '#a29bfe', level: 1, parent: 'core' },
  { id: 'time-mgmt', x: 20,  y: 35, icon: '⏰', color: '#fd79a8', level: 1, parent: 'core' },
];

const LABEL_VI: Record<string, string> = {
  'core':     'TÂM ĐIỂM',
  'ai-tech':  'AI & Tech',
  'teamwork': 'Teamwork',
  'speech':   'Thuyết trình',
  'canva':    'Canva Design',
  'it-basic': 'IT cơ bản',
  'time-mgmt':'Quản lý TG',
};
const LABEL_EN: Record<string, string> = {
  'core':     'CORE',
  'ai-tech':  'AI & Tech',
  'teamwork': 'Teamwork',
  'speech':   'Public Speaking',
  'canva':    'Canva Design',
  'it-basic': 'IT Basics',
  'time-mgmt':'Time Mgmt',
};

export function SkillTree() {
  const { isVi } = useLanguage();
  const skills = getBilingualSkillItems(isVi);
  const [selected, setSelected] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const nodes: NodePos[] = NODE_DATA.map(n => ({
    ...n,
    label: isVi ? LABEL_VI[n.id] : LABEL_EN[n.id],
  }));

  const selectedSkill = selected && selected !== 'core'
    ? skills.find(s => s.id === selected)
    : null;

  const handleNodeClick = (id: string, e: React.MouseEvent) => {
    spawnPixelBurst(e.clientX, e.clientY, 5);
    setSelected(prev => (prev === id ? null : id));
  };

  // Convert % coords to SVG coords (SVG viewBox 0 0 100 100)
  const toSVG = (pct: number) => pct;

  return (
    <div className="relative w-full">
      {/* SVG Tree */}
      <div className="relative w-full" style={{ paddingBottom: '75%' }}>
        <svg
          ref={svgRef}
          viewBox="0 0 100 100"
          preserveAspectRatio="xMidYMid meet"
          className="absolute inset-0 w-full h-full"
          style={{ overflow: 'visible' }}
        >
          {/* Connecting lines */}
          {nodes.filter(n => n.parent).map(n => {
            const parent = nodes.find(p => p.id === n.parent)!;
            const isActive = selected === n.id || selected === n.parent;
            return (
              <line
                key={`line-${n.id}`}
                x1={toSVG(parent.x)} y1={toSVG(parent.y)}
                x2={toSVG(n.x)}      y2={toSVG(n.y)}
                stroke={isActive ? n.color : '#3a2560'}
                strokeWidth={isActive ? 0.8 : 0.5}
                strokeDasharray={isActive ? 'none' : '2 1'}
                style={{ transition: 'stroke 0.2s, stroke-width 0.2s' }}
              />
            );
          })}

          {/* Nodes */}
          {nodes.map(n => {
            const isSelected = selected === n.id;
            const r = n.level === 0 ? 7 : 5;
            return (
              <g key={n.id} style={{ cursor: 'pointer' }}
                onClick={(e) => handleNodeClick(n.id, e as unknown as React.MouseEvent)}>
                {/* Glow ring when selected */}
                {isSelected && (
                  <circle
                    cx={toSVG(n.x)} cy={toSVG(n.y)}
                    r={r + 2.5}
                    fill="none"
                    stroke={n.color}
                    strokeWidth="0.6"
                    opacity="0.5"
                    style={{ animation: 'pulse 1.5s ease-in-out infinite' }}
                  />
                )}
                {/* Node circle */}
                <circle
                  cx={toSVG(n.x)} cy={toSVG(n.y)}
                  r={r}
                  fill={isSelected ? n.color : '#1f1730'}
                  stroke={n.color}
                  strokeWidth={isSelected ? 0.8 : 0.5}
                  style={{ transition: 'fill 0.2s, r 0.2s' }}
                />
                {/* Icon */}
                <text
                  x={toSVG(n.x)} y={toSVG(n.y) + 2.5}
                  textAnchor="middle"
                  fontSize={n.level === 0 ? 6 : 4.5}
                  style={{ userSelect: 'none' }}
                >
                  {n.icon}
                </text>
                {/* Label */}
                <text
                  x={toSVG(n.x)}
                  y={toSVG(n.y) + r + 4}
                  textAnchor="middle"
                  fontSize="2.8"
                  fill={isSelected ? n.color : '#a090c0'}
                  fontFamily="'Space Mono', monospace"
                  fontWeight={isSelected ? 'bold' : 'normal'}
                  style={{ transition: 'fill 0.2s' }}
                >
                  {n.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Detail panel — below tree */}
      {selectedSkill && (
        <div
          className="mt-2 border-2 p-3 bg-[#1a0f2e] text-sm animate-[fadeIn_0.2s_ease]"
          style={{ borderColor: nodes.find(n => n.id === selectedSkill.id)?.color || '#5a3696' }}
        >
          <div className="flex items-center gap-2 mb-2">
            <span className="text-2xl">{selectedSkill.icon}</span>
            <div>
              <div className="font-bold text-[#eaddff] font-['Space_Grotesk']">
                {selectedSkill.name}
              </div>
              <div className="text-[10px] text-[#7c5cbf] font-['Space_Mono']">
                {selectedSkill.type?.toUpperCase()}
              </div>
            </div>
          </div>
          <p className="text-xs text-[#c0a8e0] leading-relaxed mb-2">
            {selectedSkill.description}
          </p>
          {selectedSkill.combo && selectedSkill.combo.length > 0 && (
            <div className="border-t border-[#2d1b4e] pt-2 mt-2">
              <div className="text-[10px] font-bold text-[#f6c833] mb-1 font-['Space_Mono']">
                ⚡ COMBO
              </div>
              {selectedSkill.combo.map((c, i) => (
                <div key={i} className="text-[10px] text-[#a090c0] flex justify-between">
                  <span>• {c.project}</span>
                  <span className="text-[#45b7d1]">{c.role}</span>
                </div>
              ))}
            </div>
          )}
          <button
            onClick={() => setSelected(null)}
            className="mt-2 text-[9px] text-[#5a3696] hover:text-[#7c5cbf] font-['Space_Mono']"
          >
            ✕ {isVi ? 'đóng' : 'close'}
          </button>
        </div>
      )}

      {selected === 'core' && (
        <div className="mt-2 border-2 border-[#f6c833] p-3 bg-[#1a0f2e] text-sm animate-[fadeIn_0.2s_ease]">
          <p className="text-xs text-[#f6c833] font-['Space_Mono'] text-center">
            {isVi
              ? '✨ Tất cả kỹ năng đều bắt nguồn từ đây — click vào node để xem chi tiết!'
              : '✨ All skills branch from here — click a node to see details!'}
          </p>
        </div>
      )}
    </div>
  );
}
