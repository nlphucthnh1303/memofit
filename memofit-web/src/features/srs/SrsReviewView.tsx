import React, { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, ArrowRight, RefreshCw, Zap } from 'lucide-react';
import { srsService, type SrsDueItem } from '../../services/srsService';
import { SrsFlashcardSession } from './SrsFlashcardSession';
import { Skeleton } from '../../components/feedback/Skeleton';

export const SrsReviewView: React.FC = () => {
  const [dueItems, setDueItems] = useState<SrsDueItem[]>([]);
  const [maxIntervalDays, setMaxIntervalDays] = useState<number | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSessionActive, setIsSessionActive] = useState(false);

  const fetchDueReviews = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await srsService.getDueReviews();
      setDueItems(response.items);
      setMaxIntervalDays(response.maxIntervalDays);
    } catch (err: any) {
      setError(err?.message || 'Không thể tải danh sách từ vựng cần ôn tập');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDueReviews();
  }, []);

  if (isSessionActive && dueItems.length > 0) {
    return (
      <SrsFlashcardSession
        items={dueItems}
        maxIntervalDays={maxIntervalDays}
        onFinish={() => {
          setIsSessionActive(false);
          fetchDueReviews();
        }}
      />
    );
  }

  return (
    <div className="flex flex-col items-center w-full max-w-2xl mx-auto py-6 px-4 space-y-6">
      <div className="text-center space-y-1.5">
        <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">
          SUPERMEMO SM-2 SPACED REPETITION
        </span>
        <h1 className="text-2xl font-black text-slate-900 dark:text-white">Trung Tâm Ôn Tập Ngắt Quãng</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium max-w-md mx-auto leading-relaxed">
          Thuật toán khoa học tự động tính toán thời điểm vàng bạn sắp quên từ vựng để nhắc nhở ôn tập.
        </p>
      </div>

      {isLoading ? (
        <div className="w-full space-y-4">
          <Skeleton className="h-40 w-full rounded-2xl" />
          <Skeleton className="h-12 w-full rounded-xl" />
        </div>
      ) : error ? (
        <div className="w-full bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/50 rounded-2xl p-8 text-center space-y-4 shadow-xs">
          <div className="w-12 h-12 rounded-full bg-rose-50 dark:bg-rose-950/40 flex items-center justify-center text-rose-600 mx-auto">
            <RefreshCw className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">Không thể tải dữ liệu ôn tập</h3>
            <p className="text-xs text-rose-600 dark:text-rose-400 max-w-sm mx-auto">
              {error}
            </p>
          </div>
          <button
            onClick={fetchDueReviews}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 rounded-xl text-xs font-semibold transition"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Thử lại</span>
          </button>
        </div>
      ) : dueItems.length === 0 ? (
        <div className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center space-y-4 shadow-xs">
          <div className="w-12 h-12 rounded-full bg-emerald-50 dark:bg-emerald-950/40 flex items-center justify-center text-emerald-600 mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">Không còn từ vựng nào cần ôn hôm nay!</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
              Bạn đã ôn tập toàn bộ các thẻ đến hạn. Hãy tiếp tục học bài mới trên bản đồ lộ trình nhé.
            </p>
          </div>
          <button
            onClick={fetchDueReviews}
            className="inline-flex items-center gap-1.5 px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Làm mới kiểm tra</span>
          </button>
        </div>
      ) : (
        <div className="w-full space-y-4">
          <div className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                THẺ ĐẾN HẠN HÔM NAY
              </span>
              <div className="flex items-center gap-1 px-2.5 py-1 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>Hôm nay</span>
              </div>
            </div>

            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-black text-slate-900 dark:text-white">{dueItems.length}</span>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">từ vựng cần củng cố</span>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-normal">
              Dành 5 phút ôn lại ngay bây giờ sẽ giúp bạn củng cố trí nhớ dài hạn và tối ưu hoá điểm số TOEIC.
            </p>

            <button
              onClick={() => setIsSessionActive(true)}
              className="w-full py-3 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 font-bold text-xs rounded-xl shadow-xs flex items-center justify-center gap-2 transition"
            >
              <Zap className="w-4 h-4 fill-current text-amber-400" />
              <span>Bắt đầu phiên ôn tập ({dueItems.length} thẻ)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
