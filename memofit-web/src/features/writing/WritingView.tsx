import React, { useEffect, useState, useCallback, useRef, useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ClockCounterClockwise,
  Crown,
  Image as ImageIcon,
  Lock,
  PencilSimpleLine,
  Plus
} from '@phosphor-icons/react';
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
import { Tabs, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { PageHeader } from '../../components/layout/PageHeader';
import { ChoiceCard } from '../../components/ui/ChoiceCard';
import partFilters from '../../content/partFilters.json';
import { resolveAssetUrl } from '../../lib/assetUrl';
import { formatPartLabel } from '../../lib/toeicLabels';
import { WritingEditorPane } from './WritingEditorPane';
import { WritingFeedbackPane } from './WritingFeedbackPane';
import { WritingHistoryList } from './WritingHistoryList';
import {
  DECK_PAGE_SIZE,
  DeckPagination,
  DeckTierFilterBar,
  useFilteredPaginatedDecks,
  type TierFilter
} from '../../components/toeic/DeckFilterAndPagination';

interface WritingViewProps {
  onOpenPayment?: () => void;
}

const TOEIC_PARTS = partFilters.writing;
const getPromptTier = (prompt: WritingPromptSummary) => prompt.access_tier;

export const WritingView: React.FC<WritingViewProps> = ({ onOpenPayment }) => {
  const { writingContext, clearWritingContext, refreshStreak, setAiCreditsRemaining } = useGameStore();
  const { showToast } = useToast();

  const [activeSubTab, setActiveSubTab] = useState<'STUDIO' | 'HISTORY'>('STUDIO');
  const [partFilter, setPartFilter] = useState<string>(TOEIC_PARTS[0].id);
  const [tierFilter, setTierFilter] = useState<TierFilter>('ALL');
  const [page, setPage] = useState(1);
  const [prompts, setPrompts] = useState<WritingPromptSummary[]>([]);
  const [selectedPromptId, setSelectedPromptId] = useState<number | 'CUSTOM' | null>(null);
  const [selectedPromptLocked, setSelectedPromptLocked] = useState(false);
  const [vocabularies, setVocabularies] = useState<Vocabulary[]>([]);

  const [title, setTitle] = useState('Bài viết tự do');
  const [promptText, setPromptText] = useState(
    'Viết một đoạn văn tiếng Anh ngắn (60–150 từ) trình bày ý kiến hoặc trải nghiệm của bạn, sử dụng các từ khóa mục tiêu bên dưới.'
  );
  const [level, setLevel] = useState('');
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
    const resolvedPart = prompt.toeic_part || 'WRITING_PART_3';
    setPartFilter(resolvedPart);
    setSelectedPromptId(prompt.id);
    setSelectedPromptLocked(Boolean(prompt.isLocked));
    setTitle(prompt.title || 'Chủ đề luyện viết');
    setPromptText(prompt.prompt_text);
    setLevel(prompt.level || '');
    setToeicPart(resolvedPart);
    setImageUrl(resolveAssetUrl(prompt.image_url));
    setMinWords(
      prompt.min_words ||
      (resolvedPart === 'WRITING_PART_3' ? 300 : resolvedPart === 'WRITING_PART_2' ? 50 : 5)
    );
    setMaxWords(
      prompt.max_words ||
      (resolvedPart === 'WRITING_PART_3' ? 600 : resolvedPart === 'WRITING_PART_2' ? 200 : 50)
    );
    setTargetKeywords(resolvedPart === 'WRITING_PART_1' ? (prompt.target_keywords || []).slice(0, 2) : []);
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
            writingContext.level || '',
            writingContext.targetKeywords,
            writingContext.collectionId
          );
        } else if (writingContext.level) {
          const firstInLevel = list.find((p) => p.level === writingContext.level) || list[0];
          if (firstInLevel) {
            await applyPromptDetail(firstInLevel);
          }
        }

        clearWritingContext();
        hasInitializedRef.current = true;
      } else if (!hasInitializedRef.current) {
        hasInitializedRef.current = true;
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

  const handlePartChange = (nextPart: string) => {
    setPartFilter(nextPart);
    setPage(1);
    setSelectedPromptId(null);
    setSelectedPromptLocked(false);
    setActiveSubmission(null);
    setEvaluationError(null);
  };

  const handleTierChange = (nextTier: TierFilter) => {
    setTierFilter(nextTier);
    setPage(1);
  };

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
        const resolvedPart = detail.prompt?.toeic_part || 'WRITING_PART_3';
        setPartFilter(resolvedPart);
        setSelectedPromptId(detail.prompt_id);
        setSelectedPromptLocked(false);
        setToeicPart(resolvedPart);
        setPromptText(detail.prompt?.prompt_text || promptText);
        setLevel(detail.prompt?.level || '');
        setMinWords(detail.prompt?.min_words || 60);
        setMaxWords(detail.prompt?.max_words || 150);
        setOutlineHints(Array.isArray(detail.prompt?.outline_hints) ? detail.prompt.outline_hints : []);
        setModelAnswer(detail.prompt?.model_answer || null);
      } else {
        setSelectedPromptId('CUSTOM');
        setSelectedPromptLocked(false);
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

  const visiblePrompts = useMemo(
    () => prompts.filter((p) => (p.toeic_part || 'WRITING_PART_3') === partFilter),
    [prompts, partFilter]
  );

  const {
    counts: tierCounts,
    filteredItems: filteredPrompts,
    paginatedItems: paginatedPrompts,
    safePage,
    totalPages,
    startIndex
  } = useFilteredPaginatedDecks(visiblePrompts, getPromptTier, tierFilter, page, DECK_PAGE_SIZE);

  return (
    <div className="w-full flex flex-col gap-8" data-testid="writing-view">
      <PageHeader
        title="Luyện viết TOEIC"
        description="Chọn từng Part để xem danh sách đề bài viết và nhận phân tích sửa lỗi chi tiết từ AI."
        actions={
          <>
            <Button
              variant={activeSubTab === 'STUDIO' ? 'soft' : 'ghost'}
              size="sm"
              aria-pressed={activeSubTab === 'STUDIO'}
              onClick={() => setActiveSubTab('STUDIO')}
            >
              <PencilSimpleLine data-icon="inline-start" />
              <span>Viết bài</span>
            </Button>
            <Button
              variant={activeSubTab === 'HISTORY' ? 'soft' : 'ghost'}
              size="sm"
              aria-pressed={activeSubTab === 'HISTORY'}
              onClick={() => setActiveSubTab('HISTORY')}
            >
              <ClockCounterClockwise data-icon="inline-start" />
              <span>Lịch sử bài viết</span>
            </Button>
          </>
        }
      />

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

          <div className="flex items-center justify-between gap-3 flex-wrap">
            <Tabs value={partFilter} onValueChange={handlePartChange} className="min-w-0">
              <TabsList>
                {TOEIC_PARTS.map((part) => (
                  <TabsTrigger key={part.id} value={part.id}>
                    {part.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>

            <Button
              type="button"
              size="sm"
              variant={selectedPromptId === 'CUSTOM' ? 'soft' : 'outline'}
              aria-pressed={selectedPromptId === 'CUSTOM'}
              onClick={() => {
                setContent('');
                activateCustomWorkspace('Bài viết tự do', '', []);
              }}
            >
              <Plus data-icon="inline-start" />
              <span>Chủ đề tự do</span>
            </Button>
          </div>

          {!selectedPromptId && !isLoadingPrompts && (
            <DeckTierFilterBar value={tierFilter} onChange={handleTierChange} counts={tierCounts} />
          )}

          {isLoadingPrompts ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              <Skeleton className="h-44 rounded-2xl" />
              <Skeleton className="h-44 rounded-2xl" />
              <Skeleton className="h-44 rounded-2xl" />
            </div>
          ) : selectedPromptId !== null ? (
            <div className="flex flex-col gap-4" data-testid="writing-practice-view">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSelectedPromptId(null);
                    setSelectedPromptLocked(false);
                  }}
                >
                  <ArrowLeft data-icon="inline-start" />
                  <span>
                    {selectedPromptId === 'CUSTOM'
                      ? `Quay lại danh sách ${formatPartLabel(partFilter)}`
                      : `Danh sách ${formatPartLabel(partFilter)}`}
                  </span>
                </Button>
              </div>

              {selectedPromptLocked ? (
                <Card className="border-accent-edge/40 bg-accent-soft/40">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Crown className="size-5 text-accent" />
                      <span>{title}</span>
                    </CardTitle>
                    <CardDescription>Đề viết này thuộc gói PRO.</CardDescription>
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
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <div className="lg:col-span-7">
                    <WritingEditorPane
                      title={title}
                      onTitleChange={setTitle}
                      level={level}
                      toeicPart={toeicPart}
                      imageUrl={imageUrl}
                      promptText={promptText}
                      minWords={toeicPart === 'WRITING_PART_3' ? Math.max(300, minWords) : minWords}
                      maxWords={maxWords}
                      content={content}
                      onContentChange={setContent}
                      targetKeywords={toeicPart === 'WRITING_PART_1' ? targetKeywords.slice(0, 2) : []}
                      onAddKeyword={(kw) => {
                        if (toeicPart !== 'WRITING_PART_1') return;
                        setTargetKeywords((prev) =>
                          prev.length >= 2 || prev.some((item) => item.toLowerCase() === kw.toLowerCase()) ? prev : [...prev, kw]
                        );
                      }}
                      onRemoveKeyword={(kw) => {
                        setTargetKeywords((prev) => prev.filter((item) => item !== kw));
                      }}
                      vocabularies={vocabularies}
                      isCustomPrompt={selectedPromptId === 'CUSTOM'}
                      elapsedSeconds={Math.max(
                        0,
                        (toeicPart === 'WRITING_PART_1' ? 480 : toeicPart === 'WRITING_PART_2' ? 600 : 1800) - elapsedSeconds
                      )}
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
          ) : visiblePrompts.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center text-sm text-ink-muted">
                Chưa có đề bài viết cho {formatPartLabel(partFilter)}.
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
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4" data-testid="writing-card-list">
                {paginatedPrompts.map((p, idx) => {
                  const hasImage = Boolean(resolveAssetUrl(p.image_url));
                  const isDone = (p.submission_count || 0) > 0 || typeof p.best_score === 'number';
                  return (
                    <ChoiceCard
                      key={p.id}
                      onClick={() => {
                        setContent('');
                        applyPromptDetail(p);
                      }}
                      data-testid={`writing-card-${p.id}`}
                      className={`flex flex-col justify-between gap-4 p-5 h-full hover:border-primary/60 transition-colors${!p.isLocked && isDone ? ' border-success-line/60' : ''}`}
                    >
                      <div className="flex flex-col gap-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-extrabold text-brand-ink">
                              Đề {startIndex + idx + 1} · {formatPartLabel(p.toeic_part || 'WRITING_PART_3')}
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
                            <span className="text-xs font-extrabold text-success-ink tabular-nums">
                              {p.best_score}/100
                            </span>
                          ) : null}
                        </div>

                        <div>
                          <h3 className="font-heading text-base font-extrabold text-ink leading-snug line-clamp-2 m-0">
                            {p.title || 'Đề luyện viết'}
                          </h3>
                          <p className="mt-1 text-xs text-ink-soft leading-relaxed line-clamp-2 m-0">{p.prompt_text}</p>
                        </div>

                        <div className="flex items-center gap-3 text-xs font-semibold text-ink-muted tabular-nums flex-wrap">
                          <span>{p.target_keywords.length} từ khóa · {p.min_words}–{p.max_words} từ</span>
                          {hasImage && (
                            <span className="inline-flex items-center gap-1">
                              <ImageIcon className="size-3.5" />
                              Có tranh
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="pt-2 border-t border-line flex items-center justify-between text-xs font-extrabold text-brand-ink">
                        <span>{p.isLocked ? 'Xem gói PRO' : 'Mở khung viết'}</span>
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
