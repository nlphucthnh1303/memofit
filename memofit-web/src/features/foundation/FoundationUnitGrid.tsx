import React, { useMemo, useState } from 'react';
import { ArrowRight, Books, Cards, Lock } from '@phosphor-icons/react';
import { type FoundationUnit } from '../../services/toeicService';
import { CEFR_LEVELS } from '../../constants/cefrLevels';
import { Badge } from '../../components/ui/badge';
import { ChoiceCard } from '../../components/ui/ChoiceCard';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { Tabs, TabsList, TabsTrigger } from '../../components/ui/tabs';

interface FoundationUnitGridProps {
  units: FoundationUnit[];
  onSelectUnit: (unit: FoundationUnit) => void;
}

interface CefrGroup {
  code: string;
  descriptor: string;
  stage: string;
  units: FoundationUnit[];
}

export const FoundationUnitGrid: React.FC<FoundationUnitGridProps> = ({ units, onSelectUnit }) => {
  const groupedUnits = useMemo<CefrGroup[]>(() => {
    const groupsMap = new Map<string, FoundationUnit[]>();

    units.forEach((unit) => {
      const code = (unit.cefr_level || 'KHAC').trim().toUpperCase();
      const list = groupsMap.get(code) || [];
      list.push(unit);
      groupsMap.set(code, list);
    });

    const orderedGroups: CefrGroup[] = [];
    const seen = new Set<string>();

    CEFR_LEVELS.forEach((level) => {
      const levelUnits = groupsMap.get(level.code);
      if (levelUnits && levelUnits.length > 0) {
        orderedGroups.push({
          code: level.code,
          descriptor: level.descriptor,
          stage: level.stage,
          units: [...levelUnits].sort((a, b) => a.unit_number - b.unit_number)
        });
        seen.add(level.code);
      }
    });

    groupsMap.forEach((levelUnits, code) => {
      if (!seen.has(code) && levelUnits.length > 0) {
        orderedGroups.push({
          code: code === 'KHAC' ? 'Khác' : code,
          descriptor: 'Cấp độ mở rộng',
          stage: 'Tổng hợp',
          units: [...levelUnits].sort((a, b) => a.unit_number - b.unit_number)
        });
      }
    });

    return orderedGroups;
  }, [units]);

  const [selectedLevel, setSelectedLevel] = useState<string>('');

  const activeGroup = useMemo(() => {
    if (groupedUnits.length === 0) return null;
    return groupedUnits.find((g) => g.code === selectedLevel) || groupedUnits[0];
  }, [groupedUnits, selectedLevel]);

  if (units.length === 0 || !activeGroup) {
    return (
      <div className="rounded-2xl border-2 border-line bg-surface p-8 text-center text-sm text-ink-muted">
        Chưa có Unit nào trong lộ trình nền tảng.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5" data-testid="foundation-cefr-groups">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <Tabs value={activeGroup.code} onValueChange={setSelectedLevel} className="min-w-0">
          <TabsList>
            {groupedUnits.map((group) => (
              <TabsTrigger key={group.code} value={group.code} data-testid={`cefr-tab-${group.code}`}>
                {group.code} · {group.descriptor}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <span className="text-xs font-bold text-ink-muted tabular-nums">
          {activeGroup.stage} · {activeGroup.units.length} Unit
        </span>
      </div>

      <div
        className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4"
        data-testid={`cefr-group-${activeGroup.code}`}
      >
        {activeGroup.units.map((unit) => {
          const learnedCount =
            unit.learnedCount ??
            unit.lessons.reduce(
              (sum, lesson) =>
                sum + (lesson.learnedCount ?? lesson.vocabularies.filter((v) => Boolean(v.progress)).length),
              0
            );
          const percent =
            unit.totalVocabularies > 0 ? Math.round((learnedCount / unit.totalVocabularies) * 100) : 0;
          const isCompleted =
            !unit.isLocked && unit.totalVocabularies > 0 && learnedCount >= unit.totalVocabularies;
          const hasPartial = !unit.isLocked && !isCompleted && learnedCount > 0;

          return (
            <ChoiceCard
              key={unit.id}
              onClick={() => onSelectUnit(unit)}
              data-testid={`unit-card-${unit.unit_number}`}
              className={`flex flex-col justify-between gap-4 p-5 h-full hover:border-primary/60 transition-colors${isCompleted ? ' border-success-line/60' : ''}`}
            >
              <div className="flex flex-col gap-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-extrabold text-brand-ink">
                        Unit {unit.unit_number}
                      </span>
                      {unit.access_tier === 'PRO' && (
                        <Badge variant="pro" size="sm">
                          PRO
                        </Badge>
                      )}
                      {isCompleted && (
                        <Badge variant="success" size="sm">
                          Đã học
                        </Badge>
                      )}
                      {hasPartial && (
                        <Badge variant="secondary" size="sm">
                          Đang học
                        </Badge>
                      )}
                    </div>
                    <h2 className="mt-1.5 font-heading text-base font-extrabold text-ink leading-snug line-clamp-2">
                      {unit.title}
                    </h2>
                  </div>
                  {unit.isLocked && <Lock className="size-4 text-accent shrink-0 mt-0.5" aria-label="Thuộc gói PRO" />}
                </div>

                {unit.description && (
                  <p className="text-xs text-ink-soft leading-relaxed line-clamp-2 m-0">{unit.description}</p>
                )}
              </div>

              <div className="flex flex-col gap-3 pt-1">
                <div className="flex items-center gap-4 text-xs font-bold text-ink-muted tabular-nums">
                  <span className="inline-flex items-center gap-1.5">
                    <Books className="size-3.5" />
                    {unit.totalLessons} Lesson
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Cards className="size-3.5" />
                    {unit.totalVocabularies} từ vựng
                  </span>
                </div>

                <div className="flex items-center gap-2.5">
                  <ProgressBar
                    value={percent}
                    size="sm"
                    tone="primary"
                    label={`Đã thuộc ${percent}%`}
                    className="flex-1"
                  />
                  <span className="text-xs font-extrabold text-ink-soft tabular-nums">{percent}%</span>
                </div>

                <div className="pt-2 border-t border-line flex items-center justify-between text-xs font-extrabold text-brand-ink">
                  <span>{unit.isLocked ? 'Xem chi tiết gói PRO' : 'Luyện Flashcard & Bài học'}</span>
                  <ArrowRight className="size-4" />
                </div>
              </div>
            </ChoiceCard>
          );
        })}
      </div>
    </div>
  );
};
