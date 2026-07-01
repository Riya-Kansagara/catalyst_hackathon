import React from "react";
import { Clock, BookOpen, Presentation, Users, MessageSquare } from "lucide-react";
import { LessonPlan } from "../types";

interface InteractiveLessonPlanProps {
  lessonPlan: LessonPlan;
}

export default function InteractiveLessonPlan({ lessonPlan }: InteractiveLessonPlanProps) {
  // Return icon based on title keywords
  const getSectionIcon = (title: string) => {
    const t = title.toLowerCase();
    if (t.includes("warm") || t.includes("intro") || t.includes("start")) return Presentation;
    if (t.includes("concept") || t.includes("core") || t.includes("theory")) return BookOpen;
    if (t.includes("activity") || t.includes("group") || t.includes("lab")) return Users;
    return MessageSquare;
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
      <div className="border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2 text-slate-500 mb-1">
          <Clock className="w-4 h-4 text-amber-500" />
          <span className="text-xs font-bold uppercase tracking-wider">
            Week {lessonPlan.weekNumber} Lecture & Classroom Agenda
          </span>
        </div>
        <h3 className="text-lg font-bold text-slate-900">{lessonPlan.title}</h3>
        <p className="text-xs text-slate-500 mt-1 leading-relaxed">{lessonPlan.overview}</p>
      </div>

      <div className="space-y-4">
        {lessonPlan.sections.map((section, index) => {
          const Icon = getSectionIcon(section.title);
          return (
            <div key={index} className="flex gap-4 border-l-2 border-slate-100 pl-4 relative pb-2 last:pb-0">
              {/* Bullet point indicator */}
              <div className="absolute -left-[9px] top-1.5 w-4 h-4 rounded-full bg-slate-100 border-2 border-slate-200 flex items-center justify-center">
                <span className="text-[9px] font-bold text-slate-500">{index + 1}</span>
              </div>

              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                    <Icon className="w-4 h-4 text-slate-500 shrink-0" />
                    {section.title}
                  </h4>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-amber-50 text-amber-700 border border-amber-100 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    {section.durationMinutes} mins
                  </span>
                </div>

                {/* Talking points */}
                <div className="bg-slate-50/50 border border-slate-100 rounded-xl p-3 space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Key Talking Points & Analogies</span>
                  <ul className="list-disc list-inside space-y-1 text-xs text-slate-600">
                    {section.talkingPoints.map((point, pIdx) => (
                      <li key={pIdx} className="leading-relaxed pl-1">{point}</li>
                    ))}
                  </ul>
                </div>

                {/* Optional interactive activity */}
                {section.activity && (
                  <div className="bg-emerald-50/30 border border-emerald-100/50 rounded-xl p-3 space-y-1">
                    <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider">Suggested Classroom Activity</span>
                    <p className="text-xs text-slate-700 leading-relaxed font-medium">
                      {section.activity}
                    </p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
