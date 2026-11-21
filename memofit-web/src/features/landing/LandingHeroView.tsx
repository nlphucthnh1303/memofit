import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, Brain, Trophy } from 'lucide-react';

export interface LandingHeroViewProps {
  onGetStarted: () => void;
  onLogin: () => void;
}

export const LandingHeroView: React.FC<LandingHeroViewProps> = ({ onGetStarted, onLogin }) => {
  const highlights = [
    {
      icon: Brain,
      title: 'Thuật toán SuperMemo SM-2',
      desc: 'Tự động tính toán điểm vàng của đường cong lãng quên Ebbinghaus để nhắc nhở ôn tập chính xác.'
    },
    {
      icon: Sparkles,
      title: 'Vòng lặp sư phạm 3 bước',
      desc: 'Nạp từ vựng qua thẻ Flashcard 3D, đọc ngữ cảnh thực tế và rèn luyện ghép từ xáo trộn.'
    },
    {
      icon: Trophy,
      title: 'Khảo thí TOEIC chuẩn hoá',
      desc: 'Hệ thống đề thi xếp lớp tự động ước lượng band điểm và định tuyến lộ trình học cá nhân hóa.'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col justify-between selection:bg-slate-900 selection:text-white">
      <header className="max-w-6xl mx-auto w-full px-6 py-5 flex items-center justify-between border-b border-slate-200/70 dark:border-slate-800/80">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-slate-900 dark:bg-white flex items-center justify-center text-white dark:text-slate-900 font-black text-sm tracking-tighter">
            M
          </div>
          <span className="font-extrabold text-base tracking-tight">MEMOFIT</span>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={onLogin}
            className="px-3.5 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition"
          >
            Đăng nhập
          </button>
          <button
            onClick={onGetStarted}
            className="px-4 py-1.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold hover:bg-slate-800 dark:hover:bg-slate-100 transition shadow-xs"
          >
            Bắt đầu học
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-16 text-center flex flex-col items-center">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="flex flex-col items-center max-w-2xl"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-600 dark:text-slate-300 mb-6 shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>Nền tảng luyện thi TOEIC theo khoa học nhận thức</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight text-slate-900 dark:text-white mb-5">
            Luyện thi TOEIC thực chiến với phương pháp ghi nhớ dài hạn
          </h1>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-lg mb-8 leading-relaxed font-normal">
            Kết hợp vòng lặp sư phạm 3 bước, thuật toán ôn tập ngắt quãng SuperMemo SM-2 và trợ lý AI phân tích lỗi sai ngữ pháp thời gian thực.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
            <button
              onClick={onGetStarted}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-xs hover:bg-slate-800 dark:hover:bg-slate-100 transition shadow-sm flex items-center justify-center gap-2 group"
            >
              <span>Bắt đầu học miễn phí</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
            </button>
            <button
              onClick={onLogin}
              className="w-full sm:w-auto px-6 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 font-bold text-xs hover:border-slate-400 transition"
            >
              Tôi đã có tài khoản
            </button>
          </div>
        </motion.div>

        <div className="w-full max-w-3xl mt-12 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden text-left p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-slate-200 dark:bg-slate-700 inline-block" />
              <span className="w-3 h-3 rounded-full bg-slate-200 dark:bg-slate-700 inline-block" />
              <span className="w-3 h-3 rounded-full bg-slate-200 dark:bg-slate-700 inline-block" />
              <span className="text-xs font-mono text-slate-400 ml-2">app.memofit.vn/learn</span>
            </div>
            <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-0.5 rounded-md">
              Lộ trình Band B1
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 space-y-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Bước 1: Input</span>
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Flashcard 3D Ngữ Cảnh</p>
              <p className="text-[11px] text-slate-500 leading-relaxed font-normal">Từ vựng đi kèm ngữ cảnh thực, phiên âm IPA chuẩn và giọng phát âm bản xứ.</p>
            </div>
            <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 space-y-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Bước 2: Context</span>
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Đọc Ngữ Cảnh Mini</p>
              <p className="text-[11px] text-slate-500 leading-relaxed font-normal">Đoạn văn ngắn 40-80 từ kèm tính năng tương tác chạm vào từ tra nghĩa tức thì.</p>
            </div>
            <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 space-y-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Bước 3: Production</span>
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Ghép Từ Xáo Trộn</p>
              <p className="text-[11px] text-slate-500 leading-relaxed font-normal">Sắp xếp các mảnh từ vựng thành câu hoàn chỉnh và nhận phản hồi tức thì.</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mt-12 text-left w-full">
          {highlights.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xs space-y-2"
              >
                <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center">
                  <Icon className="w-4 h-4" />
                </div>
                <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-normal">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </main>

      <footer className="max-w-6xl mx-auto w-full px-6 py-6 border-t border-slate-200/70 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-4">
        <span>© 2026 Memofit. Nền tảng học tiếng Anh chuẩn hoá CEFR & TOEIC.</span>
        <div className="flex items-center gap-4">
          <button onClick={onLogin} className="hover:text-slate-700 dark:hover:text-slate-200">Đăng nhập</button>
          <button onClick={onGetStarted} className="hover:text-slate-700 dark:hover:text-slate-200">Bắt đầu học</button>
        </div>
      </footer>
    </div>
  );
};
