import React, { useMemo, useState } from 'react';
import { CalendarBlank, ChartBar } from '@phosphor-icons/react';
import { type LearnerDashboardData } from '../../../services/toeicService';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';

interface DashboardActivitySectionProps {
  weeklyActivity: LearnerDashboardData['weeklyActivity'];
  heatmapDays: LearnerDashboardData['heatmapDays'];
  totalActiveDays: number;
  totalStudyMinutes: number;
}

type HeatmapDay = LearnerDashboardData['heatmapDays'][number];

const HEATMAP_LEVEL_CLASSES: Record<number, string> = {
  0: 'bg-sunken border border-line/70',
  1: 'bg-brand/25 border border-brand/20',
  2: 'bg-brand/50 border border-brand/30',
  3: 'bg-brand/75 border border-brand/40',
  4: 'bg-brand border border-brand'
};

const WEEKDAY_LABELS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

const parseLocalIsoDate = (isoDate: string) => {
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
};

const formatVietnameseDate = (isoDate: string) => {
  const date = parseLocalIsoDate(isoDate);
  const weekdayIdx = (date.getDay() + 6) % 7;
  const d = String(date.getDate()).padStart(2, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${WEEKDAY_LABELS[weekdayIdx]}, ${d}/${m}`;
};

export const DashboardActivitySection: React.FC<DashboardActivitySectionProps> = ({
  weeklyActivity,
  heatmapDays,
  totalActiveDays,
  totalStudyMinutes
}) => {
  const [hoveredDay, setHoveredDay] = useState<HeatmapDay | null>(null);
  const [hoveredWeekDay, setHoveredWeekDay] = useState<LearnerDashboardData['weeklyActivity'][number] | null>(null);

  const maxDayMetric = Math.max(
    1,
    ...weeklyActivity.map((d) => Math.max(d.attempts, d.wordsLearned))
  );
  const weekAttempts = weeklyActivity.reduce((sum, d) => sum + d.attempts, 0);
  const weekCorrect = weeklyActivity.reduce((sum, d) => sum + d.correctAttempts, 0);
  const weekWords = weeklyActivity.reduce((sum, d) => sum + d.wordsLearned, 0);

  const todayIso = heatmapDays.length > 0 ? heatmapDays[heatmapDays.length - 1].date : '';

  const { calendarWeeks, monthLabels } = useMemo(() => {
    if (heatmapDays.length === 0) {
      return { calendarWeeks: [] as Array<Array<HeatmapDay | null>>, monthLabels: [] as string[] };
    }

    const firstDate = parseLocalIsoDate(heatmapDays[0].date);
    const leadingPadding = (firstDate.getDay() + 6) % 7;
    const paddedCells: Array<HeatmapDay | null> = [
      ...Array.from({ length: leadingPadding }, () => null),
      ...heatmapDays
    ];
    while (paddedCells.length % 7 !== 0) {
      paddedCells.push(null);
    }

    const weeks: Array<Array<HeatmapDay | null>> = [];
    for (let i = 0; i < paddedCells.length; i += 7) {
      weeks.push(paddedCells.slice(i, i + 7));
    }

    let prevMonth = -1;
    const labels = weeks.map((week, wIdx) => {
      const monthChangeDay = week.find((cell) => {
        if (!cell) return false;
        return parseLocalIsoDate(cell.date).getDate() === 1;
      });
      const referenceDay = monthChangeDay || (wIdx === 0 ? week.find((c): c is HeatmapDay => c !== null) : null);
      if (!referenceDay) return '';
      const month = parseLocalIsoDate(referenceDay.date).getMonth() + 1;
      if (month === prevMonth) return '';
      prevMonth = month;
      return `T${month}`;
    });

    return { calendarWeeks: weeks, monthLabels: labels };
  }, [heatmapDays]);

  return (
    <section aria-labelledby="activity-heading" className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <Card className="lg:col-span-5 flex flex-col">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <CardTitle id="activity-heading" className="text-sm flex items-center gap-2">
              <ChartBar className="size-4 text-brand" />
              <span>Hoạt động 7 ngày gần nhất</span>
            </CardTitle>
            <div className="flex items-center gap-1.5">
              <Badge variant="brand" size="sm">
                {weekWords} từ
              </Badge>
              <Badge variant="neutral" size="sm">
                {weekCorrect}/{weekAttempts} câu đúng
              </Badge>
            </div>
          </div>
          <CardDescription>Số câu luyện tập & từ vựng ghi nhận mỗi ngày</CardDescription>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col justify-between gap-3">
          <div className="rounded-xl border border-line bg-sunken/35 px-3 pt-4 pb-3 flex-1 flex flex-col justify-end min-h-44">
            <div className="grid grid-cols-7 gap-2 items-end h-36">
              {weeklyActivity.map((day) => {
                const barValue = Math.max(day.attempts, day.wordsLearned);
                const totalPct = barValue > 0 ? Math.max(12, Math.round((barValue / maxDayMetric) * 100)) : 5;
                const correctPct =
                  barValue > 0 && day.correctAttempts > 0
                    ? Math.min(totalPct, Math.round((day.correctAttempts / maxDayMetric) * 100))
                    : 0;
                return (
                  <button
                    key={day.dateKey}
                    type="button"
                    onMouseEnter={() => setHoveredWeekDay(day)}
                    onMouseLeave={() => setHoveredWeekDay(null)}
                    onFocus={() => setHoveredWeekDay(day)}
                    title={`${day.label}: ${day.wordsLearned} từ · ${day.correctAttempts}/${day.attempts} câu đúng · ${day.studyMinutes} phút`}
                    className="flex flex-col items-center gap-1.5 h-full justify-end group focus:outline-none"
                  >
                    <span className="text-[11px] font-bold text-ink-muted tabular-nums">
                      {barValue > 0 ? barValue : ''}
                    </span>
                    <div className="w-full max-w-10 flex-1 flex items-end justify-center">
                      <div
                        className="w-full rounded-t-md bg-brand/20 relative overflow-hidden transition-all group-hover:bg-brand/30"
                        style={{ height: `${totalPct}%` }}
                      >
                        {correctPct > 0 && (
                          <div
                            className="w-full bg-brand absolute bottom-0 left-0 right-0 rounded-t-md"
                            style={{ height: `${Math.min(100, Math.round((correctPct / totalPct) * 100))}%` }}
                          />
                        )}
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold text-ink-soft tabular-nums">{day.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="flex items-center justify-between gap-2 text-xs text-ink-muted flex-wrap">
            <span className="min-h-4 tabular-nums">
              {hoveredWeekDay
                ? `${hoveredWeekDay.label}: ${hoveredWeekDay.wordsLearned} từ · ${hoveredWeekDay.correctAttempts}/${hoveredWeekDay.attempts} câu đúng`
                : '7 ngày gần nhất'}
            </span>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-xs bg-brand inline-block" />
                <span>Câu đúng</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-xs bg-brand/25 inline-block" />
                <span>Tổng câu / từ</span>
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="lg:col-span-7 flex flex-col">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <CardTitle className="text-sm flex items-center gap-2">
              <CalendarBlank className="size-4 text-brand" />
              <span>Nhịp độ học tập 24 tuần</span>
            </CardTitle>
            <div className="flex items-center gap-1.5">
              <Badge variant="success" size="sm">
                {totalActiveDays} ngày học
              </Badge>
              <Badge variant="neutral" size="sm">
                {totalStudyMinutes} phút
              </Badge>
            </div>
          </div>
          <CardDescription>Mức độ duy trì thói quen học tập hàng ngày theo tuần</CardDescription>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col justify-between gap-3">
          <div className="rounded-xl border border-line bg-sunken/35 p-3">
            <div
              className="grid gap-1 items-center"
              style={{ gridTemplateColumns: `22px repeat(${Math.max(1, calendarWeeks.length)}, minmax(0, 1fr))` }}
            >
              <div />
              {calendarWeeks.map((_, wIdx) => (
                <div
                  key={`m-${wIdx}`}
                  className="text-[10px] font-bold text-ink-muted text-center leading-none pb-1 whitespace-nowrap overflow-visible"
                >
                  {monthLabels[wIdx]}
                </div>
              ))}

              {WEEKDAY_LABELS.map((weekdayLabel, rowIdx) => (
                <React.Fragment key={weekdayLabel}>
                  <span className="text-[10px] font-bold text-ink-muted text-right pr-1 leading-none">
                    {weekdayLabel}
                  </span>
                  {calendarWeeks.map((week, wIdx) => {
                    const day = week[rowIdx];
                    if (!day) {
                      return <span key={`empty-${wIdx}-${rowIdx}`} className="w-full aspect-square" aria-hidden="true" />;
                    }
                    const isToday = day.date === todayIso;
                    return (
                      <button
                        key={day.date}
                        type="button"
                        onMouseEnter={() => setHoveredDay(day)}
                        onMouseLeave={() => setHoveredDay(null)}
                        onFocus={() => setHoveredDay(day)}
                        aria-label={`${formatVietnameseDate(day.date)}: ${day.wordsLearned} từ, ${day.attempts} câu, ${day.studyMinutes} phút`}
                        title={`${formatVietnameseDate(day.date)}: ${day.wordsLearned} từ · ${day.attempts} câu · ${day.studyMinutes} phút`}
                        className={`w-full aspect-square rounded-[3px] transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-brand/40 ${
                          HEATMAP_LEVEL_CLASSES[day.level] || HEATMAP_LEVEL_CLASSES[0]
                        } ${isToday ? 'ring-1 ring-ink/35' : ''}`}
                      />
                    );
                  })}
                </React.Fragment>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 text-xs text-ink-muted flex-wrap">
            <span className="min-h-4 tabular-nums">
              {hoveredDay
                ? `${formatVietnameseDate(hoveredDay.date)}: ${hoveredDay.wordsLearned} từ · ${hoveredDay.attempts} câu · ${hoveredDay.studyMinutes} phút`
                : 'Rê chuột vào ô bất kỳ để xem chi tiết ngày'}
            </span>
            <div className="flex items-center gap-1">
              <span>Ít</span>
              {[0, 1, 2, 3, 4].map((lvl) => (
                <span
                  key={lvl}
                  className={`size-3 rounded-[3px] inline-block ${HEATMAP_LEVEL_CLASSES[lvl]}`}
                />
              ))}
              <span>Nhiều</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </section>
  );
};
