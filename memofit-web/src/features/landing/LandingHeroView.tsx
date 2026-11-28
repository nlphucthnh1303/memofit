import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  BookOpen,
  Headphones,
  FileText,
  Mic,
  PenLine,
  Sparkles,
  Repeat
} from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { BrandWordmark } from '../../components/brand/BrandMark';
import { calculateSm2Interval } from '../../services/srsService';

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

const studioKeywords = [
  { word: 'shipment', pos: 'noun', ipa: '/ˈʃɪp.mənt/', meaning: 'lô hàng vận chuyển' },
  { word: 'confirm', pos: 'verb', ipa: '/kənˈfɜːrm/', meaning: 'xác nhận' },
  { word: 'inventory', pos: 'noun', ipa: '/ˈɪn.vən.tɔːr.i/', meaning: 'hàng tồn kho' },
  { word: 'efficient', pos: 'adj', ipa: '/ɪˈfɪʃ.ənt/', meaning: 'hiệu quả, năng suất' }
];

const fivePillars = [
  {
    icon: BookOpen,
    badge: 'TAB 1 · FOUNDATION',
    title: 'Nền tảng Từ vựng & Ngữ pháp',
    desc: 'Học từ vựng TOEIC theo chủ đề, Flashcard audio, SM-2, Cloze và ghép Collocation trước khi vào đề.'
  },
  {
    icon: Headphones,
    badge: 'TAB 2 · LISTENING P1–4',
    title: 'Nghe hiểu & Dictation',
    desc: 'Luyện nghe Part 1–4 kết hợp chép chính tả từng câu chấm Levenshtein chỉ rõ từ nghe thiếu.'
  },
  {
    icon: FileText,
    badge: 'TAB 3 · READING P5–7',
    title: 'Đọc hiểu & Socratic Tutor',
    desc: 'Part 5–7 chuẩn form thi kèm Gia sư AI khóa ngữ cảnh, gợi mở manh mối trước khi giải đáp.'
  },
  {
    icon: Mic,
    badge: 'TAB 4 · SPEAKING P1–5',
    title: 'Luyện Nói STT & AI Rubric',
    desc: 'Read Aloud, Miêu tả tranh, Trả lời bảng biểu & Đề xuất giải pháp với đánh giá 4 tiêu chí.'
  },
  {
    icon: PenLine,
    badge: 'TAB 5 · WRITING P1–3',
    title: 'Viết theo từ khóa & Sửa Diff',
    desc: 'Ép vận dụng từ vựng Nền tảng vào câu theo tranh, Email công sở và Essay với AI chấm Rubric.'
  }
];

export const LandingHeroView: React.FC<LandingHeroViewProps> = ({ onGetStarted, onLogin }) => {
  const reduceMotion = useReducedMotion();
  const [previewMode, setPreviewMode] = useState<'WRITE' | 'REVIEW'>('WRITE');
  const [activeKeyword, setActiveKeyword] = useState<string>('shipment');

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
          <BrandWordmark size={36} subtitle="TOEIC 4 Kỹ Năng" />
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
            <Badge variant="brand" size="md" className="mb-4">
              <Sparkles data-icon="inline-start" />
              <span>Học chủ động · TOEIC 4 Kỹ Năng & SM-2</span>
            </Badge>
            <h1 className="font-heading text-4xl sm:text-5xl font-black tracking-tight text-ink leading-[1.12]">
              Luyện thi TOEIC thực chiến từ Nền tảng đến Sản xuất đầu ra
            </h1>
            <p className="mt-4 text-base sm:text-lg text-ink-soft leading-relaxed max-w-xl">
              Không còn trắc nghiệm thụ động hay chia ải gò bó. Chọn thẳng kỹ năng và Part bạn cần luyện: Nạp từ vựng
              Nền tảng, luyện Nghe Dictation, Đọc Socratic AI, Nói STT và Viết Email/Luận chuẩn Rubric.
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
            <Card className="border-2 border-line shadow-float">
              <CardHeader className="border-b-2 border-line bg-sunken/70 pb-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant="brand" size="sm">Writing Part 2 · Business Email</Badge>
                  <div className="flex gap-1.5">
                    <Button
                      size="xs"
                      variant={previewMode === 'WRITE' ? 'brand' : 'outline'}
                      onClick={() => setPreviewMode('WRITE')}
                    >
                      Từ khóa bắt buộc
                    </Button>
                    <Button
                      size="xs"
                      variant={previewMode === 'REVIEW' ? 'primary' : 'outline'}
                      onClick={() => setPreviewMode('REVIEW')}
                    >
                      AI Rubric
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-4 flex flex-col gap-4">
                <div className="flex flex-wrap gap-2">
                  {studioKeywords.map((item) => (
                    <button
                      key={item.word}
                      type="button"
                      onClick={() => setActiveKeyword(item.word)}
                      className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-xl border-2 text-xs font-extrabold transition-colors ${
                        activeKeyword === item.word
                          ? 'bg-primary-soft border-success-line text-success-ink'
                          : 'bg-surface border-line text-ink-soft hover:bg-muted'
                      }`}
                    >
                      <Check className="size-3.5" />
                      <span>{item.word}</span>
                    </button>
                  ))}
                </div>

                <div className="rounded-xl bg-sunken border-2 border-line px-3.5 py-2.5 flex items-center justify-between gap-3">
                  <div>
                    <span className="font-heading font-extrabold text-sm text-ink">{selectedWordInfo.word}</span>
                    <span className="ml-2 font-mono text-xs text-ink-muted">{selectedWordInfo.ipa}</span>
                  </div>
                  <span className="text-xs font-bold text-brand-ink">{selectedWordInfo.meaning}</span>
                </div>

                {previewMode === 'WRITE' ? (
                  <div className="rounded-xl border-2 border-line bg-surface p-4 text-sm leading-relaxed text-ink">
                    "I would like to <b>confirm</b> that your <b>shipment</b> will arrive tomorrow morning. Our warehouse team has verified backup <b>inventory</b> so operations stay <b>efficient</b>."
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-xl border-2 border-success-line bg-success-soft p-3">
                      <span className="block text-[11px] font-bold text-success-ink">Ngữ pháp</span>
                      <span className="font-heading text-2xl font-black text-success-ink">92</span>
                    </div>
                    <div className="rounded-xl border-2 border-brand-line bg-brand-soft p-3">
                      <span className="block text-[11px] font-bold text-brand-ink">Từ vựng</span>
                      <span className="font-heading text-2xl font-black text-brand-ink">96</span>
                    </div>
                    <div className="rounded-xl border-2 border-accent-edge/40 bg-accent-soft p-3">
                      <span className="block text-[11px] font-bold text-accent-ink">Mạch lạc</span>
                      <span className="font-heading text-2xl font-black text-accent-ink">90</span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </section>

        <section className="bg-surface border-y-2 border-line py-16">
          <div className="w-full max-w-6xl mx-auto px-4 sm:px-8">
            <h2 className="font-heading text-3xl font-black text-ink">5 Trụ cột học tập TOEIC chuẩn hóa</h2>
            <p className="mt-2 text-base text-ink-soft max-w-2xl">
              Tổ chức trực tiếp theo 5 không gian kỹ năng & Part thi thực tế, kết nối liền mạch với nhật ký lỗi sai cá nhân.
            </p>
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {fivePillars.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <Card key={pillar.badge} className="justify-between">
                    <CardHeader className="pb-2">
                      <div className="size-10 rounded-xl bg-brand-soft text-brand-ink flex items-center justify-center mb-2">
                        <Icon className="size-5" strokeWidth={2.2} />
                      </div>
                      <Badge variant="outline" size="sm">{pillar.badge}</Badge>
                      <CardTitle className="mt-2 text-base">{pillar.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="text-xs text-ink-soft leading-relaxed">{pillar.desc}</CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        <section className="w-full max-w-6xl mx-auto px-4 sm:px-8 py-16 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div>
            <Badge variant="default" size="sm" className="mb-3">
              <Repeat data-icon="inline-start" />
              <span>SM-2 SPACED REPETITION</span>
            </Badge>
            <h2 className="font-heading text-3xl font-black text-ink">
              Ôn tập đúng thời điểm quên & Khắc phục lỗi sai
            </h2>
            <p className="mt-3 text-sm sm:text-base text-ink-soft leading-relaxed">
              Mọi lỗi sai trong Listening Dictation, Reading Part 5–7, Speaking và Writing đều được lưu vào Adaptive Error Loop để AI tạo bài luyện tập nhắm đúng điểm yếu.
            </p>
          </div>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Nhịp nhắc ôn SM-2 khi trả lời chính xác liên tiếp</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {reviewLadder.map((days, idx) => (
                <div key={idx} className="grid grid-cols-[56px_minmax(0,1fr)] items-center gap-3">
                  <span className="text-xs font-bold text-ink-muted tabular-nums">Lần {idx + 1}</span>
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="h-5 rounded-full bg-primary shrink-0"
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
              <h2 className="font-heading text-2xl sm:text-3xl font-black">
                Sẵn sàng chinh phục TOEIC 4 kỹ năng?
              </h2>
              <p className="mt-1.5 text-sm sm:text-base opacity-90">
                Đăng ký miễn phí để trải nghiệm Nền tảng, Listening, Reading và 5 lượt AI chấm chữa mỗi ngày.
              </p>
            </div>
            <Button variant="accent" size="lg" onClick={onGetStarted} className="shrink-0">
              <span>Tạo tài khoản ngay</span>
              <ArrowRight data-icon="inline-end" />
            </Button>
          </div>
        </section>
      </main>
    </div>
  );
};
