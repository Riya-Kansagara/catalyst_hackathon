import React, { useState } from "react";
import { Sparkles, GraduationCap, Clock, Calendar, Code, Laptop, BookOpen, Layers } from "lucide-react";
import { TargetLevel, CourseFormat } from "../types";

interface SyllabusGeneratorFormProps {
  onGenerate: (params: {
    topic: string;
    level: TargetLevel;
    durationWeeks: number;
    weeklyEffort: string;
    format: CourseFormat;
    technologies: string[];
  }) => void;
  isLoading: boolean;
}

const PRESETS = [
  {
    topic: "Full-Stack Web Engineering",
    level: "intermediate" as TargetLevel,
    durationWeeks: 8,
    weeklyEffort: "10+ hours/week",
    format: "project" as CourseFormat,
    technologies: ["React 19", "Next.js", "Express", "PostgreSQL", "Tailwind CSS"],
    icon: Laptop,
    badge: "Most Popular"
  },
  {
    topic: "Generative AI Application Engineering",
    level: "advanced" as TargetLevel,
    durationWeeks: 6,
    weeklyEffort: "5-8 hours/week",
    format: "bootcamp" as CourseFormat,
    technologies: ["Gemini API", "TypeScript", "LangChain", "Vector Databases", "Prompt Ops"],
    icon: Sparkles,
    badge: "State of the Art"
  },
  {
    topic: "Modern UI/UX Product Design Foundations",
    level: "beginner" as TargetLevel,
    durationWeeks: 4,
    weeklyEffort: "2-4 hours/week",
    format: "balanced" as CourseFormat,
    technologies: ["Figma", "Design Systems", "Prototyping", "User Research", "Usability Testing"],
    icon: Layers,
    badge: "Design Core"
  },
  {
    topic: "Cloud-Native Infrastructure & DevOps",
    level: "intermediate" as TargetLevel,
    durationWeeks: 12,
    weeklyEffort: "10+ hours/week",
    format: "theoretical" as CourseFormat,
    technologies: ["Docker", "Kubernetes", "AWS", "GitHub Actions", "Terraform"],
    icon: Code,
    badge: "Enterprise"
  }
];

export default function SyllabusGeneratorForm({ onGenerate, isLoading }: SyllabusGeneratorFormProps) {
  const [topic, setTopic] = useState("");
  const [level, setLevel] = useState<TargetLevel>("intermediate");
  const [durationWeeks, setDurationWeeks] = useState(8);
  const [weeklyEffort, setWeeklyEffort] = useState("5-8 hours/week");
  const [format, setFormat] = useState<CourseFormat>("balanced");
  const [techInput, setTechInput] = useState("");
  const [technologies, setTechnologies] = useState<string[]>([]);

  const handleAddTech = () => {
    const trimmed = techInput.trim();
    if (trimmed && !technologies.includes(trimmed)) {
      setTechnologies([...technologies, trimmed]);
      setTechInput("");
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTech();
    }
  };

  const handleRemoveTech = (index: number) => {
    setTechnologies(technologies.filter((_, i) => i !== index));
  };

  const handleApplyPreset = (preset: typeof PRESETS[0]) => {
    setTopic(preset.topic);
    setLevel(preset.level);
    setDurationWeeks(preset.durationWeeks);
    setWeeklyEffort(preset.weeklyEffort);
    setFormat(preset.format);
    setTechnologies(preset.technologies);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;
    
    // Add current tech input if not empty
    let finalTechs = [...technologies];
    if (techInput.trim() && !finalTechs.includes(techInput.trim())) {
      finalTechs.push(techInput.trim());
    }

    onGenerate({
      topic: topic.trim(),
      level,
      durationWeeks,
      weeklyEffort,
      format,
      technologies: finalTechs
    });
  };

  return (
    <div className="space-y-10">
      {/* Introduction / Quick Suggestions */}
      <div className="bg-slate-50/50 dark:bg-slate-900/20 border border-slate-100 p-6 rounded-2xl">
        <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-2">
          <GraduationCap className="w-4 h-4 text-emerald-500" />
          Speed-Dial Presets (Try These High-Impact Curriculums)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {PRESETS.map((preset) => {
            const IconComponent = preset.icon;
            return (
              <button
                key={preset.topic}
                type="button"
                onClick={() => handleApplyPreset(preset)}
                className="text-left bg-white border border-slate-200 hover:border-emerald-500/50 hover:shadow-md transition-all rounded-xl p-4 flex gap-4 group cursor-pointer"
              >
                <div className="w-10 h-10 rounded-lg bg-slate-50 text-slate-600 group-hover:bg-emerald-50 group-hover:text-emerald-600 flex items-center justify-center transition-colors shrink-0">
                  <IconComponent className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 uppercase">
                      {preset.badge}
                    </span>
                    <span className="text-xs text-slate-400">
                      {preset.durationWeeks} Weeks
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-800 group-hover:text-emerald-600 transition-colors">
                    {preset.topic}
                  </h4>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-1">
                    Emphasizes: {preset.technologies.join(", ")}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Form */}
      <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm space-y-8">
        <div className="space-y-2 border-b border-slate-100 pb-5">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-emerald-500" />
            Configure Course Parameters
          </h2>
          <p className="text-xs text-slate-500">
            Tell the AI about your course vision. It will craft an optimal week-by-week program tuned to global job markets and industry requirements.
          </p>
        </div>

        <div className="space-y-6">
          {/* Topic Input */}
          <div className="space-y-2">
            <label htmlFor="topic-input" className="block text-sm font-semibold text-slate-700">
              Broad Course Topic or Field
            </label>
            <input
              id="topic-input"
              type="text"
              required
              placeholder="e.g., Intro to Quantum Computing, Advanced React Frameworks, Financial Modeling with Excel"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 placeholder-slate-400 font-medium transition-colors"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Level Selector */}
            <div className="space-y-2">
              <label htmlFor="level-select" className="block text-sm font-semibold text-slate-700 flex items-center gap-1.5">
                <GraduationCap className="w-4 h-4 text-slate-400" />
                Target Audience Level
              </label>
              <select
                id="level-select"
                value={level}
                onChange={(e) => setLevel(e.target.value as TargetLevel)}
                className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 font-medium transition-colors"
              >
                <option value="beginner">Beginner (No prerequisites assumed)</option>
                <option value="intermediate">Intermediate (Basic principles required)</option>
                <option value="advanced">Advanced (Deep technical fluency required)</option>
              </select>
            </div>

            {/* Duration Weeks */}
            <div className="space-y-2">
              <label htmlFor="duration-weeks" className="block text-sm font-semibold text-slate-700 flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-slate-400" />
                Course Duration (Weeks)
              </label>
              <div className="flex items-center gap-4">
                <input
                  id="duration-weeks"
                  type="range"
                  min="4"
                  max="16"
                  step="2"
                  value={durationWeeks}
                  onChange={(e) => setDurationWeeks(parseInt(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer h-2 bg-slate-100 rounded-lg"
                />
                <span className="text-sm font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-lg border border-emerald-100 shrink-0">
                  {durationWeeks} Weeks
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Weekly Effort */}
            <div className="space-y-2">
              <label htmlFor="weekly-effort" className="block text-sm font-semibold text-slate-700 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-slate-400" />
                Suggested Weekly Effort
              </label>
              <select
                id="weekly-effort"
                value={weeklyEffort}
                onChange={(e) => setWeeklyEffort(e.target.value)}
                className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 font-medium transition-colors"
              >
                <option value="2-4 hours/week">2-4 Hours / Week (Light / Flexible)</option>
                <option value="5-8 hours/week">5-8 Hours / Week (Moderate Part-Time)</option>
                <option value="10+ hours/week">10+ Hours / Week (Immersive / Active Study)</option>
              </select>
            </div>

            {/* Course Format */}
            <div className="space-y-2">
              <label htmlFor="course-format" className="block text-sm font-semibold text-slate-700 flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-slate-400" />
                Instructional Blueprint Style
              </label>
              <select
                id="course-format"
                value={format}
                onChange={(e) => setFormat(e.target.value as CourseFormat)}
                className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 font-medium transition-colors"
              >
                <option value="balanced">Balanced (Theories and application combined)</option>
                <option value="project">Project-Driven (Build practical systems every week)</option>
                <option value="theoretical">Academic Focus (Comprehensive conceptual frameworks)</option>
                <option value="bootcamp">Accelerated Bootcamp (High intensity, workplace simulation)</option>
              </select>
            </div>
          </div>

          {/* Technologies Emphasis */}
          <div className="space-y-3">
            <label htmlFor="tech-input" className="block text-sm font-semibold text-slate-700">
              Specific Technologies, Tools, or Frameworks to Highlight
            </label>
            <div className="flex gap-2">
              <input
                id="tech-input"
                type="text"
                placeholder="e.g., PyTorch, Figma, WebGL, Tailwind, Git, Docker"
                value={techInput}
                onChange={(e) => setTechInput(e.target.value)}
                onKeyDown={handleKeyPress}
                className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 font-medium transition-colors"
              />
              <button
                type="button"
                onClick={handleAddTech}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-colors shrink-0"
              >
                Add Tag
              </button>
            </div>
            
            {/* Tags rendering */}
            {technologies.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-2">
                {technologies.map((tech, index) => (
                  <span
                    key={`${tech}-${index}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-100 text-emerald-700"
                  >
                    {tech}
                    <button
                      type="button"
                      onClick={() => handleRemoveTech(index)}
                      className="hover:bg-emerald-100 rounded-full p-0.5 w-4 h-4 flex items-center justify-center font-bold text-emerald-800"
                    >
                      &times;
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Action Button */}
        <button
          type="submit"
          disabled={isLoading || !topic.trim()}
          className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl shadow-lg shadow-emerald-600/10 hover:shadow-emerald-600/20 transition-all flex items-center justify-center gap-3 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <>
              <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>Crafting Custom Curriculum with Gemini AI...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              <span>Generate Curriculum & Industry-Alignment Plan</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
