import React, { useState } from "react";
import { Award, BookOpen, GraduationCap, Settings, User } from "lucide-react";
import { StudentProgress } from "../types";

interface HeaderProps {
  progress: StudentProgress;
  onUpdateProfile: (name: string, email: string) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function Header({ progress, onUpdateProfile, activeTab, setActiveTab }: HeaderProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [tempName, setTempName] = useState(progress.selectedName);
  const [tempEmail, setTempEmail] = useState(progress.selectedEmail);

  // Calculate lecture reading progress
  const totalPages = 60; // 6 lectures * 10 pages
  let readPagesCount = 0;
  Object.values(progress.completedPages).forEach((pages) => {
    readPagesCount += pages.length;
  });
  const readingPercent = Math.min(100, Math.round((readPagesCount / totalPages) * 100));

  // Calculate quizzes completed
  const quizzesTaken = Object.keys(progress.testScores).length;

  // Calculate average score
  let totalScoreSum = 0;
  let totalTestsCount = 0;
  Object.values(progress.testScores).forEach((attempts) => {
    if (attempts.length > 0) {
      // Get the best attempt score
      const bestAttempt = Math.max(...attempts.map((a) => a.score));
      totalScoreSum += bestAttempt;
      totalTestsCount++;
    }
  });
  const avgQuizScore = totalTestsCount > 0 ? Math.round((totalScoreSum / (totalTestsCount * 30)) * 100) : 0;

  // Number of certificates earned (quizzes with score >= 20 correct answers / 30 questions corresponds to passing)
  let certificatesCount = 0;
  Object.values(progress.testScores).forEach((attempts) => {
    if (attempts.some((a) => a.score >= 20)) {
      certificatesCount++;
    }
  });

  const handleSave = () => {
    onUpdateProfile(tempName || "Абитуриент 1С", tempEmail || "candidate@1c.ru");
    setIsEditing(false);
  };

  return (
    <header className="bg-[#FFCC00] border-b-4 border-[#E30613] shadow-md sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col md:flex-row justify-between items-center gap-4">
        {/* Brand logo */}
        <div 
          className="flex items-center gap-3 cursor-pointer select-none"
          onClick={() => setActiveTab("welcome")}
          id="logo-1c"
        >
          <div className="bg-[#E30613] text-white font-black text-2xl px-3 py-1 rounded-sm italic border-2 border-white transform skew-x-[-10deg] shadow flex items-center justify-center">
            1С
          </div>
          <div>
            <h1 className="text-[#333] font-black text-xl tracking-tight leading-none flex items-center gap-1.5">
              Академия: Подготовка к экзаменам <GraduationCap className="w-5 h-5 text-[#E30613]" />
            </h1>
            <p className="text-[#333]/70 font-mono font-bold text-[10px] tracking-wider uppercase">
              Интерактивный учебный курс 1С:Предприятие 8
            </p>
          </div>
        </div>

        {/* Learning Statistics */}
        <div className="flex flex-wrap items-center gap-4 bg-white px-4 py-2 rounded border border-gray-200 shadow-sm max-w-full">
          <div className="flex items-center gap-2 border-r border-gray-200 pr-4">
            <BookOpen className="w-5 h-5 text-[#E30613]" />
            <div>
              <p className="text-[10px] text-gray-500 font-mono uppercase leading-none">Теория изучена</p>
              <p className="text-sm font-black text-[#333] leading-none mt-1">
                {readPagesCount}/{totalPages} <span className="text-xs text-gray-500 font-normal">({readingPercent}%)</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 border-r border-gray-200 pr-4">
            <Award className="w-5 h-5 text-[#E30613]" />
            <div>
              <p className="text-[10px] text-gray-500 font-mono uppercase leading-none">Рекорд Тестов</p>
              <p className="text-sm font-black text-[#333] leading-none mt-1">
                {avgQuizScore}% <span className="text-xs text-gray-500 font-normal">ср. балл</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-emerald-600" />
            <div>
              <p className="text-[10px] text-gray-500 font-mono uppercase leading-none">Сертификаты</p>
              <p className="text-sm font-black text-emerald-700 leading-none mt-1">
                {certificatesCount} из 6
              </p>
            </div>
          </div>
        </div>

      </div>
    </header>
  );
}
