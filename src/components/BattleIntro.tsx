import React, { useEffect, useState, useCallback } from 'react';
import { useLanguage } from '../context/LanguageContext';

const SKIP_KEY = 'mw_battle_intro_seen';

// Battle phases
type Phase =
  | 'idle'       // not started
  | 'encounter'  // "WILD BUG APPEARED"
  | 'menu'       // action menu (fake)
  | 'attack'     // chibi attacks
  | 'defeat'     // bug defeated
  | 'victory'    // victory screen
  | 'done';      // reveal content

interface BattleIntroProps {
  onComplete: () => void;
}

const BUG_LINES = {
  vi: ['BUG HOANG DÃ XUẤT HIỆN!', 'Phương Anh sẵn sàng chiến đấu!', 'Lệnh nào?', '⚔️ ĐÒN TẤN CÔNG!', 'BUG đã bị đánh bại!', '🎉 CHIẾN THẮNG!'],
  en: ['A WILD BUG APPEARED!', 'Phuong Anh is ready!', 'What will you do?', '⚔️ ATTACK LANDED!', 'BUG was defeated!', '🎉 VICTORY!'],
};

// SVG: Chibi hero
const ChibiHero = ({ attacking }: { attacking: boolean }) => (
  <svg width="48" height="60" viewBox="0 0 32 40" fill="none"
    style={{ imageRendering: 'pixelated', transform: attacking ? 'translateX(8px) rotate(-10deg)' : 'none', transition: 'transform 0.15s' }}>
    <rect x="8" y="2" width="16" height="6" fill="#2d1b4e"/>
    <rect x="6" y="4" width="4" height="8" fill="#2d1b4e"/>
    <rect x="22" y="4" width="4" height="6" fill="#2d1b4e"/>
    <rect x="8" y="8" width="16" height="12" fill="#f5c6a0"/>
    <rect x="11" y="12" width="3" height="3" fill="#2d1b4e"/>
    <rect x="18" y="12" width="3" height="3" fill="#2d1b4e"/>
    <rect x="12" y="13" width="1" height="1" fill="white"/>
    <rect x="19" y="13" width="1" height="1" fill="white"/>
    <rect x="13" y="17" width="6" height="2" fill="#e07070"/>
    <rect x="9" y="20" width="14" height="10" fill="#7c3aed"/>
    <rect x="9" y="27" width="14" height="2" fill="#5a2ea0"/>
    <rect x="14" y="22" width="4" height="4" fill="#f6c833"/>
    <rect x="15" y="21" width="2" height="6" fill="#f6c833"/>
    <rect x="13" y="23" width="6" height="2" fill="#f6c833"/>
    {/* Sword */}
    <rect x="23" y="18" width="2" height="12" fill="#c0c0c0"/>
    <rect x="21" y="22" width="6" height="2" fill="#8b6914"/>
    <rect x="23" y="16" width="2" height="4" fill="#f6c833"/>
    <rect x="4" y="20" width="5" height="3" fill="#f5c6a0"/>
    <rect x="9" y="30" width="5" height="6" fill="#2d1b4e"/>
    <rect x="9" y="36" width="6" height="2" fill="#45b7d1"/>
    <rect x="18" y="30" width="5" height="6" fill="#2d1b4e"/>
    <rect x="18" y="36" width="6" height="2" fill="#45b7d1"/>
  </svg>
);

// SVG: Bug enemy
const BugEnemy = ({ hp, maxHp, hit }: { hp: number; maxHp: number; hit: boolean }) => (
  <div style={{ transform: hit ? 'translateX(-6px)' : 'none', transition: 'transform 0.1s' }}>
    <svg width="56" height="56" viewBox="0 0 36 36" fill="none"
      style={{ imageRendering: 'pixelated' }}>
      {/* Body */}
      <rect x="10" y="10" width="16" height="14" fill="#2a9d2a" opacity={hp > 0 ? 1 : 0.3}/>
      {/* Eyes */}
      <rect x="12" y="13" width="4" height="4" fill="#ff0000"/>
      <rect x="20" y="13" width="4" height="4" fill="#ff0000"/>
      <rect x="13" y="14" width="2" height="2" fill="#ff6060"/>
      <rect x="21" y="14" width="2" height="2" fill="#ff6060"/>
      {/* Teeth */}
      <rect x="13" y="21" width="2" height="3" fill="white"/>
      <rect x="17" y="21" width="2" height="3" fill="white"/>
      <rect x="21" y="21" width="2" height="3" fill="white"/>
      {/* Legs */}
      <rect x="6" y="14" width="4" height="2" fill="#1a7a1a"/>
      <rect x="6" y="18" width="4" height="2" fill="#1a7a1a"/>
      <rect x="26" y="14" width="4" height="2" fill="#1a7a1a"/>
      <rect x="26" y="18" width="4" height="2" fill="#1a7a1a"/>
      {/* Antennae */}
      <rect x="14" y="6" width="2" height="6" fill="#1a7a1a"/>
      <rect x="20" y="6" width="2" height="6" fill="#1a7a1a"/>
      <rect x="12" y="4" width="4" height="4" fill="#ff4444"/>
      <rect x="20" y="4" width="4" height="4" fill="#ff4444"/>
      {/* HP label */}
      {hp > 0 && (
        <text x="18" y="34" textAnchor="middle" fontSize="4" fill="#ff6060" fontFamily="monospace">
          {`HP:${hp}/${maxHp}`}
        </text>
      )}
      {/* X eyes on defeat */}
      {hp <= 0 && (
        <>
          <text x="14" y="17" fontSize="6" fill="#ff0000" fontFamily="monospace">x</text>
          <text x="21" y="17" fontSize="6" fill="#ff0000" fontFamily="monospace">x</text>
        </>
      )}
    </svg>
  </div>
);

export function BattleIntro({ onComplete }: BattleIntroProps) {
  const { isVi } = useLanguage();
  const lines = isVi ? BUG_LINES.vi : BUG_LINES.en;

  const [phase, setPhase] = useState<Phase>('encounter');
  const [displayText, setDisplayText] = useState('');
  const [typingIdx, setTypingIdx] = useState(0);
  const [currentLine, setCurrentLine] = useState(0);
  const [attacking, setAttacking] = useState(false);
  const [hit, setHit] = useState(false);
  const [bugHp, setBugHp] = useState(30);
  const [showMenu, setShowMenu] = useState(false);
  const [showStars, setShowStars] = useState(false);

  const BUG_MAX_HP = 30;

  // Typewriter effect
  useEffect(() => {
    if (typingIdx < lines[currentLine].length) {
      const t = setTimeout(() => {
        setDisplayText(prev => prev + lines[currentLine][typingIdx]);
        setTypingIdx(i => i + 1);
      }, 40);
      return () => clearTimeout(t);
    }
  }, [typingIdx, currentLine, lines]);

  // Phase sequencer
  useEffect(() => {
    if (typingIdx < lines[currentLine].length) return; // wait for typing

    const timers: ReturnType<typeof setTimeout>[] = [];

    if (phase === 'encounter') {
      // "WILD BUG APPEARED" → then ready line
      timers.push(setTimeout(() => {
        setCurrentLine(1);
        setDisplayText('');
        setTypingIdx(0);
        setPhase('menu');
      }, 1200));
    }

    if (phase === 'menu') {
      // "ready!" then show menu
      if (currentLine === 1) {
        timers.push(setTimeout(() => setShowMenu(true), 800));
      }
    }

    if (phase === 'attack') {
      // After "What will you do?" line 2 → attack lines
      timers.push(setTimeout(() => {
        setAttacking(true);
        setHit(true);
        setBugHp(h => Math.max(0, h - 30));
        setCurrentLine(3); setDisplayText(''); setTypingIdx(0);
        setTimeout(() => { setAttacking(false); setHit(false); }, 300);
      }, 200));
      timers.push(setTimeout(() => {
        setPhase('defeat');
        setCurrentLine(4); setDisplayText(''); setTypingIdx(0);
      }, 1600));
    }

    if (phase === 'defeat' && currentLine === 4) {
      timers.push(setTimeout(() => {
        setPhase('victory');
        setCurrentLine(5); setDisplayText(''); setTypingIdx(0);
        setShowStars(true);
      }, 1200));
    }

    if (phase === 'victory' && currentLine === 5) {
      timers.push(setTimeout(() => {
        setPhase('done');
        onComplete();
      }, 2000));
    }

    return () => timers.forEach(clearTimeout);
  }, [phase, currentLine, typingIdx, lines, onComplete]);

  const handleAttack = useCallback(() => {
    if (phase !== 'menu' || !showMenu) return;
    setShowMenu(false);
    setPhase('attack');
    setCurrentLine(2); setDisplayText(''); setTypingIdx(0);
  }, [phase, showMenu]);

  if (phase === 'done') return null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#0b0717]"
      style={{ fontFamily: "'Space Mono', monospace" }}
    >
      {/* Stars bg */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {Array.from({ length: 30 }).map((_, i) => (
          <div key={i} className="absolute rounded-full bg-white"
            style={{
              width: Math.random() * 2 + 1,
              height: Math.random() * 2 + 1,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              opacity: Math.random() * 0.6 + 0.1,
              animation: `pulse ${1.5 + Math.random() * 2}s ease-in-out infinite`,
            }}
          />
        ))}
        {showStars && Array.from({ length: 12 }).map((_, i) => (
          <div key={`star-${i}`}
            className="absolute text-2xl"
            style={{
              left: `${10 + Math.random() * 80}%`,
              top: `${10 + Math.random() * 80}%`,
              animation: 'fadeIn 0.3s ease forwards',
              animationDelay: `${i * 0.1}s`,
              opacity: 0,
            }}
          >⭐</div>
        ))}
      </div>

      {/* Battle arena */}
      <div className="relative w-full max-w-sm mx-4">
        {/* Title bar */}
        <div className="border-t-2 border-l-2 border-r-2 border-[#5a3696] bg-[#120a21] px-4 py-1 flex justify-between text-xs text-[#7c5cbf]">
          <span>BATTLE</span>
          <span className="text-[#f6c833] arcade-glow-gold">★ RPG ENCOUNTER ★</span>
          <span>Lv.1</span>
        </div>

        {/* Enemy + hero area */}
        <div className="border-2 border-[#5a3696] bg-gradient-to-b from-[#1a0f2e] to-[#0d0520] px-6 py-6 flex justify-between items-end">
          {/* Enemy side */}
          <div className="flex flex-col items-center gap-1">
            <div className="text-[9px] text-[#ff6060] font-bold mb-1">
              {isVi ? 'KẺ ĐỊCh' : 'ENEMY'}
            </div>
            <BugEnemy hp={bugHp} maxHp={BUG_MAX_HP} hit={hit} />
            <div className="mt-1 w-20 h-2 bg-[#1a0a30] border border-[#ff4444]">
              <div className="h-full bg-[#ff4444] transition-all duration-500"
                style={{ width: `${(bugHp / BUG_MAX_HP) * 100}%` }}/>
            </div>
          </div>

          {/* Hero side */}
          <div className="flex flex-col items-center gap-1">
            <div className="text-[9px] text-[#45b7d1] font-bold mb-1">
              {isVi ? 'BẠN' : 'YOU'}
            </div>
            <ChibiHero attacking={attacking} />
            <div className="mt-1 w-20 h-2 bg-[#1a0a30] border border-[#26c281]">
              <div className="h-full bg-[#26c281]" style={{ width: '100%' }}/>
            </div>
          </div>
        </div>

        {/* Dialog box */}
        <div className="border-b-2 border-l-2 border-r-2 border-[#5a3696] bg-[#120a21] px-4 pt-3 pb-2 min-h-[64px]">
          <p className="text-sm text-[#eaddff] leading-relaxed min-h-[2.5rem]">
            {displayText}
            <span className="inline-block w-[2px] h-[0.9em] bg-[#eaddff] ml-[1px] animate-pulse" />
          </p>

          {/* Action menu */}
          {showMenu && (
            <div className="mt-2 grid grid-cols-2 gap-1">
              <button
                onClick={handleAttack}
                className="border-2 border-[#f6c833] text-[#f6c833] text-xs font-bold px-3 py-1.5 bg-[#1f1730] hover:bg-[#f6c833] hover:text-[#120a21] transition-colors shadow-[2px_2px_0_#0a0514] active:translate-y-[1px]"
              >
                ⚔️ {isVi ? 'TẤN CÔNG' : 'ATTACK'}
              </button>
              <button
                onClick={handleAttack}
                className="border-2 border-[#45b7d1] text-[#45b7d1] text-xs font-bold px-3 py-1.5 bg-[#1f1730] hover:bg-[#45b7d1] hover:text-[#120a21] transition-colors shadow-[2px_2px_0_#0a0514] active:translate-y-[1px]"
              >
                ✨ {isVi ? 'KỸ NĂNG' : 'SKILL'}
              </button>
              <button
                className="border-2 border-[#7c5cbf] text-[#7c5cbf] text-xs font-bold px-3 py-1.5 bg-[#1f1730] opacity-50 cursor-not-allowed"
                disabled
              >
                🎒 BAG
              </button>
              <button
                onClick={onComplete}
                className="border-2 border-[#888] text-[#888] text-xs font-bold px-3 py-1.5 bg-[#1f1730] hover:bg-[#333] transition-colors shadow-[2px_2px_0_#0a0514] active:translate-y-[1px]"
              >
                🏃 {isVi ? 'BỎ CHẠY' : 'RUN'}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Skip button */}
      <button
        onClick={onComplete}
        className="mt-6 text-[10px] text-[#5a3696] hover:text-[#7c5cbf] font-['Space_Mono'] underline underline-offset-2 transition-colors"
      >
        {isVi ? 'bỏ qua intro →' : 'skip intro →'}
      </button>
    </div>
  );
}
