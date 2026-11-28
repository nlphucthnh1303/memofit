import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Headphones, Volume2, Square, Crown, CheckCircle2, Lock, Sparkles } from 'lucide-react';
import { toeicService, type ToeicExercise, type PracticeSubmitResult } from '../../services/toeicService';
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
import { Input } from '../../components/ui/input';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { cn } from 'cn';
import { type ApiError } from '../../services/apiClient';

interface ListeningViewProps {
  onOpenPayment?: () => void;
}

const PART_FILTERS = [
  { id: 'ALL', label: 'Tất cả' },
  { id: 'PART_1', label: 'Part 1 · Tranh' },
  { id: 'PART_2', label: 'Part 2 · Hỏi đáp' },
  { id: 'PART_3', label: 'Part 3 · Hội thoại & Dictation' },
  { id: 'PART_4', label: 'Part 4 · Bài nói' }
];

const resolveAssetUrl = (path?: string | null) => {
  if (!path) return null;
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  const apiUrl = import.meta.env.VITE_API_URL || '';
  const origin = apiUrl.replace(/\/api\/v1\/?$/, '');
  return `${origin}${path}`;
};

export const ListeningView: React.FC<ListeningViewProps> = ({ onOpenPayment }) => {
  const { refreshStreak } = useGameStore();
  const { showToast } = useToast();
  const { isSpeaking, speak, stopSpeaking } = useSpeech();

  const [partFilter, setPartFilter] = useState<string>('ALL');
  const [exercises, setExercises] = useState<ToeicExercise[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [speed, setSpeed] = useState<number>(1);
  const [answersMap, setAnswersMap] = useState<Record<number, string>>({});
  const [gapAnswersMap, setGapAnswersMap] = useState<Record<number, string[]>>({});
  const [resultsMap, setResultsMap] = useState<Record<number, PracticeSubmitResult>>({});
  const [submittingId, setSubmittingId] = useState<number | null>(null);

  const loadExercises = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const data = await toeicService.getPractice({
        skill: 'LISTENING',
        ...(partFilter !== 'ALL' ? { part: partFilter } : {})
      });
      setExercises(data.items);
    } catch (err) {
      const apiError = err as ApiError;
      setLoadError(apiError?.message || 'Không thể tải bài luyện nghe TOEIC');
    } finally {
      setIsLoading(false);
    }
  }, [partFilter]);

  useEffect(() => {
    loadExercises();
  }, [loadExercises]);

  const handlePlayAudio = (item: ToeicExercise) => {
    const scriptToRead =
      item.transcript ||
      (Array.isArray(item.options) && item.toeic_part === 'PART_1'
        ? item.options.join('. ')
        : item.question_text);
    speak(scriptToRead, speed);
  };

  const handleSubmit = async (item: ToeicExercise, payloadAnswer: string | string[]) => {
    setSubmittingId(item.id);
    try {
      const result = await toeicService.submitPractice(item.id, {
        answer: payloadAnswer,
        studyTimeSeconds: 45
      });
      setResultsMap((prev) => ({ ...prev, [item.id]: result }));
      if (result.isCorrect) {
        showToast('Tuyệt vời! Bài nghe đạt yêu cầu.', 'success');
        refreshStreak().catch(() => {});
      } else {
        showToast('Hãy kiểm tra lại phần chữ bị gạch/thiếu bên dưới.', 'warning');
      }
    } catch (err) {
      const apiError = err as ApiError;
      showToast(apiError?.message || 'Không thể chấm bài nghe', 'error');
    } finally {
      setSubmittingId(null);
    }
  };

  const solvedCount = useMemo(
    () => Object.values(resultsMap).filter((r) => r.isCorrect).length,
    [resultsMap]
  );

  return (
    <div className="flex flex-col gap-6" data-testid="listening-view">
      <div className="rounded-2xl border-2 border-brand-edge/30 bg-brand text-on-brand p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Badge variant="accent" size="sm" className="mb-2">
            TRỤ CỘT 2 · LISTENING (PART 1 – 4)
          </Badge>
          <h1 className="font-heading text-2xl sm:text-3xl font-black tracking-tight">
            Luyện Nghe TOEIC & Chép Chính Tả (Dictation)
          </h1>
          <p className="mt-1 text-sm text-on-brand/90 max-w-2xl">
            Luyện nghe từ Part 1–4 kết hợp bài chép chính tả từng câu chấm bằng thuật toán Levenshtein giúp phát hiện chính xác từ nghe sót.
          </p>
        </div>
        <div className="rounded-xl bg-surface/15 px-4 py-2.5 text-center shrink-0">
          <div className="text-xs font-bold uppercase opacity-90">Hoàn thành phiên</div>
          <div className="font-heading text-2xl font-black tabular-nums">
            {solvedCount}/{exercises.length}
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <Tabs value={partFilter} onValueChange={setPartFilter} className="w-full sm:w-auto">
          <TabsList className="flex flex-wrap h-auto gap-1 bg-muted p-1 rounded-xl">
            {PART_FILTERS.map((f) => (
              <TabsTrigger key={f.id} value={f.id} className="rounded-lg font-heading font-bold text-xs sm:text-sm">
                {f.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="flex items-center gap-1.5">
          <span className="text-xs font-bold text-ink-muted">Tốc độ đọc:</span>
          {[0.85, 1, 1.15].map((rate) => (
            <Button
              key={rate}
              size="xs"
              variant={speed === rate ? 'brand' : 'outline'}
              onClick={() => setSpeed(rate)}
            >
              {rate}x
            </Button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="flex flex-col gap-4">
          <Skeleton className="h-52 rounded-2xl" />
          <Skeleton className="h-52 rounded-2xl" />
        </div>
      ) : loadError ? (
        <ErrorAlert title="Lỗi tải bài nghe" message={loadError} onRetry={loadExercises} />
      ) : (
        <div className="flex flex-col gap-5">
          {exercises.map((item) => {
            const result = resultsMap[item.id];
            const imageSrc = resolveAssetUrl(item.image_url);
            const audioSrc = resolveAssetUrl(item.audio_url);

            if (item.isLocked) {
              return (
                <Card key={item.id} className="border-accent-edge/40 bg-accent-soft/40">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <Badge variant="accent" size="sm">
                        PRO · {item.toeic_part}
                      </Badge>
                      <Lock className="size-4 text-accent" />
                    </div>
                    <CardTitle className="mt-1 flex items-center gap-2">
                      <Crown className="size-5 text-accent" />
                      <span>{item.question_text}</span>
                    </CardTitle>
                    <CardDescription>Nâng cấp tài khoản PRO để mở khóa các bài nghe Part 4 chuyên sâu.</CardDescription>
                  </CardHeader>
                  {onOpenPayment && (
                    <CardContent>
                      <Button variant="accent" size="sm" onClick={onOpenPayment}>
                        Mở khóa PRO
                      </Button>
                    </CardContent>
                  )}
                </Card>
              );
            }

            return (
              <Card key={item.id}>
                <CardHeader>
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <Badge variant="brand" size="sm">
                        {item.toeic_part || 'LISTENING'}
                      </Badge>
                      <Badge variant="outline" size="sm">
                        {item.question_type}
                      </Badge>
                    </div>
                    <Badge variant="secondary" size="sm">
                      {item.cefr_level || 'B1'}
                    </Badge>
                  </div>
                  <CardTitle className="mt-2 text-lg font-extrabold text-ink">{item.question_text}</CardTitle>
                </CardHeader>

                <CardContent className="flex flex-col gap-4">
                  {imageSrc && (
                    <div className="rounded-2xl border-2 border-line bg-sunken overflow-hidden max-w-md">
                      <img src={imageSrc} alt={item.question_text} className="w-full h-auto block" />
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-3 rounded-xl border-2 border-line bg-sunken p-3.5">
                    {audioSrc ? (
                      <audio controls src={audioSrc} className="h-9 max-w-full" />
                    ) : (
                      <>
                        <Button
                          variant="brand"
                          size="sm"
                          onClick={() => (isSpeaking ? stopSpeaking() : handlePlayAudio(item))}
                        >
                          {isSpeaking ? <Square data-icon="inline-start" /> : <Volume2 data-icon="inline-start" />}
                          <span>{isSpeaking ? 'Dừng phát' : 'Phát audio câu hỏi'}</span>
                        </Button>
                        <span className="text-xs font-semibold text-ink-muted flex items-center gap-1.5">
                          <Headphones className="size-3.5" />
                          <span>Giọng đọc chuẩn Anh-Mỹ ({speed}x)</span>
                        </span>
                      </>
                    )}
                  </div>

                  {item.question_type === 'DICTATION' && (
                    <div className="flex flex-col gap-3">
                      <Textarea
                        placeholder="Nghe audio và gõ lại chính xác toàn bộ câu tiếng Anh..."
                        value={answersMap[item.id] || ''}
                        onChange={(e) => setAnswersMap((prev) => ({ ...prev, [item.id]: e.target.value }))}
                      />
                      <Button
                        className="self-start"
                        disabled={!answersMap[item.id]?.trim() || submittingId === item.id}
                        isLoading={submittingId === item.id}
                        onClick={() => handleSubmit(item, answersMap[item.id] || '')}
                      >
                        <Sparkles data-icon="inline-start" />
                        <span>Chấm chính tả (Levenshtein)</span>
                      </Button>
                    </div>
                  )}

                  {item.question_type === 'GAP_FILL_AUDIO' && (
                    <div className="flex flex-col gap-3">
                      {item.metadata?.templateSentence && (
                        <p className="rounded-xl bg-brand-soft/60 border border-brand-line p-3 text-sm font-semibold text-ink">
                          {item.metadata.templateSentence}
                        </p>
                      )}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {(item.metadata?.answers || ['', '']).map((_, blankIdx) => {
                          const currentArr = gapAnswersMap[item.id] || [];
                          return (
                            <Input
                              key={blankIdx}
                              label={`Chỗ trống [${blankIdx + 1}]`}
                              placeholder={`Nhập từ nghe được ở vị trí ${blankIdx + 1}...`}
                              value={currentArr[blankIdx] || ''}
                              onChange={(e) => {
                                const nextArr = [...currentArr];
                                nextArr[blankIdx] = e.target.value;
                                setGapAnswersMap((prev) => ({ ...prev, [item.id]: nextArr }));
                              }}
                            />
                          );
                        })}
                      </div>
                      <Button
                        className="self-start"
                        disabled={submittingId === item.id}
                        isLoading={submittingId === item.id}
                        onClick={() => handleSubmit(item, gapAnswersMap[item.id] || [])}
                      >
                        Kiểm tra đáp án điền từ
                      </Button>
                    </div>
                  )}

                  {Array.isArray(item.options) && item.options.length > 0 && (
                    <div className="flex flex-col gap-2.5">
                      {item.options.map((opt) => (
                        <Button
                          key={opt}
                          variant={answersMap[item.id] === opt ? 'brand' : 'outline'}
                          className="justify-start h-auto py-3 px-4 text-left whitespace-normal"
                          disabled={submittingId === item.id}
                          onClick={() => {
                            setAnswersMap((prev) => ({ ...prev, [item.id]: opt }));
                            handleSubmit(item, opt);
                          }}
                        >
                          {opt}
                        </Button>
                      ))}
                    </div>
                  )}

                  {result && (
                    <div
                      className={cn(
                        'rounded-2xl border-2 p-4 flex flex-col gap-3',
                        result.isCorrect
                          ? 'border-success-line bg-success-soft text-success-ink'
                          : 'border-danger-line bg-danger-soft text-danger-ink'
                      )}
                    >
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2 font-heading font-extrabold">
                          <CheckCircle2 className="size-5" />
                          <span>{result.isCorrect ? 'Đạt yêu cầu!' : 'Cần luyện nghe lại kỹ hơn'}</span>
                        </div>
                        {result.dictationDetails && (
                          <Badge variant={result.isCorrect ? 'success' : 'destructive'} size="sm">
                            Độ chính xác: {result.dictationDetails.accuracyPercent}%
                          </Badge>
                        )}
                      </div>

                      {result.dictationDetails && (
                        <div className="flex flex-col gap-2">
                          <ProgressBar
                            value={result.dictationDetails.accuracyPercent}
                            tone={result.isCorrect ? 'primary' : 'accent'}
                            size="sm"
                          />
                          <div className="flex flex-wrap gap-1.5 rounded-xl bg-surface p-3 border border-line text-sm">
                            {result.dictationDetails.diff.map((tok, idx) => {
                              if (tok.status === 'correct') {
                                return (
                                  <span key={idx} className="px-1.5 py-0.5 rounded bg-success-soft text-success-ink font-bold">
                                    {tok.expected}
                                  </span>
                                );
                              }
                              if (tok.status === 'wrong') {
                                return (
                                  <span key={idx} className="px-1.5 py-0.5 rounded bg-danger-soft text-danger-ink font-bold">
                                    <del>{tok.actual}</del> → {tok.expected}
                                  </span>
                                );
                              }
                              if (tok.status === 'missing') {
                                return (
                                  <span key={idx} className="px-1.5 py-0.5 rounded bg-accent-soft text-accent-ink font-bold">
                                    [thiếu: {tok.expected}]
                                  </span>
                                );
                              }
                              return (
                                <span key={idx} className="px-1.5 py-0.5 rounded bg-muted text-ink-muted line-through">
                                  {tok.actual}
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {result.transcript && (
                        <div className="text-xs text-ink bg-surface/80 rounded-xl p-3 border border-line">
                          <span className="font-bold">Transcript: </span>
                          <span>{result.transcript}</span>
                        </div>
                      )}

                      {result.explanation && <p className="text-xs leading-relaxed">{result.explanation}</p>}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
