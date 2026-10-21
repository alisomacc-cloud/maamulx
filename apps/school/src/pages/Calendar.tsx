import React, { useState, useEffect } from 'react';
import { supabase } from "../lib/supabase";
import { 
  Calendar as CalendarIcon, PlusCircle, Search, Clock, 
  MapPin, Trash2, Loader2, X, ChevronLeft, ChevronRight, Tag 
} from 'lucide-react';
import { useApp } from '../contexts/appContext';

// Translations Dictionary (Somali, English, Amharic)
const translations = {
  so: {
    title: "Jadwalka & Munaasabadaha Dugsiga",
    subtitle: "La soco imtixaannada, ciidaha, fasaxyada, iyo kulamada guud ee dugsiga",
    searchPlaceholder: "Ku raadi magaca munaasabadda ama nuuca...",
    addEvent: "Ku Dar Munaasabad Cusub",
    eventName: "Magaca Dhacdada / Munaasabadda",
    eventType: "Nooca Dhacdada",
    eventDate: "Taariikhda",
    location: "Goobta / Fasal",
    actions: "Ficillada",
    save: "Keydso",
    cancel: "Jooji",
    modalTitle: "Diiwaangelinta Dhacdo Cusub",
    deleteConfirm: "Ma hubtaa inaad tirtirto dhacdadan?",
    exam: "Imtixaan",
    holiday: "Fasax",
    meeting: "Kulan",
    other: "Mid Kale",
    prevMonth: "Bishii Hore",
    nextMonth: "Bisha Xigta"
  },
  en: {
    title: "School Calendar & Events",
    subtitle: "Track exams, holidays, school events, and general meetings",
    searchPlaceholder: "Search by event name or type...",
    addEvent: "Add New Event",
    eventName: "Event Title",
    eventType: "Event Type",
    eventDate: "Date",
    location: "Location / Room",
    actions: "Actions",
    save: "Save",
    cancel: "Cancel",
    modalTitle: "Schedule New Event",
    deleteConfirm: "Are you sure you want to delete this event?",
    exam: "Exam",
    holiday: "Holiday",
    meeting: "Meeting",
    other: "Other",
    prevMonth: "Previous",
    nextMonth: "Next"
  },
  am: {
    title: "የክፍለ ጊዜ ሰሌዳ እና የትምህርት ቤት ክስተቶች",
    subtitle: "ፈተናዎችን፣ በዓላትን፣ የትምህርት ቤት ዝግጅቶችን እና አጠቃላይ ስብሰባዎችን ይከታተሉ",
    searchPlaceholder: "በክስተት ስም ወይም ዓይነት ይፈልጉ...",
    addEvent: "አዲስ ክስተት ጨምር",
    eventName: "የክስተቱ ርዕስ",
    eventType: "የክስተት ዓይነት",
    eventDate: "ቀን",
    location: "ቦታ / ክፍል",
    actions: "ድርጊቶች",
    save: "አስቀምጥ",
    cancel: "ሰርዝ",
    modalTitle: "አዲስ ክስተት መዝግብ",
    deleteConfirm: "ይህን ክስተት መሰረዝ እርግጠኛ ነዎት?",
    exam: "ፈተና",
    holiday: "በዓል",
    meeting: "ስብሰባ",
    other: "ሌላ",
    prevMonth: "ቀድሞ",
    nextMonth: "ቀጣይ"
  }
};

export function Calendar() {
  const { darkMode, language } = useApp();
  const t = translations[language] || translations["so"];

  const [loading, setLoading] = useState(true);
  const [eventsList, setEventsList] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form States
  const [formData, setFormData] = useState({
    title: "",
    event_type: "exam",
    event_date: new Date().toISOString().split('T')[0],
    location: "Main Hall"
  });

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('school_calendar')
        .select('*')
        .order('event_date', { ascending: true });

      if (error) {
        console.warn("Supabase table 'school_calendar' might not exist yet:", error.message);
        setEventsList([]);
      } else if (data) {
        setEventsList(data);
      }
    } catch (err) {
      console.error("Error fetching calendar events:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { error } = await supabase
        .from('school_calendar')
        .insert([{
          title: formData.title,
          event_type: formData.event_type,
          event_date: formData.event_date,
          location: formData.location
        }]);

      if (error) throw error;

      setIsModalOpen(false);
      setFormData({
        title: "",
        event_type: "exam",
        event_date: new Date().toISOString().split('T')[0],
        location: "Main Hall"
      });
      fetchEvents();
    } catch (err) {
      console.error("Error saving calendar event:", err);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm(t.deleteConfirm)) {
      try {
        const { error } = await supabase.from('school_calendar').delete().eq('id', id);
        if (error) throw error;
        fetchEvents();
      } catch (err) {
        console.error("Error deleting event:", err);
      }
    }
  };

  const filteredEvents = eventsList.filter(ev => 
    ev.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    ev.location?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getBadgeStyle = (type: string) => {
    switch(type) {
      case 'exam': return darkMode ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' : 'bg-blue-100 text-blue-900 border-blue-300 font-bold';
      case 'holiday': return darkMode ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-emerald-100 text-emerald-900 border-emerald-300 font-bold';
      case 'meeting': return darkMode ? 'bg-purple-500/10 text-purple-400 border-purple-500/20' : 'bg-purple-100 text-purple-900 border-purple-300 font-bold';
      default: return darkMode ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 'bg-amber-100 text-amber-900 border-amber-300 font-bold';
    }
  };

  const getTranslatedType = (type: string) => {
    switch(type) {
      case 'exam': return t.exam;
      case 'holiday': return t.holiday;
      case 'meeting': return t.meeting;
      default: return t.other;
    }
  };

  const cardClassName = `relative rounded-2xl p-4 sm:p-6 shadow-2xl transition-all duration-300 backdrop-blur-md overflow-hidden ${
    darkMode 
      ? 'bg-[#111827]/90 border border-blue-500/25 shadow-[0_0_25px_-5px_rgba(59,130,246,0.15)]' 
      : 'bg-white/95 border border-black/20 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.15)]'
  }`;

  return (
    <div
      className={`relative min-h-screen p-4 sm:p-6 md:p-8 space-y-6 transition-colors duration-300 overflow-x-hidden font-sans ${
        darkMode ? 'bg-[#0B1120] text-[#F8FAFC]' : 'bg-[#F1F5F9] text-black'
      }`}
    >
      {/* Background Ambient Layers with Blue Glowing Effects */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {darkMode && (
          <>
            <div
              className="absolute rounded-full filter blur-[24px] animate-pulse"
              style={{
                bottom: '-720px',
                left: '-150px',
                width: '750px',
                height: '750px',
                background: 'radial-gradient(circle at 50% 50%, rgba(191, 219, 254, 1) 0%, rgba(59, 130, 246, 0.95) 25%, rgba(29, 78, 216, 0.5) 50%, rgba(11, 17, 32, 0) 75%)',
                boxShadow: 'inset -15px 15px 50px rgba(255, 255, 255, 0.8), 0 0 80px rgba(59, 130, 246, 0.6)'
              }}
            />
            <div
              className="absolute top-[20%] right-[-100px] w-[400px] h-[400px] rounded-full filter blur-[40px] opacity-40"
              style={{
                background: 'radial-gradient(circle, rgba(59, 130, 246, 0.8) 0%, rgba(139, 92, 246, 0.2) 60%, transparent 100%)',
                boxShadow: '0 0 100px rgba(59, 130, 246, 0.4)'
              }}
            />
          </>
        )}

        {!darkMode && (
          <>
            <div className="absolute top-[15%] -left-[100px] w-[260px] h-[260px] rounded-full bg-blue-200 opacity-80 blur-[4px]" />
            <div className="absolute top-[18%] -right-[80px] w-[220px] h-[220px] rounded-full bg-blue-200 opacity-80 blur-[4px]" />
          </>
        )}

        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(ellipse 900px 300px at 10% 85%, rgba(59, 130, 246, ${darkMode ? '0.22' : '0.08'}), transparent)`
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(${darkMode ? 'rgba(255, 255, 255, 0.07)' : 'rgba(0, 0, 0, 0.08)'} 1.4px, transparent 1.4px)`,
            backgroundSize: '28px 28px'
          }}
        />

        <svg className="w-full h-full" viewBox="0 0 1440 900" preserveAspectRatio="none" fill="none">
          <defs>
            <linearGradient id="waveRibbonGrad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.2" />
              <stop offset="35%" stopColor="#60A5FA" stopOpacity="1" />
              <stop offset="70%" stopColor="#3B82F6" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#1D4ED8" stopOpacity="0.2" />
            </linearGradient>
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation={darkMode ? "6" : "2"} result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>
          <g filter="url(#glow)" style={{ stroke: 'url(#waveRibbonGrad)', strokeWidth: darkMode ? '2px' : '1.2px', fill: 'none', opacity: darkMode ? 0.95 : 0.65 }}>
            <path d="M-50 820 C 300 820, 550 880, 850 840 C 1150 800, 1350 550, 1500 380" />
            <path d="M-50 805 C 300 805, 550 870, 850 825 C 1150 780, 1350 535, 1500 365" opacity="0.7" />
            <path d="M-50 790 C 300 790, 550 860, 850 810 C 1150 760, 1350 520, 1500 350" opacity="0.4" />
          </g>
        </svg>
      </div>
 
      {/* Main Container */}
      <div className="relative z-10 space-y-6 max-w-7xl mx-auto">
        
        {/* Header Title & Add Button */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-black tracking-tight flex items-center gap-2">
              <CalendarIcon className="text-blue-600" size={32} /> {t.title}
            </h1>
            <p className={`text-xs md:text-sm mt-1 font-semibold ${darkMode ? 'text-slate-400' : 'text-black'}`}>
              {t.subtitle}
            </p>
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs sm:text-sm shadow-lg shadow-blue-600/30 transition cursor-pointer"
          >
            <PlusCircle size={18} /> {t.addEvent}
          </button>
        </div>

        {/* Search Bar Filter */}
        <div className={`${cardClassName} flex items-center gap-3`}>
          <Search size={18} className={darkMode ? "text-slate-400 shrink-0" : "text-black shrink-0"} />
          <input
            type="text"
            placeholder={t.searchPlaceholder}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`w-full bg-transparent outline-none text-xs sm:text-sm font-bold ${
              darkMode ? 'text-slate-200 placeholder-slate-500' : 'text-black placeholder-black/60'
            }`}
          />
        </div>

        {/* Events Table List */}
        <div className={cardClassName}>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className={`border-b text-xs uppercase tracking-wider font-extrabold ${
                  darkMode ? 'border-slate-800 text-slate-400' : 'border-black/30 text-black'
                }`}>
                  <th className="py-3 px-4">{t.eventName}</th>
                  <th className="py-3 px-4">{t.eventType}</th>
                  <th className="py-3 px-4">{t.eventDate}</th>
                  <th className="py-3 px-4">{t.location}</th>
                  <th className="py-3 px-4 text-right">{t.actions}</th>
                </tr>
              </thead>
              <tbody className={`divide-y text-xs sm:text-sm ${darkMode ? 'divide-slate-800/40' : 'divide-black/20 font-semibold text-black'}`}>
                {loading ? (
                  <tr>
                    <td colSpan={5} className={`py-12 text-center ${darkMode ? 'text-slate-400' : 'text-black font-bold'}`}>
                      <Loader2 className="animate-spin inline mr-2 text-blue-600" size={20} /> Loading calendar events...
                    </td>
                  </tr>
                ) : filteredEvents.length > 0 ? (
                  filteredEvents.map((ev) => (
                    <tr key={ev.id} className={darkMode ? 'hover:bg-blue-500/5 transition' : 'hover:bg-black/5 transition'}>
                      <td className={`py-3 px-4 font-bold flex items-center gap-2 ${darkMode ? 'text-slate-200' : 'text-black font-extrabold'}`}>
                        <CalendarIcon size={16} className="text-blue-600 shrink-0" />
                        {ev.title}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${getBadgeStyle(ev.event_type)}`}>
                          {getTranslatedType(ev.event_type)}
                        </span>
                      </td>
                      <td className={`py-3 px-4 font-mono font-bold ${darkMode ? 'text-slate-300' : 'text-black'}`}>{ev.event_date}</td>
                      <td className={`py-3 px-4 flex items-center gap-1 mt-1 font-bold ${darkMode ? 'text-slate-300' : 'text-black'}`}>
                        <MapPin size={14} className={darkMode ? 'text-slate-400 shrink-0' : 'text-black shrink-0'} /> {ev.location || 'N/A'}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button 
                          onClick={() => handleDelete(ev.id)} 
                          className={darkMode ? 'p-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 transition cursor-pointer' : 'p-1.5 rounded-lg bg-rose-200 text-rose-900 hover:bg-rose-300 transition cursor-pointer font-bold'}
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className={`py-12 text-center font-bold ${darkMode ? 'text-slate-400' : 'text-black'}`}>
                      No calendar events found. Create one using the button above.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* Modal for Add Event */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className={`relative w-full max-w-lg rounded-2xl p-6 shadow-2xl border ${
            darkMode ? 'bg-[#111827] border-blue-500/30 text-white' : 'bg-white border-black text-black font-semibold'
          }`}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-extrabold">{t.modalTitle}</h3>
              <button onClick={() => setIsModalOpen(false)} className={darkMode ? "text-slate-400 hover:text-white" : "text-black hover:opacity-70 font-bold"}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveEvent} className="space-y-4">
              <div>
                <label className={`block text-xs font-extrabold uppercase mb-1 ${darkMode ? 'text-slate-400' : 'text-black'}`}>{t.eventName}</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className={`w-full px-3 py-2 rounded-xl text-xs sm:text-sm font-bold border outline-none ${
                    darkMode ? 'bg-[#1F2937] border-slate-700 text-white' : 'bg-white border-black text-black'
                  }`}
                  placeholder="Ex: Mid-Term Examination"
                />
              </div>

              <div>
                <label className={`block text-xs font-extrabold uppercase mb-1 ${darkMode ? 'text-slate-400' : 'text-black'}`}>{t.eventType}</label>
                <select
                  value={formData.event_type}
                  onChange={(e) => setFormData({ ...formData, event_type: e.target.value })}
                  className={`w-full px-3 py-2 rounded-xl text-xs sm:text-sm font-bold border outline-none cursor-pointer ${
                    darkMode ? 'bg-[#1F2937] border-slate-700 text-white' : 'bg-white border-black text-black'
                  }`}
                >
                  <option value="exam">{t.exam}</option>
                  <option value="holiday">{t.holiday}</option>
                  <option value="meeting">{t.meeting}</option>
                  <option value="other">{t.other}</option>
                </select>
              </div>

              <div>
                <label className={`block text-xs font-extrabold uppercase mb-1 ${darkMode ? 'text-slate-400' : 'text-black'}`}>{t.eventDate}</label>
                <input
                  type="date"
                  required
                  value={formData.event_date}
                  onChange={(e) => setFormData({ ...formData, event_date: e.target.value })}
                  className={`w-full px-3 py-2 rounded-xl text-xs sm:text-sm font-bold border outline-none cursor-pointer ${
                    darkMode ? 'bg-[#1F2937] border-slate-700 text-white' : 'bg-white border-black text-black'
                  }`}
                />
              </div>

              <div>
                <label className={`block text-xs font-extrabold uppercase mb-1 ${darkMode ? 'text-slate-400' : 'text-black'}`}>{t.location}</label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className={`w-full px-3 py-2 rounded-xl text-xs sm:text-sm font-bold border outline-none ${
                    darkMode ? 'bg-[#1F2937] border-slate-700 text-white' : 'bg-white border-black text-black'
                  }`}
                  placeholder="Ex: Main Hall / Room 4B"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                    darkMode ? 'bg-slate-700/50 hover:bg-slate-700 text-slate-300' : 'bg-black text-white hover:bg-black/80'
                  }`}
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white transition cursor-pointer shadow-lg shadow-blue-600/20"
                >
                  {t.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}