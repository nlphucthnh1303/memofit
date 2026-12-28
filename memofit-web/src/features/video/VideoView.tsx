import React, { useEffect, useState } from 'react';
import { Play, VideoCamera, MagnifyingGlass, Clock } from '@phosphor-icons/react';
import { videoService, type InteractiveVideo } from '../../services/videoService';
import { InteractiveVideoPlayer } from './InteractiveVideoPlayer';
import { Skeleton } from '../../components/feedback/Skeleton';

export const VideoView: React.FC = () => {
  const [videos, setVideos] = useState<InteractiveVideo[]>([]);
  const [selectedVideo, setSelectedVideo] = useState<InteractiveVideo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeBand, setActiveBand] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchVideos = async () => {
    setIsLoading(true);
    try {
      const data = await videoService.getVideos();
      setVideos(data);
    } catch {
      setVideos([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchVideos();
  }, []);

  if (selectedVideo) {
    return (
      <InteractiveVideoPlayer
        video={selectedVideo}
        onBack={() => setSelectedVideo(null)}
      />
    );
  }

  const filteredVideos = videos.filter((v) => {
    const matchesBand = activeBand === 'ALL' || v.level === activeBand;
    const matchesSearch = v.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesBand && matchesSearch;
  });

  return (
    <div className="max-w-4xl mx-auto w-full p-4 flex flex-col space-y-6 pb-24">
      <div className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-1.5">
        <span className="text-[11px] font-bold uppercase tracking-widest text-slate-400 block">
          VIDEO BÀI GIẢNG TƯƠNG TÁC
        </span>
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Học Tiếng Anh Qua Video & Phụ Đề Chuẩn</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 font-normal leading-relaxed">
          Chạm vào bất kỳ từ vựng nào trong phụ đề video để tra nghĩa tức thì và luyện nghe chính tả.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <MagnifyingGlass className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm kiếm bài giảng video..."
            className="w-full pl-9 pr-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-hidden focus:border-slate-400 text-slate-800 dark:text-slate-200"
          />
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {['ALL', 'A1', 'A2', 'B1', 'B2', 'C1'].map((band) => (
            <button
              key={band}
              onClick={() => setActiveBand(band)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                activeBand === band
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-xs'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300'
              }`}
            >
              {band === 'ALL' ? 'Tất cả' : `Band ${band}`}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Skeleton className="h-44 w-full rounded-2xl" />
          <Skeleton className="h-44 w-full rounded-2xl" />
        </div>
      ) : filteredVideos.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 space-y-2">
          <VideoCamera className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">Chưa tìm thấy video bài giảng phù hợp</p>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Hệ thống đang chuẩn bị thêm các video bài giảng mới. Vui lòng thử chọn cấp độ CEFR khác.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filteredVideos.map((v) => (
            <div
              key={v.id}
              onClick={() => setSelectedVideo(v)}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-400 rounded-2xl overflow-hidden shadow-xs transition-all cursor-pointer flex flex-col justify-between group"
            >
              <div className="aspect-video bg-slate-950 relative flex items-center justify-center text-white">
                <div className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-xs flex items-center justify-center group-hover:bg-white/20 transition">
                  <Play weight="fill" className="w-4 h-4 text-white ml-0.5" />
                </div>
                <span className="absolute bottom-2 right-2 px-2 py-0.5 bg-black/80 rounded-md text-[10px] font-mono text-white flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {v.duration_s || 120}s
                </span>
                {v.level && (
                  <span className="absolute top-2 left-2 px-2 py-0.5 bg-slate-800/90 border border-white/10 rounded-md text-[10px] font-bold text-white uppercase">
                    {v.level}
                  </span>
                )}
              </div>

              <div className="p-4 space-y-2">
                <h3 className="font-semibold text-slate-900 dark:text-white text-xs line-clamp-2 group-hover:text-emerald-600 transition">
                  {v.title}
                </h3>
                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <span>{v.category || 'Giao tiếp'}</span>
                  <span>{v._count?.subtitles || 0} phụ đề</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
