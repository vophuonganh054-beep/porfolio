import React, { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';

interface DialogLine {
  section: string;
  vi: string;
  en: string;
}

const SECTION_DIALOGS: DialogLine[] = [
  { section: 'hero',      vi: '✨ Chào mừng đến MY WORLD!',         en: '✨ Welcome to MY WORLD!' },
  { section: 'skills',    vi: '⚔️ Kho kỹ năng... hãy flip card!',    en: '⚔️ Skill vault! Try flipping a card!' },
  { section: 'questbook', vi: '📜 Những nhiệm vụ đã hoàn thành~',   en: '📜 Completed quests~' },
  { section: 'hobbies',   vi: '🎮 Zone sở thích! Chill lắm nha!',    en: '🎮 Hobby zone! So chill here!' },
  { section: 'guestbook', vi: '📸 Pinboard kỷ niệm đây~',            en: '📸 Memory pinboard~' },
  { section: 'contact',   vi: '💌 Liên lạc nha! Phương Anh đang chờ!', en: '💌 Say hi! Phuong Anh is waiting!' },
];

// SVG chibi sprite (pixel-art style running character)
const ChibiSprite = ({ running }: { running: boolean }) => (
  <svg width="32" height="40" viewBox="0 0 32 40" fill="none" xmlns="http://www.w3.org/2000/svg"
    style={{ imageRendering: 'pixelated' }}>
    {/* Hair */}
    <rect x="8" y="2" width="16" height="6" fill="#2d1b4e"/>
    <rect x="6" y="4" width="4" height="8" fill="#2d1b4e"/>
    <rect x="22" y="4" width="4" height="6" fill="#2d1b4e"/>
    {/* Face */}
    <rect x="8" y="8" width="16" height="12" fill="#f5c6a0"/>
    {/* Eyes */}
    <rect x="11" y="12" width="3" height="3" fill="#2d1b4e"/>
    <rect x="18" y="12" width="3" height="3" fill="#2d1b4e"/>
    <rect x="12" y="13" width="1" height="1" fill="white"/>
    <rect x="19" y="13" width="1" height="1" fill="white"/>
    {/* Blush */}
    <rect x="9" y="15" width="3" height="2" fill="#f8a0a0" opacity="0.6"/>
    <rect x="20" y="15" width="3" height="2" fill="#f8a0a0" opacity="0.6"/>
    {/* Mouth */}
    <rect x="13" y="17" width="6" height="2" fill="#e07070"/>
    {/* Body */}
    <rect x="9" y="20" width="14" height="10" fill="#7c3aed"/>
    {/* Belt/detail */}
    <rect x="9" y="27" width="14" height="2" fill="#5a2ea0"/>
    {/* Star on shirt */}
    <rect x="14" y="22" width="4" height="4" fill="#f6c833"/>
    <rect x="15" y="21" width="2" height="6" fill="#f6c833"/>
    <rect x="13" y="23" width="6" height="2" fill="#f6c833"/>
    {/* Arms */}
    <rect x="4" y="20" width="5" height="3" fill="#f5c6a0"/>
    <rect x="23" y="20" width="5" height="3" fill="#f5c6a0"/>
    {/* Legs — animate with running */}
    {running ? (
      <>
        <rect x="9" y="30" width="5" height="4" fill="#2d1b4e"/>
        <rect x="9" y="34" width="6" height="2" fill="#45b7d1"/>
        <rect x="18" y="30" width="5" height="6" fill="#2d1b4e"/>
        <rect x="17" y="36" width="6" height="2" fill="#45b7d1"/>
      </>
    ) : (
      <>
        <rect x="9" y="30" width="5" height="6" fill="#2d1b4e"/>
        <rect x="9" y="36" width="6" height="2" fill="#45b7d1"/>
        <rect x="18" y="30" width="5" height="6" fill="#2d1b4e"/>
        <rect x="18" y="36" width="6" height="2" fill="#45b7d1"/>
      </>
    )}
  </svg>
);

export function ChibiScroll() {
  const { isVi } = useLanguage();
  const [posY, setPosY] = useState(200);
  const [dialog, setDialog] = useState<string | null>(null);
  const [currentSection, setCurrentSection] = useState('hero');
  const [running, setRunning] = useState(false);
  const [facingLeft, setFacingLeft] = useState(false);
  const lastScrollY = useRef(0);
  const dialogTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const animFrame = useRef<number | null>(null);
  const targetY = useRef(200);

  // Detect which section is in view
  const detectSection = () => {
    const sectionIds = ['hero', 'skills', 'questbook', 'hobbies', 'guestbook', 'contact'];
    for (const id of [...sectionIds].reverse()) {
      const el = document.getElementById(id);
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (rect.top <= window.innerHeight * 0.5) {
        return id;
      }
    }
    return 'hero';
  };

  useEffect(() => {
    // Smooth Y tracking with rAF
    const animate = () => {
      setPosY(prev => {
        const diff = targetY.current - prev;
        if (Math.abs(diff) < 0.5) return targetY.current;
        return prev + diff * 0.08;
      });
      animFrame.current = requestAnimationFrame(animate);
    };
    animFrame.current = requestAnimationFrame(animate);

    const onScroll = () => {
      const scrollY = window.scrollY;
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docH > 0 ? scrollY / docH : 0;

      // Chibi lives in the right column, moves vertically
      const minY = 80;
      const maxY = window.innerHeight - 100;
      targetY.current = minY + pct * (maxY - minY);

      // Running state
      const delta = scrollY - lastScrollY.current;
      setRunning(Math.abs(delta) > 2);
      setFacingLeft(delta < 0); // scroll up = face left
      lastScrollY.current = scrollY;

      // Section detection + dialog
      const sec = detectSection();
      if (sec !== currentSection) {
        setCurrentSection(sec);
        const line = SECTION_DIALOGS.find(d => d.section === sec);
        if (line) {
          if (dialogTimer.current) clearTimeout(dialogTimer.current);
          setDialog(isVi ? line.vi : line.en);
          dialogTimer.current = setTimeout(() => setDialog(null), 3000);
        }
      }
    };

    // Stop running after scroll ends
    let stopTimer: ReturnType<typeof setTimeout>;
    const onScrollEnd = () => {
      clearTimeout(stopTimer);
      stopTimer = setTimeout(() => setRunning(false), 300);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('scroll', onScrollEnd, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('scroll', onScrollEnd);
      if (animFrame.current) cancelAnimationFrame(animFrame.current);
      if (dialogTimer.current) clearTimeout(dialogTimer.current);
    };
  }, [isVi, currentSection]);

  // Update dialog text when language changes
  useEffect(() => {
    if (dialog) {
      const line = SECTION_DIALOGS.find(d => d.section === currentSection);
      if (line) setDialog(isVi ? line.vi : line.en);
    }
  }, [isVi]);

  return (
    <div
      className="fixed right-2 md:right-4 z-[9960] pointer-events-none select-none"
      style={{ top: posY, transition: 'none' }}
    >
      {/* Dialog bubble */}
      {dialog && (
        <div
          className="absolute right-10 bottom-6 bg-[#1f1730] border-2 border-[#7c3aed] text-[#eaddff] text-[9px] font-['Space_Mono'] px-2 py-1 rounded pointer-events-none whitespace-nowrap shadow-[2px_2px_0_#0a0514] max-w-[160px] leading-tight"
          style={{ animation: 'fadeIn 0.2s ease' }}
        >
          <span className="absolute -right-[6px] top-3 w-0 h-0"
            style={{ borderLeft: '6px solid #7c3aed', borderTop: '4px solid transparent', borderBottom: '4px solid transparent' }}
          />
          {dialog}
        </div>
      )}

      {/* Chibi sprite */}
      <div
        style={{
          transform: facingLeft ? 'scaleX(-1)' : 'scaleX(1)',
          transition: 'transform 0.1s',
          filter: 'drop-shadow(1px 2px 0px #0a0514)',
        }}
      >
        <ChibiSprite running={running} />
      </div>
    </div>
  );
}
