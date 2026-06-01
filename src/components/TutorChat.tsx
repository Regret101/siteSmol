import React, { useState, useRef, useEffect } from "react";
import { Send, Sparkles, MessageSquare, Bot, User, Trash2, X, HelpCircle } from "lucide-react";
import { ChatMessage, StudentProgress } from "../types";

interface TutorChatProps {
  progress: StudentProgress;
  activeLectureId?: number;
  activePageId?: number;
  initialPromptOverride?: string;
  onClearOverride?: () => void;
  isOpen: boolean;
  onClose: () => void;
}

export default function TutorChat({ 
  progress, 
  activeLectureId, 
  activePageId, 
  initialPromptOverride, 
  onClearOverride,
  isOpen,
  onClose
}: TutorChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "model",
      text: "Привет! Я твой ИИ-Наставник по платформе 1С:Предприятие. Помогу разобраться с управляемыми формами, контекстами вызовов, базами данных, запросами и регистровыми механизмами.\n\nЗадавай любые вопросы или используй быстрые шаблоны внизу!",
      timestamp: new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" })
    }
  ]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // If an initial override prompt has been sent (e.g. from LectureReader "Спросить ИИ-Куратора")
    if (initialPromptOverride) {
      handleSendMessage(initialPromptOverride);
      if (onClearOverride) onClearOverride();
    }
  }, [initialPromptOverride]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSendMessage = async (textToSend?: string) => {
    const rawText = textToSend || inputText;
    if (!rawText.trim()) return;

    if (!textToSend) setInputText("");

    const userMsg: ChatMessage = {
      id: Math.random().toString(),
      role: "user",
      text: rawText,
      timestamp: new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" })
    };

    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const response = await fetch("/api/tutor/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMsg].map(m => ({ role: m.role, text: m.text })),
          context: {
            lectureId: activeLectureId,
            pageId: activePageId,
            userName: progress.selectedName
          }
        })
      });

      const resData = await response.json();
      
      if (resData.error) {
        throw new Error(resData.error);
      }

      const botMsg: ChatMessage = {
        id: Math.random().toString(),
        role: "model",
        text: resData.text,
        timestamp: new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" })
      };

      setMessages(prev => [...prev, botMsg]);
    } catch (err: any) {
      const errorMsg: ChatMessage = {
        id: Math.random().toString(),
        role: "model",
        text: "Извините, произошла ошибка сетевого обмена с ИИ-Консультантом. Попробуйте отправить запрос еще раз чуть позже.\nДетали: " + err.message,
        timestamp: new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" })
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearHistory = () => {
    setMessages([
      {
        id: "welcome",
        role: "model",
        text: "История очищена. Я снова готов консультировать тебя по программному коду и стандартам 1С!",
        timestamp: new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" })
      }
    ]);
  };

  const quickPrompts = [
    { title: "Директивы вызова", text: "Объясни простыми словами разницу между &НаСервере и &НаСервереБезКонтекста." },
    { title: "Запросы в циклах", text: "Почему 1С категорически запрещает делать запросы к СУБД внутри циклов?" },
    { title: "Блокировки СУБД", text: "Покажи простой шаблон наложения объекта БлокировкаДанных для списания остатков." },
    { title: "Как сдать экзамен?", text: "Дай 5 практических советов по успешной сдаче экзамена 1С:Специалист." }
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed right-0 top-0 bottom-0 w-full sm:w-[450px] bg-white border-l h-full shadow-2xl z-50 flex flex-col animate-slide-in">
      {/* Drawer Title header */}
      <div className="bg-[#FFCC00] border-b-4 border-[#E30613] px-4 py-3 flex items-center justify-between text-gray-900 select-none">
        <div className="flex items-center gap-2">
          <div className="bg-[#E30613] text-white p-1 rounded-lg">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-extrabold text-sm leading-none">ИИ-Консультант по 1С</h3>
            <p className="text-[10px] font-mono text-gray-600 font-bold uppercase mt-1">Ответы на вопросы и разбор теории</p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={handleClearHistory}
            className="p-1.5 hover:bg-white/30 rounded-lg text-gray-700 hover:text-[#E30613] transition-all cursor-pointer"
            title="Очистить историю чата"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-white/30 rounded-lg text-gray-700 transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Messages feed */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
        {messages.map((m) => {
          const isMe = m.role === "user";
          return (
            <div 
              key={m.id}
              className={`flex items-start gap-2.5 ${isMe ? "flex-row-reverse" : "flex-row"}`}
            >
              <div className={`p-1.5 rounded-lg text-white shrink-0 ${isMe ? "bg-amber-5050 bg-gray-600" : "bg-[#E30613]"}`}>
                {isMe ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
              </div>

              <div className={`space-y-1 max-w-[80%]`}>
                <div className={`px-3.5 py-2.5 rounded-2xl shadow-sm text-xs md:text-sm border leading-relaxed whitespace-pre-wrap ${
                  isMe 
                    ? "bg-yellow-50 border-yellow-200 text-gray-800 rounded-tr-none" 
                    : "bg-white border-gray-150 text-gray-700 rounded-tl-none font-sans"
                }`}>
                  {m.text}
                </div>
                <p className="text-[9px] text-gray-400 font-mono text-right tracking-tight px-1">{m.timestamp}</p>
              </div>
            </div>
          );
        })}

        {isLoading && (
          <div className="flex items-start gap-2.5">
            <div className="p-1.5 rounded-lg text-white bg-[#E30613] shrink-0">
              <Bot className="w-3.5 h-3.5" />
            </div>
            <div className="bg-white border text-xs text-gray-500 font-mono px-4 py-3 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-yellow-400 rounded-full animate-bounce" />
              <span className="w-1.5 h-1.5 bg-[#E30613] rounded-full animate-bounce delay-75" />
              <span className="w-1.5 h-1.5 bg-yellow-400 rounded-full animate-bounce delay-150" />
              ИИ-Консультант формулирует мысль...
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input section & quick prompts */}
      <div className="bg-white border-t p-3 space-y-3">
        {/* Quick helper tag buttons */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-thin select-none">
          {quickPrompts.map((qp, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(qp.text)}
              className="bg-yellow-50 hover:bg-yellow-100 border border-yellow-300 text-yellow-800 text-[10px] font-mono font-black py-1 px-2.5 rounded-lg shrink-0 transition-all cursor-pointer"
            >
              {qp.title}
            </button>
          ))}
        </div>

        {/* Text Form */}
        <div className="flex gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
            placeholder="Запросить объяснение кода 1С..."
            className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#E30613] text-gray-800"
          />
          <button
            onClick={() => handleSendMessage()}
            className="bg-[#E30613] hover:bg-[#c20510] text-white p-2.5 rounded-xl shadow transition-all transform hover:scale-105 active:scale-95 cursor-pointer flex items-center justify-center shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
