/**
 * SecretRoom.tsx — Feature 8
 * Pixel ẩn góc dưới phải màn hình. Click vào → overlay "phòng bí mật"
 */
import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { spawnPixelBurst } from '../utils/fx';

const SECRETS_VI = [
  { icon: '🌟', title: 'BÍ MẬT #1', text: 'Bạn đã tìm thấy phòng bí mật của tôi! 👀\nTôi build cái portfolio này lúc 2 giờ sáng với 3 tách cà phê và 1 con mèo ngồi trên bàn phím.' },
  { icon: '🎮', title: 'FUN FACT', text: 'Konami Code ↑↑↓↓←→←→BA vẫn hoạt động ở đây đó 😏\nThử đi, có surprise đang chờ bạn!' },
  { icon: '🐛', title: 'DEV CONFESSION', text: 'Có 1 bug tôi biết nhưng chưa fix vì nó trông... cute?\nSsh đừng nói với ai 🤫' },
  { icon: '💜', title: 'TỪ PHƯƠNG ANH', text: 'Nếu bạn đang đọc cái này, bạn tò mò như tôi vậy 😄\nCảm ơn vì đã khám phá MY WORLD đến tận đây — bạn thật tuyệt!' },
];

const SECRETS_EN = [
  { icon: '🌟', title: 'SECRET #1', text: 'You found my secret room! 👀\nI built this portfolio at 2am with 3 cups of coffee and a cat sitting on the keyboard.' },
  { icon: '🎮', title: 'FUN FACT', text: 'The Konami Code ↑↑↓↓←→←→BA still works here 😏\nGive it a try — there\'s a surprise waiting!' },
  { icon: '🐛', title: 'DEV CONFESSION', text: 'There\'s a bug I know about but haven\'t fixed because it looks... cute?\nSsh, don\'t tell anyone 🤫' },
  { icon: '💜', title: 'FROM PHƯƠNG ANH', text: 'If you\'re reading this, you\'re as curious as I am 😄\nThanks for exploring MY WORLD all the way here — you\'re awesome!' },
];

export function SecretRoom() {
  const { isVi } = useLanguage();
  const [open, setOpen] = useState(false);
  const [idx, setIdx] = useState(0);
  const [pulse, setPulse] = useState(false);
  const secrets = isVi ? SECRETS_VI : SECRETS_EN;

  // Subtle pulse every 8s to hint existence
  useEffect(() => {
    const id = setInterval(() => {
      setPulse(true);
      setTimeout(() => setPulse(false), 600);
    }, 8000);
    return () => clearInterval(id);
  }, []);

  const handleOpen = (e: React.MouseEvent) => {
    setIdx(Math.floor(Math.random() * secrets.length));
    setOpen(true);
    spawnPixelBurst(e.clientX, e.clientY, 12);
  };

  const secret = secrets[idx];

  return (
    <>
      {/* Invisible-ish trigger pixel — bottom right corner */}
      <button
        type="button"
        onClick={handleOpen}
        aria-label="???"
        className={`fixed bottom-[72px] right-2 md:bottom-4 md:right-3 z-[9970] w-5 h-5 cursor-pointer transition-all duration-500 ${
          pulse ? 'opacity-70 scale-150' : 'opacity-20 scale-100'
        } hover:opacity-100 hover:scale-150`}
        title="???"
        style={{ background: 'transparent' }}
      >
        <span className="block w-full h-full" style={{
          background: 'linear-gradient(135deg, #f6c833, #d93876)',
          clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)', // diamond shape
        }} />
      </button>

      {/* Secret Room Overlay */}
      {open && (
        <div
          className="fixed inset-0 z-[9995] flex items-center justify-center p-4 bg-[#0b0717]/85 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <div
            className="bg-[#120a21] border-[3px] border-[#f6c833] max-w-sm w-full font-['Space_Mono'] shadow-[8px_8px_0_#0a0514] animate-fadeIn"
            onClick={e => e.stopPropagation()}
          >
            {/* Title bar */}
            <div className="bg-[#f6c833] text-[#120a21] px-4 py-2 flex items-center justify-between">
              <span className="font-bold text-xs tracking-widest uppercase">🔑 SECRET ROOM UNLOCKED</span>
              <button type="button" onClick={() => setOpen(false)} className="font-bold cursor-pointer text-sm leading-none hover:opacity-70">✕</button>
            </div>

            {/* Content */}
            <div className="p-5">
              <div className="text-4xl mb-3 text-center">{secret.icon}</div>
              <div className="text-[#f6c833] font-bold text-sm mb-3 text-center tracking-widest">
                ✦ {secret.title} ✦
              </div>
              <div className="text-[#d1c5ad] text-xs leading-relaxed whitespace-pre-line text-center border border-[#5a3696] p-3 bg-[#1f1730]">
                {secret.text}
              </div>

              {/* Navigation dots */}
              <div className="flex justify-center gap-2 mt-4">
                {secrets.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setIdx(i)}
                    className={`w-2 h-2 cursor-pointer transition-all ${i === idx ? 'bg-[#f6c833]' : 'bg-[#5a3696] hover:bg-[#a798c4]'}`}
                  />
                ))}
              </div>
              <div className="text-[#5a3696] text-[9px] text-center mt-2">
                {isVi ? 'còn nhiều bí mật hơn →' : 'more secrets →'}
              </div>
            </div>

            <div className="border-t border-[#5a3696] px-4 py-2 text-[9px] text-[#5a3696] text-center">
              {isVi ? '[ Nhấn bên ngoài để đóng ]' : '[ Click outside to close ]'}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
