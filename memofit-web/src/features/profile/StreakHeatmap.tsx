import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, Clock } from '@phosphor-icons/react';
import { type HeatmapDay } from '../../services/analyticsService';

interface StreakHeatmapProps {
  records: HeatmapDay[];
  year: number;
}

interface DayCell {
  date: string;
  month: number;
  record?: HeatmapDay;
}

const CELL = 12;
const GAP = 4;
const STEP = CELL + GAP;

const months = ['Th1', 'Th2', 'Th3', 'Th4', 'Th5', 'Th6', 'Th7', 'Th8', 'Th9', 'Th10', 'Th11', 'Th12'];

const levelClass = ['bg-heat-0', 'bg-heat-1', 'bg-heat-2', 'bg-heat-3', 'bg-heat-4'];

const toDateKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const StreakHeatmap: React.FC<StreakHeatmapProps> = ({ records, year }) => {
  const [hoveredDay, setHoveredDay] = useState<{ day: HeatmapDay; x: number; y: number } | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const recordMap = new Map<string, HeatmapDay>();
  records.forEach((r) => recordMap.set(r.date, r));

  const startDayOfWeek = (new Date(year, 0, 1).getDay() + 6) % 7;
  const totalDays = 365 + (year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0) ? 1 : 0);
  const weeks: Array<Array<DayCell | null>> = [];
  let currentWeek: Array<DayCell | null> = Array.from({ length: startDayOfWeek }, () => null);

  for (let day = 0; day < totalDays; day++) {
    const d = new Date(year, 0, day + 1);
    const dateStr = toDateKey(d);
    currentWeek.push({ date: dateStr, month: d.getMonth(), record: recordMap.get(dateStr) });
    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  }
  if (currentWeek.length > 0) {
    while (currentWeek.length < 7) currentWeek.push(null);
    weeks.push(currentWeek);
  }

  const monthPositions: Array<{ month: string; weekIndex: number }> = [];
  let lastMonth = -1;
  weeks.forEach((week, wIndex) => {
    const firstDay = week.find((item) => item !== null);
    if (firstDay && firstDay.month !== lastMonth) {
      monthPositions.push({ month: months[firstDay.month], weekIndex: wIndex });
      lastMonth = firstDay.month;
    }
  });

  const todayKey = toDateKey(new Date());
  const todayWeekIndex = weeks.findIndex((week) => week.some((item) => item?.date === todayKey));

  useEffect(() => {
    const el = scrollRef.current;
    if (!el || todayWeekIndex < 0) return;
    const target = todayWeekIndex * STEP - el.clientWidth + 80;
    el.scrollLeft = Math.max(0, target);
  }, [todayWeekIndex]);

  return (
    <section aria-labelledby="heatmap-title" className="rounded-2xl border-2 border-line bg-surface p-5 flex flex-col gap-4 min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 id="heatmap-title" className="text-base font-extrabold text-ink">
            Biểu đồ nhiệt chuỗi ngày học ({year})
          </h2>
          <p className="text-xs text-ink-soft mt-0.5">Mỗi ô là một ngày. Màu càng đậm, bạn học càng nhiều.</p>
        </div>
        <div className="flex items-center gap-2 text-xs font-medium text-ink-muted shrink-0">
          <span>Ít</span>
          <div className="flex items-center gap-1">
            {levelClass.map((cls) => (
              <span key={cls} className={`w-3 h-3 rounded-[3px] ${cls}`} />
            ))}
          </div>
          <span>Nhiều</span>
        </div>
      </div>

      <div ref={scrollRef} className="w-full overflow-x-auto no-scrollbar">
        <div className="inline-flex flex-col">
          <div className="relative h-5 ml-8" style={{ width: `${weeks.length * STEP - GAP}px` }}>
            {monthPositions.map(({ month, weekIndex }) => (
              <span
                key={month}
                className="absolute top-0 text-[11px] font-medium text-ink-muted"
                style={{ left: `${weekIndex * STEP}px` }}
              >
                {month}
              </span>
            ))}
          </div>

          <div className="flex items-start gap-2">
            <div className="flex flex-col gap-1 w-6 shrink-0 text-[11px] font-medium text-ink-muted">
              {['T2', '', 'T4', '', 'T6', '', 'CN'].map((label, i) => (
                <span key={i} className="h-3 leading-3">
                  {label}
                </span>
              ))}
            </div>

            <div className="flex gap-1">
              {weeks.map((week, wIndex) => (
                <div key={wIndex} className="flex flex-col gap-1">
                  {week.map((item, dIndex) => {
                    if (!item) {
                      return <div key={dIndex} className="w-3 h-3" />;
                    }
                    const level = item.record ? item.record.level : 0;
                    const wordsCount = item.record ? item.record.wordsCount : 0;
                    const minutes = item.record ? item.record.minutes : 0;
                    const isToday = item.date === todayKey;
                    return (
                      <div
                        key={dIndex}
                        data-testid="heatmap-cell"
                        data-level={level}
                        data-date={item.date}
                        onMouseEnter={(e) => {
                          const rect = e.currentTarget.getBoundingClientRect();
                          setHoveredDay({
                            day: { date: item.date, count: wordsCount, wordsCount, minutes, level },
                            x: rect.left + rect.width / 2,
                            y: rect.top
                          });
                        }}
                        onMouseLeave={() => setHoveredDay(null)}
                        className={`w-3 h-3 rounded-[3px] cursor-pointer ${levelClass[level] ?? levelClass[0]} ${
                          isToday ? 'outline-2 outline-offset-1 outline-brand' : ''
                        }`}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {hoveredDay && (
        <div
          role="tooltip"
          className="fixed z-50 pointer-events-none -translate-x-1/2 -translate-y-full bg-ink text-surface text-xs font-medium py-2 px-3 rounded-lg shadow-float"
          style={{ left: `${hoveredDay.x}px`, top: `${hoveredDay.y - 8}px` }}
        >
          <div className="font-semibold tabular-nums">{hoveredDay.day.date}</div>
          <div className="flex items-center gap-3 mt-1 opacity-90 tabular-nums">
            <span className="flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5" />
              {hoveredDay.day.wordsCount} từ vựng
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {hoveredDay.day.minutes} phút
            </span>
          </div>
        </div>
      )}
    </section>
  );
};
