import React, { useEffect, useState, useCallback, useRef } from 'react';
import { PenLine, History, Sparkles, Crown, Lock } from 'lucide-react';
import {
  writingService,
  type WritingPromptSummary,
  type WritingSubmission
} from '../../services/writingService';
import { vocabularyService, type Vocabulary } from '../../services/vocabularyService';
import { useGameStore } from '../../stores/gameStore';
import { useToast } from '../../components/feedback/ToastContainer';
import { type ApiError } from '../../services/apiClient';
import { Skeleton } from '../../components/feedback/Skeleton';
import { ErrorAlert } from '../../components/feedback/ErrorAlert';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { WritingEditorPane } from './WritingEditorPane';
import { WritingFeedbackPane } from './WritingFeedbackPane';
import { WritingHistoryList } from './WritingHistoryList';

interface WritingViewProps {
  onOpenPayment?: () => void;
}

const TOEIC_PARTS = [
  { id: 'ALL', label: 'Tất cả Part' },
  { id: 'WRITING_PART_1', label: 'Part 1 · Câu theo tranh' },
  { id: 'WRITING_PART_2', label: 'Part 2 · Email công sở' },
  { id: 'WRITING_PART_3', label: 'Part 3 · Essay quan điểm' }
];

const resolveAssetUrl = (path?: string | null) => {
  if (!path) return null;
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  const apiUrl = import.meta.env.VITE_API_URL || '';
  const origin = apiUrl.replace(/\/api\/v1\/?$/, '');
  return `${origin}${path}`;
};

export const WritingView: React.FC<WritingViewProps> = ({ onOpenPayment }) => {
  const { writingContext, clearWritingContext, refreshStreak, setAiCreditsRemaining } = useGameStore();
  const { showToast } = useToast();

  const [activeSubTab, setActiveSubTab] = useState<'STUDIO' | 'HISTORY'>('STUDIO');
  const [partFilter, setPartFilter] = useState<string>('ALL');
  const [prompts, setPrompts] = useState<WritingPromptSummary[]>([]);
  const [selectedPromptId, setSelectedPromptId] = useState<number | 'CUSTOM' | null>(null);
  const [selectedPromptLocked, setSelectedPromptLocked] = useState(false);
  const [vocabularies, setVocabularies] = useState<Vocabulary[]>([]);

  const [title, setTitle] = useState('Bài viết tự do');
  const [promptText, setPromptText] = useState(
    'Viết một đoạn văn tiếng Anh ngắn (60–150 từ) trình bày ý kiến hoặc trải nghiệm của bạn, sử dụng các từ khóa mục tiêu bên dưới.'
  );
  const [level, setLevel] = useState('B1');
  const [toeicPart, setToeicPart] = useState<string | null>('WRITING_PART_3');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [minWords, setMinWords] = useState(60);
  const [maxWords, setMaxWords] = useState(150);
  const [outlineHints, setOutlineHints] = useState<string[]>([]);
  const [modelAnswer, setModelAnswer] = useState<string | null>(null);
  const [targetKeywords, setTargetKeywords] = useState<string[]>([]);
  const [content, setContent] = useState('');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const [activeSubmission, setActiveSubmission] = useState<WritingSubmission | null>(null);
  const [submissions, setSubmissions] = useState<WritingSubmission[]>([]);
  const [isLoadingPrompts, setIsLoadingPrompts] = useState(true);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evaluationError, setEvaluationError] = useState<string | null>(null);
  const hasInitializedRef = useRef(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const applyPromptDetail = useCallback(async (prompt: WritingPromptSummary) => {
    setSelectedPromptId(prompt.id);
    setSelectedPromptLocked(Boolean(prompt.isLocked));
    setTitle(prompt.title || 'Chủ đề luyện viết');
    setPromptText(prompt.prompt_text);
    setLevel(prompt.level || 'B1');
    setToeicPart(prompt.toeic_part || 'WRITING_PART_3');
    setImageUrl(resolveAssetUrl(prompt.image_url));
    setMinWords(prompt.min_words || 60);
    setMaxWords(prompt.max_words || 150);
    setTargetKeywords(prompt.target_keywords || []);
    setOutlineHints(prompt.outline_hints || []);
    setModelAnswer(prompt.model_answer || null);
    setActiveSubmission(null);
    setEvaluationError(null);
    setElapsedSeconds(0);

    if (prompt.isLocked) {
      setVocabularies([]);
      return;
    }

    try {
      const detail = await writingService.getPrompt(prompt.id);
      setVocabularies(detail.vocabularies || []);
    } catch {
      setVocabularies([]);
    }
  }, []);

  const activateCustomWorkspace = useCallback(
    async (customTitle: string, customLevel: string, keywords: string[], collectionId?: number) => {
      setSelectedPromptId('CUSTOM');
      setSelectedPromptLocked(false);
      setTitle(customTitle);
      setPromptText('Viết một đoạn văn tiếng Anh ngắn lồng ghép tự nhiên các từ vựng mục tiêu bạn vừa chọn.');
      setLevel(customLevel);
      setToeicPart('WRITING_PART_3');
      setImageUrl(null);
      setMinWords(40);
      setMaxWords(180);
      setTargetKeywords(keywords);
      setOutlineHints([]);
      setModelAnswer(null);
      setActiveSubmission(null);
      setEvaluationError(null);
      setElapsedSeconds(0);

      if (collectionId) {
        try {
          const list = await vocabularyService.getCollectionVocabulariesDetail(collectionId);
          setVocabularies(list);
          if (keywords.length === 0) {
            setTargetKeywords(list.slice(0, 6).map((v) => v.word));
          }
        } catch {
          setVocabularies([]);
        }
      } else {
        setVocabularies([]);
      }
    },
    []
  );

  const loadPrompts = useCallback(async () => {
    setIsLoadingPrompts(true);
    setLoadError(null);
    try {
      const list = await writingService.getPrompts();
      setPrompts(list);

      if (writingContext) {
        const matchedByPrompt = writingContext.promptId
          ? list.find((p) => p.id === writingContext.promptId)
          : undefined;
        const matchedByStage = !matchedByPrompt && writingContext.stageId
          ? list.find((p) => p.stage_id === writingContext.stageId)
          : undefined;
        const matchedByCollection = !matchedByPrompt && !matchedByStage && writingContext.collectionId && !writingContext.targetKeywords?.length
          ? list.find((p) => p.collection_id === writingContext.collectionId)
          : undefined;

        const targetPrompt = matchedByPrompt || matchedByStage || matchedByCollection;

        if (targetPrompt && (!writingContext.targetKeywords || writingContext.targetKeywords.length === 0)) {
          await applyPromptDetail(targetPrompt);
        } else if (writingContext.targetKeywords && writingContext.targetKeywords.length > 0) {
          await activateCustomWorkspace(
            writingContext.title || 'Luyện viết với từ vựng đã chọn',
            writingContext.level || 'B1',
            writingContext.targetKeywords,
            writingContext.collectionId
          );
        } else if (writingContext.level) {
          const firstInLevel = list.find((p) => p.level === writingContext.level) || list[0];
          if (firstInLevel) {
            await applyPromptDetail(firstInLevel);
          }
        } else if (list.length > 0) {
          await applyPromptDetail(list[0]);
        }

        clearWritingContext();
        hasInitializedRef.current = true;
      } else if (!hasInitializedRef.current) {
        hasInitializedRef.current = true;
        if (list.length > 0) {
          await applyPromptDetail(list[0]);
        } else {
          await activateCustomWorkspace('Bài viết tự do', 'B1', []);
        }
      }
    } catch (err) {
      const apiError = err as ApiError;
      setLoadError(apiError?.message || 'Không thể tải danh sách đề bài luyện viết');
    } finally {
      setIsLoadingPrompts(false);
    }
  }, [writingContext, clearWritingContext, applyPromptDetail, activateCustomWorkspace]);

  const loadHistory = useCallback(async () => {
    setIsLoadingHistory(true);
    try {
      const { items } = await writingService.getSubmissions({ limit: 30 });
      setSubmissions(items);
    } catch (err) {
      const apiError = err as ApiError;
      showToast(apiError?.message || 'Không thể tải lịch sử bài viết', 'error');
    } finally {
      setIsLoadingHistory(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadPrompts();
  }, [loadPrompts]);

  useEffect(() => {
    if (activeSubTab === 'HISTORY') {
      loadHistory();
    }
  }, [activeSubTab, loadHistory]);

  const handleSaveDraft = async () => {
    if (!content.trim()) return;
    setIsSavingDraft(true);
    try {
      const created = await writingService.createSubmission({
        promptId: typeof selectedPromptId === 'number' ? selectedPromptId : null,
        title,
        content,
        targetKeywords,
        mode: 'DRAFT',
        studyTimeSeconds: elapsedSeconds
      });
      setActiveSubmission(created);
      showToast('Đã lưu bản nháp bài viết', 'success');
    } catch (err) {
      const apiError = err as ApiError;
      showToast(apiError?.message || 'Không thể lưu bản nháp', 'error');
    } finally {
      setIsSavingDraft(false);
    }
  };

  const handleEvaluate = async () => {
    if (!content.trim()) return;
    setIsEvaluating(true);
    setEvaluationError(null);
    try {
      let result: WritingSubmission;
      if (activeSubmission && activeSubmission.status === 'DRAFT') {
        result = await writingService.evaluateSubmission(activeSubmission.id, {
          title,
          content,
          targetKeywords,
          studyTimeSeconds: elapsedSeconds
        });
      } else {
        result = await writingService.createSubmission({
          promptId: typeof selectedPromptId === 'number' ? selectedPromptId : null,
          title,
          content,
          targetKeywords,
          mode: 'EVALUATE',
          studyTimeSeconds: elapsedSeconds
        });
      }
      setActiveSubmission(result);
      if (result.aiCreditsRemaining !== undefined) {
        setAiCreditsRemaining(result.aiCreditsRemaining);
      }
      showToast('Đã chấm điểm và phân tích đoạn văn', 'success');
      refreshStreak().catch(() => {});
    } catch (err) {
      const apiError = err as ApiError;
      setEvaluationError(apiError?.message || 'Không thể kết nối dịch vụ AI để chấm bài');
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleOpenHistoryItem = async (item: WritingSubmission) => {
    try {
      const detail = await writingService.getSubmission(item.id);
      if (detail.prompt_id) {
        setSelectedPromptId(detail.prompt_id);
        setPromptText(detail.prompt?.prompt_text || promptText);
        setLevel(detail.prompt?.level || 'B1');
        setMinWords(detail.prompt?.min_words || 60);
        setMaxWords(detail.prompt?.max_words || 150);
        setOutlineHints(Array.isArray(detail.prompt?.outline_hints) ? detail.prompt.outline_hints : []);
        setModelAnswer(detail.prompt?.model_answer || null);
      } else {
        setSelectedPromptId('CUSTOM');
      }
      setTitle(detail.title || detail.prompt?.title || 'Bài viết đã lưu');
      setContent(detail.content);
      setTargetKeywords(Array.isArray(detail.target_keywords) ? detail.target_keywords : []);
      setActiveSubmission(detail);
      setEvaluationError(null);
      setActiveSubTab('STUDIO');
    } catch (err) {
      const apiError = err as ApiError;
      showToast(apiError?.message || 'Không thể mở bài viết', 'error');
    }
  };

  const handleDeleteSubmission = async (id: number) => {
    try {
      await writingService.deleteSubmission(id);
      setSubmissions((prev) => prev.filter((item) => item.id !== id));
      if (activeSubmission?.id === id) {
        setActiveSubmission(null);
      }
      showToast('Đã xóa bài viết', 'info');
    } catch (err) {
      const apiError = err as ApiError;
      showToast(apiError?.message || 'Không thể xóa bài viết', 'error');
    }
  };

  const visiblePrompts = prompts.filter(
    (p) => partFilter === 'ALL' || (p.toeic_part || 'WRITING_PART_3') === partFilter
  );

  return (
    <div className="w-full flex flex-col gap-6" data-testid="writing-view">
      <div className="rounded-2xl border-2 border-primary-edge/30 bg-primary text-primary-foreground p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Badge variant="accent" size="sm" className="mb-2">
            TRỤ CỘT 5 · WRITING (PART 1 – 3)
          </Badge>
          <h1 className="font-heading text-2xl sm:text-3xl font-black tracking-tight">
            Studio Luyện Viết TOEIC & AI Rubric
          </h1>
          <p className="mt-1 text-sm text-primary-foreground/90 max-w-2xl">
            Viết câu theo tranh (Part 1), Email phản hồi (Part 2) và Opinion Essay (Part 3), ép dùng từ khóa từ Nền tảng kèm AI sửa lỗi diff từng câu.
          </p>
        </div>

        <div className="flex gap-2 self-start sm:self-auto">
          <Button
            variant={activeSubTab === 'STUDIO' ? 'accent' : 'outline'}
            size="sm"
            onClick={() => setActiveSubTab('STUDIO')}
          >
            <PenLine data-icon="inline-start" />
            <span>Soạn thảo & Chấm AI</span>
          </Button>
          <Button
            variant={activeSubTab === 'HISTORY' ? 'accent' : 'outline'}
            size="sm"
            onClick={() => setActiveSubTab('HISTORY')}
          >
            <History data-icon="inline-start" />
            <span>Lịch sử bài viết</span>
          </Button>
        </div>
      </div>

      {activeSubTab === 'HISTORY' ? (
        <WritingHistoryList
          submissions={submissions}
          isLoading={isLoadingHistory}
          onOpenSubmission={handleOpenHistoryItem}
          onDeleteSubmission={handleDeleteSubmission}
          onStartNew={() => setActiveSubTab('STUDIO')}
        />
      ) : (
        <div className="flex flex-col gap-5">
          {loadError && <ErrorAlert title="Không thể tải đề bài" message={loadError} onRetry={loadPrompts} />}

          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {TOEIC_PARTS.map((part) => (
                  <Button
                    key={part.id}
                    type="button"
                    size="xs"
                    variant={partFilter === part.id ? 'brand' : 'outline'}
                    onClick={() => setPartFilter(part.id)}
                  >
                    {part.label}
                  </Button>
                ))}
              </div>

              <Button
                type="button"
                size="xs"
                variant={selectedPromptId === 'CUSTOM' ? 'primary' : 'outline'}
                onClick={() => {
                  setContent('');
                  activateCustomWorkspace('Bài viết tự do', 'B1', []);
                }}
              >
                <Sparkles data-icon="inline-start" />
                <span>Chủ đề tự do</span>
              </Button>
            </div>

            {isLoadingPrompts ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {visiblePrompts.map((p) => {
                  const isActive = selectedPromptId === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setContent('');
                        applyPromptDetail(p);
                      }}
                      className={`text-left rounded-2xl border-2 p-3.5 transition-colors bg-surface ${
                        isActive
                          ? 'border-brand ring-3 ring-brand/15'
                          : 'border-line hover:border-line-strong'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <Badge variant={p.access_tier === 'PRO' ? 'accent' : 'default'} size="sm">
                            {p.access_tier || 'FREE'}
                          </Badge>
                          <Badge variant="outline" size="sm">
                            {(p.toeic_part || 'WRITING_PART_3').replace('WRITING_', '')}
                          </Badge>
                        </div>
                        {p.isLocked ? (
                          <Lock className="size-3.5 text-accent" />
                        ) : typeof p.best_score === 'number' ? (
                          <span className="text-xs font-extrabold text-success-ink tabular-nums">
                            {p.best_score}/100
                          </span>
                        ) : null}
                      </div>
                      <span className="block mt-2 font-heading text-sm font-extrabold text-ink line-clamp-1">
                        {p.title || 'Đề luyện viết'}
                      </span>
                      <span className="block mt-0.5 text-xs text-ink-muted tabular-nums">
                        {p.target_keywords.length} từ khóa · {p.min_words}–{p.max_words} từ
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {selectedPromptLocked ? (
            <Card className="border-accent-edge/40 bg-accent-soft/40">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Crown className="size-5 text-accent" />
                  <span>{title} (Gói PRO)</span>
                </CardTitle>
                <CardDescription>
                  Bài tập TOEIC Writing Part 2–3 nâng cao và chấm điểm chi tiết theo Rubric dành cho tài khoản PRO.
                </CardDescription>
              </CardHeader>
              {onOpenPayment && (
                <CardContent>
                  <Button variant="accent" size="lg" onClick={onOpenPayment}>
                    <Crown data-icon="inline-start" />
                    <span>Nâng cấp PRO để mở khóa</span>
                  </Button>
                </CardContent>
              )}
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7">
                <WritingEditorPane
                  title={title}
                  onTitleChange={setTitle}
                  level={level}
                  toeicPart={toeicPart}
                  imageUrl={imageUrl}
                  promptText={promptText}
                  minWords={minWords}
                  maxWords={maxWords}
                  content={content}
                  onContentChange={setContent}
                  targetKeywords={targetKeywords}
                  onAddKeyword={(kw) => {
                    setTargetKeywords((prev) =>
                      prev.some((item) => item.toLowerCase() === kw.toLowerCase()) ? prev : [...prev, kw]
                    );
                  }}
                  onRemoveKeyword={(kw) => {
                    setTargetKeywords((prev) => prev.filter((item) => item !== kw));
                  }}
                  vocabularies={vocabularies}
                  isCustomPrompt={selectedPromptId === 'CUSTOM'}
                  elapsedSeconds={elapsedSeconds}
                  isSavingDraft={isSavingDraft}
                  isEvaluating={isEvaluating}
                  onSaveDraft={handleSaveDraft}
                  onEvaluate={handleEvaluate}
                />
              </div>

              <div className="lg:col-span-5">
                <WritingFeedbackPane
                  submission={activeSubmission}
                  outlineHints={outlineHints}
                  modelAnswer={modelAnswer}
                  vocabularies={vocabularies}
                  isEvaluating={isEvaluating}
                  evaluationError={evaluationError}
                  onRetryEvaluate={handleEvaluate}
                  onSaveDraftFallback={handleSaveDraft}
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
