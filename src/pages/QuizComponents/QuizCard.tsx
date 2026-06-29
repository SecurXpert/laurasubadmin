import React from 'react';
import { Button } from '@/components/ui/button';
import { Eye, Pencil, Trash2, Calendar, HelpCircle, BarChart3, Clock } from "lucide-react";
import { Quiz } from '../CreateQuizForm';

const formatDate = (dateStr?: string) => {
  if (!dateStr) return '10/03/2026';
  try {
    const date = new Date(dateStr);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  } catch {
    return '10/03/2026';
  }
};

interface QuizCardProps {
  quiz: Quiz;
  questionCount: number;
  onView: (quiz: Quiz) => void;
  onEdit: (quizId: number) => void;
  onDelete: (quizId: number) => void;
}

export const QuizCard: React.FC<QuizCardProps> = ({ quiz, questionCount, onView, onEdit, onDelete }) => {
  return (
    <div
      className="relative overflow-hidden p-4 sm:p-6 rounded-[24px] border border-gray-100 shadow-sm bg-white hover:shadow-md transition-all duration-300 flex flex-col justify-between"
      style={{ borderTop: "1.35px solid #F3F4F6" }}
    >
      <div className="relative z-10">
        {/* Header */}
        <div className="flex justify-between items-start mb-5">
          <div>
            <h3 className="font-bold text-lg sm:text-xl text-slate-800 tracking-tight leading-tight capitalize">{quiz.title}</h3>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 line-clamp-2">{quiz.description}</p>
          </div>
          
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-1.5 sm:gap-3 mb-6">
          {/* Questions Box */}
          <div className="bg-slate-50/70 p-2 sm:p-3 rounded-[16px] flex flex-col items-center justify-center text-center border border-slate-100/50 min-w-0 flex-1">
            <HelpCircle className="w-4 h-4 sm:w-5 h-5 text-blue-500" />
            <span className="text-[9px] sm:text-[10px] text-slate-400 font-medium mt-1 truncate w-full">Questions</span>
            <span className="text-xs sm:text-sm md:text-base font-bold text-slate-800 mt-0.5 truncate block w-full px-0.5 text-center" title={String(questionCount)}>
              {questionCount}
            </span>
          </div>

          {/* Course Id Box */}
          <div className="bg-slate-50/70 p-2 sm:p-3 rounded-[16px] flex flex-col items-center justify-center text-center border border-slate-100/50 min-w-0 flex-1">
            <BarChart3 className="w-4 h-4 sm:w-5 h-5 text-purple-500" />
            <span className="text-[9px] sm:text-[10px] text-slate-400 font-medium mt-1 truncate w-full">Course Id</span>
            <span className="text-xs sm:text-sm md:text-base font-bold text-slate-800 mt-0.5 truncate block w-full px-0.5 text-center" title={String(quiz.course_id ?? "—")}>
              {quiz.course_id ?? "—"}
            </span>
          </div>

          {/* Duration Box */}
          <div className="bg-slate-50/70 p-2 sm:p-3 rounded-[16px] flex flex-col items-center justify-center text-center border border-slate-100/50 min-w-0 flex-1">
            <Clock className="w-4 h-4 sm:w-5 h-5 text-orange-500" />
            <span className="text-[9px] sm:text-[10px] text-slate-400 font-medium mt-1 truncate w-full">Duration</span>
            <span className="text-xs sm:text-sm md:text-base font-bold text-slate-800 mt-0.5 truncate block w-full px-0.5 text-center" title={quiz.timer !== undefined ? `${quiz.timer}m` : quiz.time !== undefined ? `${quiz.time}m` : "—"}>
              {quiz.timer !== undefined ? `${quiz.timer}m` : quiz.time !== undefined ? `${quiz.time}m` : "—"}
            </span>
          </div>
        </div>
      </div>

      {/* Actions & Footer */}
      <div>
        <div className="flex gap-2 w-full mb-4">
          <Button
            className="flex-1 rounded-[12px] text-white font-semibold py-2.5 h-11 flex items-center justify-center gap-1.5 sm:gap-2 border-0 shadow-sm cursor-pointer transition-all duration-200 hover:opacity-95 text-[11px] sm:text-sm px-1"
            style={{ background: "linear-gradient(90deg, #2563EB 0%, #3161EB 7.14%, #3B5FEB 14.29%, #435CEB 21.43%, #4A5AEC 28.57%, #5157EC 35.71%, #5755EC 42.86%, #5C52EC 50%, #624FEC 57.14%, #664CEC 64.29%, #6B49EC 71.43%, #7045ED 78.57%, #7442ED 85.71%, #783EED 92.86%, #7C3AED 100%)" }}
            onClick={() => onView(quiz)}
          >
            <Eye className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            View
          </Button>

          <Button
            className="flex-1 rounded-[12px] bg-emerald-500 hover:bg-emerald-600 text-white font-semibold py-2.5 h-11 flex items-center justify-center gap-1.5 sm:gap-2 border-0 shadow-sm cursor-pointer transition-all duration-200 text-[11px] sm:text-sm px-1"
            onClick={() => onEdit(quiz.id)}
          >
            <Pencil className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            Edit
          </Button>

          <Button
            className="flex-1 rounded-[12px] bg-[#ff4b4c] hover:bg-[#ef4444] text-white font-semibold py-2.5 h-11 flex items-center justify-center gap-1.5 sm:gap-2 border-0 shadow-sm cursor-pointer transition-all duration-200 text-[11px] sm:text-sm px-1"
            onClick={() => onDelete(quiz.id)}
          >
            <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            Delete
          </Button>
        </div>

        {/* Footer */}
        <div className="flex items-center gap-1.5 text-xs text-slate-400 pt-3 border-t border-slate-50">
          <Calendar className="w-3.5 h-3.5 text-slate-400" />
          <span>Updated {formatDate(quiz.created_at)}</span>
        </div>
      </div>
    </div>
  );
};
