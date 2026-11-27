/**
 * LiveFeatures.tsx
 * Chứa 4 tính năng "thú vị":
 *  1. MoodClock    — trạng thái thay đổi theo giờ thực
 *  2. SaveFileModal — hỏi tên visitor lần đầu, chào lại lần sau
 *  3. DailyQuest   — quest ngẫu nhiên theo ngày
 *  4. ScrollXPBar  — thanh EXP tăng khi scroll
 */

import React, { useEffect, useState, useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';

/* ───────────────────────────────────────────
   1. MOOD CLOCK
─────────────────────────────────────────── */
interface MoodEntry {
  range: [number, number]; // hour start (inclusive) – end (exclusive)
  icon: string;
  vi: string;
  en: string;
  color: string;
}

const MOODS: MoodEntry[] = [
  { range: [0,  5],  icon: '🌙', vi: 'Đang ngủ bù sau đêm code', en: 'Sleeping after a late-night grind', color: '#6366f1' },
  { range: [5,  7],  icon: '🌅', vi: 'Mới thức dậy, chưa tỉnh hẳn', en: 'Just woke up, still loading...', color: '#f97316' },
  { range: [7,  9],  icon: '☕', vi: 'Đang nạp caffeine + brainstorm', en: 'Caffeinating & brainstorming', color: '#f6c833' },
  { range: [9,  12], icon: '💻', vi: 'Full focus mode — đừng làm phiền!', en: 'Deep focus mode — do not disturb!', color: '#26c281' },
  { range: [12, 13], icon: '🍜', vi: 'Giờ ăn trưa & recharge', en: 'Lunch break & recharging', color: '#d93876' },
  { range: [13, 15], icon: '😪', vi: 'Power nap (tinh thần) đang hoạt động', en: 'Post-lunch power nap mode', color: '#a78bfa' },
  { range: [15, 18], icon: '🚀', vi: 'Afternoon sprint — đang ship feature', en: 'Afternoon sprint — shipping features', color: '#45b7d1' },
  { range: [18, 20], icon: '🎮', vi: 'Giờ chơi game / xem phim relax', en: 'Game time / movie relax session', color: '#f6c833' },
  { range: [20, 23], icon: '🌃', vi: 'Night owl mode — creative peak!', en: 'Night owl mode — creative peak!', color: '#c084fc' },
  { range: [23, 24], icon: '🌙', vi: 'Đang code lúc nửa đêm (lại rồi...)', en: 'Coding at midnight again...', color: '#6366f1' },
];

function getCurrentMood(): MoodEntry {
  const h = new Date().getHours();
  return MOODS.find(m => h >= m.range[0] && h < m.range[1]) ?? MOODS[7];
}

interface MoodClockProps { compact?: boolean; }

export function MoodClock({ compact = false }: MoodClockProps) {
  const { isVi } = useLanguage();
  const [mood, setMood] = useState<MoodEntry>(getCurrentMood);
  const [blink, setBlink] = useState(false);

  useEffect(() => {
    const tick = () => {
      const next = getCurrentMood();
      if (next.vi !== mood.vi) {
        setBlink(true);
        setTimeout(() => { setMood(next); setBlink(false); }, 300);
      }
    };
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, [mood]);

  if (compact) {
    return (
      <div
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 border font-['Space_Mono'] text-[10px] font-bold transition-all duration-300 cursor-default ${blink ? 'opacity-0' : 'opacity-100'}`}
        style={{ borderColor: `${mood.color}60`, color: mood.color, background: `${mood.color}12` }}
        title={isVi ? mood.vi : mood.en}
      >
        <span style={{ animationDuration: '2s' }} className="animate-pulse">{mood.icon}</span>
        <span className="truncate max-w-[140px] xl:max-w-[200px]">{isVi ? mood.vi : mood.en}</span>
      </div>
    );
  }

  return (
    <div
      className={`inline-flex items-center gap-2 px-3 py-1.5 border-[2px] font-['Space_Mono'] text-xs font-bold transition-all duration-300 ${blink ? 'opacity-0' : 'opacity-100'}`}
      style={{ borderColor: mood.color, color: mood.color, background: `${mood.color}18` }}
      title={isVi ? 'Trạng thái thời gian thực của Phương Anh' : "Phương Anh's real-time status"}
    >
      <span className="animate-pulse" style={{ animationDuration: '2s' }}>{mood.icon}</span>
      <span className="truncate max-w-[200px] sm:max-w-xs">{isVi ? mood.vi : mood.en}</span>
    </div>
  );
}

/* ───────────────────────────────────────────
   2. SAVE FILE MODAL (visitor name)
─────────────────────────────────────────── */
const VISITOR_KEY = 'mw_visitor_name';
const VISIT_DATE_KEY = 'mw_last_visit';

export function useSaveFile() {
  const [visitorName, setVisitorName] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [isReturning, setIsReturning] = useState(false);
  const [lastVisit, setLastVisit] = useState<string | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem(VISITOR_KEY);
    const date = localStorage.getItem(VISIT_DATE_KEY);
    if (stored) {
      setVisitorName(stored);
      setIsReturning(true);
      setLastVisit(date);
      setShowModal(true); // show welcome back
      localStorage.setItem(VISIT_DATE_KEY, new Date().toLocaleDateString('vi-VN'));
    } else {
      // first visit — show after 2s
      const t = setTimeout(() => setShowModal(true), 2000);
      return () => clearTimeout(t);
    }
  }, []);

  const save = (name: string) => {
    localStorage.setItem(VISITOR_KEY, name.trim());
    localStorage.setItem(VISIT_DATE_KEY, new Date().toLocaleDateString('vi-VN'));
    setVisitorName(name.trim());
    setShowModal(false);
  };

  const dismiss = () => setShowModal(false);

  return { visitorName, showModal, isReturning, lastVisit, save, dismiss };
}

interface SaveFileModalProps {
  visitorName: string | null;
  showModal: boolean;
  isReturning: boolean;
  lastVisit: string | null;
  save: (name: string) => void;
  dismiss: () => void;
}

export function SaveFileModal({ visitorName, showModal, isReturning, lastVisit, save, dismiss }: SaveFileModalProps) {
  const { isVi } = useLanguage();
  const [input, setInput] = useState('');

  if (!showModal) return null;

  if (isReturning && visitorName) {
    return (
      <div className="fixed inset-0 z-[9990] flex items-end sm:items-center justify-center p-4 pointer-events-none">
        <div
          className="pointer-events-auto bg-[#1f1730] border-[3px] border-[#f6c833] p-5 max-w-sm w-full font-['Space_Mono'] shadow-[6px_6px_0_#0a0514] animate-fadeIn"
          style={{ animation: 'achievementSlide 4s ease forwards' }}
        >
          <div className="text-[9px] text-[#26c281] font-bold tracking-widest mb-2">💾 SAVE FILE DETECTED</div>
          <div className="text-[#f6c833] font-bold text-base mb-1">
            {isVi ? `CHÀO MỪNG TRỞ LẠI, ${visitorName.toUpperCase()}!` : `WELCOME BACK, ${visitorName.toUpperCase()}!`}
          </div>
          {lastVisit && (
            <div className="text-[#a798c4] text-[10px]">
              {isVi ? `Lần ghé thăm trước: ${lastVisit}` : `Last visit: ${lastVisit}`}
            </div>
          )}
          <div className="text-[#d1c5ad] text-[10px] mt-2">
            {isVi ? 'MY WORLD đã lưu ký ức về bạn 🌟' : 'MY WORLD remembers you 🌟'}
          </div>
          <button
            type="button"
            onClick={dismiss}
            className="mt-3 w-full py-1.5 bg-[#f6c833] text-[#120a21] text-xs font-bold uppercase cursor-pointer hover:bg-[#e0b020]"
          >
            {isVi ? '▶ BẮT ĐẦU KHÁM PHÁ' : '▶ START EXPLORING'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[9990] flex items-end sm:items-center justify-center p-4 bg-[#0b0717]/60 backdrop-blur-sm">
      <div className="bg-[#1f1730] border-[3px] border-[#45b7d1] p-5 max-w-sm w-full font-['Space_Mono'] shadow-[6px_6px_0_#0a0514] animate-fadeIn">
        <div className="text-[9px] text-[#45b7d1] font-bold tracking-widest mb-3">💾 NEW SAVE FILE</div>
        <div className="text-[#f6c833] font-bold text-sm mb-1">
          {isVi ? 'NHẬP TÊN NHÂN VẬT CỦA BẠN:' : 'ENTER YOUR CHARACTER NAME:'}
        </div>
        <div className="text-[#a798c4] text-[10px] mb-4">
          {isVi
            ? 'MY WORLD sẽ nhớ bạn cho lần ghé thăm sau!'
            : 'MY WORLD will remember you next time!'}
        </div>
        <div className="relative">
          <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[#f6c833] text-xs">▶</span>
          <input
            autoFocus
            type="text"
            maxLength={20}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && input.trim()) save(input); }}
            placeholder={isVi ? 'Tên của bạn...' : 'Your name...'}
            className="w-full bg-[#120a21] border-[2px] border-[#5a3696] focus:border-[#f6c833] text-[#f3eeff] text-sm pl-7 pr-3 py-2 outline-none font-['Space_Mono']"
          />
        </div>
        <div className="flex gap-2 mt-3">
          <button
            type="button"
            onClick={() => { if (input.trim()) save(input); }}
            disabled={!input.trim()}
            className="flex-1 py-2 bg-[#45b7d1] hover:bg-[#38a0ba] text-[#120a21] text-xs font-bold uppercase cursor-pointer disabled:opacity-40"
          >
            {isVi ? '💾 LƯU & VÀO' : '💾 SAVE & ENTER'}
          </button>
          <button
            type="button"
            onClick={dismiss}
            className="px-4 py-2 bg-[#231b34] hover:bg-[#2e263f] border border-[#5a3696] text-[#a798c4] text-xs cursor-pointer"
          >
            {isVi ? 'BỎ QUA' : 'SKIP'}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────────────────────────
   3. DAILY QUEST
─────────────────────────────────────────── */
const DAILY_QUESTS_VI = [
  { icon: '🌟', title: 'Quest Hàng Ngày', desc: 'Chia sẻ MY WORLD với 1 người bạn hôm nay!', reward: '+50 XP Friendship' },
  { icon: '📸', title: 'Quest Nhiếp Ảnh', desc: 'Chụp ảnh 1 khoảnh khắc đẹp trong ngày và lưu lại.', reward: '+30 XP Memory' },
  { icon: '📚', title: 'Quest Học Thuật', desc: 'Học 1 thứ mới hôm nay — dù chỉ 15 phút!', reward: '+80 XP Knowledge' },
  { icon: '🎵', title: 'Quest Âm Nhạc', desc: 'Khám phá 1 bài nhạc mới mà bạn chưa từng nghe.', reward: '+20 XP Vibe' },
  { icon: '💌', title: 'Quest Kết Nối', desc: 'Nhắn tin hỏi thăm 1 người bạn chưa liên lạc lâu.', reward: '+60 XP Social' },
  { icon: '🚶', title: 'Quest Vận Động', desc: 'Đi bộ ra ngoài ít nhất 10 phút hôm nay!', reward: '+40 XP Health' },
  { icon: '✍️', title: 'Quest Sáng Tạo', desc: 'Viết hoặc vẽ 1 ý tưởng bất kỳ trong đầu bạn.', reward: '+70 XP Creativity' },
];

const DAILY_QUESTS_EN = [
  { icon: '🌟', title: 'Daily Quest', desc: 'Share MY WORLD with one friend today!', reward: '+50 XP Friendship' },
  { icon: '📸', title: 'Photography Quest', desc: 'Capture one beautiful moment today and save it.', reward: '+30 XP Memory' },
  { icon: '📚', title: 'Scholar Quest', desc: 'Learn something new today — even just 15 minutes!', reward: '+80 XP Knowledge' },
  { icon: '🎵', title: 'Music Quest', desc: 'Discover one new song you\'ve never heard before.', reward: '+20 XP Vibe' },
  { icon: '💌', title: 'Connection Quest', desc: 'Message someone you haven\'t talked to in a while.', reward: '+60 XP Social' },
  { icon: '🚶', title: 'Movement Quest', desc: 'Take a walk outside for at least 10 minutes today!', reward: '+40 XP Health' },
  { icon: '✍️', title: 'Creative Quest', desc: 'Write or sketch any idea that\'s been in your head.', reward: '+70 XP Creativity' },
];

export function DailyQuest() {
  const { isVi } = useLanguage();
  const [done, setDone] = useState(false);
  const [visible, setVisible] = useState(true);

  // deterministic by day-of-week
  const idx = new Date().getDay(); // 0–6
  const quest = isVi ? DAILY_QUESTS_VI[idx] : DAILY_QUESTS_EN[idx];

  if (!visible) return null;

  return (
    <div className="bg-[#191127]/95 border-[2px] border-[#5a3696] p-3 pixel-box-sm font-['Space_Mono'] relative">
      <button
        type="button"
        onClick={() => setVisible(false)}
        className="absolute top-2 right-2 text-[#5a3696] hover:text-[#f6c833] text-xs cursor-pointer leading-none"
        aria-label="Đóng"
      >✕</button>

      <div className="flex items-center gap-2 mb-2">
        <span className="text-[9px] bg-[#f6c833] text-[#120a21] px-2 py-0.5 font-bold tracking-widest">
          ⚔ DAILY QUEST
        </span>
        <span className="text-[9px] text-[#a798c4]">
          {isVi ? `Ngày ${new Date().toLocaleDateString('vi-VN')}` : new Date().toLocaleDateString('en-US', { weekday: 'long' })}
        </span>
      </div>

      <div className="flex items-start gap-3">
        <span className="text-2xl flex-shrink-0">{quest.icon}</span>
        <div className="flex-1 min-w-0">
          <div className="text-[#f6c833] text-xs font-bold mb-0.5">{quest.title}</div>
          <div className="text-[#d1c5ad] text-[11px] leading-relaxed">{quest.desc}</div>
          <div className="text-[#26c281] text-[10px] mt-1 font-bold">{quest.reward}</div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setDone(d => !d)}
        className={`mt-3 w-full py-1.5 text-[10px] font-bold uppercase cursor-pointer border transition-all ${
          done
            ? 'bg-[#26c281] border-[#26c281] text-[#120a21]'
            : 'bg-transparent border-[#5a3696] text-[#a798c4] hover:border-[#f6c833] hover:text-[#f6c833]'
        }`}
      >
        {done
          ? (isVi ? '✓ QUEST HOÀN THÀNH! +XP' : '✓ QUEST COMPLETE! +XP')
          : (isVi ? '[ ] Đánh dấu hoàn thành' : '[ ] Mark as complete')}
      </button>
    </div>
  );
}

/* ───────────────────────────────────────────
   4. SCROLL XP BAR
─────────────────────────────────────────── */
export function ScrollXPBar() {
  const { isVi } = useLanguage();
  const [pct, setPct] = useState(0);
  const [levelUp, setLevelUp] = useState(false);
  const prevPct = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const scrolled = doc.scrollTop + window.innerHeight;
      const total = doc.scrollHeight;
      const p = Math.min(100, Math.round((scrolled / total) * 100));
      setPct(p);

      if (p === 100 && prevPct.current < 100) {
        setLevelUp(true);
        setTimeout(() => setLevelUp(false), 2500);
      }
      prevPct.current = p;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="fixed top-0 left-0 right-0 z-[9980] pointer-events-none">
      {/* XP bar */}
      <div className="h-[3px] bg-[#120a21]/80 w-full">
        <div
          className="h-full transition-all duration-150"
          style={{
            width: `${pct}%`,
            background: pct === 100
              ? 'linear-gradient(90deg, #f6c833, #26c281, #f6c833)'
              : 'linear-gradient(90deg, #5a3696, #c084fc, #45b7d1)',
            boxShadow: pct > 0 ? `0 0 8px ${pct === 100 ? '#f6c833' : '#c084fc'}` : 'none',
          }}
        />
      </div>

      {/* LEVEL UP flash */}
      {levelUp && (
        <div className="pointer-events-none flex justify-center mt-1">
          <div
            className="font-['Space_Mono'] text-[11px] font-bold text-[#f6c833] bg-[#1f1730]/95 border border-[#f6c833] px-4 py-1 shadow-[0_0_12px_rgba(246,200,51,0.5)]"
            style={{ animation: 'achievementSlide 2.5s ease forwards' }}
          >
            ✦ {isVi ? 'KHÁM PHÁ XONG! LEVEL UP! ✦' : 'FULLY EXPLORED! LEVEL UP! ✦'}
          </div>
        </div>
      )}

      {/* XP label (subtle, only shows when scrolled) */}
      {pct > 5 && pct < 100 && (
        <div
          className="absolute right-2 top-1 font-['Space_Mono'] text-[8px] text-[#c084fc]/70 font-bold"
          style={{ lineHeight: 1 }}
        >
          EXP {pct}%
        </div>
      )}
    </div>
  );
}
