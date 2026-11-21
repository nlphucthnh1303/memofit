import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Volume2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { BrandWordmark } from '../../components/brand/BrandMark';
import { PathNode, pathOffsetAt, type PathNodeState } from '../roadmap/PathNode';
import { CEFR_LEVELS } from '../../constants/cefrLevels';
import { calculateSm2Interval } from '../../services/srsService';

export interface LandingHeroViewProps {
  onGetStarted: () => void;
  onLogin: () => void;
}

const heroPath: PathNodeState[] = ['done', 'done', 'current', 'locked', 'locked'];

const buildReviewLadder = () => {
  const ladder: number[] = [];
  let interval = 0;
  for (let repetitions = 0; repetitions < 5; repetitions++) {
    interval = calculateSm2Interval(repetitions, interval, 2.5, 4);
    ladder.push(interval);
  }
  return ladder;
};

const reviewLadder = buildReviewLadder();
const longestInterval = Math.max(...reviewLadder);

const scrambleWords = ['habits', 'improve', 'Small', 'English', 'your'];

export const LandingHeroView: React.FC<LandingHeroViewProps> = ({ onGetStarted, onLogin }) => {
  const reduceMotion = useReducedMotion();
  const rise = (delay: number) =>
    reduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 20 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, margin: '-60px' },
          transition: { duration: 0.45, delay, ease: [0.16, 1, 0.3, 1] as const }
        };

  return (
    <div className="min-h-dvh bg-ground text-ink">
      <header className="w-full max-w-6xl mx-auto px-4 sm:px-8 h-20 flex items-center justify-between gap-4">
        <BrandWordmark size={36} />
        <nav className="flex items-center gap-1 sm:gap-2">
          <Button variant="ghost" size="sm" onClick={onLogin}>
            Đăng nhập
          </Button>
          <Button size="sm" onClick={onGetStarted}>
            Bắt đầu học
          </Button>
        </nav>
      </header>

      <main>
        <section className="w-full max-w-6xl mx-auto px-4 sm:px-8 pt-8 sm:pt-14 pb-20 lg:pb-28 grid grid-cols-1 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] gap-14 lg:gap-10 items-center">
          <div className="max-w-xl">
            <motion.h1
              {...rise(0)}
              className="text-[40px] leading-[1.05] sm:text-[56px] lg:text-[64px] font-extrabold tracking-[-0.03em] text-ink"
            >
              Nhớ từ vựng lâu, mỗi ngày một chút
            </motion.h1>
            <motion.p {...rise(0.08)} className="mt-6 text-lg sm:text-xl text-ink-soft leading-relaxed">
              Memofit dẫn bạn theo lộ trình CEFR từ A1 đến C2. Mỗi bài có thẻ từ, đọc ngữ cảnh và luyện tập, rồi thuật toán
              SM-2 nhắc bạn ôn lại đúng lúc sắp quên.
            </motion.p>
            <motion.div {...rise(0.16)} className="mt-9 flex flex-col sm:flex-row gap-3">
              <Button size="lg" onClick={onGetStarted}>
                <span>Bắt đầu học miễn phí</span>
                <ArrowRight className="w-5 h-5" strokeWidth={2.5} />
              </Button>
              <Button variant="secondary" size="lg" onClick={onLogin}>
                Tôi đã có tài khoản
              </Button>
            </motion.div>
          </div>

          <motion.div {...rise(0.12)} aria-hidden="true" data-ui className="w-full max-w-md mx-auto lg:mr-0">
            <div className="rounded-3xl border-2 border-line p-5 sm:p-6">
              <div className="rounded-2xl bg-brand text-on-brand border-b-4 border-brand-edge px-5 py-4">
                <p className="text-sm font-semibold opacity-85">Cấp độ B1 · Độc lập</p>
                <p className="mt-0.5 text-xl font-extrabold">Lộ trình của bạn</p>
              </div>
              <div className="flex flex-col items-center gap-16 pt-16 pb-4 [--path-scale:0.8] sm:[--path-scale:1]">
                {heroPath.map((state, idx) => (
                  <PathNode key={idx} state={state} offset={pathOffsetAt(idx)} interactive={false} />
                ))}
              </div>
            </div>
          </motion.div>
        </section>

        <section aria-labelledby="loop-title" className="bg-sunken">
          <div className="w-full max-w-6xl mx-auto px-4 sm:px-8 py-20 lg:py-28">
            <motion.h2 {...rise(0)} id="loop-title" className="text-[32px] sm:text-[40px] font-extrabold tracking-tight leading-tight">
              Một bài học, ba bước
            </motion.h2>
            <motion.p {...rise(0.06)} className="mt-3 text-lg text-ink-soft max-w-xl leading-relaxed">
              Từ mới được gặp ba lần theo ba cách khác nhau trước khi bạn rời bài học.
            </motion.p>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-5">
              <motion.article {...rise(0.08)} className="rounded-3xl bg-surface border-2 border-line p-5 sm:p-6 flex flex-col gap-5">
                <div data-ui className="rounded-2xl border-2 border-line border-b-[5px] p-5 h-44 flex flex-col justify-between items-center text-center">
                  <div className="w-full flex items-center justify-between">
                    <span className="h-6 px-2 rounded-lg bg-sunken text-xs font-semibold text-ink-soft flex items-center">verb</span>
                    <span className="w-9 h-9 rounded-xl bg-brand-soft text-brand-ink flex items-center justify-center">
                      <Volume2 className="w-4 h-4" strokeWidth={2.5} />
                    </span>
                  </div>
                  <div>
                    <p className="text-3xl font-extrabold tracking-tight">improve</p>
                    <p className="text-ink-muted">/ɪmˈpruːv/</p>
                  </div>
                  <span />
                </div>
                <div>
                  <h3 className="text-xl font-extrabold">Thẻ từ vựng</h3>
                  <p className="mt-1.5 text-base text-ink-soft leading-relaxed">Lật thẻ để xem nghĩa, nghe phát âm và đọc câu ví dụ.</p>
                </div>
              </motion.article>

              <motion.article {...rise(0.16)} className="rounded-3xl bg-surface border-2 border-line p-5 sm:p-6 flex flex-col gap-5">
                <div data-ui className="rounded-2xl bg-sunken p-5 h-44 flex flex-col justify-center gap-3">
                  <p className="text-lg leading-[1.9]">
                    Small daily habits can{' '}
                    <span className="px-1.5 py-0.5 rounded-lg bg-brand-soft text-brand-ink font-bold border-b-[3px] border-brand-line">
                      improve
                    </span>{' '}
                    your English.
                  </p>
                  <p className="text-sm font-semibold text-brand-ink">improve · cải thiện</p>
                </div>
                <div>
                  <h3 className="text-xl font-extrabold">Đọc trong ngữ cảnh</h3>
                  <p className="mt-1.5 text-base text-ink-soft leading-relaxed">Gặp lại từ mới trong một đoạn văn ngắn, chạm vào từ để tra nghĩa.</p>
                </div>
              </motion.article>

              <motion.article {...rise(0.24)} className="rounded-3xl bg-surface border-2 border-line p-5 sm:p-6 flex flex-col gap-5">
                <div data-ui className="rounded-2xl border-2 border-dashed border-line-strong p-4 h-44 flex flex-wrap content-center justify-center gap-2">
                  {scrambleWords.map((word) => (
                    <span
                      key={word}
                      className="press press-sm h-10 px-3.5 rounded-xl border-2 border-line bg-surface text-[15px] font-semibold flex items-center"
                    >
                      {word}
                    </span>
                  ))}
                </div>
                <div>
                  <h3 className="text-xl font-extrabold">Luyện tập</h3>
                  <p className="mt-1.5 text-base text-ink-soft leading-relaxed">
                    Ghép câu và trả lời trắc nghiệm. Sai ở đâu, gia sư AI giải thích ngay ở đó.
                  </p>
                </div>
              </motion.article>
            </div>
          </div>
        </section>

        <section aria-labelledby="srs-title" className="w-full max-w-6xl mx-auto px-4 sm:px-8 py-20 lg:py-28 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="max-w-lg">
            <motion.h2 {...rise(0)} id="srs-title" className="text-[32px] sm:text-[40px] font-extrabold tracking-tight leading-tight">
              Ôn lại đúng lúc sắp quên
            </motion.h2>
            <motion.p {...rise(0.06)} className="mt-4 text-lg text-ink-soft leading-relaxed">
              Mỗi lần bạn nhớ đúng, lần ôn kế tiếp được dời xa hơn. Từ nào còn khó sẽ quay lại sớm, nên thời gian ôn tập luôn dành cho
              những từ cần nhất.
            </motion.p>
          </div>

          <motion.figure {...rise(0.1)} className="rounded-3xl border-2 border-line p-5 sm:p-7">
            <figcaption className="text-base font-bold">Khoảng cách giữa các lần ôn khi bạn nhớ đúng liên tục</figcaption>
            <div className="mt-5 flex flex-col gap-3">
              {reviewLadder.map((days, idx) => (
                <div key={idx} className="grid grid-cols-[64px_minmax(0,1fr)] items-center gap-3">
                  <span className="text-sm font-semibold text-ink-muted">Lần {idx + 1}</span>
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="h-7 rounded-lg bg-brand shrink-0"
                      style={{ width: `${Math.max(6, (days / longestInterval) * 68)}%` }}
                    />
                    <span className="text-[15px] font-extrabold whitespace-nowrap">{days} ngày</span>
                  </div>
                </div>
              ))}
            </div>
          </motion.figure>
        </section>

        <section aria-labelledby="levels-title" className="w-full max-w-6xl mx-auto px-4 sm:px-8 pb-20 lg:pb-28">
          <motion.h2 {...rise(0)} id="levels-title" className="text-[32px] sm:text-[40px] font-extrabold tracking-tight leading-tight">
            Sáu cấp độ CEFR
          </motion.h2>
          <motion.p {...rise(0.06)} className="mt-3 text-lg text-ink-soft max-w-xl leading-relaxed">
            Chọn cấp độ phù hợp, hoặc làm bài kiểm tra xếp lớp để biết mình đang ở đâu.
          </motion.p>
          <ol className="mt-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {CEFR_LEVELS.map((level, idx) => (
              <motion.li
                key={level.code}
                {...rise(0.04 * idx)}
                className="rounded-2xl border-2 border-line p-4 sm:p-5 flex flex-col gap-3"
              >
                <span className="w-12 h-12 rounded-xl bg-brand-soft text-brand-ink flex items-center justify-center text-lg font-extrabold">
                  {level.code}
                </span>
                <span>
                  <span className="block text-base font-bold leading-snug">{level.descriptor}</span>
                  <span className="block text-sm text-ink-muted mt-0.5">{level.stage}</span>
                </span>
              </motion.li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="cta-title" className="bg-brand text-on-brand">
          <div className="w-full max-w-6xl mx-auto px-4 sm:px-8 py-16 lg:py-20 flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div>
              <h2 id="cta-title" className="text-[30px] sm:text-[40px] font-extrabold tracking-tight leading-tight">
                Bài học đầu tiên chỉ mất vài phút
              </h2>
              <p className="mt-2 text-lg opacity-90">Tạo tài khoản, chọn mục tiêu và bắt đầu từ ải đầu tiên.</p>
            </div>
            <Button variant="accent" size="lg" onClick={onGetStarted} className="shrink-0">
              <span>Tạo tài khoản miễn phí</span>
              <ArrowRight className="w-5 h-5" strokeWidth={2.5} />
            </Button>
          </div>
        </section>
      </main>

      <footer className="w-full max-w-6xl mx-auto px-4 sm:px-8 py-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex flex-col gap-2">
          <BrandWordmark size={32} />
          <span className="text-sm text-ink-muted">© 2026 Memofit · Học từ vựng tiếng Anh theo chuẩn CEFR</span>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={onLogin}>
            Đăng nhập
          </Button>
          <Button variant="ghost" size="sm" onClick={onGetStarted}>
            Bắt đầu học
          </Button>
        </div>
      </footer>
    </div>
  );
};
