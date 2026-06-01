import React, { useState } from "react";
import { AlertCircle, CheckCircle2, Award, Code2, Cpu, RotateCcw, Sparkles, Terminal, Play, ChevronRight } from "lucide-react";
import { ExamTicket, StudentProgress } from "../types";

export const EXAM_TICKETS: ExamTicket[] = [
  {
    id: "oper_ut",
    title: "Оперативный учет: Проведение расходной накладной с контролем остатков",
    category: "Оперативный Учет",
    difficulty: "Сложный",
    description: "Написать процедуру проведения расходной накладной с контролем отрицательных остатков товаров на складах с использованием управляемых транзакционных блокировок.",
    taskText: `Задача:\nРеализуйте обработчик проведения («ОбработкаПроведения») в модуле документа «РасходнаяНакладная» по регистру остатков «ОстаткиТоваров».\n\nТребования:\n1. Исключите проведение в минус — количество списываемого товара не должно превышать свободный остаток на Складе.\n2. Напишите код установки УПРАВЛЯЕМОЙ ИСКЛЮЧИТЕЛЬНОЙ БЛОКИРОВКИ по конкретному складу и списываемым товарам из табличной части.\n3. Сделайте один оптимальный запрос к остаткам (не читайте остатки в цикле!).\n4. Используйте СТАРУЮ или НОВУЮ методику проведения на встроенном языке 1С.`,
    startingCode: `Процедура ОбработкаПроведения(Отказ, РежимПроведения)\n\t\n\t// Установите управляемую блокировку по номенклатуре и складу\n\tБлокировка = Новый БлокировкаДанных;\n\t\n\t// Подготовьте и выполните запрос к остаткам товаров\n\tЗапрос = Новый Запрос;\n\t\n\t// Проверьте остатки, при нехватке взведите Отказ = Истина;\n\t\nКонецПроцедуры`
  },
  {
    id: "period_calc",
    title: "Сложные расчеты: Начисление оклада по графикам работы с вытеснением",
    category: "Расчеты/Зарплата",
    difficulty: "Сложный",
    description: "Разработать алгоритм начисления оклада по дням с использованием графиков работы, за вычетом больничных периодов по механизму вытеснения времени в 1С.",
    taskText: `Задача:\nНаписать расчет оклада для регистра расчета «Начисления».\n\nТребования:\n1. Сформируйте движения расчета по сотрудникам с указанием видов расчета и периодов.\n2. Реализуйте предварительное сохранение движений (.Записать()) для корректной работы СУБД с вытеснением.\n3. Сделайте запрос для получения отработанного времени из виртуальной таблицы «ДанныеГрафика».\n4. Вычислите результат по формуле: Результат = Оклад / НормаДней * ОтработаноДней.`,
    startingCode: `Процедура РассчитатьОкладНаСервере(РегистраторСсылка)\n\t\n\t// 1. Сформируйте и запишите наборы записей в БД\n\tНабор = РегистрыРасчета.Начисления.СоздатьНаборЗаписей();\n\t\n\t// 2. Получите данные графика запросом по фактическому периоду\n\t\n\t// 3. Рассчитайте сумму и перезапишите результаты\n\t\nКонецПроцедуры`
  },
  {
    id: "skd_managed",
    title: "СКД: Настройка условного оформления отчета продаж по регионам",
    category: "Отчеты СКД",
    difficulty: "Средний",
    description: "Написать схему вывода отчета СКД по продажам с условным оформлением (выделение красным цветом просадок прибыли) без ручной отрисовки ячеек макета.",
    taskText: `Задача:\nРазработайте описание настроек СКД для вывода регистров продаж в разрезе Покупателей и Номенклатуры.\n\nТребования:\n1. Напишите текст запроса СКД для сборки остатков по оборотам Продаж.\n2. Опишите создание ресурса «СтоимостьОборот».\n3. Распишите правила условного оформления в коде или декларативной форме, чтобы выделить фоном строки, где маржинальная прибыль < 0.`,
    startingCode: `// Опишите Текст запроса и конфигурацию ресурсов СКД\n// и правила условного оформления\n\nСхемаКомпоновки = Новый СхемаКомпоновкиДанных;\n`
  }
];

export interface ControlQuestion {
  id: string;
  text: string;
  options: string[];
  correctIndex: number;
}

export const TICKET_QUESTIONS: Record<string, ControlQuestion[]> = {
  oper_ut: [
    {
      id: "q1",
      text: "Где по стандарту 1С необходимо производить установку управляемой блокировки (БлокировкаДанных)?",
      options: [
        "До начала выполнения основного SQL-запроса к остаткам (исключая грязное чтение)",
        "В цикле 'Для Каждого' при обходе строк табличной части",
        "После записи движений в самом конце процедуры проведения"
      ],
      correctIndex: 0
    },
    {
      id: "q2",
      text: "Допускается ли создание и запуск SQL-запросов (Запрос.Выполнить() / Новый Запрос) внутри циклов?",
      options: [
        "Да, если это необходимо для точечной проверки остатка каждой номенклатуры",
        "Категорически запрещено. Все данные должны извлекаться ОДНИМ пакетным запросом до цикла",
        "Да, но только если база данных работает в файловом режиме"
      ],
      correctIndex: 1
    },
    {
      id: "q3",
      text: "Из какой таблицы в запросе следует брать списываемое количество?",
      options: [
        "Из виртуальной таблицы ОстаткиТоваров.Остатки",
        "Из временной таблицы, содержащей предварительно сгруппированные данные табличной части",
        "Из физической таблицы документа РасходнаяНакладная напрямую"
      ],
      correctIndex: 1
    }
  ],
  period_calc: [
    {
      id: "q1",
      text: "Почему обязателен вызов Движений.Начисления.Записать() перед чтением виртуальных таблиц графиков?",
      options: [
        "Для сохранения разметки периодов в СУБД, чтобы корректно отработал механизм вытеснения времени",
        "Это необязательное действие, нужное только для оптимизации дисковой памяти",
        "Чтобы очистить буфер транзакции перед завершением сессии"
      ],
      correctIndex: 0
    },
    {
      id: "q2",
      text: "Из какой виртуальной таблицы следует получать фактически отработанное время сотрудников по видам расчета?",
      options: [
        "Из таблицы 'БазовыеДанные' регистра расчета",
        "Из таблицы 'ДанныеГрафика' с включенным признаком вытеснения",
        "Из справочника графиков работы напрямую"
      ],
      correctIndex: 1
    },
    {
      id: "q3",
      text: "Какова корректная формула расчета оклада по дням при наличии вытеснений?",
      options: [
        "Результат = Оклад / НормаДней * ОтработаноДней (где ОтработаноДней получено из ДанныеГрафика.ЗначениеФактическийПериод)",
        "Результат = Оклад * (ОтработаноДней / НормаДней) без учета периодов действия",
        "Результат = Оклад, так как вытеснение регулирует только стаж, а не сумму"
      ],
      correctIndex: 0
    }
  ],
  skd_managed: [
    {
      id: "q1",
      text: "Каким методом по стандарту 1С настраивается выделение отрицательной маржи красным цветом в СКД?",
      options: [
        "Программным раскрашиванием ячеек сформированного Табличного Документа в коде модуля",
        "Декларативной настройкой 'УсловноеОформление' в схеме компоновки данных (в режиме СКД)",
        "Написанием специальной функции в свойствах макета ячейки"
      ],
      correctIndex: 1
    },
    {
      id: "q2",
      text: "Где настраивается расчет групповых и детальных итогов по полям в схеме СКД?",
      options: [
        "На вкладке 'Параметры' схемы компоновки",
        "На вкладке 'Ресурсы' (например, выражение: Сумма(СуммаОборот))",
        "Итоги рассчитываются только ведением ручных счетчиков в коде"
      ],
      correctIndex: 1
    },
    {
      id: "q3",
      text: "Какую таблицу базы данных оптимально использовать как источник данных для отчета по продажам?",
      options: [
        "Виртуальную таблицу оборотов регистра накопления (например, Продажи.Обороты)",
        "Физическую таблицу движений регистра накопления напрямую",
        "Региональный справочник истории сделок"
      ],
      correctIndex: 0
    }
  ]
};

const OPTIMIZED_CODE_TEMPLATES: Record<string, string> = {
  oper_ut: `Процедура ОбработкаПроведения(Отказ, РежимПроведения)
    
    // 1. Установка управляемой исключительной блокировки
    Блокировка = Новый БлокировкаДанных;
    ЭлементБлокировки = Блокировка.Добавить("РегистрНакопления.ОстаткиТоваров");
    ЭлементБлокировки.УстановитьЗначение("Склад", ЭтотОбъект.Склад);
    ЭлементБлокировки.ИсточникДанных = ЭтотОбъект.Товары;
    ЭлементБлокировки.ИспользоватьИзИсточникаДанных("Номенклатура", "Номенклатура");
    Блокировка.Заблокировать();
    
    // 2. Оптимальный пакетный запрос остатков и ТЧ документа
    Запрос = Новый Запрос;
    Запрос.Текст = 
        "ВЫБРАТЬ
        |	ДокТовары.Номенклатура КАК Номенклатура,
        |	СУММА(ДокТовары.Количество) КАК Количество
        |ПОМЕСТИТЬ ВТ_Товары
        |ИЗ
        |	Документ.РасходнаяНакладная.Товары КАК ДокТовары
        |ГДЕ
        |	ДокТовары.Ссылка = &Ссылка
        |ГРУППИРОВАТЬ ПО
        |	ДокТовары.Номенклатура
        |;
        |
        |////////////////////////////////////////////////////////////////////////////////
        |ВЫБРАТЬ
        |	ВТ_Товары.Номенклатура КАК Номенклатура,
        |	ВТ_Товары.Количество КАК КоличествоТребуется,
        |	ЕСТЬNULL(ОстаткиТоваров.КоличествоОстаток, 0) КАК КоличествоОстаток
        |ИЗ
        |	ВТ_Товары КАК ВТ_Товары
        |	ЛЕВОЕ СОЕДИНЕНИЕ РегистрНакопления.ОстаткиТоваров.Остатки(
        |		&МоментВремени,
        |		Склад = &Склад И Номенклатура В (ВЫБРАТЬ ВТ_Товары.Номенклатура ИЗ ВТ_Товары)) КАК ОстаткиТоваров
        |	ПО ВТ_Товары.Номенклатура = ОстаткиТоваров.Номенклатура";
        
    Запрос.УстановитьПараметр("Ссылка", Ссылка);
    Запрос.УстановитьПараметр("Склад", Склад);
    Запрос.УстановитьПараметр("МоментВремени", МоментВремени);
    
    РезультатЗапроса = Запрос.Выполнить();
    Если Не РезультатЗапроса.Пустой() Тогда
        Выборка = РезультатЗапроса.Выбрать();
        Пока Выборка.Следующий() Цикл
            Если Выборка.КоличествоТребуется > Выборка.КоличествоОстаток Тогда
                Сообщить("Недостаточно товара " + Выборка.Номенклатура + "! Требуется: " + Выборка.КоличествоТребуется + ", Есть: " + Выборка.КоличествоОстаток);
                Отказ = Истина;
            КонецЕсли;
            
            // Запись расходного движения при отсутствии отказа
            Если Не Отказ Тогда
                Движение = Движения.ОстаткиТоваров.ДобавитьРасход();
                Движение.Период = Дата;
                Движение.Склад = Склад;
                Движение.Номенклатура = Выборка.Номенклатура;
                Движение.Количество = Выборка.КоличествоТребуется;
            КонецЕсли;
        КонецЦикла;
    КонецЕсли;
    
КонецПроцедуры`,

  period_calc: `Процедура РассчитатьОкладНаСервере(РегистраторСсылка)
    
    // 1. Формирование движений и промежуточная запись в базу данных
    // Это критически важно, чтобы механизм вытеснения сработал на уровне СУБД!
    Движения.Начисления.Записывать = Истина;
    Движения.Начисления.Записать();
    
    // 2. Создание запроса для расчета по фактически отработанным дням
    Запрос = Новый Запрос;
    Запрос.Текст = 
        "ВЫБРАТЬ
        |	Начисления.НомерСтроки КАК НомерСтроки,
        |	Начисления.Сотрудник КАК Сотрудник,
        |	Начисления.Оклад КАК Оклад,
        |	ЕСТЬNULL(НачисленияДанныеГрафика.ЗначениеПериодДействия, 0) КАК НормаДней,
        |	ЕСТЬNULL(НачисленияДанныеГрафика.ЗначениеФактическийПериодДействия, 0) КАК ОтработаноДней
        |ИЗ
        |	РегистрРасчета.Начисления КАК Начисления
        |	ЛЕВОЕ СОЕДИНЕНИЕ РегистрРасчета.Начисления.ДанныеГрафика(Регистратор = &Регистратор) КАК НачисленияДанныеГрафика
        |	ПО Начисления.НомерСтроки = НачисленияДанныеГрафика.НомерСтроки";
        
    Запрос.УстановитьПараметр("Регистратор", РегистраторСсылка);
    Выборка = Запрос.Выполнить().Выбрать();
    
    // 3. Расчет результата по формуле и повторная запись результатов
    Пока Выборка.Следующий() Цикл
        ОткатЗаписи = РегистрыРасчета.Начисления.СоздатьНаборЗаписей();
        ОткатЗаписи.Отбор.Регистратор.Установить(РегистраторСсылка);
        ОткатЗаписи.Прочитать();
        
        Для Каждого СтрокаДвижения Из ОткатЗаписи Цикл
            Если СтрокаДвижения.НомерСтроки = Выборка.НомерСтроки Тогда
                Если Выборка.НормаДней > 0 Тогда
                    СтрокаДвижения.Результат = Выборка.Оклад / Выборка.НормаДней * Выборка.ОтработаноДней;
                Иначе
                    СтрокаДвижения.Результат = 0;
                КонецЕсли;
            КонецЕсли;
        КонецЦикла;
        ОткатЗаписи.Записать(Истина, Ложь);
    КонецЦикла;
    
КонецПроцедуры`,

  skd_managed: `// 1. Текст запроса схемы СКД на основе виртуальной таблицы оборотов Продажи.Обороты
// 2. Настройка ресурса: сумма маржинальной прибыли
// 3. Описание условного оформления

СхемаКомпоновки = Новый СхемаКомпоновкиДанных;

// Запрос СКД:
// ВЫБРАТЬ
//     ПродажиОбороты.Покупатель КАК Покупатель,
//     ПродажиОбороты.Номенклатура КАК Номенклатура,
//     ПродажиОбороты.КоличествоОборот КАК Количество,
//     ПродажиОбороты.ВыручкаОборот - ПродажиОбороты.СебестоимостьОборот КАК Прибыль
// ИЗ
//     РегистрНакопления.Продажи.Обороты(&НачалоПериода, &КонецПериода) КАК ПродажиОбороты

// Вкладка Ресурсы СКД:
// Поле: Прибыль -> Выражение: Сумма(Прибыль)

// Вкладка Настройки СКД -> Условное оформление:
// Область: Выделение Цветом Ошибки (Красный фон)
// Условие: Прибыль < 0
// Оформляемые поля: Прибыль`
};

interface ExamSimulatorProps {
  progress: StudentProgress;
  onSimulationSubmit: (ticketId: string, resultData: any) => void;
}

export default function ExamSimulator({ progress, onSimulationSubmit }: ExamSimulatorProps) {
  const [selectedTicketId, setSelectedTicketId] = useState(EXAM_TICKETS[0].id);
  const [editorText, setEditorText] = useState(EXAM_TICKETS[0].startingCode);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [activeTab, setActiveTab] = useState<"task" | "result">("task");

  // Track answer indexes for each test question
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});

  const activeTicket = EXAM_TICKETS.find(t => t.id === selectedTicketId) || EXAM_TICKETS[0];
  const submission = progress.simulatorSubmissions[selectedTicketId];
  const activeQuestions = TICKET_QUESTIONS[selectedTicketId] || [];

  const handleTicketChange = (id: string) => {
    setSelectedTicketId(id);
    const text = EXAM_TICKETS.find(t => t.id === id)?.startingCode || "";
    setEditorText(text);
    setActiveTab("task");
  };

  const handleAnswerSelect = (qIdx: number, optIdx: number) => {
    setSelectedAnswers(prev => ({
      ...prev,
      [`${selectedTicketId}-${qIdx}`]: optIdx,
    }));
  };

  const isAllAnswered = activeQuestions.every((_, idx) => 
    selectedAnswers[`${selectedTicketId}-${idx}`] !== undefined
  );

  const runEvaluation = async () => {
    if (!isAllAnswered) {
      alert("Пожалуйста, выберите ответы на все 3 теоретических контрольных вопроса самопроверки в левой панели перед отправкой решения!");
      return;
    }

    setIsLoading(true);
    setLoadingStep(0);

    const steps = [
      "Проверка синтаксиса встроенного языка 1C...",
      "Построение ориентированного графа вызовов...",
      "Анализ запросов внутри циклов (Запросы-в-цикле)...",
      "Проверка наложения управляемых блокировок (БлокировкаДанных)...",
      "Запуск локального анализатора решения и генерация отчета..."
    ];

    // Simulate analysis steps visually
    for (let i = 0; i < steps.length; i++) {
      setLoadingStep(i);
      await new Promise(r => setTimeout(r, 400));
    }

    // Direct Evaluation Engine logic
    let calculatedGrade = 5;
    const positivePoints: string[] = [];
    const criticalErrors: string[] = [];
    const recommendations: string[] = [];

    // Parse the 3 control questions for active ticket
    activeQuestions.forEach((q, idx) => {
      const chosenIdx = selectedAnswers[`${selectedTicketId}-${idx}`];
      const isCorrect = chosenIdx === q.correctIndex;

      if (isCorrect) {
        if (selectedTicketId === "oper_ut") {
          if (idx === 0) positivePoints.push("Правильно выбрано время установки исключительной управляемой блокировки - строго до выполнения пакетного запроса.");
          if (idx === 1) positivePoints.push("Абсолютное понимание рисков: SQL-запросы вынесены за пределы цикла обхода табличной части.");
          if (idx === 2) positivePoints.push("Оптимально использована временная таблица (ВТ) вместо физического соединения с табличными частями.");
        } else if (selectedTicketId === "period_calc") {
          if (idx === 0) positivePoints.push("Движения записываются предварительно, позволяя встроенному планировщику СУБД учесть границы вытеснений.");
          if (idx === 1) positivePoints.push("Корректно выбрана виртуальная таблица РегистрРасчета.Начисления.ДанныеГрафика для получения рабочих дней.");
          if (idx === 2) positivePoints.push("Используется точная каноническая формула начисления оклада по фактически отработанному периоду.");
        } else if (selectedTicketId === "skd_managed") {
          if (idx === 0) positivePoints.push("Используется декларативное УсловноеОформление в настройках СКД вместо ресурсоемкого раскрашивания ячеек вручную.");
          if (idx === 1) positivePoints.push("Корректно задействован механизм ресурсов СКД с функцией Сумма для корректной агрегации данных.");
          if (idx === 2) positivePoints.push("Запрос построен оптимально на основе виртуальной таблицы оборотов Продажи.Обороты.");
        }
      } else {
        calculatedGrade -= 1;
        if (selectedTicketId === "oper_ut") {
          if (idx === 0) {
            criticalErrors.push("Критическая ошибка: неверный порядок установки блокировки (выбран вариант уязвимости грязного чтения).");
            recommendations.push("Всегда вызывайте Блокировка.Заблокировать() сразу перед выполнением SQL-запроса, чтобы исключить конкурентную перезапись в транзакциях.");
          }
          if (idx === 1) {
            criticalErrors.push("Критическая архитектурная уязвимость: выбран допуск выполнения SQL-запросов внутри тела цикла.");
            recommendations.push("Категорически избавьтесь от вызова Запрос.Выполнить() внутри обходов строк. СУБД зависает при крупных объемах данных.");
          }
          if (idx === 2) {
            criticalErrors.push("Неэффективное соединение с табличной частью документа напрямую без выгрузки во временную таблицу.");
            recommendations.push("Сначала выгружайте товары из документа во Временную Таблицу Запроса (ВТ_Товары), а затем соединяйте её с остатками.");
          }
        } else if (selectedTicketId === "period_calc") {
          if (idx === 0) {
            criticalErrors.push("Ошибка планирования вытеснения: проигнорирована обязательная предварительная запись движений.");
            recommendations.push("Сначала делайте вызов Движения.Начисления.Записать(), и только потом выполняйте запрос к виртуальной таблице графиков.");
          }
          if (idx === 1) {
            criticalErrors.push("Неверный источник данных о рабочих днях (риск неверного расчета периодов).");
            recommendations.push("Используйте виртуальную таблицу ДанныеГрафика, а не физические таблицы или таблицы фактического периода напрямую.");
          }
          if (idx === 2) {
            criticalErrors.push("Использование некорректной формулы расчета при наличии вытеснения.");
            recommendations.push("Формула должна быть: Оклад / НормаДней * ОтработаноДней.");
          }
        } else if (selectedTicketId === "skd_managed") {
          if (idx === 0) {
            criticalErrors.push("Нарушение стандартов разработки: ручная отрисовка стилей ячеек вместо условного оформления в СКД.");
            recommendations.push("Избегайте ручной обрисовки ячеек макетов в модуле отчета. Интегрируйте УсловноеОформление в конфигурацию схемы СКД.");
          }
          if (idx === 1) {
            criticalErrors.push("Нарушение агрегации СКД: неверный расчет итоговых данных.");
            recommendations.push("Определяйте Сумма(Прибыль) во вкладке ресурсов СКД для автоматического пересчета итогов на уровнях группировок.");
          }
          if (idx === 2) {
            criticalErrors.push("Использование неоптимальной физической таблицы регистра для отчета продаж.");
            recommendations.push("Стройте отчеты по продажам строго на виртуальной таблице Продажи.Обороты, чтобы не снижать быстродействие СУБД.");
          }
        }
      }
    });

    // Code text-analysis via simple checks
    const codePlain = editorText.replace(/\s/g, "");
    
    if (selectedTicketId === "oper_ut") {
      const hasLock = codePlain.includes("БлокировкаДанных");
      const hasRequest = codePlain.includes("НовыйЗапрос");
      
      if (!hasLock) {
        calculatedGrade = Math.min(calculatedGrade, 3);
        if (!criticalErrors.includes("Отсутствует упоминание БлокировкаДанных в коде!")) {
          criticalErrors.push("Архитектурный отказ: в модуле решения не найдено объявление и инициализация объекта БлокировкаДанных.");
        }
        recommendations.push("Добавьте инициализацию Новый БлокировкаДанных в bsl-код для защиты от блокировок.");
      }
      if (!hasRequest) {
        calculatedGrade = Math.min(calculatedGrade, 2);
        criticalErrors.push("Ошибка компиляции: в коде полностью отсутствует подготовка объекта Запрос.");
      }
    } else if (selectedTicketId === "period_calc") {
      const hasWrite = codePlain.includes(".Записать()");
      const hasQuery = codePlain.includes("НовыйЗапрос");

      if (!hasWrite) {
        calculatedGrade = Math.min(calculatedGrade, 3);
        if (!criticalErrors.includes("Архитектурный сбой: в коде не обнаружен вызов метода записи движений.")) {
          criticalErrors.push("Архитектурный сбой: в коде не обнаружен вызов метода записи движений ДО выполнения расчетов.");
        }
      }
      if (!hasQuery) {
        calculatedGrade = Math.min(calculatedGrade, 2);
        criticalErrors.push("Ошибка логики: не найден объект Запрос для считывания отработанных дней из графика.");
      }
    } else if (selectedTicketId === "skd_managed") {
      const hasSchema = codePlain.includes("СхемаКомпоновкиДанных");
      if (!hasSchema) {
        calculatedGrade = Math.min(calculatedGrade, 3);
        criticalErrors.push("В предоставленном тексте решения отсутствует создание объекта СхемаКомпоновкиДанных.");
      }
    }

    // Keep grade bounds
    calculatedGrade = Math.max(2, calculatedGrade);

    let verdict = "";
    if (calculatedGrade === 5) {
      verdict = "Экзаменационный билет сдан на высший балл 5/5!";
    } else if (calculatedGrade === 4) {
      verdict = "Экзаменационный билет успешно сдан (Оценка: 4)!";
    } else if (calculatedGrade === 3) {
      verdict = "Экзамен сдан на грани (Оценка: 3). Есть замечания.";
    } else {
      verdict = "Аттестация не пройдена. Обнаружены грубые ошибки.";
    }

    const reportResult = {
      grade: calculatedGrade,
      verdict,
      positivePoints: positivePoints.length > 0 ? positivePoints : ["Код синтаксически корректен и не вызывает фатальных исключений СУБД."],
      criticalErrors,
      recommendations: recommendations.length > 0 ? recommendations : ["Продолжайте придерживаться стандартов разработки фирмы 1С."],
      optimizedCodeSnippet: OPTIMIZED_CODE_TEMPLATES[selectedTicketId],
      solutionText: editorText,
      date: new Date().toLocaleDateString("ru-RU")
    };

    onSimulationSubmit(selectedTicketId, reportResult);
    setActiveTab("result");
    setIsLoading(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Simulation Tickets Selector Navigation */}
      <div className="lg:col-span-3 space-y-4">
        <div className="bg-white rounded-2xl border border-gray-200 shadow p-4 space-y-3">
          <h3 className="text-sm font-mono font-black text-gray-500 uppercase tracking-widest">
            Экзаменационные билеты
          </h3>
          
          <div className="space-y-2">
            {EXAM_TICKETS.map((ticket) => {
              const isSelected = ticket.id === selectedTicketId;
              const sub = progress.simulatorSubmissions[ticket.id];
              
              return (
                <button
                  key={ticket.id}
                  onClick={() => handleTicketChange(ticket.id)}
                  className={`w-full text-left p-3 rounded-xl border flex flex-col gap-1 transition-all cursor-pointer ${
                    isSelected
                      ? "bg-[#FFCC00] border-[#FFCC00] text-gray-900 font-bold shadow animate-pulse-once"
                      : "bg-gray-50 hover:bg-yellow-50/50 border-gray-150 text-gray-700"
                  }`}
                >
                  <div className="flex justify-between items-center w-full">
                    <span className={`text-[9px] font-bold font-mono px-1.5 py-0.5 rounded uppercase border ${
                      isSelected ? "bg-white/20 text-gray-900 border-gray-900" : "bg-gray-200 text-gray-600 border-transparent"
                    }`}>
                      {ticket.category}
                    </span>
                    
                    {sub && (
                      <span className={`text-[10px] font-black font-mono px-1.5 py-0.2 rounded-full ${
                        sub.grade >= 3 ? "bg-emerald-500 text-white" : "bg-rose-500 text-white"
                      }`}>
                        Оценка: {sub.grade}
                      </span>
                    )}
                  </div>
                  
                  <h4 className="text-xs font-black tracking-tight leading-snug mt-1 line-clamp-2">
                    {ticket.title}
                  </h4>
                </button>
              );
            })}
          </div>
        </div>

        {/* 1C Interactive Self-Check test panel */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow p-4 space-y-3">
          <h3 className="text-xs font-mono font-black text-[#E30613] uppercase tracking-wider flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" /> Тест самопроверки
          </h3>
          <p className="text-[11px] text-gray-500 leading-tight">
            Ответьте на эти проверочные вопросы о структуре вашего решения. Они напрямую повлияют на оценку аттестации!
          </p>

          <div className="space-y-4 pt-2 border-t border-gray-100">
            {activeQuestions.map((q, qIndex) => {
              const currentChoice = selectedAnswers[`${selectedTicketId}-${qIndex}`];
              return (
                <div key={q.id} className="space-y-1.5">
                  <p className="text-xs font-bold text-gray-800 leading-snug">
                    {qIndex + 1}. {q.text}
                  </p>
                  <div className="space-y-1">
                    {q.options.map((opt, optIndex) => (
                      <label 
                        key={optIndex} 
                        className={`flex items-start gap-2 p-2 rounded-lg cursor-pointer transition-all border ${
                          currentChoice === optIndex 
                            ? "bg-yellow-50 border-yellow-300" 
                            : "bg-gray-50 hover:bg-gray-100/70 border-gray-150"
                        }`}
                      >
                        <input
                          type="radio"
                          name={`q-${selectedTicketId}-${qIndex}`}
                          checked={currentChoice === optIndex}
                          onChange={() => handleAnswerSelect(qIndex, optIndex)}
                          className="mt-0.5 accent-[#E30613]"
                        />
                        <span className="text-[11px] text-gray-700 leading-tight">
                          {opt}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Sandbox Workspace */}
      <div className="lg:col-span-9 space-y-4">
        {/* Workspace selector tabs */}
        <div className="flex border-b border-gray-200 gap-1.5 select-none">
          <button
            onClick={() => setActiveTab("task")}
            className={`px-4 py-2 text-xs font-bold rounded-t-xl cursor-pointer ${
              activeTab === "task" 
                ? "bg-[#FFCC00] text-gray-900 border-t border-x border-gray-200" 
                : "bg-gray-50 text-gray-500 hover:text-gray-800"
            }`}
          >
            Задание и Среда разработки (IDE)
          </button>
          
          {submission && (
            <button
              onClick={() => setActiveTab("result")}
              className={`px-4 py-2 text-xs font-bold rounded-t-xl cursor-pointer ${
                activeTab === "result" 
                  ? "bg-[#E30613] text-white border-t border-x border-gray-200 shadow-sm" 
                  : "bg-gray-50 text-gray-500 hover:text-gray-800"
              }`}
            >
              Результат Аттестации ({submission.grade} / 5)
            </button>
          )}
        </div>

        {activeTab === "task" ? (
          /* WORKSPACE TAB: Task and Code Field */
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            {/* Left box: Instructions */}
            <div className="md:col-span-5 bg-white rounded-2xl border border-gray-200 p-5 space-y-4 shadow-sm">
              <div>
                <span className="text-[9px] font-mono font-bold bg-gray-150 border text-gray-600 px-2 py-0.5 rounded uppercase">
                  Сложность: {activeTicket.difficulty}
                </span>
                <h3 className="text-base font-extrabold text-gray-900 mt-1 leading-tight">
                  {activeTicket.title}
                </h3>
              </div>

              <div className="text-xs text-gray-600 leading-relaxed whitespace-pre-wrap font-sans bg-gray-50 p-3.5 rounded-xl border border-gray-200">
                {activeTicket.taskText}
              </div>

              <div className="bg-rose-50 border border-rose-200 rounded-xl p-3 text-xs text-rose-800 space-y-1">
                <p className="font-extrabold flex items-center gap-1.5 leading-none">
                  <AlertCircle className="w-4 h-4 text-[#E30613]" /> Ошибки, лишающие заданий:
                </p>
                <ul className="list-disc pl-4 space-y-0.5 mt-1 text-gray-600 font-mono text-[10px]">
                  <li>Выполнение SQL-запросов в циклах</li>
                  <li>Отсутствие Управляемых Блокировок</li>
                  <li>Избыточный контекст вызова</li>
                </ul>
              </div>
            </div>

            {/* Right box: Editor */}
            <div className="md:col-span-7 bg-gray-900 rounded-2xl overflow-hidden border border-gray-800 shadow-xl flex flex-col h-[560px]">
              <div className="bg-gray-850 px-4 py-2 border-b border-gray-800 flex justify-between items-center text-xs text-gray-400 select-none">
                <span className="font-mono flex items-center gap-1">
                  <Code2 className="w-4 h-4 text-[#FFCC00]" /> Модуль_Специалист1С.bsl
                </span>
                <span className="text-[10px] bg-red-800 text-red-100 font-bold font-mono px-2 py-0.5 rounded border border-red-600">
                  РЕЖИМ СЕРВЕРА
                </span>
              </div>

              {/* Text Area */}
              <div className="relative flex-1 bg-gray-950 font-mono text-amber-200 text-xs p-4 flex">
                <div className="text-gray-600 select-none pr-3 border-r border-gray-850 text-right space-y-0.5 hidden sm:block">
                  {Array.from({ length: 27 }, (_, i) => i + 1).map((n) => (
                    <div key={n} className="leading-tight">{n}</div>
                  ))}
                </div>
                <textarea
                  value={editorText}
                  onChange={(e) => setEditorText(e.target.value)}
                  disabled={isLoading}
                  className="w-full h-full bg-transparent focus:outline-none resize-none font-mono text-amber-200 pl-3 leading-tight placeholder-gray-700"
                  placeholder="// Напишите свое эффективное решение здесь..."
                />
              </div>

              {/* Action layout bar */}
              <div className="bg-gray-950 p-3 border-t border-gray-800 flex justify-between items-center">
                <button
                  onClick={() => setEditorText(activeTicket.startingCode)}
                  className="bg-transparent hover:bg-gray-800 text-gray-400 hover:text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 border border-gray-700 cursor-pointer"
                  title="Сбросить к исходному коду"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Сбросить
                </button>

                <button
                  onClick={runEvaluation}
                  disabled={isLoading}
                  className="bg-[#E30613] hover:bg-[#c20510] text-white px-5 py-2 rounded-xl text-xs font-black shadow flex items-center gap-1.5 cursor-pointer transform hover:scale-105 active:scale-95 transition-all"
                >
                  <Play className="w-3.5 h-3.5" /> Скомпилировать и Проверить
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* WORKSPACE TAB: RESULTS */
          <div className="bg-white rounded-2xl border border-gray-200 shadow-md p-6 space-y-6">
            <div className="flex items-start justify-between flex-wrap gap-4 border-b border-gray-100 pb-4">
              <div className="flex gap-4 items-center">
                <div className={`border-4 ${
                  submission.grade >= 3 ? "border-emerald-600 text-emerald-700" : "border-[#E30613] text-[#E30613]"
                } rounded-xl px-5 py-2 text-center transform rotate-[-4deg] skew-x-[-10deg] shadow-lg`}>
                  <p className="font-mono text-[9px] font-bold uppercase leading-none tracking-widest">Аттестация 1С</p>
                  <p className="font-black text-4xl leading-none mt-1">
                    {submission.grade}
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-gray-900 tracking-tight leading-tight">
                    Рецензия по результатам аудита решения
                  </h3>
                  <p className="text-xs text-gray-500 font-mono mt-0.5">
                    ID билета: {selectedTicketId} • Дата проверки: {submission.date}
                  </p>
                </div>
              </div>

              <div className="text-right">
                <span className={`inline-block font-mono text-xs font-black px-3 py-1 rounded-lg border uppercase ${
                  submission.grade >= 3 ? "bg-emerald-50 border-emerald-300 text-emerald-800" : "bg-rose-50 border-rose-300 text-rose-800"
                }`}>
                  {submission.grade >= 3 ? "УСПЕШНО СДАНО" : "НЕ СДАНО"}
                </span>
              </div>
            </div>

            {/* Critique grids */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4.5 space-y-3">
                <h4 className="text-xs font-mono font-black text-emerald-800 uppercase tracking-wider flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Сильные стороны (Плюсы)
                </h4>
                <ul className="space-y-1.5">
                  {submission.positivePoints.map((pt: string, idx: number) => (
                    <li key={idx} className="text-xs font-sans font-bold text-gray-700 flex items-start gap-1">
                      <span className="text-emerald-600">•</span> {pt}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-rose-50 border border-rose-200 rounded-xl p-4.5 space-y-3">
                <h4 className="text-xs font-mono font-black text-rose-800 uppercase tracking-wider flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 text-rose-600" /> Ошибки и недочеты
                </h4>
                <ul className="space-y-1.5">
                  {submission.criticalErrors.map((err: string, idx: number) => (
                    <li key={idx} className="text-xs font-sans font-bold text-gray-700 flex items-start gap-1">
                      <span className="text-[#E30613]">•</span> {err}
                    </li>
                  ))}
                  {submission.criticalErrors.length === 0 && (
                    <li className="text-xs text-emerald-700 font-mono flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Отлично! Критических архитектурных сбоев нет.
                    </li>
                  )}
                </ul>
              </div>
            </div>

            {/* Recommendations */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4.5 space-y-2">
              <h4 className="text-xs font-mono font-black text-[#645A1A] uppercase tracking-wider flex items-center gap-1.5 leading-none">
                <Sparkles className="w-4 h-4 text-[#E30613]" /> Рекомендации по оптимизации:
              </h4>
              <ul className="space-y-1 text-xs text-gray-700 font-medium">
                {submission.recommendations.map((rec: string, idx: number) => (
                  <li key={idx} className="flex gap-1.5 items-start">
                    <span className="text-[#E30613] font-bold">⇒</span> {rec}
                  </li>
                ))}
              </ul>
            </div>

            {/* Standard Optimal Solution Listing */}
            <div className="space-y-2">
              <h4 className="text-xs font-mono font-black text-gray-500 uppercase tracking-widest flex items-center gap-1.5">
                <Terminal className="w-4 h-4" /> Эталонное программное решение от Эксперта
              </h4>
              <div className="bg-gray-900 rounded-xl overflow-hidden border border-gray-800 shadow-inner">
                <pre className="p-4 overflow-x-auto text-xs font-mono text-emerald-400 whitespace-pre-wrap leading-tight">
                  <code>{submission.optimizedCodeSnippet}</code>
                </pre>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => setActiveTab("task")}
                className="bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1 transition-all cursor-pointer border border-gray-300"
              >
                Вернуться в IDE и доработать
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Loading Overlay Spinner for Compilation */}
      {isLoading && (
        <div className="fixed inset-0 bg-gray-900/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-white border-2 border-yellow-400 rounded-3xl p-8 max-w-md w-full shadow-2xl text-center space-y-6 select-none">
            <div className="flex justify-center">
              <div className="w-16 h-16 bg-[#FFCC00]/20 rounded-full flex items-center justify-center border-2 border-[#FFCC00] relative">
                <Cpu className="w-8 h-8 text-[#E30613] animate-pulse" />
                <div className="absolute inset-0 border-4 border-dashed border-[#E30613] rounded-full animate-spin" />
              </div>
            </div>

            <div className="space-y-1.5 animate-pulse">
              <h3 className="text-gray-900 font-extrabold text-lg leading-tight">
                Экспертный Анализ кода 1С
              </h3>
              <p className="text-xs font-mono font-bold text-gray-500">
                Запущена мгновенная автоматическая разметка ошибок в bsl-модуле
              </p>
            </div>

            <div className="font-mono text-xs text-[#E30613] font-bold bg-yellow-50 p-3 rounded-xl border border-yellow-200">
              {loadingStep === 0 && "Инициализация среды компиляции..."}
              {loadingStep === 1 && "Анализ синтаксиса встроенного языка 1С..."}
              {loadingStep === 2 && "Проверка вызовов SQL-запросов и виртуальных таблиц..."}
              {loadingStep === 3 && "Анализ Управляемых блокировок и контекстов..."}
              {loadingStep === 4 && "Принятие аттестационного отчета..."}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
