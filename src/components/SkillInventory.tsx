import React, { useState } from 'react';
import { CANVA_DIALOG_LOGO_URL, CANVA_LOGO_URL } from '../data/portfolioData';
import { SkillItem } from '../types';
import { spawnPixelBurst } from '../utils/fx';
import { useLanguage } from '../context/LanguageContext';
import { getBilingualSkillItems, TRANSLATIONS } from '../utils/translations';
import { ChibiDiary } from './ChibiDiary';
import { SkillTree } from './SkillTree';

export const SkillInventory: React.FC = () => {
  const { language, isVi } = useLanguage();
  const t = TRANSLATIONS[language].skills;
  const skillItems = getBilingualSkillItems(isVi);
  const [selectedSkillId, setSelectedSkillId] = useState<string>(skillItems[0].id);
  const [flippedId, setFlippedId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'tree'>('grid');

  const selectedSkill = skillItems.find((s) => s.id === selectedSkillId) || skillItems[0];

  const handleSelectSkill = (skill: SkillItem, e: React.MouseEvent) => {
    setSelectedSkillId(skill.id);
    // Double-click or second click on same = flip
    if (flippedId === skill.id) {
      setFlippedId(null);
    } else if (selectedSkillId === skill.id) {
      setFlippedId(skill.id);
      spawnPixelBurst(e.clientX, e.clientY, 8);
    } else {
      setFlippedId(null);
      spawnPixelBurst(e.clientX, e.clientY, 6);
    }
  };

  return (
    <section className="space-y-4" id="skills">
      <ChibiDiary section="skills" />
      {/* Header */}
      <div className="flex items-center justify-between border-b-[3px] border-[#5a3696] pb-2">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-[#f6c833] text-2xl">inventory_2</span>
          <h2 className="text-xl md:text-2xl font-['Space_Grotesk'] text-[#f6c833] arcade-glow-gold uppercase font-bold">
            {t.sectionTitle}
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-['Space_Mono'] text-xs bg-[#f6c833] text-[#120a21] font-bold px-3 py-1 border-[2px] border-black shadow-[2px_2px_0px_#0a0514]">
            {t.slotsInUse}
          </span>
          {/* View toggle */}
          <button
            onClick={() => setViewMode(v => v === 'grid' ? 'tree' : 'grid')}
            className="font-['Space_Mono'] text-xs border-[2px] border-[#5a3696] text-[#c0a8e0] px-2 py-1 hover:border-[#45b7d1] hover:text-[#45b7d1] transition-colors shadow-[2px_2px_0_#0a0514]"
            title={viewMode === 'grid' ? (isVi ? 'Xem dạng cây' : 'Tree view') : (isVi ? 'Xem dạng lưới' : 'Grid view')}
          >
            {viewMode === 'grid' ? '🌳' : '🎒'}
          </button>
        </div>
      </div>

      {/* Skill Tree view */}
      {viewMode === 'tree' && (
        <div className="bg-[#1f1730]/95 border-[3px] border-[#5a3696] p-4 pixel-box-md">
          <div className="text-[10px] text-[#7c5cbf] font-['Space_Mono'] text-center mb-3">
            {isVi ? '🌳 SKILL TREE — click vào node để xem chi tiết' : '🌳 SKILL TREE — click a node to see details'}
          </div>
          <SkillTree />
        </div>
      )}

      <div className={viewMode === 'tree' ? 'hidden' : ''}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Backpack Grid */}
        <div className="lg:col-span-7 bg-[#1f1730]/95 border-[3px] border-[#5a3696] p-5 pixel-box-md">
          <div className="flex items-center justify-between mb-4 border-b-2 border-[#5a3696] pb-2">
            <span className="font-['Space_Mono'] text-xs text-[#f6c833] font-bold">
              {t.magicBackpack}
            </span>
            <span className="font-['Space_Mono'] text-xs text-[#d1c5ad]">{t.weight}</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3" id="inventorySlotGrid">
            {skillItems.map((item) => {
              const isActive = selectedSkill.id === item.id;
              const isFlipped = flippedId === item.id;
              return (
                <div
                  key={item.id}
                  className={`skill-flip-wrapper pixel-slot cursor-pointer ${isActive ? 'active-slot border-[#f6c833] outline-2 outline-[#f6c833]' : ''} ${isFlipped ? 'flipped' : ''}`}
                  onClick={(e) => handleSelectSkill(item, e)}
                  title={isActive && !isFlipped ? (isVi ? 'Click lần nữa để lật xem combo →' : 'Click again to flip & see combo →') : undefined}
                >
                  <div className="skill-flip-inner">
                    {/* FRONT */}
                    <div className="skill-flip-front bg-[#231b34] hover:bg-[#2e263f] p-3 gap-2">
                      {item.customType === 'canva' ? (
                        <div className="w-9 h-9 flex items-center justify-center">
                          <img src={CANVA_LOGO_URL} alt="Canva" className="w-8 h-8 rounded-full object-contain shadow-[0_0_8px_rgba(0,196,204,0.7)]" />
                        </div>
                      ) : (
                        <span className={`material-symbols-outlined ${item.iconColor} text-3xl`}>{item.iconName}</span>
                      )}
                      <span className="font-['Space_Mono'] text-xs text-[#f3eeff] text-center font-bold leading-tight">{item.shortTitle}</span>
                      <span className={`text-[9px] font-['Space_Mono'] ${item.badgeBg} font-bold px-1 uppercase`}>{item.badge}</span>
                      {isActive && <span className="text-[8px] text-[#5a3696] mt-0.5">↻ flip</span>}
                    </div>

                    {/* BACK — combo projects */}
                    <div className="skill-flip-back bg-[#120a21] border-2 border-[#f6c833] p-2 gap-1 justify-start pt-2">
                      <div className="text-[8px] text-[#f6c833] font-bold tracking-widest mb-1 font-['Space_Mono'] w-full text-center">⚡ COMBO</div>
                      {(item.combo ?? []).map((c, i) => (
                        <div key={i} className="w-full text-left border-b border-[#2e263f] pb-1 last:border-0">
                          <div className="text-[9px] text-[#eaddff] font-bold font-['Space_Mono'] leading-tight truncate">{c.project}</div>
                          <div className="text-[8px] text-[#a798c4] font-['Space_Mono']">{c.role}</div>
                        </div>
                      ))}
                      <div className="text-[7px] text-[#5a3696] mt-auto font-['Space_Mono']">↻ {isVi ? 'click để lật lại' : 'click to flip back'}</div>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Locked Slots */}
            <div className="pixel-slot bg-[#120a21]/60 border-dashed border-[#5a3696]/50 p-3 flex flex-col items-center justify-center gap-1 opacity-50 aspect-square select-none">
              <span className="material-symbols-outlined text-[#9a907a] text-2xl">lock</span>
              <span className="font-['Space_Mono'] text-[10px] text-[#9a907a]">{t.expansion}</span>
            </div>
            <div className="pixel-slot bg-[#120a21]/60 border-dashed border-[#5a3696]/50 p-3 flex flex-col items-center justify-center gap-1 opacity-50 aspect-square select-none">
              <span className="material-symbols-outlined text-[#9a907a] text-2xl">lock</span>
              <span className="font-['Space_Mono'] text-[10px] text-[#9a907a]">{t.locked}</span>
            </div>
          </div>
        </div>

        {/* Skill Dialogue Box */}
        <div className="lg:col-span-5 bg-[#1f1730]/95 rpg-dialogue-box p-6 flex flex-col justify-between relative">
          <div>
            <div className="inline-block bg-[#f6c833] text-[#120a21] font-bold font-['Space_Mono'] text-[11px] px-2.5 py-0.5 border-2 border-black -mt-9 mb-4 uppercase shadow-[2px_2px_0px_#0a0514]">
              {isVi ? 'PHƯƠNG ANH WORLD +' : 'PHUONG ANH WORLD +'}
            </div>
            <div className="flex items-center justify-between border-b-2 border-[#5a3696] pb-2 mb-4">
              <div className="flex items-center gap-2">
                {selectedSkill.customType === 'canva' ? (
                  <img
                    src={CANVA_DIALOG_LOGO_URL}
                    alt="Canva Design"
                    className="w-6 h-6 rounded-full object-contain shadow-[0_0_6px_rgba(0,196,204,0.7)]"
                  />
                ) : (
                  <span className={`material-symbols-outlined ${selectedSkill.iconColor}`}>
                    {selectedSkill.iconName}
                  </span>
                )}
                <span className="font-['Space_Mono'] text-xs text-[#f6c833] uppercase font-bold">
                  {t.gearInfo}
                </span>
              </div>
              <span className="font-['Space_Mono'] text-xs text-[#d93876] font-bold">
                {selectedSkill.level}
              </span>
            </div>
            <h3 className="text-lg font-['Space_Grotesk'] text-[#f6c833] font-bold">
              {selectedSkill.title}
            </h3>
            <p className="font-['Space_Mono'] text-sm text-[#f3eeff] mt-3 leading-relaxed">
              "{selectedSkill.desc}"
            </p>
          </div>

          <div className="mt-6 pt-4 border-t-2 border-dashed border-[#5a3696] flex items-center justify-between">
            <span className="font-['Space_Mono'] text-xs text-[#d1c5ad] font-bold">
              {t.clickToView}
            </span>
            <span className="font-['Space_Mono'] text-xs text-[#f6c833] font-bold">{t.continue}</span>
          </div>
        </div>
      </div>
      </div>{/* end grid/tree conditional wrapper */}
    </section>
  );
};
