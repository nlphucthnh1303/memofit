import React from 'react';
import { Clock, HelpCircle, CheckCircle, ArrowRight, ArrowLeft } from 'lucide-react';
import { type ExamDetail } from '../../services/examService';

interface ExamIntroViewProps {
  exam: ExamDetail;
  onStart: () => void;
  onBack: () => void;
}

export const ExamIntroView: React.FC<ExamIntroViewProps> = ({
  exam,
  onStart,
  onBack
}) => {
  return (
    <div className="max-w-xl mx-auto w-full p-4 flex flex-col space-y-4 pb-24">
      <button
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white transition"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Quay lại danh sách đề thi</span>
      </button>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-6">
        <div className="space-y-1.5">
          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-md inline-block">
            BÀI THI CHUẨN HOÁ
          </span>
          <h1 className="text-lg font-bold text-slate-900 dark:text-white">{exam.title}</h1>
          {exam.description && (
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-normal">
              {exam.description}
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="p-3.5 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800 flex items-center gap-3">
            <Clock className="w-5 h-5 text-slate-500 shrink-0" />
            <div>
              <span className="block font-bold text-slate-900 dark:text-white text-xs">{exam.time_limit_minutes} phút</span>
              <span className="block text-slate-400 text-[10px]">Thời gian làm bài</span>
            </div>
          </div>

          <div className="p-3.5 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800 flex items-center gap-3">
            <HelpCircle className="w-5 h-5 text-slate-500 shrink-0" />
            <div>
              <span className="block font-bold text-slate-900 dark:text-white text-xs">
                {exam.exam_questions?.length || exam.total_questions} câu
              </span>
              <span className="block text-slate-400 text-[10px]">Tổng số câu hỏi</span>
            </div>
          </div>
        </div>

        <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
          <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">Quy chế phòng thi:</span>
          <div className="space-y-2 text-xs text-slate-600 dark:text-slate-400 font-normal">
            <div className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>Đồng hồ bấm giờ sẽ tự động đếm ngược khi bạn nhấn nút bắt đầu.</span>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>Hệ thống tự động lưu câu trả lời sau mỗi lần bạn chọn đáp án.</span>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>Kết quả xếp lớp CEFR và dự đoán điểm TOEIC hiển thị ngay sau khi nộp bài.</span>
            </div>
          </div>
        </div>

        <button
          onClick={onStart}
          className="w-full py-3 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 font-bold text-xs rounded-xl shadow-xs flex items-center justify-center gap-2 transition"
        >
          <span>Bắt đầu tính giờ làm bài</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
