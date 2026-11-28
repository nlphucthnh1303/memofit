import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Mic, Square, Volume2, Clock, Sparkles, Crown, Lock, Check, History } from 'lucide-react';
import {
  toeicService,
  type SpeakingPrompt,
  type SpeakingSubmission
} from '../../services/toeicService';
import { useSpeech } from '../../hooks/useSpeech';
import { useGameStore } from '../../stores/gameStore';
import { useToast } from '../../components/feedback/ToastContainer';
import { Skeleton } from '../../components/feedback/Skeleton';
import { ErrorAlert } from '../../components/feedback/ErrorAlert';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { Textarea } from '../../components/ui/textarea';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { cn } from 'cn';
import { type ApiError } from '../../services/apiClient';

interface SpeakingViewProps {
  onOpenPayment?: () => void;
}

const SPEAKING_PARTS = [
  { id: 'ALL', label: 'Tất cả' },
  { id: 'SPEAKING_PART_1', label: 'Part 1 · Read Aloud' },
  { id: 'SPEAKING_PART_2', label: 'Part 2 · Tranh' },
  { id: 'SPEAKING_PART_3', label: 'Part 3 · Trả lời' },
  { id: 'SPEAKING_PART_4', label: 'Part 4 · Bảng biểu' },
  { id: 'SPEAKING_PART_5', label: 'Part 5 · Giải pháp' }
];

const resolveAssetUrl = (path?: string | null) => {
  if (!path) return null;
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  const apiUrl = import.meta.env.VITE_API_URL || '';
  const origin = apiUrl.replace(/\/api\/v1\/?$/, '');
  return `${origin}${path}`;
};

export const SpeakingView: React.FC<SpeakingViewProps> = ({ onOpenPayment }) => {
  const { setAiCreditsRemaining, refreshStreak } = useGameStore();
  const { showToast } = useToast();
  const { isListening, isSttSupported, speechError, speak, startRecognition, stopRecognition } = useSpeech();

  const [partFilter, setPartFilter] = useState('ALL');
  const [subView, setSubView] = useState<'STUDIO' | 'HISTORY'>('STUDIO');
  const [prompts, setPrompts] = useState<SpeakingPrompt[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [submissions, setSubmissions] = useState<SpeakingSubmission[]>([]);
  const [activeResult, setActiveResult] = useState<SpeakingSubmission | null>(null);
  const [transcript, setTranscript] = useState('');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isEvaluating, setIsEvaluating] = useState(false);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const [promptsRes, historyRes] = await Promise.all([
        toeicService.getSpeakingPrompts(partFilter !== 'ALL' ? { part: partFilter } : undefined),
        toeicService.getSpeakingSubmissions()
      ]);
      setPrompts(promptsRes.items);
      setSubmissions(historyRes);
      if (promptsRes.items.length > 0 && !promptsRes.items.some((p) => p.id === selectedId)) {
        setSelectedId(promptsRes.items[0].id);
      }
    } catch (err) {
      const apiError = err as ApiError;
      setLoadError(apiError?.message || 'Không thể tải bài luyện nói TOEIC');
    } finally {
      setIsLoading(false);
    }
  }, [partFilter, selectedId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (!isListening) return;
    const timer = setInterval(() => setElapsedSeconds((prev) => prev + 1), 1000);
    return () => clearInterval(timer);
  }, [isListening]);

  const activePrompt = useMemo(
    () => prompts.find((p) => p.id === selectedId) || prompts[0] || null,
    [prompts, selectedId]
  );

  const usedKeywords = useMemo(() => {
    if (!activePrompt) return [];
    const lower = transcript.toLowerCase();
    return activePrompt.target_keywords.filter((kw) => lower.includes(kw.toLowerCase()));
  }, [activePrompt, transcript]);

  const handleToggleRecording = () => {
    if (isListening) {
      stopRecognition();
      return;
    }
    setElapsedSeconds(0);
    startRecognition((text) => setTranscript(text));
  };

  const handleSubmit = async () => {
    if (!activePrompt || !transcript.trim()) return;
    if (isListening) stopRecognition();
    setIsEvaluating(true);
    try {
      const res = await toeicService.submitSpeaking({
        promptId: activePrompt.id,
        transcript: transcript.trim(),
        durationSeconds: Math.max(5, elapsedSeconds || 25),
        targetKeywords: activePrompt.target_keywords
      });
      setActiveResult(res.submission);
      setSubmissions((prev) => [res.submission, ...prev]);
      setAiCreditsRemaining(res.aiCreditsRemaining);
      refreshStreak().catch(() => {});
      showToast('Đã chấm bài nói TOEIC thành công', 'success');
    } catch (err) {
      const apiError = err as ApiError;
      if (apiError?.code === 'AI_CREDITS_EXHAUSTED' || apiError?.code === 'PRO_REQUIRED') {
        showToast(apiError.message, 'warning');
      } else {
        showToast(apiError?.message || 'Không thể chấm bài nói', 'error');
      }
    } finally {
      setIsEvaluating(false);
    }
  };

  return (
    <div className="flex flex-col gap-6" data-testid="speaking-view">
      <div className="rounded-2xl border-2 border-brand-edge/30 bg-brand text-on-brand p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Badge variant="accent" size="sm" className="mb-2">
            TRỤ CỘT 4 · SPEAKING (PART 1 – 5)
          </Badge>
          <h1 className="font-heading text-2xl sm:text-3xl font-black tracking-tight">
            Luyện Nói TOEIC & Đánh Giá AI Rubric
          </h1>
          <p className="mt-1 text-sm text-on-brand/90 max-w-2xl">
            Thực hành Đọc to, Miêu tả tranh, Trả lời câu hỏi & Đề xuất giải pháp. Thu âm bằng Web Speech STT và nhận điểm Trôi chảy, Phát âm, Ngữ pháp, Từ vựng.
          </p>
        </div>

        <div className="flex gap-2">
          <Button variant={subView === 'STUDIO' ? 'accent' : 'outline'} size="sm" onClick={() => setSubView('STUDIO')}>
            <Mic data-icon="inline-start" />
            <span>Phòng luyện nói</span>
          </Button>
          <Button variant={subView === 'HISTORY' ? 'accent' : 'outline'} size="sm" onClick={() => setSubView('HISTORY')}>
            <History data-icon="inline-start" />
            <span>Lịch sử ({submissions.length})</span>
          </Button>
        </div>
      </div>

      {subView === 'HISTORY' ? (
        <div className="flex flex-col gap-3">
          {submissions.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center text-sm text-ink-muted">
                Bạn chưa nộp bài nói nào. Hãy chọn một Part bên phòng luyện nói để bắt đầu.
              </CardContent>
            </Card>
          ) : (
            submissions.map((sub) => (
              <Card key={sub.id}>
                <CardHeader>
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <CardTitle>{sub.prompt?.title || 'Bài luyện nói TOEIC'}</CardTitle>
                    <Badge variant="default" size="md">Điểm: {sub.score ?? '—'}/100</Badge>
                  </div>
                  <CardDescription>{sub.transcript}</CardDescription>
                </CardHeader>
                {sub.ai_feedback?.summary && (
                  <CardContent className="text-sm text-ink-soft">{sub.ai_feedback.summary}</CardContent>
                )}
              </Card>
            ))
          )}
        </div>
      ) : (
        <>
          <Tabs value={partFilter} onValueChange={setPartFilter}>
            <TabsList className="flex flex-wrap h-auto gap-1 bg-muted p-1 rounded-xl w-fit">
              {SPEAKING_PARTS.map((p) => (
                <TabsTrigger key={p.id} value={p.id} className="rounded-lg font-heading font-bold text-xs sm:text-sm">
                  {p.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          {isLoading ? (
            <Skeleton className="h-64 rounded-2xl" />
          ) : loadError ? (
            <ErrorAlert title="Lỗi tải bài luyện nói" message={loadError} onRetry={loadData} />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-4 flex flex-col gap-2.5">
                {prompts.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(p.id);
                      setActiveResult(null);
                      setTranscript('');
                    }}
                    className={cn(
                      'text-left rounded-2xl border-2 p-3.5 transition-all bg-surface flex flex-col gap-1.5',
                      activePrompt?.id === p.id ? 'border-brand ring-3 ring-brand/15' : 'border-line hover:border-line-strong'
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant={p.access_tier === 'PRO' ? 'accent' : 'default'} size="sm">
                        {p.access_tier} · {p.toeic_part.replace('SPEAKING_', '')}
                      </Badge>
                      {p.isLocked && <Lock className="size-3.5 text-accent" />}
                    </div>
                    <div className="font-heading font-extrabold text-sm text-ink">{p.title}</div>
                    <div className="text-xs text-ink-muted flex items-center gap-2">
                      <span>Chuẩn bị {p.prep_seconds}s</span>
                      <span>•</span>
                      <span>Nói {p.speak_seconds}s</span>
                    </div>
                  </button>
                ))}
              </div>

              <div className="lg:col-span-8 flex flex-col gap-5">
                {activePrompt && activePrompt.isLocked ? (
                  <Card className="border-accent-edge/40 bg-accent-soft/40">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Crown className="size-5 text-accent" />
                        <span>{activePrompt.title} (Gói PRO)</span>
                      </CardTitle>
                      <CardDescription>
                        Speaking Part 3–5 chuyên sâu và AI Roleplay chấm phát âm & phản xạ chỉ mở cho tài khoản PRO.
                      </CardDescription>
                    </CardHeader>
                    {onOpenPayment && (
                      <CardContent>
                        <Button variant="accent" size="lg" onClick={onOpenPayment}>
                          <Crown data-icon="inline-start" />
                          <span>Nâng cấp PRO để mở khóa Speaking</span>
                        </Button>
                      </CardContent>
                    )}
                  </Card>
                ) : activePrompt ? (
                  <Card>
                    <CardHeader>
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <Badge variant="brand" size="sm">{activePrompt.toeic_part}</Badge>
                        <div className="flex items-center gap-1.5 text-xs font-bold text-ink-muted tabular-nums">
                          <Clock className="size-3.5" />
                          <span>Thời lượng nói: {elapsedSeconds}s / {activePrompt.speak_seconds}s</span>
                        </div>
                      </div>
                      <CardTitle className="mt-1 text-xl">{activePrompt.title}</CardTitle>
                    </CardHeader>

                    <CardContent className="flex flex-col gap-4">
                      {resolveAssetUrl(activePrompt.image_url) && (
                        <div className="rounded-2xl border-2 border-line bg-sunken overflow-hidden max-w-md">
                          <img src={resolveAssetUrl(activePrompt.image_url)!} alt={activePrompt.title} className="w-full h-auto block" />
                        </div>
                      )}

                      {activePrompt.context_text && (
                        <div className="rounded-xl border-2 border-brand-line bg-brand-soft/60 p-3.5 text-xs sm:text-sm whitespace-pre-line font-semibold text-ink">
                          {activePrompt.context_text}
                        </div>
                      )}

                      <div className="rounded-xl border-2 border-line bg-sunken p-4 flex flex-col gap-2">
                        <p className="text-sm font-semibold text-ink leading-relaxed">{activePrompt.prompt_text}</p>
                        <Button
                          variant="outline"
                          size="xs"
                          className="self-start"
                          onClick={() => speak(activePrompt.sample_answer || activePrompt.prompt_text)}
                        >
                          <Volume2 data-icon="inline-start" />
                          <span>Nghe đọc mẫu</span>
                        </Button>
                      </div>

                      {activePrompt.target_keywords.length > 0 && (
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold text-ink-muted">Từ khóa nên dùng:</span>
                          {activePrompt.target_keywords.map((kw) => {
                            const used = usedKeywords.includes(kw);
                            return (
                              <Badge key={kw} variant={used ? 'success' : 'outline'} size="sm">
                                {used && <Check data-icon="inline-start" />}
                                <span>{kw}</span>
                              </Badge>
                            );
                          })}
                        </div>
                      )}

                      {speechError && (
                        <div className="rounded-xl border border-accent-edge/40 bg-accent-soft p-3 text-xs font-semibold text-accent-ink">
                          {speechError}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-2.5">
                        <Button
                          variant={isListening ? 'danger' : 'brand'}
                          size="md"
                          onClick={handleToggleRecording}
                          disabled={!isSttSupported && !isListening}
                        >
                          {isListening ? <Square data-icon="inline-start" /> : <Mic data-icon="inline-start" />}
                          <span>{isListening ? 'Dừng thu âm' : 'Bắt đầu nói (STT)'}</span>
                        </Button>
                        <span className="text-xs text-ink-muted">
                          {isSttSupported
                            ? 'Hỗ trợ nhận diện giọng nói tiếng Anh trực tiếp hoặc chỉnh sửa văn bản bên dưới.'
                            : 'Trình duyệt không hỗ trợ Web Speech STT — bạn có thể nhập nội dung nói bên dưới để AI chấm.'}
                        </span>
                      </div>

                      <Textarea
                        placeholder="Nội dung giọng nói tiếng Anh của bạn (tự động điền khi thu âm hoặc nhập trực tiếp)..."
                        value={transcript}
                        onChange={(e) => setTranscript(e.target.value)}
                        className="min-h-28"
                      />

                      <Button
                        size="lg"
                        disabled={!transcript.trim() || isEvaluating}
                        isLoading={isEvaluating}
                        onClick={handleSubmit}
                      >
                        <Sparkles data-icon="inline-start" />
                        <span>{isEvaluating ? 'AI đang chấm bài nói...' : 'Gửi AI chấm TOEIC Speaking'}</span>
                      </Button>

                      {activeResult && (
                        <div className="rounded-2xl border-2 border-success-line bg-success-soft/50 p-4 flex flex-col gap-3">
                          <div className="flex items-center justify-between flex-wrap gap-2">
                            <span className="font-heading text-base font-black text-ink">
                              Kết quả đánh giá Speaking
                            </span>
                            <Badge variant="default" size="md">Tổng: {activeResult.score ?? 0}/100</Badge>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                            {[
                              { label: 'Trôi chảy', val: activeResult.fluency_score },
                              { label: 'Phát âm', val: activeResult.pronunciation_score },
                              { label: 'Ngữ pháp', val: activeResult.grammar_score },
                              { label: 'Từ vựng', val: activeResult.vocabulary_score }
                            ].map((m) => (
                              <div key={m.label} className="rounded-xl bg-surface border border-line p-2.5 flex flex-col gap-1">
                                <span className="text-[11px] font-bold text-ink-muted">{m.label}</span>
                                <span className="font-heading text-lg font-black text-ink tabular-nums">{m.val ?? 0}</span>
                                <ProgressBar value={m.val ?? 0} size="sm" tone="primary" />
                              </div>
                            ))}
                          </div>

                          {activeResult.ai_feedback?.summary && (
                            <p className="text-sm text-ink leading-relaxed">{activeResult.ai_feedback.summary}</p>
                          )}

                          {activeResult.ai_feedback?.improvements && activeResult.ai_feedback.improvements.length > 0 && (
                            <div className="flex flex-col gap-2">
                              <span className="text-xs font-bold uppercase text-ink-muted">Gợi ý diễn đạt tự nhiên hơn</span>
                              {activeResult.ai_feedback.improvements.map((imp, i) => (
                                <div key={i} className="rounded-xl bg-surface border border-line p-3 text-xs flex flex-col gap-1">
                                  <div className="text-danger-ink line-through">{imp.spoken}</div>
                                  <div className="font-bold text-success-ink">→ {imp.better}</div>
                                  <div className="text-ink-soft">{imp.reason}</div>
                                </div>
                              ))}
                            </div>
                          )}

                          {activeResult.suggested_response && (
                            <div className="rounded-xl bg-surface border border-brand-line p-3 text-xs flex flex-col gap-1.5">
                              <div className="flex items-center justify-between">
                                <span className="font-bold text-brand-ink">Câu trả lời mẫu tham khảo</span>
                                <Button size="icon-xs" variant="ghost" onClick={() => speak(activeResult.suggested_response!)}>
                                  <Volume2 />
                                </Button>
                              </div>
                              <p className="text-ink leading-relaxed">{activeResult.suggested_response}</p>
                            </div>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ) : null}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
