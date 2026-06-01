import React, { useState, useEffect } from "react";
import { BookOpen, CheckCircle, ChevronLeft, ChevronRight, PlayCircle, Code2, GraduationCap, Copy, Check } from "lucide-react";
import { Lecture, Page } from "../data";
import { StudentProgress } from "../types";
import { motion, AnimatePresence } from "motion/react";

interface LectureReaderProps {
  lecture: Lecture;
  progress: StudentProgress;
  onPageComplete: (lectureId: number, pageId: number) => void;
  onStartQuiz: () => void;
  onBack: () => void;
  onOpenTutor: (contextText: string) => void;
}

export default function LectureReader({ lecture, progress, onPageComplete, onStartQuiz, onBack, onOpenTutor }: LectureReaderProps) {
  const [activePageIndex, setActivePageIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  const activePage: Page = lecture.pages[activePageIndex];
  const completedPageIds = progress.completedPages[lecture.id] || [];
  const isCurrentPageCompleted = completedPageIds.includes(activePage.id);

  useEffect(() => {
    // Scroll to top of content on page change
    const el = document.getElementById("reader-content-top");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  }, [activePageIndex]);

  const handleNext = () => {
    if (activePageIndex < lecture.pages.length - 1) {
      setActivePageIndex(activePageIndex + 1);
    }
  };

  const handlePrev = () => {
    if (activePageIndex > 0) {
      setActivePageIndex(activePageIndex - 1);
    }
  };

  const markCompleted = () => {
    onPageComplete(lecture.id, activePage.id);
  };

  const copyCode = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Percent of current lecture completed
  const lecturePercent = Math.round((completedPageIds.length / lecture.pages.length) * 100);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Sidebar navigation list for the 10 chapters */}
      <div className="lg:col-span-4 bg-white rounded-2xl border border-gray-200 shadow p-4">
        <button
          onClick={onBack}
          className="mb-4 text-xs font-mono font-bold text-gray-500 hover:text-[#E30613] flex items-center gap-1 cursor-pointer transition-all"
        >
          <ChevronLeft className="w-4 h-4" /> Вернуться к списку лекций
        </button>

        <div className="border-b-2 border-yellow-400 pb-3 mb-4">
          <span className="bg-[#FFCC00]/20 text-[#645A1A] font-mono text-[10px] font-bold px-2 py-0.5 rounded uppercase border border-yellow-300">
            Лекция {lecture.id} из 6
          </span>
          <h2 className="text-gray-900 font-extrabold text-lg tracking-tight mt-1 leading-tight">
            {lecture.title}
          </h2>
          <p className="text-xs text-gray-500 mt-1 lines-2">
            {lecture.description}
          </p>
        </div>

        {/* Progress Bar for current lecture */}
        <div className="mb-4 bg-yellow-50 p-2.5 rounded-xl border border-yellow-200/50">
          <div className="flex justify-between items-center text-xs font-mono font-bold mb-1">
            <span className="text-gray-600">Освоение материала:</span>
            <span className="text-[#E30613]">{lecturePercent}%</span>
          </div>
          <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
            <div 
              className="bg-gradient-to-r from-amber-400 to-[#E30613] h-2 rounded-full transition-all duration-300"
              style={{ width: `${lecturePercent}%` }}
            />
          </div>
        </div>

        {/* List of 10 pages */}
        <div className="space-y-1.5 max-h-[400px] overflow-y-auto pr-1">
          {lecture.pages.map((page, index) => {
            const isRead = completedPageIds.includes(page.id);
            const isActive = index === activePageIndex;
            return (
              <button
                key={page.id}
                onClick={() => setActivePageIndex(index)}
                className={`w-full text-left p-2.5 rounded-xl border flex items-start gap-2.5 transition-all cursor-pointer ${
                  isActive
                    ? "bg-[#FFCC00] border-[#FFCC00] text-gray-900 font-bold shadow"
                    : "bg-gray-50 hover:bg-yellow-50/50 border-gray-150 text-gray-700"
                }`}
              >
                <div className="mt-0.5">
                  {isRead ? (
                    <CheckCircle className={`w-4 h-4 ${isActive ? "text-gray-900" : "text-emerald-500"}`} />
                  ) : (
                    <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center text-[10px] font-bold font-mono ${
                      isActive ? "border-gray-900 text-gray-900" : "border-gray-300 text-gray-400"
                    }`}>
                      {index + 1}
                    </div>
                  )}
                </div>
                <div className="leading-tight">
                  <p className="text-xs font-bold truncate max-w-[200px] sm:max-w-none">{page.title}</p>
                  <p className={`text-[10px] ${isActive ? "text-gray-700" : "text-gray-400"} font-mono mt-0.5 truncate max-w-[200px]`}>
                    {page.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Start Quiz Action */}
        <div className="mt-4 bg-gray-50 border-2 border-dashed border-yellow-400 p-3 rounded-xl text-center">
          <p className="text-xs font-bold text-gray-700 mb-2">Изучили все 10 параграфов?</p>
          <button
            onClick={onStartQuiz}
            className="w-full bg-[#E30613] hover:bg-[#C62828] text-white py-2 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md active:scale-95 cursor-pointer"
          >
            <PlayCircle className="w-4.5 h-4.5" /> Запустить тест Лекции {lecture.id}
          </button>
          <p className="text-[10px] text-gray-500 font-mono mt-1.5">(30 вопросов для сертификации)</p>
        </div>
      </div>

      {/* Main textbook view (slides / pages content) */}
      <div className="lg:col-span-8 space-y-6" id="reader-content-top">
        <div className="bg-white rounded-2xl border border-gray-200 shadow-md p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-4 mb-4">
            <span className="text-gray-400 font-mono text-xs font-semibold">
              Параграф {activePageIndex + 1} из 10
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => onOpenTutor(`Я сейчас читаю лекцию "${lecture.title}", параграф "${activePage.title} (${activePage.subtitle})". Объясни подробнее по этой теме.`)}
                className="bg-yellow-100 hover:bg-yellow-200 text-[#645A1A] text-xs font-mono font-bold px-3 py-1.5 rounded-lg border border-yellow-300 transition-all flex items-center gap-1 cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#E30613]" /> Спросить ИИ-Куратора
              </button>
              
              {!isCurrentPageCompleted ? (
                <button
                  onClick={markCompleted}
                  className="bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-all flex items-center gap-1 cursor-pointer shadow"
                >
                  <CheckCircle className="w-3.5 h-3.5" /> Прочитано
                </button>
              ) : (
                <span className="bg-emerald-100 border border-emerald-300 text-emerald-800 text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 select-none">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-600" /> Изучено
                </span>
              )}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activePage.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.15 }}
              className="space-y-4"
            >
              <h3 className="text-2xl font-black text-gray-900 tracking-tight leading-tight">
                {activePage.title}
              </h3>
              <p className="text-sm font-bold text-[#E30613] font-mono tracking-wide">
                — {activePage.subtitle}
              </p>

              {/* Text content formatted */}
              <div className="text-gray-700 leading-relaxed text-sm whitespace-pre-wrap font-sans">
                {activePage.content}
              </div>

              {/* Injected Code block helper */}
              {activePage.codeExample && (
                <div className="mt-4 bg-gray-900 rounded-xl overflow-hidden border border-gray-700 shadow-inner">
                  <div className="bg-gray-850 px-4 py-2 border-b border-gray-800 flex justify-between items-center">
                    <span className="text-xs text-gray-400 font-mono flex items-center gap-1">
                      <Code2 className="w-3.5 h-3.5 text-yellow-400 animate-pulse" /> Листинг встроенного языка 1С
                    </span>
                    <button
                      onClick={() => copyCode(activePage.codeExample || "")}
                      className="text-gray-400 hover:text-white transition-all scale-90"
                      title="Копировать код"
                    >
                      {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                  <pre className="p-4 overflow-x-auto text-xs font-mono text-amber-200">
                    <code>{activePage.codeExample}</code>
                  </pre>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Navigation layout controls */}
          <div className="flex justify-between items-center border-t border-gray-100 pt-6 mt-6">
            <button
              onClick={handlePrev}
              disabled={activePageIndex === 0}
              className={`px-4 py-2 rounded-xl text-sm font-bold border transition-all flex items-center gap-1 cursor-pointer ${
                activePageIndex === 0
                  ? "bg-gray-100 border-gray-200 text-gray-300 cursor-not-allowed"
                  : "bg-white hover:bg-gray-50 border-gray-300 text-gray-700 active:scale-95"
              }`}
            >
              <ChevronLeft className="w-4 h-4" /> Назад
            </button>

            <span className="text-xs text-gray-400 font-mono font-bold">
              Слайд {activePageIndex + 1} / 10
            </span>

            {activePageIndex === lecture.pages.length - 1 ? (
              <button
                onClick={() => {
                  if (!isCurrentPageCompleted) markCompleted();
                  onStartQuiz();
                }}
                className="bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white px-5 py-2 rounded-xl text-sm font-black shadow flex items-center gap-1 cursor-pointer transition-all active:scale-95"
              >
                Закончить и начать Тест <GraduationCap className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={() => {
                  if (!isCurrentPageCompleted) markCompleted();
                  handleNext();
                }}
                className="bg-[#E30613] hover:bg-[#C62828] text-white px-5 py-2 rounded-xl text-sm font-bold flex items-center gap-1 cursor-pointer transition-all active:scale-95 shadow"
              >
                Далее <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
