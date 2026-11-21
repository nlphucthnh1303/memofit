import React, { useEffect, useState } from "react";
import { Check, Lock, Star, BookOpen, AlertCircle, RefreshCw } from "lucide-react";
import { curriculumService, type LearningPath } from "../../services/curriculumService";
import { Skeleton } from "../../components/feedback/Skeleton";

interface RoadmapViewProps {
  onStartLesson: (nodeId: string, title: string) => void;
}

const CEFR_BANDS = [
  { id: "A1", label: "0 - 250", rank: "Sơ cấp A1" },
  { id: "A2", label: "255 - 450", rank: "Nền tảng A2" },
  { id: "B1", label: "455 - 650", rank: "Độc lập B1" },
  { id: "B2", label: "655 - 800", rank: "Chuyên nghiệp B2" },
  { id: "C1", label: "805 - 900", rank: "Cao cấp C1" },
  { id: "C2", label: "905 - 990", rank: "Thành thạo C2" }
];

export const RoadmapView: React.FC<RoadmapViewProps> = ({ onStartLesson }) => {
  const [activeBand, setActiveBand] = useState<string>("B1");
  const [paths, setPaths] = useState<LearningPath[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPaths = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await curriculumService.getPaths(activeBand);
      setPaths(data);
    } catch (err: any) {
      setError(err?.message || "Không thể tải lộ trình học");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPaths();
  }, [activeBand]);

  return (
    <div className="flex flex-col items-center w-full max-w-3xl mx-auto pb-24 px-4">
      <div className="w-full flex gap-2 overflow-x-auto pb-3 mb-6 scrollbar-none">
        {CEFR_BANDS.map((band) => {
          const isActive = activeBand === band.id;
          return (
            <button
              key={band.id}
              onClick={() => setActiveBand(band.id)}
              className={`flex-1 min-w-[120px] p-3 rounded-xl text-left border transition-all ${
                isActive
                  ? "border-slate-900 dark:border-white bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-xs"
                  : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-slate-300"
              }`}
            >
              <span className="block font-bold text-[10px] tracking-wider uppercase opacity-75">
                Band {band.id}
              </span>
              <span className="block font-bold text-xs mt-0.5">
                {band.rank}
              </span>
              <span className="block text-[10px] opacity-70 mt-0.5">
                TOEIC {band.label}
              </span>
            </button>
          );
        })}
      </div>

      {isLoading && (
        <div className="w-full space-y-4">
          <Skeleton className="h-28 w-full rounded-2xl" />
          <div className="flex flex-col items-center gap-6 py-6">
            <Skeleton className="h-16 w-16 rounded-full" />
            <Skeleton className="h-16 w-16 rounded-full" />
            <Skeleton className="h-16 w-16 rounded-full" />
          </div>
        </div>
      )}

      {error && !isLoading && (
        <div className="w-full bg-rose-50 border border-rose-200 rounded-2xl p-6 text-center text-rose-700 space-y-3">
          <AlertCircle className="w-6 h-6 mx-auto text-rose-500" />
          <p className="text-xs font-semibold">{error}</p>
          <button
            onClick={fetchPaths}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-rose-600 text-white rounded-xl text-xs font-semibold hover:bg-rose-700 transition"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Thử lại
          </button>
        </div>
      )}

      {!isLoading && !error && paths.length === 0 && (
        <div className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center space-y-3">
          <BookOpen className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">Chưa có bài học cho Band {activeBand}</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
            Hệ thống đang chuẩn bị nội dung bài học theo chuẩn CEFR cho cấp độ này. Bạn có thể chọn các cấp độ khác như B1 hoặc A2 để luyện tập ngay.
          </p>
        </div>
      )}

      {!isLoading && !error && paths.length > 0 && (
        <div className="w-full space-y-8">
          {paths.map((path) => (
            <div key={path.id} className="space-y-6">
              <div className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs">
                <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                  <span className="font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    BẢN ĐỒ LỘ TRÌNH CHINH PHỤC CEFR
                  </span>
                  <span className="font-medium">Cấp độ {activeBand}</span>
                </div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">{path.title}</h2>
                {path.description && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed font-normal">
                    {path.description}
                  </p>
                )}
              </div>

              {path.topics && path.topics.length > 0 ? (
                path.topics.map((topic) => (
                  <div key={topic.id} className="space-y-4">
                    <div className="border-b border-slate-200 dark:border-slate-800 pb-2 flex items-center justify-between">
                      <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
                        {topic.title}
                      </h3>
                      {topic.description && (
                        <span className="text-[11px] text-slate-400">{topic.description}</span>
                      )}
                    </div>

                    <div className="relative flex flex-col items-center gap-6 w-full py-4">
                      {topic.stages && topic.stages.map((stage, idx) => {
                        const isCompleted = stage.user_path_progress?.some((p) => p.is_completed) || false;
                        const isCurrent = !isCompleted && idx === 0;
                        const isLocked = !isCompleted && !isCurrent;
                        const offset = (idx % 3 === 1 ? 32 : idx % 3 === 2 ? -32 : 0);

                        return (
                          <div
                            key={stage.id}
                            style={{ transform: `translateX(${offset}px)` }}
                            className="flex flex-col items-center relative transition-transform"
                          >
                            <button
                              disabled={isLocked}
                              onClick={() => onStartLesson(stage.id.toString(), stage.title)}
                              className={`w-16 h-16 rounded-2xl flex items-center justify-center relative transition-all border ${
                                isCompleted
                                  ? "bg-emerald-600 border-emerald-700 text-white shadow-xs"
                                  : isCurrent
                                  ? "bg-slate-900 dark:bg-white border-slate-950 text-white dark:text-slate-900 shadow-sm ring-4 ring-slate-200 dark:ring-slate-700"
                                  : "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400 cursor-not-allowed"
                              }`}
                            >
                              {isCompleted ? (
                                <Check className="w-6 h-6 stroke-[2.5]" />
                              ) : isLocked ? (
                                <Lock className="w-5 h-5 text-slate-400" />
                              ) : (
                                <Star className="w-6 h-6 fill-amber-400 text-amber-400" />
                              )}
                            </button>

                            <div className="mt-2 text-center max-w-[130px]">
                              <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block truncate">
                                {stage.title}
                              </span>
                              <span className="text-[10px] text-slate-400 block">
                                {isCompleted ? "Đã hoàn thành" : isCurrent ? "Đang học" : "Chưa mở"}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))
              ) : path.stages && path.stages.length > 0 ? (
                <div className="relative flex flex-col items-center gap-6 w-full py-4">
                  {path.stages.map((stage, idx) => {
                    const isCompleted = stage.user_path_progress?.some((p) => p.is_completed) || false;
                    const isCurrent = !isCompleted && idx === 0;
                    const isLocked = !isCompleted && !isCurrent;
                    const offset = (idx % 3 === 1 ? 32 : idx % 3 === 2 ? -32 : 0);

                    return (
                      <div
                        key={stage.id}
                        style={{ transform: `translateX(${offset}px)` }}
                        className="flex flex-col items-center relative transition-transform"
                      >
                        <button
                          disabled={isLocked}
                          onClick={() => onStartLesson(stage.id.toString(), stage.title)}
                          className={`w-16 h-16 rounded-2xl flex items-center justify-center relative transition-all border ${
                            isCompleted
                              ? "bg-emerald-600 border-emerald-700 text-white shadow-xs"
                              : isCurrent
                              ? "bg-slate-900 dark:bg-white border-slate-950 text-white dark:text-slate-900 shadow-sm ring-4 ring-slate-200 dark:ring-slate-700"
                              : "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400 cursor-not-allowed"
                          }`}
                        >
                          {isCompleted ? (
                            <Check className="w-6 h-6 stroke-[2.5]" />
                          ) : isLocked ? (
                            <Lock className="w-5 h-5 text-slate-400" />
                          ) : (
                            <Star className="w-6 h-6 fill-amber-400 text-amber-400" />
                          )}
                        </button>

                        <div className="mt-2 text-center max-w-[130px]">
                          <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block truncate">
                            {stage.title}
                          </span>
                          <span className="text-[10px] text-slate-400 block">
                            {isCompleted ? "Đã hoàn thành" : isCurrent ? "Đang học" : "Chưa mở"}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : null}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
