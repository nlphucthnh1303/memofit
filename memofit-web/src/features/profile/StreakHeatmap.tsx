import React, { useState } from 'react';
import { Flame, Trophy, Calendar, BookOpen, Clock } from 'lucide-react';
import { type HeatmapDay, type UserStreakInfo } from '../../services/analyticsService';

interface StreakHeatmapProps {
  streakInfo: UserStreakInfo | null;
  records: HeatmapDay[];
  year: number;
}

export const StreakHeatmap: React.FC<StreakHeatmapProps> = ({ streakInfo, records, year }) => {
  const [hoveredDay, setHoveredDay] = useState<{ day: HeatmapDay; x: number; y: number } | null>(null);

  const recordMap = new Map<string, HeatmapDay>();
  records.forEach((r) => recordMap.set(r.date, r));

  const startDate = new Date(year, 0, 1);
  const startDayOfWeek = (startDate.getDay() + 6) % 7;

  const totalDays = 365 + (year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0) ? 1 : 0);
  const weeks: Array<Array<{ date: string; dayOfMonth: number; month: number; record?: HeatmapDay } | null>> = [];

  let currentWeek: Array<{ date: string; dayOfMonth: number; month: number; record?: HeatmapDay } | null> = [];
  for (let i = 0; i < startDayOfWeek; i++) {
    currentWeek.push(null);
  }

  for (let day = 0; day < totalDays; day++) {
    const d = new Date(year, 0, day + 1);
    const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const rec = recordMap.get(dateStr);

    currentWeek.push({
      date: dateStr,
      dayOfMonth: d.getDate(),
      month: d.getMonth(),
      record: rec
    });

    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  }

  if (currentWeek.length > 0) {
    while (currentWeek.length < 7) {
      currentWeek.push(null);
    }
    weeks.push(currentWeek);
  }

  const months = ['Th1', 'Th2', 'Th3', 'Th4', 'Th5', 'Th6', 'Th7', 'Th8', 'Th9', 'Th10', 'Th11', 'Th12'];

  const monthPositions: Array<{ month: string; weekIndex: number }> = [];
  let lastMonth = -1;
  weeks.forEach((week, wIndex) => {
    const firstDay = week.find((item) => item !== null);
    if (firstDay && firstDay.month !== lastMonth) {
      monthPositions.push({
        month: months[firstDay.month],
        weekIndex: wIndex
      });
      lastMonth = firstDay.month;
    }
  });

  const getCellColor = (level: number) => {
    switch (level) {
      case 1:
        return 'bg-[#9be9a8] dark:bg-[#0e4429] border-[#7bc96f]/40';
      case 2:
        return 'bg-[#40c463] dark:bg-[#006d32] border-[#239a3b]/40';
      case 3:
        return 'bg-[#30a14e] dark:bg-[#26a641] border-[#196127]/40';
      case 4:
        return 'bg-[#216e39] dark:bg-[#39d353] border-[#104318]/40';
      default:
        return 'bg-[#ebedf0] dark:bg-[#152a38] border-transparent';
    }
  };

  return (
    <div className="bg-white dark:bg-[#0a2533] border border-[#e1e5e8] dark:border-[#1c3b4a] rounded-2xl p-6 shadow-sm flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-[#001e2b] dark:text-[#f9fbfa] flex items-center gap-2">
            <Flame className="w-5 h-5 text-amber-500 fill-amber-500" />
            Biểu Đồ Nhiệt Chuỗi Ngày Học ({year})
          </h3>
          <p className="text-xs text-[#5c6c7a] dark:text-[#a8b3bc] mt-0.5">
            Ghi nhận hoạt động học tập liên tục và khối lượng kiến thức tích lũy mỗi ngày
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-[#5c6c7a] dark:text-[#a8b3bc]">
          <span>Ít</span>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-xs bg-[#ebedf0] dark:bg-[#152a38]" />
            <div className="w-3 h-3 rounded-xs bg-[#9be9a8] dark:bg-[#0e4429]" />
            <div className="w-3 h-3 rounded-xs bg-[#40c463] dark:bg-[#006d32]" />
            <div className="w-3 h-3 rounded-xs bg-[#30a14e] dark:bg-[#26a641]" />
            <div className="w-3 h-3 rounded-xs bg-[#216e39] dark:bg-[#39d353]" />
          </div>
          <span>Nhiều</span>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-[#f4f7f6] dark:bg-[#103242] p-3.5 rounded-xl border border-[#e1e5e8] dark:border-[#1c3b4a]">
          <div className="flex items-center gap-2 text-amber-500 text-xs font-bold uppercase tracking-wider">
            <Flame className="w-4 h-4 fill-amber-500" />
            Chuỗi Hiện Tại
          </div>
          <div className="text-2xl font-black text-[#001e2b] dark:text-[#f9fbfa] mt-1">
            {streakInfo ? streakInfo.currentStreak : 0} <span className="text-xs font-medium text-[#7c8c9a]">ngày</span>
          </div>
        </div>

        <div className="bg-[#f4f7f6] dark:bg-[#103242] p-3.5 rounded-xl border border-[#e1e5e8] dark:border-[#1c3b4a]">
          <div className="flex items-center gap-2 text-emerald-500 text-xs font-bold uppercase tracking-wider">
            <Trophy className="w-4 h-4 fill-emerald-500" />
            Kỷ Lục Chuỗi
          </div>
          <div className="text-2xl font-black text-[#001e2b] dark:text-[#f9fbfa] mt-1">
            {streakInfo ? streakInfo.longestStreak : 0} <span className="text-xs font-medium text-[#7c8c9a]">ngày</span>
          </div>
        </div>

        <div className="bg-[#f4f7f6] dark:bg-[#103242] p-3.5 rounded-xl border border-[#e1e5e8] dark:border-[#1c3b4a]">
          <div className="flex items-center gap-2 text-blue-500 text-xs font-bold uppercase tracking-wider">
            <Calendar className="w-4 h-4" />
            Ngày Học
          </div>
          <div className="text-2xl font-black text-[#001e2b] dark:text-[#f9fbfa] mt-1">
            {streakInfo ? streakInfo.totalActiveDays : 0} <span className="text-xs font-medium text-[#7c8c9a]">ngày</span>
          </div>
        </div>

        <div className="bg-[#f4f7f6] dark:bg-[#103242] p-3.5 rounded-xl border border-[#e1e5e8] dark:border-[#1c3b4a]">
          <div className="flex items-center gap-2 text-violet-500 text-xs font-bold uppercase tracking-wider">
            <BookOpen className="w-4 h-4" />
            Từ Vựng Đã Nạp
          </div>
          <div className="text-2xl font-black text-[#001e2b] dark:text-[#f9fbfa] mt-1">
            {streakInfo ? streakInfo.totalWords : 0} <span className="text-xs font-medium text-[#7c8c9a]">từ</span>
          </div>
        </div>
      </div>

      <div className="w-full overflow-x-auto pb-2 relative">
        <div className="inline-block min-w-full">
          <div className="relative h-4 mb-1.5 ml-7" style={{ width: `${weeks.length * 16 - 4}px` }}>
            {monthPositions.map(({ month, weekIndex }) => (
              <span
                key={month}
                className="absolute text-[11px] font-semibold text-[#7c8c9a] dark:text-[#5c6c7a]"
                style={{ left: `${weekIndex * 16}px` }}
              >
                {month}
              </span>
            ))}
          </div>

          <div className="flex gap-1.5 items-start">
            <div className="flex flex-col gap-1 text-[10px] font-semibold text-[#7c8c9a] dark:text-[#5c6c7a] w-6 shrink-0">
              <span className="h-3 leading-none flex items-center">T2</span>
              <span className="h-3 leading-none flex items-center invisible">T3</span>
              <span className="h-3 leading-none flex items-center">T4</span>
              <span className="h-3 leading-none flex items-center invisible">T5</span>
              <span className="h-3 leading-none flex items-center">T6</span>
              <span className="h-3 leading-none flex items-center invisible">T7</span>
              <span className="h-3 leading-none flex items-center">CN</span>
            </div>

            <div className="flex gap-1">
              {weeks.map((week, wIndex) => (
                <div key={wIndex} className="flex flex-col gap-1">
                  {week.map((item, dIndex) => {
                    if (!item) {
                      return <div key={dIndex} className="w-3 h-3 rounded-xs opacity-0" />;
                    }

                    const level = item.record ? item.record.level : 0;
                    const wordsCount = item.record ? item.record.wordsCount : 0;
                    const minutes = item.record ? item.record.minutes : 0;

                    return (
                      <div
                        key={dIndex}
                        onMouseEnter={(e) => {
                          const rect = e.currentTarget.getBoundingClientRect();
                          setHoveredDay({
                            day: {
                              date: item.date,
                              count: wordsCount,
                              wordsCount,
                              minutes,
                              level
                            },
                            x: rect.left,
                            y: rect.top
                          });
                        }}
                        onMouseLeave={() => setHoveredDay(null)}
                        className={`w-3 h-3 rounded-xs transition-colors cursor-pointer border ${getCellColor(level)}`}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>

        {hoveredDay && (
          <div
            className="fixed z-50 pointer-events-none -translate-x-1/2 -translate-y-full mb-2 bg-[#001e2b] dark:bg-white text-white dark:text-[#001e2b] text-[11px] font-medium py-1.5 px-3 rounded-lg shadow-xl border border-white/10 dark:border-black/10"
            style={{
              left: `${hoveredDay.x + 6}px`,
              top: `${hoveredDay.y - 6}px`
            }}
          >
            <div className="font-bold">{hoveredDay.day.date}</div>
            <div className="flex items-center gap-3 mt-0.5 text-[10px] opacity-90">
              <span className="flex items-center gap-1">
                <BookOpen className="w-3 h-3" />
                {hoveredDay.day.wordsCount} từ vựng
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {hoveredDay.day.minutes} phút
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
