import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Plus, Search, Calendar, Clock, BookOpen, Users, CheckCircle, AlertCircle, Loader2, X, Award, FileText } from 'lucide-react';
import { useApp } from '../contexts/appContext';

export default function TeacherExams() {
  const { darkMode } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'active' | 'upcoming' | 'completed'>('active');
  const [loading, setLoading] = useState(true);
  const [examsList, setExamsList] = useState<any[]>([]);
  const [activeModal, setActiveModal] = useState<string | null>(null);

  // States-ka Ardayda iyo Filtarka Fasallada
  const [studentsList, setStudentsList] = useState<any[]>([]);
  const [selectedClassFilter, setSelectedClassFilter] = useState('');
  const [uniqueClasses, setUniqueClasses] = useState<any[]>([]);

  // Form states for creating/editing exams
  const [examTitle, setExamTitle] = useState('');
  const [examDate, setExamDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [maxMarks, setMaxMarks] = useState('100');
  const [passingMarks, setPassingMarks] = useState('50');

  useEffect(() => {
    fetchExamsFromSupabase();
    fetchStudentsAndClasses();
  }, []);

  const fetchExamsFromSupabase = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('exams')
        .select(`
          *,
          classes (id, class_name, grade),
          subjects (subject_name)
        `)
        .order('exam_date', { ascending: false });

      if (!error && data) {
        setExamsList(data);
      }
    } catch (err) {
      console.error("Error fetching exams from database:", err);
    } finally {
      setLoading(false);
    }
  };

  // Soo akhrinta ardayda iyo fasallada ay ku qoran yihiin macallinka / imtixaanaadka
  const fetchStudentsAndClasses = async () => {
    try {
      const { data, error } = await supabase
        .from('students')
        .select(`
          id,
          first_name,
          last_name,
          class_id,
          classes (id, class_name, grade)
        `);

      if (!error && data) {
        setStudentsList(data);

        // Soo saar liiska fasallada oo aan ku celcelis lahayn si loogu sameeyo Filter
        const classesMap = new Map();
        data.forEach((student: any) => {
          if (student.classes) {
            classesMap.set(student.classes.id, student.classes);
          }
        });
        setUniqueClasses(Array.from(classesMap.values()));
      }
    } catch (err) {
      console.error("Error fetching students:", err);
    }
  };

  const handleCreateExam = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { error } = await supabase.from('exams').insert([
        {
          exam_name: examTitle,
          exam_date: examDate || null,
          start_time: startTime || null,
          max_marks: parseFloat(maxMarks) || 100,
          passing_marks: parseFloat(passingMarks) || 50,
          status: 'active'
        }
      ]);

      if (error) {
        console.error("Error inserting exam:", error);
        alert("Failed to create exam.");
      } else {
        alert("Exam created successfully!");
        setActiveModal(null);
        setExamTitle('');
        setExamDate('');
        setStartTime('');
        fetchExamsFromSupabase();
      }
    } catch (err) {
      console.error("Exception creating exam:", err);
    }
  };

  // Map supabase fields or fallback to display matching filter tabs
  const filteredExams = examsList.filter((exam) => {
    const titleMatch = (exam.exam_name || '').toLowerCase().includes(searchTerm.toLowerCase());
    const status = exam.status || 'active';
    return status === activeTab && titleMatch;
  });

  // Filtarka Ardayda ku xiran fasalka uu macallinku doorto
  const filteredStudents = studentsList.filter((student) => {
    const matchesSearch = `${student.first_name || ''} ${student.last_name || ''}`.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesClass = selectedClassFilter ? student.class_id === selectedClassFilter : true;
    return matchesSearch && matchesClass;
  });

  return (
    <div
      className={`relative min-h-screen p-4 sm:p-6 md:p-8 space-y-6 transition-colors duration-300 overflow-x-hidden font-sans ${
        darkMode ? 'bg-[#0B1120] text-[#F8FAFC]' : 'bg-[#F8FAFC] text-[#0F172A]'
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
            <div className="absolute top-[15%] -left-[100px] w-[260px] h-[260px] rounded-full bg-[#DBEAFE] opacity-80 blur-[4px] shadow-[0_0_30px_rgba(59,130,246,0.2)]" />
            <div className="absolute top-[18%] -right-[80px] w-[220px] h-[220px] rounded-full bg-[#DBEAFE] opacity-80 blur-[4px] shadow-[0_0_30px_rgba(59,130,246,0.2)]" />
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
            backgroundImage: `radial-gradient(${darkMode ? 'rgba(255, 255, 255, 0.07)' : 'rgba(15, 23, 42, 0.035)'} 1.4px, transparent 1.4px)`,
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

      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Examinations Management</h1>
          <p className={`text-sm ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            Create, monitor, and grade student assessments efficiently with enterprise live sync.
          </p>
        </div>
        <button 
          onClick={() => setActiveModal('create')}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-sm cursor-pointer"
        >
          <Plus className="w-5 h-5" />
          <span>Create New Exam</span>
        </button>
      </div>

      {/* Tabs and Search Filter */}
      <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border shadow-sm ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
        <div className="flex items-center gap-2">
          {(['active', 'upcoming', 'completed'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-colors cursor-pointer ${
                activeTab === tab
                  ? darkMode 
                    ? 'bg-indigo-950/50 text-indigo-400' 
                    : 'bg-indigo-50 text-indigo-600'
                  : darkMode 
                    ? 'text-slate-400 hover:bg-slate-800' 
                    : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          {/* Filter-ka Fasallada haddii classes-ku bataan */}
          <select
            value={selectedClassFilter}
            onChange={(e) => setSelectedClassFilter(e.target.value)}
            className={`px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer ${
              darkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
            }`}
          >
            <option value="">Dhammaan Fasallada (All Classes)</option>
            {uniqueClasses.map((cls) => (
              <option key={cls.id} value={cls.id}>
                {cls.grade} - {cls.class_name}
              </option>
            ))}
          </select>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search exams or students..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`w-full sm:w-64 pl-9 pr-4 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                darkMode 
                  ? 'bg-slate-800 border-slate-700 text-white placeholder-slate-400' 
                  : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'
              }`}
            />
          </div>
        </div>
      </div>

      {/* Qeybta Ardayda Fasalka ee La Filter-gareeyay */}
      <div className={`p-5 rounded-xl border shadow-sm ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
        <h2 className={`text-md font-bold mb-3 flex items-center gap-2 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
          <Users className="w-5 h-5 text-indigo-500" />
          <span>Ardayda ku qoran Fasallada Macallinka ({filteredStudents.length})</span>
        </h2>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 max-h-60 overflow-y-auto pr-2">
          {filteredStudents.length > 0 ? (
            filteredStudents.map((st) => (
              <div key={st.id} className={`p-3 rounded-lg border text-xs flex flex-col justify-between ${darkMode ? 'bg-slate-800/60 border-slate-700 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-800'}`}>
                <span className="font-bold">{st.first_name} {st.last_name}</span>
                <span className={`mt-1 px-2 py-0.5 rounded-full w-fit ${darkMode ? 'bg-indigo-950 text-indigo-300' : 'bg-indigo-100 text-indigo-700'}`}>
                  {st.classes?.grade} - {st.classes?.class_name}
                </span>
              </div>
            ))
          ) : (
            <p className="text-xs text-slate-400 col-span-full py-4 text-center">Ma jiraan arday la helay ama fasalkan waa madhan yahay.</p>
          )}
        </div>
      </div>

      {/* Exams Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full py-16 text-center">
            <Loader2 className="w-8 h-8 animate-spin mx-auto text-indigo-600 mb-2" />
            <p className={`text-sm ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Loading exams from database...</p>
          </div>
        ) : filteredExams.length > 0 ? (
          filteredExams.map((exam) => (
            <div
              key={exam.id}
              className={`rounded-xl border p-5 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow ${
                darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                    darkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {exam.classes?.grade || exam.grade || 'General'} • {exam.classes?.class_name || exam.class_name || 'All Sections'}
                  </span>
                  <span
                    className={`text-xs font-medium px-2.5 py-0.5 rounded-full flex items-center gap-1 ${
                      (exam.status || 'active') === 'active'
                        ? darkMode ? 'bg-emerald-950/50 text-emerald-400' : 'bg-emerald-50 text-emerald-600'
                        : (exam.status || 'active') === 'upcoming'
                        ? darkMode ? 'bg-amber-950/50 text-amber-400' : 'bg-amber-50 text-amber-600'
                        : darkMode ? 'bg-slate-800 text-slate-400' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {(exam.status || 'active') === 'active' && <CheckCircle className="w-3 h-3" />}
                    {(exam.status || 'active') === 'upcoming' && <AlertCircle className="w-3 h-3" />}
                    <span className="capitalize">{exam.status || 'active'}</span>
                  </span>
                </div>

                <h3 className={`text-lg font-semibold mb-2 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                  {exam.exam_name || exam.title}
                </h3>

                <div className={`space-y-2 text-sm mb-6 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    <span>{exam.exam_date || 'No Date Set'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-slate-400" />
                    <span>{exam.start_time || '08:00 AM'} ({exam.duration_minutes ? `${exam.duration_minutes} mins` : '2 Hours'})</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-slate-400" />
                    <span>Max Marks: {exam.max_marks || 100} | Passing: {exam.passing_marks || 50}</span>
                  </div>
                </div>
              </div>

              <div className={`pt-4 border-t flex items-center justify-between ${darkMode ? 'border-slate-800' : 'border-slate-100'}`}>
                <button className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer">
                  View Results
                </button>
                <button 
                  onClick={() => setActiveModal('edit')}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                    darkMode 
                      ? 'bg-slate-800 hover:bg-slate-700 text-slate-300' 
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  Edit Exam
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className={`col-span-full py-16 text-center rounded-xl border ${darkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'}`}>
            <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-lg font-medium">No exams found</h3>
            <p className={`text-sm ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              Try changing the filter or create a new examination.
            </p>
          </div>
        )}
      </div>

      {/* POPUP MODAL FOR CREATE/EDIT EXAM */}
      {activeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className={`relative w-full max-w-lg p-6 rounded-2xl shadow-2xl border ${darkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-900'}`}>
            
            <div className={`flex items-center justify-between pb-4 border-b ${darkMode ? 'border-slate-800' : 'border-slate-200'}`}>
              <h3 className="text-lg font-bold flex items-center gap-2">
                <FileText className="text-indigo-500" size={20} />
                {activeModal === 'create' ? 'Create New Examination' : 'Edit Examination'}
              </h3>
              <button 
                onClick={() => setActiveModal(null)}
                className={`p-1.5 rounded-lg transition cursor-pointer ${darkMode ? 'hover:bg-slate-800 text-slate-400 hover:text-white' : 'hover:bg-slate-100 text-slate-400 hover:text-slate-900'}`}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateExam} className="py-4 space-y-4 text-sm">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Exam Title / Name</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Midterm Examination - Mathematics" 
                  value={examTitle}
                  onChange={(e) => setExamTitle(e.target.value)}
                  className={`w-full p-2.5 rounded-xl border bg-transparent outline-none focus:border-indigo-500 ${
                    darkMode ? 'border-slate-700 text-white placeholder-slate-500' : 'border-slate-300 text-slate-900 placeholder-slate-400'
                  }`} 
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Exam Date</label>
                  <input 
                    type="date" 
                    value={examDate}
                    onChange={(e) => setExamDate(e.target.value)}
                    className={`w-full p-2.5 rounded-xl border bg-transparent outline-none focus:border-indigo-500 ${
                      darkMode ? 'border-slate-700 text-white' : 'border-slate-300 text-slate-900'
                    }`} 
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Start Time</label>
                  <input 
                    type="time" 
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className={`w-full p-2.5 rounded-xl border bg-transparent outline-none focus:border-indigo-500 ${
                      darkMode ? 'border-slate-700 text-white' : 'border-slate-300 text-slate-900'
                    }`} 
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Max Marks</label>
                  <input 
                    type="number" 
                    value={maxMarks}
                    onChange={(e) => setMaxMarks(e.target.value)}
                    className={`w-full p-2.5 rounded-xl border bg-transparent outline-none focus:border-indigo-500 ${
                      darkMode ? 'border-slate-700 text-white' : 'border-slate-300 text-slate-900'
                    }`} 
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Passing Marks</label>
                  <input 
                    type="number" 
                    value={passingMarks}
                    onChange={(e) => setPassingMarks(e.target.value)}
                    className={`w-full p-2.5 rounded-xl border bg-transparent outline-none focus:border-indigo-500 ${
                      darkMode ? 'border-slate-700 text-white' : 'border-slate-300 text-slate-900'
                    }`} 
                  />
                </div>
              </div>

              <div className={`flex items-center justify-end gap-3 pt-4 border-t ${darkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                <button 
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                    darkMode ? 'bg-slate-800 hover:bg-slate-700 text-slate-300' : 'bg-slate-200 hover:bg-slate-300 text-slate-700'
                  }`}
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition cursor-pointer shadow-lg shadow-indigo-600/20"
                >
                  Save Examination
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}