import React, { useEffect, useState } from 'react';
import { Clock, Award, ChevronRight, HelpCircle } from 'lucide-react';
import { examService, type ExamDetail, type ExamResultData } from '../../services/examService';
import { ExamIntroView } from './ExamIntroView';
import { ExamRunnerView } from './ExamRunnerView';
import { ExamResultView } from './ExamResultView';
import { Skeleton } from '../../components/feedback/Skeleton';
import { useGameStore } from '../../stores/gameStore';

export const ExamView: React.FC = () => {
  const { setActiveTab } = useGameStore();

  const [exams, setExams] = useState<any[]>([]);
  const [selectedExamDetail, setSelectedExamDetail] = useState<ExamDetail | null>(null);
  const [examState, setExamState] = useState<'LIST' | 'INTRO' | 'RUNNING' | 'RESULT'>('LIST');
  const [examResult, setExamResult] = useState<ExamResultData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchExams = async () => {
    setIsLoading(true);
    try {
      const data = await examService.getExams();
      setExams(data);
    } catch {
      setExams([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchExams();
  }, []);

  const handleSelectExam = async (examId: number) => {
    try {
      const detail = await examService.getExam(examId);
      setSelectedExamDetail(detail);
      setExamState('INTRO');
    } catch {
      setSelectedExamDetail(null);
    }
  };

  if (examState === 'INTRO' && selectedExamDetail) {
    return (
      <ExamIntroView
        exam={selectedExamDetail}
        onStart={() => setExamState('RUNNING')}
        onBack={() => setExamState('LIST')}
      />
    );
  }

  if (examState === 'RUNNING' && selectedExamDetail) {
    return (
      <ExamRunnerView
        exam={selectedExamDetail}
        onSubmit={(res) => {
          setExamResult(res);
          setExamState('RESULT');
        }}
        onExit={() => setExamState('LIST')}
      />
    );
  }

  if (examState === 'RESULT' && examResult) {
    return (
      <ExamResultView
        result={examResult}
        onExploreRoadmap={() => {
          setActiveTab('learn');
          setExamState('LIST');
        }}
      />
    );
  }

  return (
    <div className="max-w-2xl mx-auto w-full p-4 flex flex-col items-center pb-24 space-y-6">
      <div className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-1.5">
        <div className="flex items-center gap-2 mb-1">
          <Award className="w-4 h-4 text-emerald-600" />
          <span className="text-[11px] font-bold tracking-widest uppercase text-slate-400">
            PHÒNG KHẢO THÍ CHUẨN HOÁ
          </span>
        </div>
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Đánh Giá Xếp Lớp & Thi Thử TOEIC</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 font-normal leading-relaxed">
          Hệ thống chấm điểm tự động đánh giá chính xác khung tham chiếu CEFR từ A1 đến C2 và ước lượng band điểm TOEIC của bạn.
        </p>
      </div>

      <div className="w-full space-y-3">
        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-28 w-full rounded-2xl" />
            <Skeleton className="h-28 w-full rounded-2xl" />
          </div>
        ) : exams.length === 0 ? (
          <div className="text-center py-12 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 space-y-2">
            <HelpCircle className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">Chưa có đề thi nào khả dụng</h3>
            <p className="text-xs text-slate-400">Các bài kiểm tra xếp lớp mới sẽ sớm được cập nhật.</p>
          </div>
        ) : (
          exams.map((exam) => (
            <div
              key={exam.id}
              className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-400 rounded-2xl shadow-xs transition-all flex flex-col justify-between space-y-3"
            >
              <div className="space-y-1">
                <span className="text-[10px] font-bold px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-md inline-block uppercase tracking-wider">
                  CEFR PLACEMENT TEST
                </span>
                <h3 className="font-bold text-slate-900 dark:text-white text-sm">{exam.title}</h3>
                {exam.description && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">{exam.description}</p>
                )}
              </div>

              <div className="flex items-center gap-3 text-[11px] font-medium text-slate-500 pt-2 border-t border-slate-100 dark:border-slate-800">
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  {exam.time_limit_minutes} phút
                </span>
                <span>•</span>
                <span>{exam.total_questions} Câu hỏi</span>
              </div>

              <button
                onClick={() => handleSelectExam(exam.id)}
                className="w-full py-2.5 bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-slate-100 text-white dark:text-slate-900 font-bold text-xs rounded-xl shadow-xs flex items-center justify-center gap-1.5 transition"
              >
                <span>Xem thông tin & Vào thi</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
