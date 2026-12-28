import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Check } from '@phosphor-icons/react';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { BrandWordmark } from '../../components/brand/BrandMark';
import { calculateSm2Interval } from '../../services/srsService';
import { ChoiceCard } from '../../components/ui/ChoiceCard';
import landing from '../../content/landing.json';

export interface LandingHeroViewProps {
  onGetStarted: () => void;
  onLogin: () => void;
}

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

const { practiceAreas, writingSample } = landing;
const studioKeywords = writingSample.keywords;
const sampleWords = new Set(studioKeywords.map((item) => item.word));
const sampleTokens = writingSample.sentence.split(/(\s+)/);

export const LandingHeroView: React.FC<LandingHeroViewProps> = ({ onGetStarted, onLogin }) => {
  const reduceMotion = useReducedMotion();
  const [previewMode, setPreviewMode] = useState<'WRITE' | 'REVIEW'>('WRITE');
  const [activeKeyword, setActiveKeyword] = useState<string>(studioKeywords[0].word);

  const rise = (delay: number) =>
    reduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 16 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, margin: '-60px' },
          transition: { duration: 0.35, delay, ease: [0.16, 1, 0.3, 1] as const }
        };

  const selectedWordInfo = studioKeywords.find((k) => k.word === activeKeyword) || studioKeywords[0];

  return (
    <div className="min-h-dvh bg-ground text-ink">
      <header className="w-full bg-surface border-b-2 border-line sticky top-0 z-30">
        <div className="w-full max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <BrandWordmark size={36} />
          <nav className="flex items-center gap-2.5">
            <Button variant="outline" size="sm" onClick={onLogin}>
              Đăng nhập
            </Button>
            <Button variant="primary" size="sm" onClick={onGetStarted}>
              Bắt đầu miễn phí
            </Button>
          </nav>
        </div>
      </header>

      <main>
        <section className="w-full max-w-6xl mx-auto px-4 sm:px-8 pt-10 sm:pt-16 pb-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6">
            <h1 className="font-heading text-4xl sm:text-5xl font-black tracking-tight text-ink leading-[1.12] text-balance">
              Luyện thi TOEIC đủ bốn kỹ năng: nghe, đọc, nói, viết
            </h1>
            <p className="mt-4 text-base sm:text-lg text-ink-soft leading-relaxed max-w-xl">
              Chọn đúng kỹ năng và Part bạn cần luyện. Bài nói và bài viết được AI chấm ngay, còn lỗi sai được ghi lại
              để bạn luyện đúng vào chỗ còn yếu.
            </p>
            <div className="mt-7 flex flex-col sm:flex-row gap-3">
              <Button variant="primary" size="lg" onClick={onGetStarted}>
                <span>Bắt đầu học ngay</span>
                <ArrowRight data-icon="inline-end" />
              </Button>
              <Button variant="secondary" size="lg" onClick={onLogin}>
                Tôi đã có tài khoản
              </Button>
            </div>
          </div>

          <motion.div {...rise(0.08)} className="lg:col-span-6">
            <Card>
              <CardHeader className="border-b-2 border-line bg-sunken/70 pb-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-heading text-sm font-extrabold text-ink">{writingSample.title}</span>
                  <div className="flex gap-1.5">
                    <Button
                      size="xs"
                      variant={previewMode === 'WRITE' ? 'soft' : 'ghost'}
                      aria-pressed={previewMode === 'WRITE'}
                      onClick={() => setPreviewMode('WRITE')}
                    >
                      Bài viết
                    </Button>
                    <Button
                      size="xs"
                      variant={previewMode === 'REVIEW' ? 'soft' : 'ghost'}
                      aria-pressed={previewMode === 'REVIEW'}
                      onClick={() => setPreviewMode('REVIEW')}
                    >
                      Điểm AI chấm
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-4 flex flex-col gap-4">
                <div className="flex flex-wrap gap-2">
                  {studioKeywords.map((item) => (
                    <ChoiceCard
                      key={item.word}
                      variant="chip"
                      selected={activeKeyword === item.word}
                      onClick={() => setActiveKeyword(item.word)}
                      className="inline-flex items-center gap-1.5 h-8 px-3 text-xs font-extrabold"
                    >
                      <Check className="size-3.5" />
                      <span>{item.word}</span>
                    </ChoiceCard>
                  ))}
                </div>

                <div className="rounded-xl bg-sunken border border-line px-3.5 py-2.5 flex items-center justify-between gap-3">
                  <div>
                    <span className="font-heading font-extrabold text-sm text-ink">{selectedWordInfo.word}</span>
                    <span className="ml-2 font-mono text-xs text-ink-muted">{selectedWordInfo.ipa}</span>
                  </div>
                  <span className="text-xs font-bold text-brand-ink">{selectedWordInfo.meaning}</span>
                </div>

                {previewMode === 'WRITE' ? (
                  <p className="rounded-xl border border-line bg-surface p-4 text-sm leading-relaxed text-ink">
                    {sampleTokens.map((token, index) => {
                      const bare = token.replace(/[^A-Za-z]/g, '');
                      return sampleWords.has(bare) ? <b key={index}>{token}</b> : <React.Fragment key={index}>{token}</React.Fragment>;
                    })}
                  </p>
                ) : (
                  <div className="flex flex-col gap-2">
                    <dl className="grid grid-cols-3 rounded-xl border border-line divide-x divide-line text-center">
                      {writingSample.scores.map((item) => (
                        <div key={item.label} className="p-3">
                          <dt className="text-xs font-bold text-ink-muted">{item.label}</dt>
                          <dd className="font-heading text-2xl font-extrabold text-ink tabular-nums">{item.score}</dd>
                        </div>
                      ))}
                    </dl>
                    <p className="text-xs text-ink-muted">{writingSample.scoreNote}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </section>

        <section className="bg-surface border-y-2 border-line py-16">
          <div className="w-full max-w-6xl mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-8">
            <div className="lg:col-span-4">
              <h2 className="font-heading text-3xl font-black text-ink text-balance">Năm phần luyện, bám sát đề thi thật</h2>
              <p className="mt-3 text-base text-ink-soft leading-relaxed">
                Mỗi phần chia theo đúng các Part của bài thi TOEIC, nên bạn luôn biết mình đang luyện phần nào của đề.
              </p>
            </div>
            <dl className="lg:col-span-8 divide-y-2 divide-line border-y-2 border-line">
              {practiceAreas.map((area) => (
                <div key={area.name} className="grid grid-cols-1 sm:grid-cols-[180px_minmax(0,1fr)] gap-x-6 gap-y-1 py-4">
                  <dt>
                    <span className="block font-heading text-base font-extrabold text-ink">{area.name}</span>
                    <span className="block text-sm font-semibold text-ink-muted">{area.scope}</span>
                  </dt>
                  <dd className="text-sm text-ink-soft leading-relaxed">{area.desc}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="w-full max-w-6xl mx-auto px-4 sm:px-8 py-16 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div>
            <h2 className="font-heading text-3xl font-black text-ink text-balance">Ôn lại từ vựng đúng lúc sắp quên</h2>
            <p className="mt-3 text-base text-ink-soft leading-relaxed max-w-xl">
              Mỗi lần bạn nhớ đúng, khoảng cách tới lần ôn sau dài thêm. Từ nào quên thì quay lại sớm hơn. Lỗi sai ở
              bài nghe, đọc, nói, viết cũng được ghi lại để tạo bài luyện riêng cho bạn.
            </p>
          </div>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Khoảng cách giữa các lần ôn khi bạn nhớ đúng liên tiếp</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {reviewLadder.map((days, idx) => (
                <div key={idx} className="grid grid-cols-[56px_minmax(0,1fr)] items-center gap-3">
                  <span className="text-xs font-bold text-ink-muted tabular-nums">Lần {idx + 1}</span>
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="h-4 rounded-full bg-primary shrink-0"
                      style={{ width: `${Math.max(8, (days / longestInterval) * 68)}%` }}
                    />
                    <span className="text-sm font-extrabold text-ink whitespace-nowrap tabular-nums">{days} ngày</span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </section>

        <section className="bg-primary text-primary-foreground">
          <div className="w-full max-w-6xl mx-auto px-4 sm:px-8 py-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h2 className="font-heading text-2xl sm:text-3xl font-black">Bắt đầu luyện TOEIC miễn phí</h2>
              <p className="mt-1.5 text-sm sm:text-base text-primary-foreground/90 max-w-xl">
                Tài khoản miễn phí có các bài Nền tảng, Listening, Reading và hạn mức chấm AI theo gói.
              </p>
            </div>
            <Button variant="accent" size="lg" onClick={onGetStarted} className="shrink-0">
              <span>Tạo tài khoản</span>
              <ArrowRight data-icon="inline-end" />
            </Button>
          </div>
        </section>
      </main>
    </div>
  );
};
