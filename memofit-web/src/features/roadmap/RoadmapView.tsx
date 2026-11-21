import React, { useEffect, useState } from 'react';
import { BookOpen } from 'lucide-react';
import { curriculumService, type LearningPath, type Stage } from '../../services/curriculumService';
import { type ApiError } from '../../services/apiClient';
import { Skeleton } from '../../components/feedback/Skeleton';
import { ErrorAlert } from '../../components/feedback/ErrorAlert';
import { EmptyState } from '../../components/feedback/EmptyState';
import { CEFR_LEVELS, findCefrLevel } from '../../constants/cefrLevels';
import { PathNode, pathOffsetAt, type PathNodeState } from './PathNode';

interface RoadmapViewProps {
  onStartLesson: (nodeId: string, title: string) => void;
}

const statusLabels: Record<PathNodeState, string> = {
  done: 'Đã hoàn thành',
  current: 'Đang học',
  locked: 'Chưa mở'
};

interface BandSelectorProps {
  activeBand: string;
  onSelect: (band: string) => void;
}

const BandChips: React.FC<BandSelectorProps> = ({ activeBand, onSelect }) => (
  <div role="group" aria-label="Chọn cấp độ CEFR" className="grid grid-cols-6 gap-1.5 sm:gap-2">
    {CEFR_LEVELS.map((level) => {
      const isActive = activeBand === level.code;
      return (
        <button
          key={level.code}
          type="button"
          onClick={() => onSelect(level.code)}
          aria-pressed={isActive}
          aria-label={`Band ${level.code} · ${level.descriptor}`}
          className={`h-12 rounded-xl border-2 text-base font-extrabold transition-colors ${
            isActive ? 'bg-brand-soft border-brand text-brand-ink' : 'bg-surface border-line text-ink-soft hover:bg-sunken'
          }`}
        >
          {level.code}
        </button>
      );
    })}
  </div>
);

const BandRail: React.FC<BandSelectorProps> = ({ activeBand, onSelect }) => (
  <div className="rounded-2xl border-2 border-line p-4">
    <h2 className="px-2 pt-1 pb-3 text-base font-bold text-ink">Cấp độ CEFR</h2>
    <div role="group" aria-label="Chọn cấp độ CEFR" className="flex flex-col gap-1">
      {CEFR_LEVELS.map((level) => {
        const isActive = activeBand === level.code;
        return (
          <button
            key={level.code}
            type="button"
            onClick={() => onSelect(level.code)}
            aria-pressed={isActive}
            aria-label={`Band ${level.code} · ${level.descriptor}`}
            className={`flex items-center gap-3 h-14 px-3 rounded-xl border-2 text-left transition-colors ${
              isActive ? 'bg-brand-soft border-brand-line' : 'border-transparent hover:bg-sunken'
            }`}
          >
            <span
              className={`w-10 h-10 rounded-xl flex items-center justify-center text-[15px] font-extrabold shrink-0 ${
                isActive ? 'bg-brand text-on-brand' : 'bg-sunken text-ink-soft'
              }`}
            >
              {level.code}
            </span>
            <span className="min-w-0">
              <span className={`block text-[15px] font-bold leading-tight ${isActive ? 'text-brand-ink' : 'text-ink'}`}>
                {level.descriptor}
              </span>
              <span className="block text-[13px] text-ink-muted">{level.stage}</span>
            </span>
          </button>
        );
      })}
    </div>
  </div>
);

interface StagePathProps {
  stages: Stage[];
  onStartLesson: (nodeId: string, title: string) => void;
}

const StagePath: React.FC<StagePathProps> = ({ stages, onStartLesson }) => (
  <div className="flex flex-col items-center gap-9 pt-14 pb-4 [--path-scale:0.7] sm:[--path-scale:1]">
    {stages.map((stage, idx) => {
      const isCompleted = stage.user_path_progress?.some((p) => p.is_completed) || false;
      const isCurrent = !isCompleted && idx === 0;
      const state: PathNodeState = isCompleted ? 'done' : isCurrent ? 'current' : 'locked';
      return (
        <PathNode
          key={stage.id}
          state={state}
          offset={pathOffsetAt(idx)}
          title={stage.title}
          statusText={statusLabels[state]}
          ariaLabel={`${stage.title} · ${statusLabels[state]}`}
          onSelect={() => onStartLesson(stage.id.toString(), stage.title)}
        />
      );
    })}
  </div>
);

export const RoadmapView: React.FC<RoadmapViewProps> = ({ onStartLesson }) => {
  const [activeBand, setActiveBand] = useState<string>('B1');
  const [paths, setPaths] = useState<LearningPath[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPaths = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await curriculumService.getPaths(activeBand);
      setPaths(data);
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError?.message || 'Không thể tải lộ trình học');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPaths();
  }, [activeBand]);

  const activeLevel = findCefrLevel(activeBand);

  return (
    <div className="w-full xl:grid xl:grid-cols-[minmax(0,1fr)_288px] xl:gap-10">
      <section aria-labelledby="roadmap-title" className="w-full max-w-xl mx-auto xl:max-w-none min-w-0">
        <div className="flex items-baseline justify-between gap-3 mb-4">
          <h1 id="roadmap-title" className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-ink">
            Lộ trình học
          </h1>
          {activeLevel && (
            <span className="xl:hidden text-[15px] font-semibold text-ink-soft truncate">
              {activeLevel.code} · {activeLevel.descriptor}
            </span>
          )}
        </div>

        <div className="xl:hidden mb-8">
          <BandChips activeBand={activeBand} onSelect={setActiveBand} />
        </div>

        {isLoading && (
          <div className="space-y-6">
            <Skeleton className="h-32 w-full" />
            <div className="flex flex-col items-center gap-10 py-6">
              <Skeleton variant="circular" className="h-[68px] w-[72px]" />
              <Skeleton variant="circular" className="h-[68px] w-[72px] translate-x-12" />
              <Skeleton variant="circular" className="h-[68px] w-[72px] translate-x-16" />
            </div>
          </div>
        )}

        {error && !isLoading && (
          <ErrorAlert title="Không thể tải lộ trình học" message={error} onRetry={fetchPaths} />
        )}

        {!isLoading && !error && paths.length === 0 && (
          <EmptyState
            icon={<BookOpen className="w-8 h-8" strokeWidth={2} />}
            title={`Chưa có bài học cho cấp độ ${activeBand}`}
            description="Nội dung cho cấp độ này đang được chuẩn bị. Bạn có thể chọn một cấp độ khác để luyện tập ngay."
          />
        )}

        {!isLoading && !error && paths.length > 0 && (
          <div className="flex flex-col gap-12">
            {paths.map((path) => (
              <article key={path.id} className="flex flex-col gap-6">
                <div className="rounded-2xl bg-brand text-on-brand border-b-4 border-brand-edge px-5 py-5 sm:px-6 sm:py-6">
                  <p className="text-sm font-semibold opacity-85">
                    Cấp độ {activeBand}
                    {activeLevel ? ` · ${activeLevel.descriptor}` : ''}
                  </p>
                  <h2 className="mt-1 text-[22px] sm:text-2xl font-extrabold tracking-tight leading-tight">{path.title}</h2>
                  {path.description && (
                    <p className="mt-2 text-[15px] leading-relaxed opacity-90 max-w-prose">{path.description}</p>
                  )}
                </div>

                {path.topics && path.topics.length > 0 ? (
                  path.topics.map((topic) => (
                    <section key={topic.id} aria-label={topic.title} className="flex flex-col items-center">
                      <div className="text-center max-w-md px-2">
                        <h3 className="text-lg font-bold text-ink">{topic.title}</h3>
                        {topic.description && (
                          <p className="text-[15px] text-ink-soft mt-0.5 leading-relaxed">{topic.description}</p>
                        )}
                      </div>
                      {topic.stages && topic.stages.length > 0 && (
                        <StagePath stages={topic.stages} onStartLesson={onStartLesson} />
                      )}
                    </section>
                  ))
                ) : path.stages && path.stages.length > 0 ? (
                  <StagePath stages={path.stages} onStartLesson={onStartLesson} />
                ) : null}
              </article>
            ))}
          </div>
        )}
      </section>

      <aside className="hidden xl:block">
        <div className="sticky top-24">
          <BandRail activeBand={activeBand} onSelect={setActiveBand} />
        </div>
      </aside>
    </div>
  );
};
