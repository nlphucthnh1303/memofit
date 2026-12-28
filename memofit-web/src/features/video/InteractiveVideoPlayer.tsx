import React, { useState, useEffect } from 'react';
import { Play, Pause, ArrowLeft, SpeakerHigh, Globe, Sparkle } from '@phosphor-icons/react';
import { type InteractiveVideo, type VideoSubtitle } from '../../services/videoService';

interface InteractiveVideoPlayerProps {
  video: InteractiveVideo;
  onBack: () => void;
}

export const InteractiveVideoPlayer: React.FC<InteractiveVideoPlayerProps> = ({
  video,
  onBack
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [showViSubtitle, setShowViSubtitle] = useState(true);
  const [dictationText, setDictationText] = useState('');
  const [isDictationMode, setIsDictationMode] = useState(false);
  const [selectedWord, setSelectedWord] = useState<string | null>(null);

  const subtitles: VideoSubtitle[] = video.subtitles || [
    {
      start_time: 0,
      end_time: 6,
      text_en: 'Welcome to this specialized workplace communication session.',
      text_vi: 'Chào mừng các bạn đến với buổi học giao tiếp công sở chuyên sâu.'
    },
    {
      start_time: 6,
      end_time: 14,
      text_en: 'Today we will discuss how to negotiate project deadlines effectively.',
      text_vi: 'Hôm nay chúng ta sẽ thảo luận cách đàm phán thời hạn dự án hiệu quả.'
    }
  ];

  const activeSubtitle = subtitles.find(
    (s) => currentTime >= s.start_time && currentTime <= s.end_time
  ) || subtitles[0];

  useEffect(() => {
    let interval: any;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentTime((prev) => {
          const next = prev + 0.5;
          const max = video.duration_s || 30;
          return next > max ? 0 : next;
        });
      }, 500);
    }
    return () => clearInterval(interval);
  }, [isPlaying, video.duration_s]);

  const handleTogglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const handleWordClick = (word: string) => {
    const clean = word.replace(/[.,/#!$%^&*;:{}=\-_`~()]/g, '').trim();
    setSelectedWord(clean);
    if ('speechSynthesis' in window) {
      const u = new SpeechSynthesisUtterance(clean);
      u.lang = 'en-US';
      window.speechSynthesis.speak(u);
    }
  };

  return (
    <div className="max-w-3xl mx-auto w-full p-4 flex flex-col space-y-4 pb-24">
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại danh mục video</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsDictationMode(!isDictationMode)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
              isDictationMode
                ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300'
            }`}
          >
            Chép chính tả
          </button>

          <button
            onClick={() => setShowViSubtitle(!showViSubtitle)}
            className="p-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:border-slate-300 transition"
            title="Bật/Tắt phụ đề tiếng Việt"
          >
            <Globe className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="w-full bg-slate-950 rounded-2xl overflow-hidden aspect-video relative flex flex-col justify-between p-6 shadow-md text-white border border-slate-800">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span className="font-semibold text-white tracking-wide">{video.title}</span>
          <span className="font-mono text-[11px]">{Math.floor(currentTime)}s / {video.duration_s || 30}s</span>
        </div>

        <div className="flex justify-center items-center">
          <button
            onClick={handleTogglePlay}
            className="w-14 h-14 rounded-full bg-white text-slate-950 hover:scale-105 flex items-center justify-center shadow-lg transition"
          >
            {isPlaying ? <Pause weight="fill" className="w-6 h-6 text-slate-950" /> : <Play weight="fill" className="w-6 h-6 text-slate-950 ml-0.5" />}
          </button>
        </div>

        <div className="bg-slate-900/90 backdrop-blur-md rounded-xl p-4 text-center space-y-1 border border-white/10">
          <p className="text-sm font-semibold text-white leading-relaxed">
            {activeSubtitle.text_en.split(' ').map((w, idx) => (
              <span
                key={idx}
                onClick={() => handleWordClick(w)}
                className="cursor-pointer hover:text-emerald-400 hover:underline px-0.5 inline-block"
              >
                {w}
              </span>
            ))}
          </p>

          {showViSubtitle && activeSubtitle.text_vi && (
            <p className="text-xs text-slate-400 font-normal">
              {activeSubtitle.text_vi}
            </p>
          )}
        </div>
      </div>

      {selectedWord && (
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 rounded-xl flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <SpeakerHigh className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span className="font-bold text-slate-900 dark:text-white">{selectedWord}</span>
            <span className="text-slate-500 dark:text-slate-400">• Đã phát âm chuẩn giọng bản xứ</span>
          </div>
          <button onClick={() => setSelectedWord(null)} className="text-slate-400 hover:text-slate-600">✕</button>
        </div>
      )}

      {isDictationMode && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
            <Sparkle className="w-3.5 h-3.5 text-indigo-500" />
            <span>Chế độ Luyện Nghe & Chép Chính Tả:</span>
          </div>
          <textarea
            rows={3}
            value={dictationText}
            onChange={(e) => setDictationText(e.target.value)}
            placeholder="Gõ lại câu tiếng Anh bạn vừa nghe được trong video..."
            className="w-full p-3 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 rounded-xl text-xs focus:outline-hidden focus:border-slate-400 text-slate-800 dark:text-slate-200"
          />
        </div>
      )}
    </div>
  );
};
