/**
 * ChibiDiary.tsx — Feature 13
 * "Nhật ký chibi" ngắn xuất hiện đầu mỗi section.
 * Thay thế description khô khan bằng lời chibi kể chuyện.
 */
import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { SectionTab } from '../types';

interface DiaryEntry {
  mood: string;       // emoji
  dateLabel: string;  // e.g. "ngày nào đó mùa mưa"
  textVi: string;
  textEn: string;
  colorBorder: string;
  colorText: string;
}

const DIARY: Record<Exclude<SectionTab, 'overview'>, DiaryEntry> = {
  skills: {
    mood: '🎒',
    dateLabel: 'một buổi chiều tắc deadline',
    textVi: 'Hôm nay tôi mở ba lô ra nhìn lại những thứ mình học được. Nhiều hơn tôi nghĩ — không phải vì giỏi, mà vì mỗi lần thất bại tôi đều nhặt thêm một thứ bỏ vào. Giờ ba lô nặng lắm rồi, nhưng leo núi vẫn thích. 💪',
    textEn: 'Today I emptied my backpack and looked at everything I\'ve picked up. More than I expected — not because I\'m talented, but because every time I failed I grabbed something new. The pack is heavy now, but I still love the climb. 💪',
    colorBorder: '#f6c833',
    colorText: '#f6c833',
  },
  questbook: {
    mood: '📜',
    dateLabel: 'sau khi nộp báo cáo cuối kỳ',
    textVi: 'Nhìn lại danh sách quest đã xong, tôi không nhớ mình ngủ bao nhiêu tiếng lúc đó. Nhưng tôi nhớ cái cảm giác khi nhóm mình nộp bài đúng giờ — mệt, nhưng mà oách. Những quest tiếp theo đang chờ. 🗺️',
    textEn: 'Looking back at the cleared quests, I don\'t remember how many hours I slept. But I remember the feeling when our team submitted on time — exhausted, but epic. More quests are waiting. 🗺️',
    colorBorder: '#45b7d1',
    colorText: '#45b7d1',
  },
  hobbies: {
    mood: '🎧',
    dateLabel: 'một đêm lofi lúc 23:00',
    textVi: 'Có những lúc tôi chỉ cần tắt hết thông báo, bật lofi, và tồn tại ở trạng thái không-code không-deadline. Chỗ này là nơi đó — góc nhỏ của tôi, không ai được phép spam ping. 🌙',
    textEn: 'Sometimes I just need to silence all notifications, play lofi, and exist in a no-code no-deadline state. This place is that — my little corner where nobody can spam ping me. 🌙',
    colorBorder: '#d93876',
    colorText: '#d93876',
  },
  polaroid: {
    mood: '📸',
    dateLabel: 'khi nhìn lại điện thoại',
    textVi: 'Tôi không phải type người chụp ảnh mọi lúc. Nhưng có những khoảnh khắc — ánh đèn vàng, góc quán quen, nụ cười ai đó — tôi vội lấy điện thoại ra trước khi kịp suy nghĩ. Những tấm ảnh đó là tôi thật nhất. 🌅',
    textEn: 'I\'m not the type to photograph everything. But there are moments — golden light, a familiar cafe corner, someone\'s smile — where I grab my phone before I even think. Those photos are the most real version of me. 🌅',
    colorBorder: '#26c281',
    colorText: '#26c281',
  },
  contact: {
    mood: '✉️',
    dateLabel: 'trước khi gửi email quan trọng',
    textVi: 'Tôi đọc lại tin nhắn 5 lần trước khi gửi. Không phải vì sợ sai chính tả, mà vì tôi muốn chắc rằng mình đang nói đúng thứ mình muốn nói. Nếu bạn đang đọc được đây — cảm ơn vì đã muốn kết nối với tôi. 💌',
    textEn: 'I re-read messages 5 times before sending. Not because I\'m afraid of typos, but because I want to make sure I\'m saying exactly what I mean. If you\'re reading this — thank you for wanting to connect with me. 💌',
    colorBorder: '#c084fc',
    colorText: '#c084fc',
  },
};

interface ChibiDiaryProps {
  section: Exclude<SectionTab, 'overview'>;
}

export function ChibiDiary({ section }: ChibiDiaryProps) {
  const { isVi } = useLanguage();
  const [minimized, setMinimized] = useState(false);
  const entry = DIARY[section];

  if (minimized) {
    return (
      <button
        type="button"
        onClick={() => setMinimized(false)}
        className="mb-4 flex items-center gap-2 font-['Space_Mono'] text-[10px] cursor-pointer opacity-60 hover:opacity-100 transition-opacity"
        style={{ color: entry.colorText }}
      >
        <span>{entry.mood}</span>
        <span>{isVi ? 'nhật ký chibi ▸' : 'chibi diary ▸'}</span>
      </button>
    );
  }

  return (
    <div
      className="mb-5 bg-[#1a1130]/80 p-4 relative font-['Space_Mono'] animate-fadeIn"
      style={{ borderLeft: `3px solid ${entry.colorBorder}` }}
    >
      {/* Close button */}
      <button
        type="button"
        onClick={() => setMinimized(true)}
        className="absolute top-2 right-2 text-[#5a3696] hover:text-[#f6c833] text-[10px] cursor-pointer leading-none"
      >✕</button>

      {/* Header */}
      <div className="flex items-center gap-2 mb-2">
        <span className="text-lg">{entry.mood}</span>
        <div>
          <div className="text-[8px] tracking-widest uppercase" style={{ color: entry.colorText }}>
            📔 {isVi ? 'NHẬT KÝ CHIBI' : 'CHIBI DIARY'}
          </div>
          <div className="text-[9px] text-[#5a3696]">
            — {entry.dateLabel}
          </div>
        </div>
      </div>

      {/* Text */}
      <p className="text-[11px] text-[#c8bddf] leading-relaxed italic border-t border-[#5a3696]/40 pt-2">
        "{isVi ? entry.textVi : entry.textEn}"
      </p>
    </div>
  );
}
