import React, { useState, useEffect } from "react";
import { 
  Award, 
  BookOpen, 
  Bot, 
  ChevronRight, 
  Code2, 
  Compass, 
  Cpu, 
  GraduationCap, 
  HelpCircle, 
  MessageSquare, 
  Sparkles, 
  Trophy, 
  UserCheck 
} from "lucide-react";

import { lectures } from "./data";
import { StudentProgress } from "./types";

import Header from "./components/Header";
import LectureReader from "./components/LectureReader";
import QuizSystem from "./components/QuizSystem";
import ExamSimulator from "./components/ExamSimulator";
import ProfileDashboard from "./components/ProfileDashboard";
import TutorChat from "./components/TutorChat";

const LOCAL_STORAGE_KEY = "1c_academic_course_progress_v2";

export default function App() {
  const [progress, setProgress] = useState<StudentProgress>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Ensure defaults if keys are missing from previous versions
        return {
          completedPages: parsed.completedPages || {},
          testScores: parsed.testScores || {},
          simulatorSubmissions: parsed.simulatorSubmissions || {},
          unlockedLectures: parsed.unlockedLectures || [1],
          selectedName: parsed.selectedName || "Абитуриент 1С",
          selectedEmail: parsed.selectedEmail || "candidate@1c.ru",
        };
      } catch (e) {
        // Fallback to default
      }
    }
    return {
      completedPages: {},
      testScores: {},
      simulatorSubmissions: {},
      unlockedLectures: [1],
      selectedName: "Абитуриент 1С",
      selectedEmail: "candidate@1c.ru",
    };
  });

  const [activeTab, setActiveTab] = useState<"welcome" | "lectures" | "simulator" | "profile">("welcome");
  const [selectedLectureId, setSelectedLectureId] = useState<number | null>(null);
  const [isTakingTest, setIsTakingTest] = useState(false);
  const [tutorChatOpen, setTutorChatOpen] = useState(false);
  const [initialTutorPrompt, setInitialTutorPrompt] = useState<string>("");

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(progress));
  }, [progress]);

  const handleUpdateProfile = (name: string, email: string) => {
    setProgress((prev) => ({
      ...prev,
      selectedName: name,
      selectedEmail: email,
    }));
  };

  const handleResetProgress = () => {
    const resetState = {
      completedPages: {},
      testScores: {},
      simulatorSubmissions: {},
      unlockedLectures: [1],
      selectedName: "Абитуриент 1С",
      selectedEmail: "candidate@1c.ru",
    };
    setProgress(resetState);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(resetState));
    setActiveTab("welcome");
    setSelectedLectureId(null);
    setIsTakingTest(false);
  };

  const handlePageComplete = (lectureId: number, pageId: number) => {
    setProgress((prev) => {
      const completedForLecture = prev.completedPages[lectureId] || [];
      if (completedForLecture.includes(pageId)) return prev;

      return {
        ...prev,
        completedPages: {
          ...prev.completedPages,
          [lectureId]: [...completedForLecture, pageId],
        },
      };
    });
  };

  const handleQuizSubmit = (lectureId: number, score: number) => {
    setProgress((prev) => {
      const attempts = prev.testScores[lectureId] || [];
      const newAttempt = {
        score,
        maxScore: 30,
        date: new Date().toLocaleDateString("ru-RU"),
      };

      const updatedScores = {
        ...prev.testScores,
        [lectureId]: [...attempts, newAttempt],
      };

      // If they passed (>= 20/30), unlock next lecture
      const passed = score >= 20;
      let unlocked = [...prev.unlockedLectures];
      if (passed && lectureId < 6) {
        const nextId = lectureId + 1;
        if (!unlocked.includes(nextId)) {
          unlocked.push(nextId);
        }
      }

      return {
        ...prev,
        testScores: updatedScores,
        unlockedLectures: unlocked,
      };
    });
  };

  const handleSimulationSubmit = (ticketId: string, resultData: any) => {
    setProgress((prev) => ({
      ...prev,
      simulatorSubmissions: {
        ...prev.simulatorSubmissions,
        [ticketId]: resultData,
      },
    }));
  };

  const handleOpenTutorWithContext = (promptText: string) => {
    setInitialTutorPrompt(promptText);
    setTutorChatOpen(true);
  };

  const totalPages = 60;
  let readCount = 0;
  Object.values(progress.completedPages).forEach((p) => {
    if (Array.isArray(p)) {
      readCount += p.length;
    }
  });

  // Calculate average score
  let totalScoreSum = 0;
  let totalTestsCount = 0;
  Object.values(progress.testScores).forEach((attempts: any) => {
    if (Array.isArray(attempts) && attempts.length > 0) {
      const bestAttempt = Math.max(...attempts.map((a: any) => a.score));
      totalScoreSum += bestAttempt;
      totalTestsCount++;
    }
  });
  const avgQuizScore = totalTestsCount > 0 ? Math.round((totalScoreSum / (totalTestsCount * 30)) * 100) : 0;

  return (
    <div className="min-h-screen bg-[#F3F3F3] flex flex-col font-sans text-[#333]">
      {/* 1C Branded Global Header */}
      <Header 
        progress={progress} 
        onUpdateProfile={handleUpdateProfile} 
        activeTab={activeTab}
        setActiveTab={(tab: any) => {
          setActiveTab(tab);
          setSelectedLectureId(null);
          setIsTakingTest(false);
        }}
      />

      {/* Main Solid Charcoal Ribbon Navbar */}
      <nav className="bg-[#333333] border-b-4 border-[#E30613] shadow-md select-none">
        <div className="max-w-7xl mx-auto px-4 flex flex-wrap">
          <button
            onClick={() => {
              setActiveTab("welcome");
              setSelectedLectureId(null);
              setIsTakingTest(false);
            }}
            className={`px-5 py-3 text-xs md:text-sm font-black uppercase tracking-wider transition-all border-b-4 cursor-pointer ${
              activeTab === "welcome" 
                ? "border-[#FFCC00] text-[#FFCC00] bg-white/5" 
                : "border-transparent text-white/90 hover:bg-white/5 hover:text-white"
            }`}
          >
            Главная
          </button>
          
          <button
            onClick={() => {
              setActiveTab("lectures");
              setSelectedLectureId(null);
              setIsTakingTest(false);
            }}
            className={`px-5 py-3 text-xs md:text-sm font-black uppercase tracking-wider transition-all border-b-4 cursor-pointer ${
              activeTab === "lectures" 
                ? "border-[#FFCC00] text-[#FFCC00] bg-white/5" 
                : "border-transparent text-white/90 hover:bg-white/5 hover:text-white"
            }`}
          >
            Учебный курс ({lectures.length} лекций)
          </button>
          
          <button
            onClick={() => {
              setActiveTab("simulator");
              setSelectedLectureId(null);
              setIsTakingTest(false);
            }}
            className={`px-5 py-3 text-xs md:text-sm font-black uppercase tracking-wider transition-all border-b-4 cursor-pointer flex items-center gap-1.5 ${
              activeTab === "simulator" 
                ? "border-[#FFCC00] text-[#FFCC00] bg-white/5" 
                : "border-transparent text-white/90 hover:bg-white/5 hover:text-white"
            }`}
          >
            <Cpu className="w-4.5 h-4.5 text-[#FFCC00] animate-pulse" /> Симулятор Специалиста
          </button>
          
          <button
            onClick={() => {
              setActiveTab("profile");
              setSelectedLectureId(null);
              setIsTakingTest(false);
            }}
            className={`px-5 py-3 text-xs md:text-sm font-black uppercase tracking-wider transition-all border-b-4 cursor-pointer flex items-center gap-1 ${
              activeTab === "profile" 
                ? "border-[#FFCC00] text-[#FFCC00] bg-white/5" 
                : "border-transparent text-white/90 hover:bg-white/5 hover:text-white"
            }`}
          >
            Личный кабинет и достижения
          </button>
        </div>
      </nav>

      {/* Main Workspace Frame */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-8 relative">
        {activeTab === "welcome" && (
          /* BENTO GRID HOLISTIC WELCOME DASHBOARD */
          <div className="grid grid-cols-12 gap-5 items-stretch animate-fade-in">
            {/* Cell 1: Welcome Hero Panel (col-span-8) */}
            <div className="col-span-12 lg:col-span-8 bg-white p-6 md:p-8 border-l-4 border-[#FFCC00] shadow-sm flex flex-col justify-between">
              <div className="space-y-4">
                <span className="inline-block bg-[#E30613]/10 text-[#E30613] text-[10px] font-mono font-black px-2.5 py-1 rounded-sm uppercase tracking-wider border border-[#E30613]/25">
                  Академическая подготовка • 1С:Специалист & Профессионал
                </span>
                
                <h2 className="text-2xl md:text-4xl font-extrabold text-[#333] tracking-tight leading-none">
                  Освойте платформу <span className="text-[#E30613] italic font-black">1С:Предприятие 8</span> на максимум
                </h2>
                
                <p className="text-xs md:text-sm text-gray-500 leading-relaxed max-w-2xl font-medium">
                  Учебно-методический комплекс для подготовки к сдаче аттестационных экзаменов фирмы «1С». Программа содержит 60 разделов теоретического материала, 180 тестовых вопросов для самоконтроля и интерактивный симулятор написания программного кода.
                </p>
              </div>

              <div className="flex gap-3 flex-wrap mt-6">
                <button
                  onClick={() => setActiveTab("lectures")}
                  className="bg-[#E30613] hover:bg-[#c20510] text-white px-5 py-2.5 rounded text-xs font-black uppercase tracking-wider shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  Перейти к лекциям <ChevronRight className="w-4 h-4" />
                </button>
                
                <button
                  onClick={() => setTutorChatOpen(true)}
                  className="bg-gray-100 border border-gray-350 hover:bg-gray-200 text-[#333] px-5 py-2.5 rounded text-xs font-black uppercase tracking-wide shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  ИИ-Консультант <Bot className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Cell 2: Student Stats Aside Card (col-span-4) */}
            <div className="col-span-12 lg:col-span-4 bg-white p-6 shadow-sm border border-gray-200 rounded flex flex-col justify-between">
              <div>
                <h4 className="font-bold text-xs uppercase text-[#333] border-b border-gray-100 pb-2 mb-4 tracking-widest">
                  Статистика Успеваемости
                </h4>
                
                <div className="space-y-4">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-gray-500">Средний балл тестов</span>
                    <span className="font-bold text-[#E30613] font-mono">
                      {avgQuizScore > 0 ? `${(avgQuizScore / 20).toFixed(1)} / 5.0` : "0.0 / 5.0"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-gray-500">Пройдено страниц</span>
                    <span className="font-bold text-[#333] font-mono">{readCount} / 60</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-gray-500">Решено ИИ-задач</span>
                    <span className="font-bold text-[#333] font-mono">
                      {Object.keys(progress.simulatorSubmissions).length}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4 bg-[#FFF9E6] p-3 rounded border border-[#FFCC00] text-[11px] leading-tight text-[#665500]">
                <span className="font-bold">Полезный совет:</span> Вы можете сбросить прогресс обучения в любой момент во вкладке «Личный кабинет и достижения».
              </div>
            </div>

            {/* Cell 3: Lecture Section Bento */}
            <div className="col-span-12 md:col-span-4 bg-white p-5 border-l-4 border-l-gray-300 shadow-sm flex flex-col justify-between min-h-[180px]">
              <div>
                <span className="text-[10px] font-bold text-[#E30613] uppercase tracking-wider font-mono">Теория</span>
                <h3 className="font-bold text-base leading-tight mt-1 text-[#333]">Интерактивный учебник</h3>
                <p className="text-xs text-gray-500 mt-2 leading-relaxed">
                  6 крупных разделов по механизмам управляемых систем, СКД, регистрам накопления, расчетам и процессам с листингами.
                </p>
              </div>
              <button
                onClick={() => setActiveTab("lectures")}
                className="mt-4 self-start bg-gray-100 px-3 py-1.5 text-xs font-black uppercase text-[#333] rounded hover:bg-gray-200 cursor-pointer"
              >
                Читать теорию
              </button>
            </div>

            {/* Cell 4: Quiz Section Bento */}
            <div className="col-span-12 md:col-span-4 bg-white p-5 border-l-4 border-l-gray-300 shadow-sm flex flex-col justify-between min-h-[180px]">
              <div>
                <span className="text-[10px] font-bold text-[#E30613] uppercase tracking-wider font-mono">Проверка</span>
                <h3 className="font-bold text-base leading-tight mt-1 text-[#333]">Экзаменационные тесты</h3>
                <p className="text-xs text-gray-500 mt-2 leading-relaxed">
                  По 30 жестких вопросов на каждый учебный раздел с разбором неверных вариантов и пояснением логики аттестации.
                </p>
              </div>
              <button
                onClick={() => {
                  setActiveTab("lectures");
                  setSelectedLectureId(null);
                }}
                className="mt-4 self-start bg-gray-100 px-3 py-1.5 text-xs font-black uppercase text-[#333] rounded hover:bg-gray-200 cursor-pointer"
              >
                Пройти тесты
              </button>
            </div>

            {/* Cell 5: Sandbox Playground Live Bento */}
            <div className="col-span-12 md:col-span-4 bg-[#333333] p-5 shadow-lg rounded text-white flex flex-col justify-between min-h-[180px]">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <div className="w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse"></div>
                  <span className="text-[9px] font-mono font-black uppercase tracking-widest text-[#FFCC00]">ИИ-Консультант</span>
                </div>
                <h3 className="font-bold text-base leading-tight text-[#FFCC00]">Интерактивный диалог</h3>
                <p className="text-[11px] opacity-75 mt-2 leading-relaxed">
                  Задайте вопрос ИИ-консультанту по синтаксису или логике платформы «1С:Предприятие 8» в реальном времени.
                </p>
              </div>
              <button
                onClick={() => setTutorChatOpen(true)}
                className="mt-4 self-start bg-white text-[#333] py-1.5 px-4 font-black text-xs rounded hover:bg-gray-100 cursor-pointer"
              >
                Задать вопрос
              </button>
            </div>

            {/* Cell 6: Final Exam Simulator (col-span-12) */}
            <section className="col-span-12 bg-[#E30613] rounded p-6 flex flex-col md:flex-row items-center justify-between text-white shadow-inner">
              <div className="max-w-xl space-y-1">
                <h2 className="text-xl md:text-2xl font-black italic tracking-wide">ФИНАЛЬНЫЙ СИМУЛЯТОР СПЕЦИАЛИСТА</h2>
                <p className="text-xs opacity-90 leading-relaxed">
                  Симуляция реального практического экзамена 1С:Специалист по конфигурированию бухгалтерского и оперативного учета. Самостоятельно пишите решения и получайте оценку и разбор от экспертной нейросети.
                </p>
              </div>
              <div className="flex items-center gap-6 mt-4 md:mt-0">
                <div className="text-center hidden sm:block">
                  <span className="block text-3xl font-black font-mono">180</span>
                  <span className="text-[9px] uppercase opacity-70 tracking-wider">вопросов в базе</span>
                </div>
                <div className="h-12 w-px bg-white/30 hidden sm:block"></div>
                <button 
                  onClick={() => setActiveTab("simulator")}
                  className="bg-white text-[#E30613] px-8 py-3.5 font-black text-xs rounded hover:scale-105 transform transition-all shadow-xl uppercase cursor-pointer"
                >
                  Начать симуляцию
                </button>
              </div>
            </section>
          </div>
        )}

        {activeTab === "lectures" && (
          <div className="space-y-6">
            {selectedLectureId === null ? (
              /* LECTURES LIST DASHBOARD MODE WITH THEMED BENTO CARDS */
              <div className="space-y-6 animate-fade-in">
                <div>
                  <h2 className="text-2xl font-black text-[#333]">Список учебных разделов курса</h2>
                  <p className="text-xs text-gray-500">
                    Изучайте теоретические материалы разделов в удобном темпе и проходите тесты для самоконтроля.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {lectures.map((lecture) => {
                    const isUnlocked = true;
                    const pagesCompleted = progress.completedPages[lecture.id]?.length || 0;
                    const quizAttempts = progress.testScores[lecture.id] || [];
                    const bestQuizScore = quizAttempts.length > 0 
                      ? Math.max(...quizAttempts.map(a => a.score)) 
                      : null;

                    return (
                      <div 
                        key={lecture.id}
                        className={`p-5 transition-all flex flex-col justify-between min-h-[220px] relative overflow-hidden ${
                          isUnlocked 
                            ? "bg-white border-l-4 border-[#FFCC00] shadow-sm hover:shadow-md border-y border-r border-gray-200" 
                            : "bg-gray-50/70 border-l-4 border-gray-300 shadow-sm opacity-80 cursor-not-allowed select-none border-y border-r border-gray-200"
                        }`}
                      >
                        {/* Progressive overlay for locked states */}
                        {!isUnlocked && (
                          <div className="absolute inset-0 bg-gray-100/50 backdrop-blur-[1px] z-10 flex flex-col items-center justify-center">
                            <Trophy className="w-8 h-8 text-gray-400 mb-1" />
                            <p className="text-[10px] font-mono font-black text-gray-500 uppercase">
                              Пройдите предыдущий тест
                            </p>
                          </div>
                        )}

                        <div className="space-y-2">
                          <div className="flex justify-between items-center text-xs font-mono">
                            <span className="bg-yellow-100 text-[#333] font-bold px-1.5 py-0.5 rounded text-[10px] uppercase">
                              Лекция 0{lecture.id}
                            </span>
                            <span className="text-gray-400 font-bold">
                              {pagesCompleted} / 10 стр
                            </span>
                          </div>

                          <h3 className="font-extrabold text-[#333] text-base tracking-tight leading-snug">
                            {lecture.title}
                          </h3>
                          <p className="text-xs text-gray-500 lines-2 leading-relaxed">
                            {lecture.description}
                          </p>
                        </div>

                        {/* Card bottom score info row */}
                        <div className="flex items-center justify-between border-t border-gray-100 pt-3 mt-3">
                          <div className="text-left">
                            {bestQuizScore !== null ? (
                              <p className={`text-[10px] font-mono font-bold uppercase leading-none ${
                                bestQuizScore >= 20 ? "text-emerald-600" : "text-[#E30613]"
                              }`}>
                                Лучший тест: {bestQuizScore}/30
                              </p>
                            ) : (
                              <p className="text-[10px] font-mono font-bold text-gray-400 uppercase leading-none">
                                Тест не пройден
                              </p>
                            )}
                          </div>

                          {isUnlocked ? (
                            <button
                              onClick={() => setSelectedLectureId(lecture.id)}
                              className="bg-[#333] hover:bg-[#E30613] text-white px-4 py-1.5 rounded text-xs font-bold transition-all cursor-pointer shadow-sm"
                            >
                              Изучать
                            </button>
                          ) : (
                            <button
                              disabled
                              className="border border-gray-300 px-3 py-1 text-xs font-bold rounded text-gray-400 cursor-not-allowed bg-gray-55"
                            >
                              Заблокировано
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              /* ACTIVE LECTURE SELECTED READER / QUIZ SWITCHER */
              <div>
                {!isTakingTest ? (
                  <LectureReader
                    lecture={lectures.find(l => l.id === selectedLectureId)!}
                    progress={progress}
                    onPageComplete={handlePageComplete}
                    onStartQuiz={() => setIsTakingTest(true)}
                    onBack={() => setSelectedLectureId(null)}
                    onOpenTutor={handleOpenTutorWithContext}
                  />
                ) : (
                  <QuizSystem
                    lecture={lectures.find(l => l.id === selectedLectureId)!}
                    progress={progress}
                    onQuizSubmit={handleQuizSubmit}
                    onBack={() => setIsTakingTest(false)}
                  />
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === "simulator" && (
          <ExamSimulator 
            progress={progress} 
            onSimulationSubmit={handleSimulationSubmit} 
          />
        )}

        {activeTab === "profile" && (
          <ProfileDashboard 
            progress={progress} 
            lectures={lectures} 
            onResetProgress={handleResetProgress}
            onUpdateName={(newName) => {
              setProgress(prev => ({ ...prev, selectedName: newName }));
            }}
          />
        )}
      </main>

      {/* Floating Messenger Helper Tab Toggle button */}
      <div className="fixed bottom-6 right-6 z-40">
        <button
          onClick={() => setTutorChatOpen(!tutorChatOpen)}
          className="bg-white hover:bg-gray-50 border-4 border-[#E30613] text-gray-900 font-extrabold px-4 py-2.5 rounded-full shadow-2xl hover:scale-105 active:scale-95 transition-all flex items-center gap-2 cursor-pointer text-xs md:text-sm"
          id="ask-tutor-float-btn"
        >
          <Bot className="w-5 h-5 text-[#E30613] animate-pulse" />
          Задать вопрос ИИ
          <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full border border-white animate-ping absolute -top-1 -right-1" />
        </button>
      </div>

      {/* Persistent slide-out chatbot helper drawer */}
      <TutorChat
        progress={progress}
        activeLectureId={selectedLectureId || undefined}
        initialPromptOverride={initialTutorPrompt || undefined}
        onClearOverride={() => setInitialTutorPrompt("")}
        isOpen={tutorChatOpen}
        onClose={() => setTutorChatOpen(false)}
      />

      {/* Standard Footer */}
      <footer className="h-4 bg-white border-t border-gray-150 shrink-0 select-none" />
    </div>
  );
}
