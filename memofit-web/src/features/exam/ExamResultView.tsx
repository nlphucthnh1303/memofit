import React from 'react';
import { Award, Zap, CheckCircle2, ArrowRight } from 'lucide-react';
import { type ExamResultData } from '../../services/examService';

interface ExamResultViewProps {
  result: ExamResultData;
  onExploreRoadmap: (band: string) => void;
}

export const ExamResultView: React.FC<ExamResultViewProps> = ({
  result,
  onExploreRoadmap
}) => {
  return (
    <div className="max-w-xl mx-auto w-full p-4 flex flex-col space-y-6 pb-24 text-center">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 shadow-xs space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white flex items-center justify-center mx-auto border border-slate-200 dark:border-slate-700">
          <Award className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
        </div>

        <div className="space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-widest text-slate-400 block">
            BÁO CÁO KẾT QUẢ ĐÁNH GIÁ NĂNG LỰC
          </span>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">XẾP LỚP: BAND {result.cefr_level}</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            Điểm ước lượng tương đương TOEIC ~{result.estimated_toeic} điểm
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 text-left">
          <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 rounded-xl space-y-1">
            <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400 text-xs font-semibold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Độ chính xác</span>
            </div>
            <span className="block text-2xl font-black text-slate-900 dark:text-white">{result.score_percent}%</span>
            <span className="block text-[11px] text-slate-400">
              {result.correct_count}/{result.total_questions} câu trả lời đúng
            </span>
          </div>

          <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 rounded-xl space-y-1">
            <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400 text-xs font-semibold">
              <Zap className="w-4 h-4 text-amber-500" />
              <span>Trình độ khuyến nghị</span>
            </div>
            <span className="block text-2xl font-black text-slate-900 dark:text-white">Band {result.cefr_level}</span>
            <span className="block text-[11px] text-slate-400">Khung CEFR tiêu chuẩn</span>
          </div>
        </div>

        <div className="p-4 bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 rounded-xl text-left space-y-1.5">
          <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">Gợi ý lộ trình cá nhân hóa:</span>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-normal">
            Hệ thống đã tự động định tuyến lộ trình bài học tối ưu nhất cho trình độ {result.cefr_level} của bạn. Hãy bắt đầu chinh phục các ải học ngay hôm nay!
          </p>
        </div>

        <button
          onClick={() => onExploreRoadmap(result.cefr_level)}
          className="w-full py-3 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 font-bold text-xs rounded-xl shadow-xs flex items-center justify-center gap-2 transition"
        >
          <span>Khám phá lộ trình Band {result.cefr_level}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
