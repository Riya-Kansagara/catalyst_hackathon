import React, { useState, useEffect } from "react";
import { 
  Sparkles, 
  GraduationCap, 
  Clock, 
  Calendar, 
  BookOpen, 
  Download, 
  Printer, 
  Plus, 
  ChevronRight, 
  Layout, 
  Bookmark, 
  ExternalLink, 
  Trash2, 
  TrendingUp, 
  Briefcase, 
  FileText, 
  HelpCircle, 
  Award,
  BookMarked,
  CheckCircle,
  Cpu,
  RefreshCw,
  Search
} from "lucide-react";
import { Syllabus, SyllabusWeek, TargetLevel, CourseFormat, WeekQuiz, LessonPlan, GradingRubric } from "./types";
import SyllabusGeneratorForm from "./components/SyllabusGeneratorForm";
import InteractiveQuiz from "./components/InteractiveQuiz";
import InteractiveLessonPlan from "./components/InteractiveLessonPlan";
import InteractiveRubric from "./components/InteractiveRubric";

export default function App() {
  const [syllabiHistory, setSyllabiHistory] = useState<Syllabus[]>([]);
  const [activeSyllabus, setActiveSyllabus] = useState<Syllabus | null>(null);
  const [activeWeekIndex, setActiveWeekIndex] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Tabs for the selected week's active content panel
  const [activeTab, setActiveTab] = useState<'overview' | 'project' | 'resources' | 'quiz' | 'lesson' | 'rubric'>('overview');

  // Loading states for supplemental AI features per week
  const [loadingQuiz, setLoadingQuiz] = useState(false);
  const [loadingLesson, setLoadingLesson] = useState(false);
  const [loadingRubric, setLoadingRubric] = useState(false);

  // Search query for curriculum history
  const [searchHistoryQuery, setSearchHistoryQuery] = useState("");

  // Load history from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem("dynamic_syllabus_history");
      if (stored) {
        const parsed = JSON.parse(stored) as Syllabus[];
        setSyllabiHistory(parsed);
        if (parsed.length > 0) {
          setActiveSyllabus(parsed[0]);
          setActiveWeekIndex(0);
        }
      }
    } catch (e) {
      console.error("Failed to parse syllabus history from localStorage", e);
    }
  }, []);

  // Save history helper
  const saveHistory = (updated: Syllabus[]) => {
    setSyllabiHistory(updated);
    try {
      localStorage.setItem("dynamic_syllabus_history", JSON.stringify(updated));
    } catch (e) {
      console.error("Failed to save syllabus history to localStorage", e);
    }
  };

  const handleGenerateSyllabus = async (params: {
    topic: string;
    level: TargetLevel;
    durationWeeks: number;
    weeklyEffort: string;
    format: CourseFormat;
    technologies: string[];
  }) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/generate-syllabus", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP error ${response.status}`);
      }

      const rawData = await response.json();
      
      const newSyllabus: Syllabus = {
        id: crypto.randomUUID(),
        topic: params.topic,
        level: params.level,
        durationWeeks: params.durationWeeks,
        weeklyEffort: params.weeklyEffort,
        format: params.format,
        technologies: params.technologies,
        overview: rawData.overview,
        targetAudienceText: rawData.targetAudienceText,
        industryConnectionText: rawData.industryConnectionText,
        weeks: rawData.weeks,
        createdAt: new Date().toLocaleString()
      };

      const updatedHistory = [newSyllabus, ...syllabiHistory];
      saveHistory(updatedHistory);
      setActiveSyllabus(newSyllabus);
      setActiveWeekIndex(0);
      setActiveTab('overview');
    } catch (err: any) {
      console.error(err);
      setError(err?.message || "An unexpected error occurred during curriculum generation. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteSyllabus = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = syllabiHistory.filter(s => s.id !== id);
    saveHistory(updated);
    if (activeSyllabus?.id === id) {
      setActiveSyllabus(updated.length > 0 ? updated[0] : null);
      setActiveWeekIndex(0);
    }
  };

  // Supplement generation triggers
  const fetchQuizForWeek = async () => {
    if (!activeSyllabus) return;
    const week = activeSyllabus.weeks[activeWeekIndex];
    if (week.quiz) return; // already loaded

    setLoadingQuiz(true);
    try {
      const res = await fetch("/api/generate-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          weekNumber: week.weekNumber,
          weekTitle: week.title,
          topics: week.topics,
          learningObjectives: week.learningObjectives
        })
      });

      if (!res.ok) throw new Error("Could not generate quiz from API.");
      const quizData = await res.json() as WeekQuiz;

      // Update in memory & history
      const updatedWeeks = [...activeSyllabus.weeks];
      updatedWeeks[activeWeekIndex] = {
        ...week,
        quiz: quizData
      };
      const updatedSyllabus = { ...activeSyllabus, weeks: updatedWeeks };
      setActiveSyllabus(updatedSyllabus);

      const updatedHistory = syllabiHistory.map(s => s.id === activeSyllabus.id ? updatedSyllabus : s);
      saveHistory(updatedHistory);
    } catch (err: any) {
      console.error(err);
      alert("Failed to generate quiz. Check console logs or server state.");
    } finally {
      setLoadingQuiz(false);
    }
  };

  const fetchLessonPlanForWeek = async () => {
    if (!activeSyllabus) return;
    const week = activeSyllabus.weeks[activeWeekIndex];
    if (week.lessonPlan) return; // already loaded

    setLoadingLesson(true);
    try {
      const res = await fetch("/api/generate-lesson-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          weekNumber: week.weekNumber,
          weekTitle: week.title,
          topics: week.topics,
          learningObjectives: week.learningObjectives
        })
      });

      if (!res.ok) throw new Error("Could not generate lesson plan from API.");
      const lessonPlanData = await res.json() as LessonPlan;

      // Update in memory & history
      const updatedWeeks = [...activeSyllabus.weeks];
      updatedWeeks[activeWeekIndex] = {
        ...week,
        lessonPlan: lessonPlanData
      };
      const updatedSyllabus = { ...activeSyllabus, weeks: updatedWeeks };
      setActiveSyllabus(updatedSyllabus);

      const updatedHistory = syllabiHistory.map(s => s.id === activeSyllabus.id ? updatedSyllabus : s);
      saveHistory(updatedHistory);
    } catch (err: any) {
      console.error(err);
      alert("Failed to generate lesson plan. Check console logs or server state.");
    } finally {
      setLoadingLesson(false);
    }
  };

  const fetchRubricForWeek = async () => {
    if (!activeSyllabus) return;
    const week = activeSyllabus.weeks[activeWeekIndex];
    if (week.gradingRubric) return; // already loaded

    setLoadingRubric(true);
    try {
      const res = await fetch("/api/generate-rubric", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          weekNumber: week.weekNumber,
          projectTitle: week.project.title,
          projectDescription: week.project.description,
          projectDeliverables: week.project.deliverables
        })
      });

      if (!res.ok) throw new Error("Could not generate grading rubric.");
      const rubricData = await res.json() as GradingRubric;

      // Update in memory & history
      const updatedWeeks = [...activeSyllabus.weeks];
      updatedWeeks[activeWeekIndex] = {
        ...week,
        gradingRubric: rubricData
      };
      const updatedSyllabus = { ...activeSyllabus, weeks: updatedWeeks };
      setActiveSyllabus(updatedSyllabus);

      const updatedHistory = syllabiHistory.map(s => s.id === activeSyllabus.id ? updatedSyllabus : s);
      saveHistory(updatedHistory);
    } catch (err: any) {
      console.error(err);
      alert("Failed to generate grading rubric.");
    } finally {
      setLoadingRubric(false);
    }
  };

  // Export current syllabus
  const handleExportJSON = () => {
    if (!activeSyllabus) return;
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(activeSyllabus, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `Syllabus-${activeSyllabus.topic.replace(/\s+/g, '-')}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Dynamic Syllabus markup export (Educators love Markdown)
  const handleExportMarkdown = () => {
    if (!activeSyllabus) return;
    let md = `# Curriculum: ${activeSyllabus.topic}\n\n`;
    md += `**Target Level**: ${activeSyllabus.level} | **Duration**: ${activeSyllabus.durationWeeks} Weeks\n`;
    md += `**Weekly Effort**: ${activeSyllabus.weeklyEffort} | **Instructional Blueprint**: ${activeSyllabus.format}\n\n`;
    md += `## Course Overview\n${activeSyllabus.overview}\n\n`;
    md += `## Target Audience\n${activeSyllabus.targetAudienceText}\n\n`;
    md += `## Industry Connection\n${activeSyllabus.industryConnectionText}\n\n`;
    md += `## Week-by-Week Syllabus\n\n`;

    activeSyllabus.weeks.forEach(w => {
      md += `### Week ${w.weekNumber}: ${w.title}\n`;
      md += `> **Focus**: ${w.focus}\n\n`;
      md += `#### Learning Objectives\n`;
      w.learningObjectives.forEach(o => md += `- ${o}\n`);
      md += `\n#### Weekly Project: ${w.project.title}\n`;
      md += `${w.project.description}\n\n`;
      md += `**Deliverables**:\n`;
      w.project.deliverables.forEach(d => md += `- ${d}\n`);
      md += `\n#### Recommended Resources\n`;
      w.resources.forEach(r => md += `- **${r.title}** (${r.type}): ${r.description}\n`);
      md += `\n---\n\n`;
    });

    const dataStr = "data:text/markdown;charset=utf-8," + encodeURIComponent(md);
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `Syllabus-${activeSyllabus.topic.replace(/\s+/g, '-')}.md`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handlePrint = () => {
    window.print();
  };

  const currentWeek = activeSyllabus?.weeks[activeWeekIndex];

  // History filtering
  const filteredHistory = syllabiHistory.filter(s => 
    s.topic.toLowerCase().includes(searchHistoryQuery.toLowerCase()) ||
    s.overview.toLowerCase().includes(searchHistoryQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 selection:bg-emerald-100 selection:text-emerald-900 antialiased font-sans">
      
      {/* Printable Area Styles */}
      <style>{`
        @media print {
          body {
            background: white !important;
            color: black !important;
          }
          nav, aside, button, .no-print {
            display: none !important;
          }
          .print-area {
            display: block !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            border: none !important;
            box-shadow: none !important;
          }
          .print-page-break {
            page-break-after: always;
          }
        }
      `}</style>

      {/* Top Banner Navigation */}
      <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200 px-6 py-4 flex items-center justify-between no-print">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center shadow-md shadow-emerald-500/10">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-base font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
              Dynamic Syllabus Generator
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                Hackathon Edition
              </span>
            </h1>
            <p className="text-xs text-slate-500">
              Generate elite, industry-aligned university curriculums using Gemini 3.5
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {activeSyllabus && (
            <div className="flex items-center gap-2">
              <button
                onClick={handlePrint}
                title="Print curriculum format"
                className="p-2.5 hover:bg-slate-100 rounded-xl text-slate-600 hover:text-slate-900 border border-slate-200 bg-white transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-semibold"
              >
                <Printer className="w-4 h-4" />
                <span>Print</span>
              </button>
              <button
                onClick={handleExportMarkdown}
                title="Export as Markdown"
                className="p-2.5 hover:bg-slate-100 rounded-xl text-slate-600 hover:text-slate-900 border border-slate-200 bg-white transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-semibold"
              >
                <FileText className="w-4 h-4 text-emerald-600" />
                <span>Export MD</span>
              </button>
              <button
                onClick={handleExportJSON}
                title="Download raw JSON schema"
                className="p-2.5 hover:bg-slate-100 rounded-xl text-slate-600 hover:text-slate-900 border border-slate-200 bg-white transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-semibold"
              >
                <Download className="w-4 h-4 text-teal-600" />
                <span>Export JSON</span>
              </button>
            </div>
          )}

          {activeSyllabus && (
            <button
              onClick={() => {
                setActiveSyllabus(null);
                setActiveWeekIndex(0);
              }}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-xs transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Create New</span>
            </button>
          )}
        </div>
      </nav>

      {/* Main Workspace Frame */}
      <div className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 print-area">
        
        {/* Left Hand Sidebar / History Navigation (Hidden during configuration screen unless requested) */}
        <aside className="lg:col-span-3 space-y-6 no-print">
          {/* Saved Curriculums Drawer */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Bookmark className="w-3.5 h-3.5 text-emerald-500" />
                Curriculum Ledger ({syllabiHistory.length})
              </h3>
              {syllabiHistory.length > 0 && (
                <button
                  onClick={() => {
                    if (confirm("Are you sure you want to clear your local curriculum storage?")) {
                      saveHistory([]);
                      setActiveSyllabus(null);
                      setActiveWeekIndex(0);
                    }
                  }}
                  className="text-[10px] text-rose-500 hover:underline font-semibold"
                >
                  Clear All
                </button>
              )}
            </div>

            {/* Quick search in history */}
            {syllabiHistory.length > 1 && (
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Filter saved courses..."
                  value={searchHistoryQuery}
                  onChange={(e) => setSearchHistoryQuery(e.target.value)}
                  className="w-full text-xs pl-8 pr-3 py-1.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500"
                />
              </div>
            )}

            {filteredHistory.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-2 text-center">
                {searchHistoryQuery ? "No matching saved curricula" : "No saved programs yet"}
              </p>
            ) : (
              <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1">
                {filteredHistory.map((syll) => {
                  const isActive = activeSyllabus?.id === syll.id;
                  return (
                    <div
                      key={syll.id}
                      onClick={() => {
                        setActiveSyllabus(syll);
                        setActiveWeekIndex(0);
                        setActiveTab('overview');
                      }}
                      className={`group w-full text-left p-3 rounded-xl border text-xs transition-all cursor-pointer flex flex-col gap-1.5 ${
                        isActive
                          ? "border-emerald-500 bg-emerald-50/20 shadow-sm"
                          : "border-slate-100 hover:border-slate-300 hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex justify-between items-start gap-1">
                        <span className="font-bold text-slate-800 line-clamp-2 group-hover:text-emerald-700 transition-colors">
                          {syll.topic}
                        </span>
                        <button
                          onClick={(e) => handleDeleteSyllabus(syll.id, e)}
                          className="opacity-0 group-hover:opacity-100 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded p-1 transition-all shrink-0"
                          title="Delete syllabus"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-medium">
                        <span className="bg-slate-100 px-1.5 py-0.5 rounded uppercase font-bold text-slate-500">
                          {syll.level}
                        </span>
                        <span>•</span>
                        <span>{syll.durationWeeks} wks</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Prompt Guidelines Card */}
          <div className="bg-slate-900 text-slate-100 rounded-2xl p-5 space-y-3 relative overflow-hidden">
            <div className="absolute right-0 bottom-0 translate-x-4 translate-y-4 opacity-10">
              <Cpu className="w-32 h-32" />
            </div>
            <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-widest flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5" />
              Industry Standard Tuning
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              Every curriculum generated connects to current 2026 industrial requirements. 
              The generator targets hands-on skills, practical projects, and highly authoritative modern training material references.
            </p>
            <div className="text-[10px] text-slate-400 border-t border-slate-800 pt-3 space-y-1">
              <p>✓ Week-by-Week Breakdown</p>
              <p>✓ 120-Min Interactive Lesson Plans</p>
              <p>✓ Project Rubrics & Grading Standard</p>
              <p>✓ AI Conceptual Comprehension Quizzes</p>
            </div>
          </div>
        </aside>

        {/* Central Workspace Canvas */}
        <main className="lg:col-span-9 space-y-8 print-area">
          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 text-sm rounded-2xl p-4 flex gap-3 items-start no-print">
              <Trash2 className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <span className="font-bold">Generation Stopped</span>
                <p className="text-xs text-rose-700 leading-relaxed">{error}</p>
              </div>
            </div>
          )}

          {/* Configure Screen */}
          {!activeSyllabus ? (
            <div className="space-y-6 no-print">
              <div className="text-center space-y-2 py-6">
                <h2 className="text-3xl font-black text-slate-900 tracking-tight">
                  Design Your Course Masterplan
                </h2>
                <p className="text-sm text-slate-500 max-w-lg mx-auto leading-relaxed">
                  Generate professional, comprehensive week-by-week syllabi with custom assessments, exercises, and lesson timelines tailored to modern tools.
                </p>
              </div>

              <SyllabusGeneratorForm 
                onGenerate={handleGenerateSyllabus} 
                isLoading={isLoading} 
              />
            </div>
          ) : (
            // Active Curriculum Workspace
            <div className="space-y-8">
              
              {/* Primary Header details (Printable) */}
              <div className="bg-white border border-slate-200 rounded-3xl p-8 space-y-6 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/5 rounded-full blur-3xl -translate-y-12 translate-x-12" />
                
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-2 no-print">
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 uppercase tracking-wider">
                      {activeSyllabus.level} level
                    </span>
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-100 text-slate-700 uppercase tracking-wider">
                      {activeSyllabus.format} style
                    </span>
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {activeSyllabus.weeklyEffort}
                    </span>
                  </div>

                  <h2 className="text-2xl lg:text-3xl font-extrabold text-slate-900 tracking-tight">
                    {activeSyllabus.topic}
                  </h2>

                  <p className="text-sm text-slate-600 leading-relaxed max-w-4xl">
                    {activeSyllabus.overview}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-slate-100">
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                      <BookOpen className="w-4 h-4 text-slate-400" />
                      Audience Prerequisites
                    </h4>
                    <p className="text-xs text-slate-600 leading-relaxed bg-slate-50/50 p-3.5 rounded-xl border border-slate-100">
                      {activeSyllabus.targetAudienceText}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Briefcase className="w-4 h-4 text-emerald-500" />
                      Workforce & Industry Context
                    </h4>
                    <p className="text-xs text-slate-600 leading-relaxed bg-slate-50/50 p-3.5 rounded-xl border border-slate-100">
                      {activeSyllabus.industryConnectionText}
                    </p>
                  </div>
                </div>

                {activeSyllabus.technologies.length > 0 && (
                  <div className="pt-4 flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-1">Tuned For:</span>
                    {activeSyllabus.technologies.map((tech) => (
                      <span key={tech} className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 border border-slate-200">
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Weekly Navigation and Week Interactive Workbench */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                
                {/* Weekly Selector Bar */}
                <div className="md:col-span-4 bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm divide-y divide-slate-100 no-print">
                  <div className="p-4 bg-slate-50 border-b border-slate-100">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                      Curriculum Timeline
                    </span>
                  </div>
                  <div className="max-h-[500px] overflow-y-auto divide-y divide-slate-100">
                    {activeSyllabus.weeks.map((week, index) => {
                      const isActive = activeWeekIndex === index;
                      return (
                        <button
                          key={week.weekNumber}
                          onClick={() => {
                            setActiveWeekIndex(index);
                            // default to overview on week swap unless they are exploring supplements
                            if (activeTab === 'quiz' && !week.quiz) {
                              setActiveTab('overview');
                            }
                            if (activeTab === 'lesson' && !week.lessonPlan) {
                              setActiveTab('overview');
                            }
                            if (activeTab === 'rubric' && !week.gradingRubric) {
                              setActiveTab('overview');
                            }
                          }}
                          className={`w-full text-left p-4 hover:bg-slate-50 transition-colors flex gap-3 relative cursor-pointer ${
                            isActive ? "bg-emerald-50/10" : ""
                          }`}
                        >
                          {isActive && (
                            <div className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-600" />
                          )}
                          <div className={`w-8 h-8 rounded-lg font-black text-xs shrink-0 flex items-center justify-center ${
                            isActive 
                              ? "bg-emerald-600 text-white shadow-sm" 
                              : "bg-slate-100 text-slate-600"
                          }`}>
                            W{week.weekNumber}
                          </div>
                          <div className="space-y-1">
                            <h4 className={`text-xs font-bold ${isActive ? "text-emerald-700" : "text-slate-800"}`}>
                              {week.title}
                            </h4>
                            <p className="text-[10px] text-slate-400 line-clamp-1">
                              {week.focus}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Week Interactive Workspace Content Panel */}
                <div className="md:col-span-8 space-y-6">
                  {currentWeek && (
                    <div className="space-y-6">
                      
                      {/* Interactive Workspace Navigation Tabs */}
                      <div className="flex bg-white p-1 border border-slate-200 rounded-xl shadow-sm no-print overflow-x-auto shrink-0">
                        <button
                          onClick={() => setActiveTab('overview')}
                          className={`flex-1 min-w-[80px] py-2 text-xs font-bold rounded-lg transition-all text-center cursor-pointer ${
                            activeTab === 'overview'
                              ? "bg-slate-900 text-white"
                              : "text-slate-500 hover:text-slate-800"
                          }`}
                        >
                          Overview
                        </button>
                        <button
                          onClick={() => setActiveTab('project')}
                          className={`flex-1 min-w-[80px] py-2 text-xs font-bold rounded-lg transition-all text-center cursor-pointer ${
                            activeTab === 'project'
                              ? "bg-slate-900 text-white"
                              : "text-slate-500 hover:text-slate-800"
                          }`}
                        >
                          Project Lab
                        </button>
                        <button
                          onClick={() => {
                            setActiveTab('quiz');
                            if (!currentWeek.quiz) fetchQuizForWeek();
                          }}
                          className={`flex-1 min-w-[80px] py-2 text-xs font-bold rounded-lg transition-all text-center cursor-pointer flex items-center justify-center gap-1 ${
                            activeTab === 'quiz'
                              ? "bg-slate-900 text-white"
                              : "text-slate-500 hover:text-slate-800"
                          }`}
                        >
                          Weekly Quiz
                          {currentWeek.quiz && (
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                          )}
                        </button>
                        <button
                          onClick={() => {
                            setActiveTab('lesson');
                            if (!currentWeek.lessonPlan) fetchLessonPlanForWeek();
                          }}
                          className={`flex-1 min-w-[80px] py-2 text-xs font-bold rounded-lg transition-all text-center cursor-pointer flex items-center justify-center gap-1 ${
                            activeTab === 'lesson'
                              ? "bg-slate-900 text-white"
                              : "text-slate-500 hover:text-slate-800"
                          }`}
                        >
                          Lesson Plan
                          {currentWeek.lessonPlan && (
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                          )}
                        </button>
                        <button
                          onClick={() => {
                            setActiveTab('rubric');
                            if (!currentWeek.gradingRubric) fetchRubricForWeek();
                          }}
                          className={`flex-1 min-w-[80px] py-2 text-xs font-bold rounded-lg transition-all text-center cursor-pointer flex items-center justify-center gap-1 ${
                            activeTab === 'rubric'
                              ? "bg-slate-900 text-white"
                              : "text-slate-500 hover:text-slate-800"
                          }`}
                        >
                          Rubric
                          {currentWeek.gradingRubric && (
                            <span className="w-1.5 h-1.5 rounded-full bg-purple-500 shrink-0" />
                          )}
                        </button>
                      </div>

                      {/* Content Panels */}
                      {activeTab === 'overview' && (
                        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
                          <div>
                            <span className="text-[10px] font-black tracking-widest text-emerald-600 uppercase">
                              Core Curriculum • Week {currentWeek.weekNumber}
                            </span>
                            <h3 className="text-xl font-extrabold text-slate-800 mt-1">
                              {currentWeek.title}
                            </h3>
                            <p className="text-xs text-slate-500 mt-1 italic font-medium">
                              "{currentWeek.focus}"
                            </p>
                          </div>

                          {/* Learning Objectives */}
                          <div className="space-y-2">
                            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                              Learning Objectives
                            </h4>
                            <div className="grid grid-cols-1 gap-2.5">
                              {currentWeek.learningObjectives.map((obj, oIdx) => (
                                <div key={oIdx} className="flex gap-2.5 items-start bg-slate-50/50 p-3 rounded-xl border border-slate-100/50">
                                  <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                                  <span className="text-xs text-slate-600 font-medium leading-relaxed">
                                    {obj}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Weekly topics list */}
                          <div className="space-y-2">
                            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                              Lecture & Discussion Milestones
                            </h4>
                            <div className="flex flex-wrap gap-2">
                              {currentWeek.topics.map((t, idx) => (
                                <span key={idx} className="text-xs font-semibold px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700">
                                  {t}
                                </span>
                              ))}
                            </div>
                          </div>

                          {/* Resources list */}
                          <div className="space-y-3 pt-2">
                            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                              Recommended Reading & Study Guides
                            </h4>
                            <div className="grid grid-cols-1 gap-3">
                              {currentWeek.resources.map((res, rIdx) => (
                                <div key={rIdx} className="bg-slate-50/50 border border-slate-100 p-4 rounded-xl flex justify-between gap-4 items-start">
                                  <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-600 uppercase">
                                        {res.type}
                                      </span>
                                      <h5 className="text-xs font-bold text-slate-800">
                                        {res.title}
                                      </h5>
                                    </div>
                                    <p className="text-xs text-slate-500 leading-relaxed">
                                      {res.description}
                                    </p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Industry alignment footer details */}
                          <div className="bg-emerald-50/30 border border-emerald-100/50 rounded-xl p-4 space-y-2">
                            <h4 className="text-[10px] font-black tracking-wider text-emerald-700 uppercase">
                              Workplace Alignment Focus
                            </h4>
                            <p className="text-xs text-slate-700 leading-relaxed font-medium">
                              {currentWeek.industryAlignment}
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Project Lab Panel */}
                      {activeTab === 'project' && (
                        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
                          <div>
                            <span className="text-[10px] font-black tracking-widest text-slate-400 uppercase">
                              Applied Lab • Week {currentWeek.weekNumber}
                            </span>
                            <h3 className="text-xl font-extrabold text-slate-800 mt-1">
                              {currentWeek.project.title}
                            </h3>
                          </div>

                          <div className="space-y-2">
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Project Instructions & Brief</span>
                            <p className="text-xs text-slate-600 leading-relaxed bg-slate-50/50 p-4 rounded-xl border border-slate-100">
                              {currentWeek.project.description}
                            </p>
                          </div>

                          <div className="space-y-3">
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Student Deliverables</span>
                            <div className="grid grid-cols-1 gap-2">
                              {currentWeek.project.deliverables.map((del, dIdx) => (
                                <div key={dIdx} className="flex gap-2.5 items-center p-3 rounded-lg border border-indigo-100/50 bg-indigo-50/10 text-xs text-indigo-900 font-medium">
                                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0" />
                                  <span>{del}</span>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-4">
                            <p className="text-xs text-slate-400 max-w-sm">
                              Need a scoring sheet or clear assignment criteria? Generate an automated grading rubric.
                            </p>
                            <button
                              onClick={() => {
                                setActiveTab('rubric');
                                if (!currentWeek.gradingRubric) fetchRubricForWeek();
                              }}
                              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shrink-0 transition-all cursor-pointer"
                            >
                              See Grading Rubric
                            </button>
                          </div>
                        </div>
                      )}

                      {/* AI Quiz Panel */}
                      {activeTab === 'quiz' && (
                        <div>
                          {loadingQuiz ? (
                            <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-4 shadow-sm">
                              <div className="animate-spin w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full mx-auto" />
                              <div className="space-y-1">
                                <h4 className="text-sm font-bold text-slate-800">Drafting Interactive Quiz questions...</h4>
                                <p className="text-xs text-slate-400">Gemini is synthesizing high-fidelity challenging questions on Week {currentWeek.weekNumber}'s topics</p>
                              </div>
                            </div>
                          ) : currentWeek.quiz ? (
                            <InteractiveQuiz 
                              quiz={currentWeek.quiz} 
                              onRestart={fetchQuizForWeek} 
                            />
                          ) : (
                            <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-4 shadow-sm">
                              <p className="text-sm text-slate-500">Failed to load or generate quiz questions.</p>
                              <button onClick={fetchQuizForWeek} className="px-4 py-2 bg-emerald-600 text-white text-xs font-bold rounded-lg">
                                Try Again
                              </button>
                            </div>
                          )}
                        </div>
                      )}

                      {/* AI Lesson Plan Panel */}
                      {activeTab === 'lesson' && (
                        <div>
                          {loadingLesson ? (
                            <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-4 shadow-sm">
                              <div className="animate-spin w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full mx-auto" />
                              <div className="space-y-1">
                                <h4 className="text-sm font-bold text-slate-800">Creating 120-minute classroom lecture timeline...</h4>
                                <p className="text-xs text-slate-400">Gemini is mapping out lecture topics, group exercises, activities, and timings</p>
                              </div>
                            </div>
                          ) : currentWeek.lessonPlan ? (
                            <InteractiveLessonPlan lessonPlan={currentWeek.lessonPlan} />
                          ) : (
                            <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-4 shadow-sm">
                              <p className="text-sm text-slate-500">Failed to generate class discussion guide.</p>
                              <button onClick={fetchLessonPlanForWeek} className="px-4 py-2 bg-emerald-600 text-white text-xs font-bold rounded-lg">
                                Try Again
                              </button>
                            </div>
                          )}
                        </div>
                      )}

                      {/* AI Grading Rubric Panel */}
                      {activeTab === 'rubric' && (
                        <div>
                          {loadingRubric ? (
                            <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-4 shadow-sm">
                              <div className="animate-spin w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full mx-auto" />
                              <div className="space-y-1">
                                <h4 className="text-sm font-bold text-slate-800">Structuring assignment assessment rubric...</h4>
                                <p className="text-xs text-slate-400">Gemini is creating quality thresholds for the Week {currentWeek.weekNumber} practical deliverables</p>
                              </div>
                            </div>
                          ) : currentWeek.gradingRubric ? (
                            <InteractiveRubric rubric={currentWeek.gradingRubric} />
                          ) : (
                            <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-4 shadow-sm">
                              <p className="text-sm text-slate-500">Failed to load grading rubrics.</p>
                              <button onClick={fetchRubricForWeek} className="px-4 py-2 bg-emerald-600 text-white text-xs font-bold rounded-lg">
                                Try Again
                              </button>
                            </div>
                          )}
                        </div>
                      )}

                    </div>
                  )}
                </div>

              </div>

              {/* PRINT ONLY VIEW - Complete comprehensive static render for seamless print layout */}
              <div className="hidden print-area border-t border-slate-200 pt-8 mt-12 space-y-8">
                <div className="text-center pb-6">
                  <h1 className="text-2xl font-bold">{activeSyllabus.topic}</h1>
                  <p className="text-xs text-slate-500">Full Academic & Industry Curriculum</p>
                </div>

                {activeSyllabus.weeks.map((week) => (
                  <div key={week.weekNumber} className="print-page-break space-y-4 border-b border-slate-100 pb-8 last:border-b-0">
                    <h3 className="text-lg font-bold">Week {week.weekNumber}: {week.title}</h3>
                    <p className="text-xs italic text-slate-600">"{week.focus}"</p>
                    
                    <div>
                      <h4 className="text-xs font-bold text-slate-700">Learning Objectives:</h4>
                      <ul className="list-disc list-inside text-xs text-slate-600 pl-2">
                        {week.learningObjectives.map((obj, i) => (
                          <li key={i}>{obj}</li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="text-xs font-bold text-slate-700">Topics & Concepts:</h4>
                      <p className="text-xs text-slate-600">{week.topics.join(", ")}</p>
                    </div>

                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                      <h4 className="text-xs font-bold text-slate-800">Weekly Project: {week.project.title}</h4>
                      <p className="text-xs text-slate-600 mt-1">{week.project.description}</p>
                      <p className="text-xs font-bold mt-2">Required Deliverables: {week.project.deliverables.join(", ")}</p>
                    </div>

                    {week.lessonPlan && (
                      <div className="pt-4 border-t border-slate-100">
                        <h4 className="text-xs font-bold text-slate-800">Class Lecture Timeline (120 Mins):</h4>
                        {week.lessonPlan.sections.map((sec, sIdx) => (
                          <div key={sIdx} className="text-[11px] text-slate-600 mt-1.5 pl-2">
                            <strong>{sec.title} ({sec.durationMinutes}m):</strong> {sec.talkingPoints.join("; ")}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>

            </div>
          )}

        </main>

      </div>

    </div>
  );
}
