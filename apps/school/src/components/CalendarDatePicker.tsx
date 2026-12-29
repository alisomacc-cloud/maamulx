
import React, { useEffect, useRef, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";

type CalendarDatePickerProps = {
  value: string;
  calendarType: "ethiopian" | "gregorian";
  inputClass: string;
  dark: boolean;
  placeholder?: string;
  ariaLabel?: string;
  minValue?: string;
  maxValue?: string;
  onChange: (value: string) => void;
};

const ETHIOPIAN_MONTHS = [
  "Meskerem", "Tikimt", "Hidar", "Tahsas",
  "Tir", "Yekatit", "Megabit", "Miazia",
  "Genbot", "Sene", "Hamle", "Nehasse", "Pagume",
];

const GREGORIAN_MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

type DateParts = {
  year: number;
  month: number;
  day: number;
};

const pad = (n: number) => String(n).padStart(2, "0");

const toISO = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const parseISO = (value: string): Date | null => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day, 12);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
};

const todayGregorian = () => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
};

// Uses the browser's built-in Ethiopian calendar support.
const ethFormatter = new Intl.DateTimeFormat(
  "en-u-ca-ethiopic-nu-latn",
  {
    year: "numeric",
    month: "numeric",
    day: "numeric",
    timeZone: "Africa/Addis_Ababa",
  }
);

function getEthiopianParts(date: Date): DateParts {
  const parts = ethFormatter.formatToParts(date);
  const get = (type: string) =>
    Number(parts.find((part) => part.type === type)?.value);

  return {
    year: get("year"),
    month: get("month"),
    day: get("day"),
  };
}

// Convert an Ethiopian date to its corresponding Gregorian date.
// The search is limited to the Ethiopian year surrounding the date.
function ethiopianToGregorian(
  year: number,
  month: number,
  day: number
): Date | null {
  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day) ||
    month < 1 ||
    month > 13 ||
    day < 1 ||
    day > (month === 13 ? (year % 4 === 3 ? 6 : 5) : 30)
  ) {
    return null;
  }

  // Ethiopian year starts around September in the Gregorian calendar.
  const start = new Date(year + 7, 8, 1, 12);
  const end = new Date(year + 8, 9, 15, 12);

  for (
    const candidate = new Date(start);
    candidate <= end;
    candidate.setDate(candidate.getDate() + 1)
  ) {
    const parts = getEthiopianParts(candidate);

    if (
      parts.year === year &&
      parts.month === month &&
      parts.day === day
    ) {
      return new Date(
        candidate.getFullYear(),
        candidate.getMonth(),
        candidate.getDate(),
        12
      );
    }
  }

  return null;
}

function getDaysInMonth(
  monthIndex: number,
  year: number,
  ethiopian: boolean
) {
  if (ethiopian) {
    return monthIndex === 12
      ? year % 4 === 3 ? 6 : 5
      : 30;
  }

  return new Date(year, monthIndex + 1, 0).getDate();
}

function dateForCalendarDay(
  year: number,
  monthIndex: number,
  day: number,
  ethiopian: boolean
): Date | null {
  if (ethiopian) {
    return ethiopianToGregorian(year, monthIndex + 1, day);
  }

  const date = new Date(year, monthIndex, day, 12);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== monthIndex ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
}

function getCalendarParts(
  date: Date,
  ethiopian: boolean
): DateParts {
  if (ethiopian) return getEthiopianParts(date);

  return {
    year: date.getFullYear(),
    month: date.getMonth() + 1,
    day: date.getDate(),
  };
}

export default function CalendarDatePicker({
  value,
  calendarType,
  inputClass,
  dark,
  placeholder = "dd/mm/yyyy",
  ariaLabel = "Choose date",
  minValue,
  maxValue,
  onChange,
}: CalendarDatePickerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const isEthiopian = calendarType === "ethiopian";

  const today = todayGregorian();
  const todayParts = getCalendarParts(today, isEthiopian);
  const selectedDate = value ? parseISO(value) : null;
  const selectedParts = selectedDate
    ? getCalendarParts(selectedDate, isEthiopian)
    : null;

  const [isOpen, setIsOpen] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(
    (selectedParts?.month ?? todayParts.month) - 1
  );
  const [currentYear, setCurrentYear] = useState(
    selectedParts?.year ?? todayParts.year
  );

  useEffect(() => {
    const parts = selectedDate
      ? getCalendarParts(selectedDate, isEthiopian)
      : getCalendarParts(todayGregorian(), isEthiopian);

    setCurrentMonth(parts.month - 1);
    setCurrentYear(parts.year);
  }, [value, calendarType]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const monthNames = isEthiopian
    ? ETHIOPIAN_MONTHS
    : GREGORIAN_MONTHS;

  const daysCount = getDaysInMonth(
    currentMonth,
    currentYear,
    isEthiopian
  );

  const firstDay = dateForCalendarDay(
    currentYear,
    currentMonth,
    1,
    isEthiopian
  );

  // Grid starts on Monday.
  const offset = firstDay
    ? (firstDay.getDay() + 6) % 7
    : 0;

  const isDisabled = (date: Date) => {
    const iso = toISO(date);
    return Boolean(
      (minValue && iso < minValue) ||
      (maxValue && iso > maxValue)
    );
  };

  const selectDay = (day: number) => {
    const date = dateForCalendarDay(
      currentYear,
      currentMonth,
      day,
      isEthiopian
    );

    if (!date || isDisabled(date)) return;

    onChange(toISO(date));
    setIsOpen(false);
  };

  const goToToday = () => {
    const parts = getCalendarParts(todayGregorian(), isEthiopian);

    setCurrentMonth(parts.month - 1);
    setCurrentYear(parts.year);
    onChange(toISO(todayGregorian()));
    setIsOpen(false);
  };

  const moveMonth = (direction: number) => {
    let nextMonth = currentMonth + direction;
    let nextYear = currentYear;

    if (nextMonth < 0) {
      nextMonth = 11;
      nextYear--;
    } else if (nextMonth > (isEthiopian ? 12 : 11)) {
      nextMonth = 0;
      nextYear++;
    }

    setCurrentMonth(nextMonth);
    setCurrentYear(nextYear);
  };

  const displayValue = selectedDate
    ? isEthiopian
      ? `${ETHIOPIAN_MONTHS[selectedParts!.month - 1]} ${
          selectedParts!.day
        }, ${selectedParts!.year} E.C.`
      : `${pad(selectedDate.getDate())}/${pad(
          selectedDate.getMonth() + 1
        )}/${selectedDate.getFullYear()}`
    : "";

  const weekdays = ["M", "T", "W", "T", "F", "S", "S"];

  return (
    <div className="relative w-full" ref={containerRef}>
      <button
        type="button"
        aria-label={ariaLabel}
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
        className={`${inputClass} flex w-full items-center justify-between cursor-pointer text-left`}
      >
        <span
          className={
            displayValue
              ? dark
                ? "text-white"
                : "text-slate-900"
              : "opacity-50"
          }
        >
          {displayValue || placeholder}
        </span>

        <CalendarDays
          size={16}
          className={dark ? "text-slate-400" : "text-slate-600"}
        />
      </button>

      {isOpen && (
        <div
          className={`absolute left-0 mt-2 z-50 w-72 rounded-2xl border p-4 shadow-xl ${
            dark
              ? "bg-[#111827] border-slate-700 text-slate-100 shadow-black/50"
              : "bg-white border-slate-200 text-slate-900 shadow-slate-200"
          }`}
        >
          <div className="flex items-center justify-between mb-4 gap-2">
            <div>
              <div className="font-extrabold text-sm">
                {monthNames[currentMonth]} {currentYear}
              </div>
              <div className="text-[10px] opacity-60">
                {isEthiopian ? "Ethiopian Calendar" : "Gregorian Calendar"}
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Previous month"
                onClick={() => moveMonth(-1)}
                className={`p-1.5 rounded-lg border ${
                  dark
                    ? "border-slate-700 hover:bg-slate-800"
                    : "border-slate-200 hover:bg-slate-100"
                }`}
              >
                <ChevronLeft size={16} />
              </button>

              <button
                type="button"
                aria-label="Next month"
                onClick={() => moveMonth(1)}
                className={`p-1.5 rounded-lg border ${
                  dark
                    ? "border-slate-700 hover:bg-slate-800"
                    : "border-slate-200 hover:bg-slate-100"
                }`}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold opacity-60 mb-2">
            {weekdays.map((day, index) => (
              <span key={`${day}-${index}`}>{day}</span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-xs">
            {Array.from({ length: offset }, (_, index) => (
              <span key={`empty-${index}`} />
            ))}

            {Array.from({ length: daysCount }, (_, index) => index + 1).map(
              (day) => {
                const date = dateForCalendarDay(
                  currentYear,
                  currentMonth,
                  day,
                  isEthiopian
                );

                if (!date) return <span key={day} />;

                const parts = getCalendarParts(date, isEthiopian);
                const isToday =
                  parts.year === todayParts.year &&
                  parts.month === todayParts.month &&
                  parts.day === todayParts.day;

                const isSelected =
                  selectedDate !== null &&
                  toISO(selectedDate) === toISO(date);

                const disabled = isDisabled(date);

                return (
                  <button
                    key={day}
                    type="button"
                    disabled={disabled}
                    aria-label={`${monthNames[currentMonth]} ${day}, ${currentYear}`}
                    aria-pressed={isSelected}
                    onClick={() => selectDay(day)}
                    className={`py-2 rounded-xl font-semibold transition ${
                      isSelected
                        ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
                        : isToday
                        ? "border-2 border-blue-500 text-blue-500 font-extrabold"
                        : dark
                        ? "hover:bg-slate-800 text-slate-200"
                        : "hover:bg-blue-50 text-slate-700"
                    } ${
                      disabled
                        ? "opacity-30 cursor-not-allowed"
                        : "cursor-pointer"
                    }`}
                  >
                    {day}
                  </button>
                );
              }
            )}
          </div>

          <div
            className={`flex items-center justify-between mt-4 pt-3 border-t ${
              dark ? "border-slate-700" : "border-slate-200"
            } text-xs font-bold`}
          >
            <button
              type="button"
              onClick={() => {
                onChange("");
                setIsOpen(false);
              }}
              className="text-slate-500 hover:underline"
            >
              Clear
            </button>

            <button
              type="button"
              onClick={goToToday}
              className="text-blue-600 dark:text-blue-400 hover:underline"
            >
              Today
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
