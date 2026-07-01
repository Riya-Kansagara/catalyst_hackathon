import React, { useState } from "react";
import { CheckCircle2, AlertTriangle, RotateCcw, Award, Check, X, HelpCircle } from "lucide-react";
import { WeekQuiz } from "../types";

interface InteractiveQuizProps {
  quiz: WeekQuiz;
  onRestart: () => void;
}

export default function InteractiveQuiz({ quiz, onRestart }: InteractiveQuizProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOptionIndex, setSelectedOptionIndex] = useState<number | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const [answersLog, setAnswersLog] = useState<{ questionIndex: number; selectedIndex: number; isCorrect: boolean }[]>([]);

  const currentQuestion = quiz.questions[currentQuestionIndex];

  const handleSelectOption = (index: number) => {
    if (isSubmitted) return;
    setSelectedOptionIndex(index);
  };

  const handleSubmitAnswer = () => {
    if (selectedOptionIndex === null || isSubmitted) return;

    const isCorrect = selectedOptionIndex === currentQuestion.answerIndex;
    if (isCorrect) {
      setScore((prev) => prev + 1);
    }

    setAnswersLog((prev) => [
      ...prev,
      {
        questionIndex: currentQuestionIndex,
        selectedIndex: selectedOptionIndex,
        isCorrect
      }
    ]);

    setIsSubmitted(true);
  };

  const handleNext = () => {
    if (currentQuestionIndex < quiz.questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
      setSelectedOptionIndex(null);
      setIsSubmitted(false);
    } else {
      setShowResults(true);
    }
  };

  const handleRestartQuiz = () => {
    setCurrentQuestionIndex(0);
    setSelectedOptionIndex(null);
    setIsSubmitted(false);
    setScore(0);
    setShowResults(false);
    setAnswersLog([]);
    onRestart();
  };

  if (showResults) {
    const percentage = Math.round((score / quiz.questions.length) * 100);
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6 text-center">
        <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
          <Award className="w-8 h-8 animate-bounce" />
        </div>
        <div className="space-y-2">
          <h3 className="text-xl font-bold text-slate-900">Quiz Completed!</h3>
          <p className="text-sm text-slate-500">
            Assess student comprehension for Week {quiz.weekNumber}
          </p>
        </div>

        <div className="max-w-md mx-auto bg-slate-50 border border-slate-100 rounded-xl p-5 space-y-3">
          <div className="flex justify-between text-sm text-slate-600">
            <span>Total Questions</span>
            <span className="font-bold">{quiz.questions.length}</span>
          </div>
          <div className="flex justify-between text-sm text-slate-600">
            <span>Correct Answers</span>
            <span className="font-bold text-emerald-600">{score}</span>
          </div>
          <div className="flex justify-between text-sm text-slate-600 border-t border-slate-200 pt-3">
            <span className="font-semibold text-slate-800">Score Percentage</span>
            <span className="font-extrabold text-emerald-700">{percentage}%</span>
          </div>
        </div>

        {/* Breakdown of questions */}
        <div className="max-w-md mx-auto text-left space-y-3">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Answer Key Breakdown</h4>
          {quiz.questions.map((q, idx) => {
            const userLog = answersLog.find(log => log.questionIndex === idx);
            return (
              <div key={idx} className="border border-slate-100 rounded-lg p-3 text-xs bg-slate-50/50 flex gap-2">
                {userLog?.isCorrect ? (
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <X className="w-4 h-4 text-rose-500 shrink-0" />
                )}
                <div>
                  <p className="font-bold text-slate-800 mb-1">{q.question}</p>
                  <p className="text-slate-500">
                    Correct: <span className="font-semibold text-emerald-700">{q.options[q.answerIndex]}</span>
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <button
          onClick={handleRestartQuiz}
          className="px-6 py-2 bg-slate-950 hover:bg-slate-900 text-white text-sm font-bold rounded-xl transition-all flex items-center gap-2 mx-auto cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          Retake Quiz
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2 text-slate-500">
          <HelpCircle className="w-4 h-4 text-emerald-500" />
          <span className="text-xs font-bold uppercase tracking-wider">
            Week {quiz.weekNumber} Conceptual Check
          </span>
        </div>
        <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2.5 py-0.5 rounded-full">
          Q {currentQuestionIndex + 1} of {quiz.questions.length}
        </span>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-slate-100 h-1 rounded-full overflow-hidden">
        <div 
          className="bg-emerald-500 h-full transition-all duration-300" 
          style={{ width: `${((currentQuestionIndex + 1) / quiz.questions.length) * 100}%` }}
        />
      </div>

      {/* Question */}
      <div className="space-y-4">
        <h4 className="text-base font-bold text-slate-800 leading-snug">
          {currentQuestion.question}
        </h4>

        {/* Options */}
        <div className="space-y-2">
          {currentQuestion.options.map((option, idx) => {
            let optionStyles = "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50";
            
            if (selectedOptionIndex === idx) {
              optionStyles = "border-slate-800 bg-slate-50 text-slate-900 font-semibold";
            }

            if (isSubmitted) {
              if (idx === currentQuestion.answerIndex) {
                // Highlight correct
                optionStyles = "border-emerald-500 bg-emerald-50 text-emerald-900 font-semibold";
              } else if (selectedOptionIndex === idx) {
                // Highlight wrong selected
                optionStyles = "border-rose-300 bg-rose-50 text-rose-900";
              } else {
                optionStyles = "border-slate-100 bg-slate-50/30 text-slate-400 opacity-60";
              }
            }

            return (
              <button
                key={idx}
                onClick={() => handleSelectOption(idx)}
                disabled={isSubmitted}
                className={`w-full text-left p-3.5 border rounded-xl text-sm transition-all flex items-center justify-between cursor-pointer ${optionStyles}`}
              >
                <span>{option}</span>
                {isSubmitted && idx === currentQuestion.answerIndex && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                )}
                {isSubmitted && selectedOptionIndex === idx && idx !== currentQuestion.answerIndex && (
                  <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Submit / Next Actions */}
      <div className="pt-3 border-t border-slate-100 flex flex-col gap-3">
        {!isSubmitted ? (
          <button
            onClick={handleSubmitAnswer}
            disabled={selectedOptionIndex === null}
            className="w-full py-2.5 bg-slate-950 hover:bg-slate-900 text-white font-bold rounded-xl text-sm transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Submit Answer
          </button>
        ) : (
          <div className="space-y-4">
            {/* Gemini explanation block */}
            <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 text-xs text-slate-600 space-y-1">
              <span className="font-bold text-slate-700">Explanation:</span>
              <p className="leading-relaxed">{currentQuestion.explanation}</p>
            </div>
            
            <button
              onClick={handleNext}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-sm transition-all cursor-pointer"
            >
              {currentQuestionIndex < quiz.questions.length - 1 ? "Next Question" : "See Final Score"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
