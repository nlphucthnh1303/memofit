import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  ClockCounterClockwise,
  Crown,
  Image as ImageIcon,
  Lock,
  Microphone,
  SpeakerHigh,
  Stop
} from '@phosphor-icons/react';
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
import { type ApiError } from '../../services/apiClient';
import { PageHeader } from '../../components/layout/PageHeader';
import { ChoiceCard } from '../../components/ui/ChoiceCard';
import { IconButton } from '../../components/ui/IconButton';
import partFilters from '../../content/partFilters.json';
import { resolveAssetUrl } from '../../lib/assetUrl';
import { formatPartLabel } from '../../lib/toeicLabels';
import {
  DECK_PAGE_SIZE,
  DeckPagination,
  DeckTierFilterBar,
  useFilteredPaginatedDecks,
  type TierFilter
} from '../../components/toeic/DeckFilterAndPagination';
import { cn } from 'cn';

interface SpeakingViewProps {
  onOpenPayment?: () => void;
}

const SPEAKING_PARTS = partFilters.speaking;
const getPromptTier = (prompt: SpeakingPrompt) => prompt.access_tier;

export const SpeakingView: React.FC<SpeakingViewProps> = ({ onOpenPayment }) => {
  const { setAiCreditsRemaining, refreshStreak } = useGameStore();
  const { showToast } = useToast();
  const { isListening, isSttSupported, speechError, speak, startRecognition, stopRecognition } = useSpeech();

  const [partFilter, setPartFilter] = useState(SPEAKING_PARTS[0].id);
  const [tierFilter, setTierFilter] = useState<TierFilter>('ALL');
  const [page, setPage] = useState(1);
  const [subView, setSubView] = useState<'STUDIO' | 'HISTORY'>('STUDIO');
  const [prompts, setPrompts] = useState<SpeakingPrompt[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [submissions, setSubmissions] = useState<SpeakingSubmission[]>([]);
  const [activeResult, setActiveResult] = useState<SpeakingSubmission | null>(null);
  const [transcript, setTranscript] = useState('');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [phase, setPhase] = useState<'IDLE' | 'PREP' | 'SPEAK'>('IDLE');
  const [prepRemaining, setPrepRemaining] = useState(0);
  const [speakRemaining, setSpeakRemaining] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isEvaluating, setIsEvaluating] = useState(false);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const [promptsRes, historyRes] = await Promise.all([
        toeicService.getSpeakingPrompts({ part: partFilter }),
        toeicService.getSpeakingSubmissions()
      ]);
      setPrompts(promptsRes.items);
      setSubmissions(historyRes);
    } catch (err) {
      const apiError = err as ApiError;
      setLoadError(apiError?.message || 'Không thể tải bài luyện nói TOEIC');
    } finally {
      setIsLoading(false);
    }
  }, [partFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (!isListening) return;
    const timer = setInterval(() => setElapsedSeconds((prev) => prev + 1), 1000);
    return () => clearInterval(timer);
  }, [isListening]);

  const partPrompts = useMemo(
    () => prompts.filter((p) => p.toeic_part === partFilter),
    [prompts, partFilter]
  );

  const {
    counts: tierCounts,
    filteredItems: filteredPrompts,
    paginatedItems: paginatedPrompts,
    safePage,
    totalPages,
    startIndex
  } = useFilteredPaginatedDecks(partPrompts, getPromptTier, tierFilter, page, DECK_PAGE_SIZE);

  const selectedIndex = useMemo(
    () => (selectedId !== null ? partPrompts.findIndex((p) => p.id === selectedId) : -1),
    [partPrompts, selectedId]
  );

  const activePrompt = selectedIndex >= 0 ? partPrompts[selectedIndex] : null;

  useEffect(() => {
    if (!activePrompt) {
      setPhase('IDLE');
      setPrepRemaining(0);
      setSpeakRemaining(0);
      return;
    }
    setPhase('IDLE');
    setPrepRemaining(activePrompt.prep_seconds);
    setSpeakRemaining(activePrompt.speak_seconds);
  }, [activePrompt]);

  useEffect(() => {
    if (phase !== 'PREP') return;
    if (prepRemaining <= 0) {
      setPhase('SPEAK');
      return;
    }
    const timer = setInterval(() => {
      setPrepRemaining((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [phase, prepRemaining]);

  useEffect(() => {
    if (phase !== 'SPEAK' || !isListening) return;
    if (speakRemaining <= 0) {
      stopRecognition();
      return;
    }
    const timer = setInterval(() => {
      setSpeakRemaining((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [phase, isListening, speakRemaining, stopRecognition]);

  const usedKeywords = useMemo(() => {
    if (!activePrompt) return [];
    const lower = transcript.toLowerCase();
    return activePrompt.target_keywords.filter((kw) => lower.includes(kw.toLowerCase()));
  }, [activePrompt, transcript]);

  const handlePartChange = (nextPart: string) => {
    if (isListening) stopRecognition();
    setPartFilter(nextPart);
    setPage(1);
    setSelectedId(null);
    setActiveResult(null);
    setTranscript('');
    setElapsedSeconds(0);
  };

  const handleTierChange = (nextTier: TierFilter) => {
    setTierFilter(nextTier);
    setPage(1);
  };

  const handleSelectPrompt = (prompt: SpeakingPrompt) => {
    if (isListening) stopRecognition();
    setSelectedId(prompt.id);
    setActiveResult(null);
    setTranscript('');
    setElapsedSeconds(0);
  };

  const handleBackToList = () => {
    if (isListening) stopRecognition();
    setSelectedId(null);
    setActiveResult(null);
    setTranscript('');
    setElapsedSeconds(0);
  };

  const handleToggleRecording = () => {
    if (isListening) {
      stopRecognition();
      return;
    }
    setPhase('SPEAK');
    setElapsedSeconds(0);
    if (activePrompt) {
      setSpeakRemaining(activePrompt.speak_seconds);
    }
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
      showToast('Đã chấm xong bài nói', 'success');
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
    <div className="flex flex-col gap-8" data-testid="speaking-view">
      <PageHeader
        title="Luyện nói TOEIC"
        description="Chọn từng Part để xem danh sách đề luyện nói và thu âm trực tiếp để AI chấm theo 4 tiêu chí."
        actions={
          <>
            <Button
              variant={subView === 'STUDIO' ? 'soft' : 'ghost'}
              size="sm"
              aria-pressed={subView === 'STUDIO'}
              onClick={() => setSubView('STUDIO')}
            >
              <Microphone data-icon="inline-start" />
              <span>Luyện nói</span>
            </Button>
            <Button
              variant={subView === 'HISTORY' ? 'soft' : 'ghost'}
              size="sm"
              aria-pressed={subView === 'HISTORY'}
              onClick={() => setSubView('HISTORY')}
            >
              <ClockCounterClockwise data-icon="inline-start" />
              <span>Lịch sử ({submissions.length})</span>
            </Button>
          </>
        }
      />

      {subView === 'HISTORY' ? (
        <div className="flex flex-col gap-3">
          {submissions.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center text-sm text-ink-muted">
                Bạn chưa nộp bài nói nào.
              </CardContent>
            </Card>
          ) : (
            submissions.map((sub) => (
              <Card key={sub.id}>
                <CardHeader>
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <CardTitle>{sub.prompt?.title || 'Bài luyện nói'}</CardTitle>
                    <Badge variant="default" size="md" className="tabular-nums">{sub.score ?? '—'}/100 điểm</Badge>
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
        <div className="flex flex-col gap-5">
          <Tabs value={partFilter} onValueChange={handlePartChange} className="min-w-0">
            <TabsList>
              {SPEAKING_PARTS.map((p) => (
                <TabsTrigger key={p.id} value={p.id}>
                  {p.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          {!activePrompt && !isLoading && !loadError && (
            <DeckTierFilterBar value={tierFilter} onChange={handleTierChange} counts={tierCounts} />
          )}

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              <Skeleton className="h-44 rounded-2xl" />
              <Skeleton className="h-44 rounded-2xl" />
              <Skeleton className="h-44 rounded-2xl" />
            </div>
          ) : loadError ? (
            <ErrorAlert title="Lỗi tải bài luyện nói" message={loadError} onRetry={loadData} />
          ) : activePrompt ? (
            <div className="flex flex-col gap-4" data-testid="speaking-practice-view">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <Button variant="outline" size="sm" onClick={handleBackToList}>
                  <ArrowLeft data-icon="inline-start" />
                  <span>Danh sách {formatPartLabel(partFilter)}</span>
                </Button>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="xs"
                    disabled={selectedIndex <= 0}
                    onClick={() => handleSelectPrompt(partPrompts[selectedIndex - 1])}
                  >
                    <ArrowLeft data-icon="inline-start" />
                    <span>Đề trước</span>
                  </Button>
                  <span className="text-xs font-bold text-ink-muted tabular-nums">
                    {selectedIndex + 1}/{partPrompts.length}
                  </span>
                  <Button
                    variant="outline"
                    size="xs"
                    disabled={selectedIndex >= partPrompts.length - 1}
                    onClick={() => handleSelectPrompt(partPrompts[selectedIndex + 1])}
                  >
                    <span>Đề tiếp</span>
                    <ArrowRight data-icon="inline-end" />
                  </Button>
                </div>
              </div>

              {activePrompt.isLocked ? (
                <Card className="border-accent-edge/40 bg-accent-soft/40">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Crown className="size-5 text-accent" />
                      <span>{activePrompt.title}</span>
                    </CardTitle>
                    <CardDescription>Bài nói {formatPartLabel(activePrompt.toeic_part)} thuộc gói PRO.</CardDescription>
                  </CardHeader>
                  {onOpenPayment && (
                    <CardContent>
                      <Button variant="accent" size="sm" onClick={onOpenPayment}>
                        <Crown data-icon="inline-start" />
                        <span>Mở khóa PRO</span>
                      </Button>
                    </CardContent>
                  )}
                </Card>
              ) : (
                (() => {
                  const imageSrc = resolveAssetUrl(activePrompt.image_url);
                  return (
                    <Card>
                      <CardHeader>
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-extrabold text-brand-ink">
                              {formatPartLabel(activePrompt.toeic_part)}
                              {activePrompt.level ? ` · CEFR ${activePrompt.level}` : ''}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 text-xs font-bold text-ink-muted tabular-nums">
                            <Clock className="size-3.5" />
                            <span>Đã nói {elapsedSeconds}/{activePrompt.speak_seconds} giây</span>
                          </div>
                        </div>
                        <CardTitle className="mt-1 text-xl">{activePrompt.title}</CardTitle>
                      </CardHeader>

                      <CardContent className="flex flex-col gap-5">
                        <div className={cn('grid gap-5', imageSrc ? 'grid-cols-1 lg:grid-cols-12 items-start' : 'grid-cols-1')}>
                          {imageSrc && (
                            <div className="lg:col-span-5 rounded-2xl border border-line bg-sunken overflow-hidden">
                              <img src={imageSrc} alt={activePrompt.title} className="w-full h-auto block" />
                            </div>
                          )}

                          <div className={cn('flex flex-col gap-4', imageSrc ? 'lg:col-span-7' : '')}>
                            {activePrompt.context_text && (
                              <div className="rounded-xl bg-brand-soft/60 p-3.5 text-xs sm:text-sm whitespace-pre-line font-semibold text-ink">
                                {activePrompt.context_text}
                              </div>
                            )}

                            <div className="rounded-xl border border-line bg-sunken p-4 flex flex-col gap-2">
                              <p className="text-sm font-semibold text-ink leading-relaxed">{activePrompt.prompt_text}</p>
                              <Button
                                variant="outline"
                                size="xs"
                                className="self-start"
                                onClick={() => speak(activePrompt.sample_answer || activePrompt.prompt_text)}
                              >
                                <SpeakerHigh data-icon="inline-start" />
                                <span>Nghe đọc mẫu</span>
                              </Button>
                            </div>

                            {activePrompt.target_keywords.length > 0 && (
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-xs font-bold text-ink-muted">Từ khóa nên dùng</span>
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
                              <div className="rounded-xl bg-accent-soft p-3 text-xs font-semibold text-accent-ink">
                                {speechError}
                              </div>
                            )}

                            <div className="flex flex-wrap items-center gap-2.5">
                              {phase === 'IDLE' && activePrompt.prep_seconds > 0 && (
                                <Button
                                  variant="outline"
                                  size="md"
                                  onClick={() => setPhase('PREP')}
                                >
                                  <Clock data-icon="inline-start" />
                                  <span>Đếm giờ chuẩn bị ({prepRemaining}s)</span>
                                </Button>
                              )}
                              {phase === 'PREP' && (
                                <Badge variant="secondary" size="md" className="tabular-nums">
                                  Chuẩn bị: {prepRemaining}s
                                </Badge>
                              )}
                              <Button
                                variant={isListening ? 'danger' : 'brand'}
                                size="md"
                                onClick={handleToggleRecording}
                                disabled={!isSttSupported && !isListening}
                              >
                                {isListening ? <Stop data-icon="inline-start" /> : <Microphone data-icon="inline-start" />}
                                <span>{isListening ? `Dừng thu âm (${speakRemaining}s)` : 'Bắt đầu nói'}</span>
                              </Button>
                              <span className="text-xs text-ink-muted">
                                {isSttSupported
                                  ? 'Lời nói được chuyển thành văn bản bên dưới. Bạn có thể sửa trước khi nộp.'
                                  : 'Trình duyệt này không hỗ trợ thu âm. Hãy nhập nội dung bạn nói vào ô bên dưới.'}
                              </span>
                            </div>

                            <Textarea
                              aria-label="Nội dung bài nói"
                              placeholder="Nội dung bài nói của bạn"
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
                              <span>{isEvaluating ? 'Đang chấm bài nói…' : 'Nộp bài để AI chấm'}</span>
                            </Button>
                          </div>
                        </div>

                        {activeResult && (
                          <div className="rounded-2xl border border-success-line bg-success-soft/50 p-4 flex flex-col gap-3">
                            <div className="flex items-center justify-between flex-wrap gap-2">
                              <span className="font-heading text-base font-extrabold text-ink">Kết quả chấm</span>
                              {typeof activeResult.score === 'number' && (
                                <Badge variant="default" size="md" className="tabular-nums">{activeResult.score}/100 điểm</Badge>
                              )}
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                              {[
                                { label: 'Trôi chảy', val: activeResult.fluency_score },
                                { label: 'Phát âm', val: activeResult.pronunciation_score },
                                { label: 'Ngữ pháp', val: activeResult.grammar_score },
                                { label: 'Từ vựng', val: activeResult.vocabulary_score }
                              ].map((m) => (
                                <div key={m.label} className="rounded-xl bg-surface border border-line p-2.5 flex flex-col gap-1">
                                  <span className="text-xs font-bold text-ink-muted">{m.label}</span>
                                  <span className="font-heading text-lg font-extrabold text-ink tabular-nums">{m.val ?? '—'}</span>
                                  {typeof m.val === 'number' && <ProgressBar value={m.val} size="sm" tone="primary" />}
                                </div>
                              ))}
                            </div>

                            {activeResult.ai_feedback?.summary && (
                              <p className="text-sm text-ink leading-relaxed">{activeResult.ai_feedback.summary}</p>
                            )}

                            {activeResult.ai_feedback?.improvements && activeResult.ai_feedback.improvements.length > 0 && (
                              <div className="flex flex-col gap-2">
                                <span className="text-xs font-bold text-ink-muted">Gợi ý diễn đạt tự nhiên hơn</span>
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
                                  <span className="font-bold text-brand-ink">Câu trả lời mẫu</span>
                                  <IconButton size="xs" label="Nghe câu trả lời mẫu" onClick={() => speak(activeResult.suggested_response!)}>
                                    <SpeakerHigh />
                                  </IconButton>
                                </div>
                                <p className="text-ink leading-relaxed">{activeResult.suggested_response}</p>
                              </div>
                            )}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })()
              )}
            </div>
          ) : partPrompts.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center text-sm text-ink-muted">
                Chưa có đề luyện nói cho {formatPartLabel(partFilter)}.
              </CardContent>
            </Card>
          ) : filteredPrompts.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center text-sm text-ink-muted">
                Không có đề {tierFilter === 'PRO' ? 'PRO' : 'Miễn phí'} nào trong {formatPartLabel(partFilter)}.
              </CardContent>
            </Card>
          ) : (
            <div className="flex flex-col gap-5">
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4" data-testid="speaking-card-list">
                {paginatedPrompts.map((p, idx) => {
                  const hasImage = Boolean(resolveAssetUrl(p.image_url));
                  const isDone = (p.submission_count || 0) > 0 || typeof p.best_score === 'number';
                  return (
                    <ChoiceCard
                      key={p.id}
                      onClick={() => handleSelectPrompt(p)}
                      data-testid={`speaking-card-${p.id}`}
                      className={cn(
                        'flex flex-col justify-between gap-4 p-5 h-full hover:border-primary/60 transition-colors',
                        !p.isLocked && isDone && 'border-success-line/60'
                      )}
                    >
                      <div className="flex flex-col gap-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-extrabold text-brand-ink">
                              Đề {startIndex + idx + 1} · {formatPartLabel(p.toeic_part)}
                            </span>
                            {p.access_tier === 'PRO' && (
                              <Badge variant="pro" size="sm">
                                PRO
                              </Badge>
                            )}
                            {!p.isLocked && isDone && (
                              <Badge variant="success" size="sm">Đã làm</Badge>
                            )}
                          </div>
                          {p.isLocked ? (
                            <Lock className="size-4 text-accent shrink-0" />
                          ) : typeof p.best_score === 'number' ? (
                            <span className="text-xs font-extrabold text-success-ink tabular-nums">{p.best_score}/100</span>
                          ) : null}
                        </div>

                        <div>
                          <h3 className="font-heading text-base font-extrabold text-ink leading-snug line-clamp-2 m-0">
                            {p.title}
                          </h3>
                          <p className="mt-1 text-xs text-ink-soft leading-relaxed line-clamp-2 m-0">{p.prompt_text}</p>
                        </div>

                        <div className="flex items-center gap-3 text-xs font-semibold text-ink-muted tabular-nums flex-wrap">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="size-3.5" />
                            Chuẩn bị {p.prep_seconds}s · Nói {p.speak_seconds}s
                          </span>
                          {hasImage && (
                            <span className="inline-flex items-center gap-1">
                              <ImageIcon className="size-3.5" />
                              Có tranh
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="pt-2 border-t border-line flex items-center justify-between text-xs font-extrabold text-brand-ink">
                        <span>{p.isLocked ? 'Xem gói PRO' : 'Luyện nói ngay'}</span>
                        <ArrowRight className="size-4" />
                      </div>
                    </ChoiceCard>
                  );
                })}
              </div>

              <DeckPagination
                page={safePage}
                totalPages={totalPages}
                totalItems={filteredPrompts.length}
                onPageChange={setPage}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};
