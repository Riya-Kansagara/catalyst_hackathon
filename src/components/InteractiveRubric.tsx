import React from "react";
import { CheckSquare, Star, ArrowRight } from "lucide-react";
import { GradingRubric } from "../types";

interface InteractiveRubricProps {
  rubric: GradingRubric;
}

export default function InteractiveRubric({ rubric }: InteractiveRubricProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
      <div className="border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2 text-slate-500 mb-1">
          <CheckSquare className="w-4 h-4 text-purple-500" />
          <span className="text-xs font-bold uppercase tracking-wider">
            Week {rubric.weekNumber} Assessment Criteria
          </span>
        </div>
        <h3 className="text-lg font-bold text-slate-900">Grading Rubric</h3>
        <p className="text-xs text-slate-500 mt-1 leading-relaxed">
          Standardized criteria for grading: <span className="font-semibold text-slate-700">{rubric.projectTitle}</span>
        </p>
      </div>

      <div className="space-y-4 overflow-x-auto">
        <div className="min-w-[600px] divide-y divide-slate-100 border border-slate-100 rounded-xl overflow-hidden">
          {/* Rubric Table Header */}
          <div className="grid grid-cols-5 bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-wider p-3">
            <div className="col-span-1">Criterion</div>
            <div className="col-span-1 flex items-center gap-1">
              <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
              Excellent (90-100%)
            </div>
            <div className="col-span-1">Good (80-89%)</div>
            <div className="col-span-1">Satisfactory (70-79%)</div>
            <div className="col-span-1">Needs Work (&lt;70%)</div>
          </div>

          {/* Criteria rows */}
          {rubric.criteria.map((item, index) => (
            <div key={index} className="grid grid-cols-5 p-4 gap-3 text-xs text-slate-600 align-top">
              <div className="col-span-1 font-bold text-slate-800 flex items-start gap-1">
                <ArrowRight className="w-3 h-3 text-purple-500 mt-0.5 shrink-0" />
                <span>{item.criterion}</span>
              </div>
              <div className="col-span-1 bg-emerald-50/20 rounded-lg p-2 border border-emerald-500/10 text-slate-700">
                {item.excellent}
              </div>
              <div className="col-span-1 p-2">
                {item.good}
              </div>
              <div className="col-span-1 p-2">
                {item.satisfactory}
              </div>
              <div className="col-span-1 bg-rose-50/20 rounded-lg p-2 border border-rose-500/10 text-slate-500">
                {item.poor}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
