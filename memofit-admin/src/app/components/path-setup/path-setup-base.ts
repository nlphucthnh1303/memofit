import { PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { ToastService } from '../../shared/ui/toast/toast.service';
import { DialogService } from '../../shared/ui/dialog/dialog.service';
import { ConfirmDialogComponent } from '../../shared/ui/dialog/confirm-dialog.component';
import { AiService, QuestionItem } from '../../services/ai.service';
import { environment } from '../../environments/environment';
import {
  CefrLevelMeta,
  FoundationLessonItem,
  FoundationTopicItem,
  FoundationUnitItem,
  GrammarNoteItem,
  SpeakingPromptItem,
  ToeicAdminService,
  WritingPromptItem
} from '../../services/toeic-admin.service';
import { VocabulariesService } from '../../services/vocabularies.service';
import { Vocabularies } from '../../models/vocabularies.model';
import { AccessTier, CefrLevel, ContentOptions, ContentOptionsService, SkillCode } from '../../services/content-options.service';
import { SelectOption, TabItem } from '../../shared/ui';
import { labelledOptions, withAllOption, withEmptyOption } from '../../shared/content-select-options';

export interface UnitForm {
  number: number | null;
  title: string;
  description: string;
  cefr: CefrLevel | '';
  tier: AccessTier | '';
  imageUrl: string;
  collectionId: number | null;
}

export interface LessonForm {
  id: number | null;
  number: number | null;
  title: string;
  summary: string;
  imageUrl: string;
  tier: AccessTier | '';
}

export interface VocabForm {
  id: number | null;
  word: string;
  pos: string;
  ipa: string;
  meaning: string;
  imageUrl: string;
  example: string;
  exampleMeaning: string;
}

export interface TemplateForm {
  id: number | null;
  skill: SkillCode | '';
  part: string;
  mode: string;
  cefr: CefrLevel | '';
  toeicBand: '450' | '650' | '800+' | '';
  tier: AccessTier | '';
  collectionId: number | null;
  grammarPoint: string;
  questionText: string;
  optionsText: string;
  correctAnswer: string;
  explanation: string;
  transcript: string;
  imageUrl: string;
  audioUrl: string;
}

export interface SpeakingForm {
  id: number | null;
  part: string;
  title: string;
  level: CefrLevel | '';
  tier: AccessTier | '';
  prepSeconds: number | null;
  speakSeconds: number | null;
  promptText: string;
  contextText: string;
  imageUrl: string;
  audioUrl: string;
  keywordsText: string;
  sampleAnswer: string;
  isReference: boolean;
  collectionId: number | null;
}

export interface WritingForm {
  id: number | null;
  part: string;
  title: string;
  level: CefrLevel | '';
  tier: AccessTier | '';
  minWords: number | null;
  maxWords: number | null;
  promptText: string;
  imageUrl: string;
  keywordsText: string;
  hintsText: string;
  modelAnswer: string;
  isReference: boolean;
  collectionId: number | null;
}

export interface TemplatePartLayout {
  showGrammar: boolean;
  showAudio: boolean;
  showImage: boolean;
  showTranscript: boolean;
  mediaFirst: boolean;
  mediaTitle: string;
  questionLabel: string;
  questionPlaceholder: string;
  questionRows: number;
  transcriptLabel: string;
  transcriptPlaceholder: string;
}

const defaultTemplatePartLayout: TemplatePartLayout = {
  showGrammar: true,
  showAudio: true,
  showImage: true,
  showTranscript: true,
  mediaFirst: false,
  mediaTitle: 'Tư liệu nghe và hình ảnh',
  questionLabel: 'Câu hỏi mẫu',
  questionPlaceholder: 'Nội dung câu hỏi mẫu',
  questionRows: 3,
  transcriptLabel: 'Lời thoại',
  transcriptPlaceholder: 'Lời thoại của đoạn audio'
};

const templatePartLayouts: Record<string, Partial<TemplatePartLayout>> = {
  PART_1: {
    showGrammar: false,
    mediaFirst: true,
    mediaTitle: 'Hình ảnh và audio mô tả',
    questionLabel: 'Câu dẫn',
    questionPlaceholder: 'Look at the picture and choose the statement that best describes it',
    questionRows: 2,
    transcriptLabel: 'Lời thoại bốn phương án',
    transcriptPlaceholder: '(A) ... (B) ... (C) ... (D) ...'
  },
  PART_2: {
    showGrammar: false,
    showImage: false,
    mediaFirst: true,
    mediaTitle: 'Audio hỏi đáp',
    questionLabel: 'Câu hỏi trong audio',
    questionPlaceholder: 'Where is the meeting being held?',
    questionRows: 2,
    transcriptLabel: 'Lời thoại câu hỏi và ba phương án',
    transcriptPlaceholder: 'Câu hỏi và các phương án đáp lại'
  },
  PART_3: {
    showGrammar: false,
    mediaFirst: true,
    mediaTitle: 'Audio hội thoại và biểu đồ kèm theo',
    questionLabel: 'Câu hỏi về đoạn hội thoại',
    questionPlaceholder: 'What are the speakers mainly discussing?',
    questionRows: 2,
    transcriptLabel: 'Lời thoại hội thoại',
    transcriptPlaceholder: 'Nội dung đoạn hội thoại giữa các người nói'
  },
  PART_4: {
    showGrammar: false,
    mediaFirst: true,
    mediaTitle: 'Audio bài nói và biểu đồ kèm theo',
    questionLabel: 'Câu hỏi về bài nói',
    questionPlaceholder: 'Who is the speaker most likely addressing?',
    questionRows: 2,
    transcriptLabel: 'Lời thoại bài nói',
    transcriptPlaceholder: 'Nội dung bài nói, thông báo hoặc bản tin'
  },
  PART_5: {
    showAudio: false,
    showImage: false,
    showTranscript: false,
    questionLabel: 'Câu có chỗ trống',
    questionPlaceholder: 'The manager ___ the report before the meeting.',
    questionRows: 2
  },
  PART_6: {
    showAudio: false,
    showTranscript: false,
    mediaTitle: 'Hình ảnh kèm theo',
    questionLabel: 'Đoạn văn có chỗ trống',
    questionPlaceholder: 'Dán đoạn văn và đánh dấu chỗ trống bằng (1), (2), (3)...',
    questionRows: 8
  },
  PART_7: {
    showAudio: false,
    showTranscript: false,
    showGrammar: false,
    mediaTitle: 'Hình ảnh kèm theo',
    questionLabel: 'Bài đọc và câu hỏi',
    questionPlaceholder: 'Dán nội dung bài đọc (email, thông báo, bài báo...) và câu hỏi cần trả lời',
    questionRows: 8
  }
};

export abstract class PathSetupBase {
  protected toeicService = inject(ToeicAdminService);
  protected vocabulariesService = inject(VocabulariesService);
  protected aiService = inject(AiService);
  protected toastService = inject(ToastService);
  protected dialogService = inject(DialogService);
  protected contentOptions = inject(ContentOptionsService);
  protected platformId = inject(PLATFORM_ID);

  readonly options = this.contentOptions.options;
  readonly optionsError = this.contentOptions.loadError;

  unitPane = signal<string>('LESSONS');
  isLoading = signal<boolean>(false);
  isSaving = signal<boolean>(false);
  errorMessage = signal<string | null>(null);

  foundationUnits = signal<FoundationUnitItem[]>([]);
  foundationTopics = signal<FoundationTopicItem[]>([]);
  cefrLevelsMeta = signal<CefrLevelMeta[]>([]);
  foundationCefrFilter = signal<string>('ALL');
  readonly foundationCefrTabs = computed<TabItem[]>(() => {
    const all = this.foundationUnits();
    const levels: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
    return [
      { id: 'ALL', label: 'Tất cả', count: all.length },
      ...levels.map((lvl) => ({
        id: lvl,
        label: lvl,
        count: all.filter((u) => u.cefr_level === lvl).length
      }))
    ];
  });
  readonly filteredFoundationUnits = computed(() => {
    const lvl = this.foundationCefrFilter();
    const units = this.foundationUnits();
    return lvl === 'ALL' ? units : units.filter((u) => u.cefr_level === lvl);
  });

  isCefrModalOpen = signal<boolean>(false);
  cefrDraft = signal<{ level: CefrLevel; title: string; description: string }>({
    level: 'A1',
    title: '',
    description: ''
  });

  isAssignVocabOpen = signal<boolean>(false);
  assignVocabSearch = signal<string>('');
  bankVocabularies = signal<Vocabularies[]>([]);
  selectedBankVocabIds = signal<number[]>([]);
  readonly filteredBankVocabularies = computed(() => {
    const term = this.assignVocabSearch().trim().toLowerCase();
    const list = this.bankVocabularies();
    if (!term) return list.slice(0, 60);
    return list
      .filter((v) => (v.word || '').toLowerCase().includes(term) || (v.meaning || '').toLowerCase().includes(term))
      .slice(0, 60);
  });

  selectedUnitId = signal<number | null>(null);
  isCreatingUnit = signal<boolean>(false);
  unitForm = signal<UnitForm>(this.emptyUnitForm());
  unitGrammarNotes = signal<GrammarNoteItem[]>([]);

  selectedLessonId = signal<number | null>(null);
  isLessonModalOpen = signal<boolean>(false);
  lessonForm = signal<LessonForm>(this.emptyLessonForm());
  isVocabModalOpen = signal<boolean>(false);
  vocabForm = signal<VocabForm>(this.emptyVocabForm());

  referenceTemplates = signal<QuestionItem[]>([]);
  templatesLoading = signal<boolean>(false);
  templatesError = signal<string | null>(null);
  tplSkillFilter = signal<string>('');
  tplPartFilter = signal<string>('');
  templateForm = signal<TemplateForm>(this.emptyTemplateForm());

  speakingPrompts = signal<SpeakingPromptItem[]>([]);
  speakingLoading = signal<boolean>(false);
  speakingError = signal<string | null>(null);
  spPartFilter = signal<string>('');
  spLevelFilter = signal<string>('');
  speakingForm = signal<SpeakingForm>(this.emptySpeakingForm());

  writingPrompts = signal<WritingPromptItem[]>([]);
  writingLoading = signal<boolean>(false);
  writingError = signal<string | null>(null);
  wrPartFilter = signal<string>('');
  wrLevelFilter = signal<string>('');
  writingForm = signal<WritingForm>(this.emptyWritingForm());

  readonly apiOrigin = environment.apiUrl.replace(/\/api(?:\/v1)?\/?$/, '');

  readonly unitPaneTabs = computed<TabItem[]>(() => {
    const unit = this.selectedUnit();
    return [
      { id: 'LESSONS', label: 'Lesson & từ vựng', count: unit?.lessons.length ?? 0 },
      { id: 'INFO', label: 'Thông tin Unit' },
      { id: 'GRAMMAR', label: 'Ngữ pháp', count: this.unitGrammarNotes().length }
    ];
  });

  readonly listPageSizes = [10, 20, 50];
  templatePage = signal(1);
  templatePageSize = signal(20);
  speakingPage = signal(1);
  speakingPageSize = signal(20);
  writingPage = signal(1);
  writingPageSize = signal(20);

  readonly pagedTemplates = computed(() => this.sliceByPage(this.referenceTemplates(), this.templatePage(), this.templatePageSize()));
  readonly pagedSpeakingPrompts = computed(() => this.sliceByPage(this.speakingPrompts(), this.speakingPage(), this.speakingPageSize()));
  readonly pagedWritingPrompts = computed(() => this.sliceByPage(this.writingPrompts(), this.writingPage(), this.writingPageSize()));

  readonly totalLessons = computed(() => this.foundationUnits().reduce((sum, unit) => sum + unit.totalLessons, 0));
  readonly totalVocabularies = computed(() => this.foundationUnits().reduce((sum, unit) => sum + unit.totalVocabularies, 0));
  readonly proSpeakingCount = computed(() => this.speakingPrompts().filter((item) => item.access_tier === 'PRO').length);
  readonly proWritingCount = computed(() => this.writingPrompts().filter((item) => item.access_tier === 'PRO').length);
  readonly templateVariantCount = computed(() =>
    this.referenceTemplates().reduce((sum, item) => sum + (item._count?.variants ?? 0), 0)
  );

  readonly selectedUnit = computed(() => this.foundationUnits().find((u) => u.id === this.selectedUnitId()) || null);

  readonly selectedLesson = computed(() => {
    const unit = this.selectedUnit();
    const lessonId = this.selectedLessonId();
    if (!unit || !lessonId) return null;
    return unit.lessons.find((l) => l.id === lessonId) || null;
  });

  readonly cefrOptions = computed<SelectOption[]>(() => labelledOptions(this.options()?.cefrLevels ?? []));
  readonly toeicBandOptions: SelectOption[] = [
    { value: '', label: 'Chưa gắn mức' },
    { value: '450', label: 'TOEIC 450' },
    { value: '650', label: 'TOEIC 650' },
    { value: '800+', label: 'TOEIC 800+' }
  ];
  readonly cefrFilterOptions = computed(() => withAllOption('Tất cả trình độ', this.cefrOptions()));
  readonly tierOptions = computed<SelectOption[]>(() => labelledOptions(this.options()?.accessTiers ?? [], 'tier'));
  readonly skillOptions = computed<SelectOption[]>(() => labelledOptions(this.options()?.skills ?? [], 'skill'));
  readonly skillFilterOptions = computed(() => withAllOption('Tất cả kỹ năng', this.skillOptions()));
  readonly questionTypeOptions = computed<SelectOption[]>(() => labelledOptions(this.options()?.questionTypes ?? [], 'questionType'));
  readonly posOptions = computed<SelectOption[]>(() => this.options()?.partsOfSpeech ?? []);
  readonly templateFilterPartOptions = computed(() =>
    withAllOption('Tất cả Part', labelledOptions(this.partsFor(this.tplSkillFilter()), 'part'))
  );
  readonly templateFormPartOptions = computed<SelectOption[]>(() => labelledOptions(this.partsFor(this.templateForm().skill), 'part'));
  readonly speakingPartOptions = computed<SelectOption[]>(() => labelledOptions(this.partsFor('SPEAKING'), 'part'));
  readonly speakingPartFilterOptions = computed(() => withAllOption('Tất cả Part', this.speakingPartOptions()));
  readonly writingPartOptions = computed<SelectOption[]>(() => labelledOptions(this.partsFor('WRITING'), 'part'));
  readonly writingPartFilterOptions = computed(() => withAllOption('Tất cả Part', this.writingPartOptions()));
  readonly topicSelectOptions = computed<SelectOption[]>(() =>
    this.foundationTopics().map((topic) => ({ value: topic.id, label: topic.title }))
  );
  readonly topicOptions = computed(() => withEmptyOption('Không gắn chủ đề', this.topicSelectOptions()));
  readonly unitCollectionOptions = computed(() => withEmptyOption('Không gắn bộ sưu tập', this.topicSelectOptions()));
  readonly templateLayout = computed<TemplatePartLayout>(() => {
    const form = this.templateForm();
    const key = form.part.replace(/^(LISTENING|READING)_/, '');
    const known = (form.skill === 'LISTENING' || form.skill === 'READING') && templatePartLayouts[key];
    return { ...defaultTemplatePartLayout, ...(known || {}) };
  });
  readonly templateHasMedia = computed(() => {
    const layout = this.templateLayout();
    return layout.showAudio || layout.showImage || layout.showTranscript;
  });
  readonly templateUsesOptions = computed(() =>
    (this.options()?.choiceQuestionTypes ?? []).includes(this.templateForm().mode)
  );

  resolveAssetUrl(path?: string | null): string | null {
    if (!path) return null;
    if (path.startsWith('http://') || path.startsWith('https://')) return path;
    return `${this.apiOrigin}${path}`;
  }

  patchUnit(patch: Partial<UnitForm>): void {
    this.unitForm.update((form) => ({ ...form, ...patch }));
  }

  patchLesson(patch: Partial<LessonForm>): void {
    this.lessonForm.update((form) => ({ ...form, ...patch }));
  }

  patchVocab(patch: Partial<VocabForm>): void {
    this.vocabForm.update((form) => ({ ...form, ...patch }));
  }

  patchTemplate(patch: Partial<TemplateForm>): void {
    this.templateForm.update((form) => ({ ...form, ...patch }));
  }

  patchSpeaking(patch: Partial<SpeakingForm>): void {
    this.speakingForm.update((form) => ({ ...form, ...patch }));
  }

  patchWriting(patch: Partial<WritingForm>): void {
    this.writingForm.update((form) => ({ ...form, ...patch }));
  }

  loadAllStudioData(): void {
    this.loadFoundation();
    this.loadTemplates();
    this.loadSpeakingPrompts();
    this.loadWritingPrompts();
  }

  loadFoundation(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);
    this.toeicService.getFoundationModules().subscribe({
      next: (res) => {
        const units = res.data?.units || [];
        this.foundationUnits.set(units);
        this.foundationTopics.set(res.data?.topics || []);
        this.cefrLevelsMeta.set(res.data?.cefrLevels || []);
        const currentUnit = units.find((u) => u.id === this.selectedUnitId()) || units[0] || null;
        if (currentUnit && !this.isCreatingUnit()) {
          this.selectUnit(currentUnit, true);
        }
        this.isLoading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(this.readError(err, 'Không thể tải dữ liệu TOEIC Studio'));
        this.isLoading.set(false);
      }
    });
  }

  loadTemplates(): void {
    this.templatesLoading.set(true);
    this.templatesError.set(null);
    this.toeicService
      .getReferenceTemplates({ skill: this.tplSkillFilter() || undefined, part: this.tplPartFilter() || undefined })
      .subscribe({
        next: (res) => {
          this.referenceTemplates.set(res.data || []);
          this.templatesLoading.set(false);
        },
        error: (err) => {
          this.templatesError.set(this.readError(err, 'Không thể tải Template chuẩn'));
          this.templatesLoading.set(false);
        }
      });
  }

  loadSpeakingPrompts(): void {
    this.speakingLoading.set(true);
    this.speakingError.set(null);
    this.toeicService
      .getSpeakingPrompts({ part: this.spPartFilter() || undefined, level: this.spLevelFilter() || undefined })
      .subscribe({
        next: (res) => {
          this.speakingPrompts.set(res.data || []);
          this.speakingLoading.set(false);
        },
        error: (err) => {
          this.speakingError.set(this.readError(err, 'Không thể tải đề Speaking'));
          this.speakingLoading.set(false);
        }
      });
  }

  loadWritingPrompts(): void {
    this.writingLoading.set(true);
    this.writingError.set(null);
    this.toeicService
      .getWritingPrompts({ toeicPart: this.wrPartFilter() || undefined, level: this.wrLevelFilter() || undefined })
      .subscribe({
        next: (res) => {
          this.writingPrompts.set(res.data || []);
          this.writingLoading.set(false);
        },
        error: (err) => {
          this.writingError.set(this.readError(err, 'Không thể tải đề Writing'));
          this.writingLoading.set(false);
        }
      });
  }

  private sliceByPage<T>(items: T[], page: number, size: number): T[] {
    const lastPage = Math.max(1, Math.ceil(items.length / size));
    const current = Math.min(page, lastPage);
    return items.slice((current - 1) * size, current * size);
  }

  setTemplatePageSize(size: number): void {
    this.templatePageSize.set(size);
    this.templatePage.set(1);
  }

  setSpeakingPageSize(size: number): void {
    this.speakingPageSize.set(size);
    this.speakingPage.set(1);
  }

  setWritingPageSize(size: number): void {
    this.writingPageSize.set(size);
    this.writingPage.set(1);
  }

  setTemplateSkillFilter(skill: string): void {
    this.templatePage.set(1);
    this.tplSkillFilter.set(skill);
    this.tplPartFilter.set('');
    this.loadTemplates();
  }

  setTemplatePartFilter(part: string): void {
    this.templatePage.set(1);
    this.tplPartFilter.set(part);
    this.loadTemplates();
  }

  setSpeakingFilter(patch: { part?: string; level?: string }): void {
    this.speakingPage.set(1);
    if (patch.part !== undefined) this.spPartFilter.set(patch.part);
    if (patch.level !== undefined) this.spLevelFilter.set(patch.level);
    this.loadSpeakingPrompts();
  }

  setWritingFilter(patch: { part?: string; level?: string }): void {
    this.writingPage.set(1);
    if (patch.part !== undefined) this.wrPartFilter.set(patch.part);
    if (patch.level !== undefined) this.wrLevelFilter.set(patch.level);
    this.loadWritingPrompts();
  }

  selectUnit(unit: FoundationUnitItem, keepPane = false): void {
    this.isCreatingUnit.set(false);
    this.selectedUnitId.set(unit.id);
    this.unitForm.set({
      number: unit.unit_number,
      title: unit.title,
      description: unit.description || '',
      cefr: unit.cefr_level,
      tier: unit.access_tier,
      imageUrl: unit.image_url || '',
      collectionId: unit.collection_id ?? null
    });
    this.unitGrammarNotes.set(
      Array.isArray(unit.grammar_notes)
        ? unit.grammar_notes.map((g) => ({
            title: g.title,
            formula: g.formula,
            explanation: g.explanation,
            examples: Array.isArray(g.examples) ? [...g.examples] : []
          }))
        : []
    );
    const matchingLesson = unit.lessons.find((l) => l.id === this.selectedLessonId()) || unit.lessons[0] || null;
    this.selectedLessonId.set(matchingLesson ? matchingLesson.id : null);
    if (!keepPane) {
      this.unitPane.set('LESSONS');
    }
  }

  startCreateUnit(): void {
    this.isCreatingUnit.set(true);
    this.selectedUnitId.set(null);
    this.selectedLessonId.set(null);
    this.unitForm.set({ ...this.emptyUnitForm(), number: this.foundationUnits().length + 1 });
    this.unitGrammarNotes.set([]);
    this.unitPane.set('INFO');
  }

  cancelCreateUnit(): void {
    this.isCreatingUnit.set(false);
    const first = this.foundationUnits()[0];
    if (first) this.selectUnit(first);
  }

  addGrammarNote(): void {
    this.unitGrammarNotes.update((prev) => [...prev, { title: '', formula: '', explanation: '', examples: [] }]);
  }

  patchGrammarNote(index: number, patch: Partial<GrammarNoteItem>): void {
    this.unitGrammarNotes.update((prev) => prev.map((item, idx) => (idx === index ? { ...item, ...patch } : item)));
  }

  removeGrammarNote(index: number): void {
    this.unitGrammarNotes.update((prev) => prev.filter((_, idx) => idx !== index));
  }

  updateGrammarNoteExamples(index: number, rawText: string): void {
    this.patchGrammarNote(index, { examples: this.splitLines(rawText) });
  }

  saveFoundationUnit(): void {
    const form = this.unitForm();
    if (!form.title.trim()) {
      this.toastService.show('Vui lòng nhập tên Unit', 'error');
      return;
    }

    if (!form.cefr || !form.tier) {
      this.toastService.show('Vui lòng chọn trình độ CEFR và gói truy cập', 'error');
      return;
    }

    const payload = {
      collection_id: form.collectionId,
      unit_number: Number(form.number || 1),
      title: form.title.trim(),
      description: form.description.trim() || null,
      cefr_level: form.cefr,
      access_tier: form.tier,
      image_url: form.imageUrl.trim() || null
    };

    this.isSaving.set(true);
    if (this.isCreatingUnit() || !this.selectedUnitId()) {
      this.toeicService.createFoundationUnit({ ...payload, order_index: payload.unit_number }).subscribe({
        next: (res) => {
          this.isSaving.set(false);
          this.isCreatingUnit.set(false);
          if (res.data?.id) this.selectedUnitId.set(res.data.id);
          this.toastService.show('Đã tạo Unit nền tảng mới', 'success');
          this.loadFoundation();
        },
        error: (err) => {
          this.isSaving.set(false);
          this.toastService.show(this.readError(err, 'Không thể tạo Unit'), 'error');
        }
      });
      return;
    }

    this.toeicService.updateFoundationUnit(this.selectedUnitId()!, payload).subscribe({
      next: () => {
        this.isSaving.set(false);
        this.toastService.show('Đã cập nhật Unit nền tảng', 'success');
        this.loadFoundation();
      },
      error: (err) => {
        this.isSaving.set(false);
        this.toastService.show(this.readError(err, 'Không thể lưu Unit nền tảng'), 'error');
      }
    });
  }

  saveGrammarNotes(): void {
    const unit = this.selectedUnit();
    if (!unit) return;
    const cleanNotes = this.unitGrammarNotes().filter((n) => n.title.trim() && n.formula.trim() && n.explanation.trim());
    this.isSaving.set(true);
    this.toeicService
      .updateFoundationUnit(unit.id, {
        grammar_notes: cleanNotes
      })
      .subscribe({
        next: () => {
          this.isSaving.set(false);
          this.toastService.show('Đã lưu ngữ pháp của Unit', 'success');
          this.loadFoundation();
        },
        error: (err) => {
          this.isSaving.set(false);
          this.toastService.show(this.readError(err, 'Không thể lưu ngữ pháp của Unit'), 'error');
        }
      });
  }

  openEditCefrLevel(level: string): void {
    const targetLevel = (['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].includes(level) ? level : 'A1') as CefrLevel;
    const meta = this.cefrLevelsMeta().find((m) => m.level === targetLevel);
    this.cefrDraft.set({
      level: targetLevel,
      title: meta?.title || `Cấp độ ${targetLevel}`,
      description: meta?.description || ''
    });
    this.isCefrModalOpen.set(true);
  }

  patchCefrDraft(patch: Partial<{ title: string; description: string }>): void {
    this.cefrDraft.update((prev) => ({ ...prev, ...patch }));
  }

  saveCefrLevel(): void {
    const d = this.cefrDraft();
    if (!d.title.trim()) {
      this.toastService.show('Vui lòng nhập tên cấp độ CEFR', 'error');
      return;
    }
    this.isSaving.set(true);
    this.toeicService.updateCefrLevel(d.level, { title: d.title.trim(), description: d.description.trim() || null }).subscribe({
      next: () => {
        this.isSaving.set(false);
        this.isCefrModalOpen.set(false);
        this.toastService.show(`Đã cập nhật cấp độ ${d.level}`, 'success');
        this.loadFoundation();
      },
      error: (err) => {
        this.isSaving.set(false);
        this.toastService.show(this.readError(err, 'Không lưu được cấp độ CEFR'), 'error');
      }
    });
  }

  openAssignVocabModal(): void {
    this.assignVocabSearch.set('');
    this.selectedBankVocabIds.set([]);
    this.isAssignVocabOpen.set(true);
    if (this.bankVocabularies().length === 0) {
      this.vocabulariesService.getVocabularies().subscribe({
        next: (res) => this.bankVocabularies.set(res.data || []),
        error: () => this.toastService.show('Không tải được Kho từ vựng', 'error')
      });
    }
  }

  toggleBankVocab(id: number): void {
    this.selectedBankVocabIds.update((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  confirmAssignVocabularies(): void {
    const unit = this.selectedUnit();
    const ids = this.selectedBankVocabIds();
    if (!unit || ids.length === 0) {
      this.toastService.show('Vui lòng chọn ít nhất 1 từ vựng từ Kho', 'error');
      return;
    }
    this.isSaving.set(true);
    this.toeicService
      .assignUnitVocabularies(unit.id, {
        vocabulary_ids: ids,
        lesson_id: this.selectedLessonId()
      })
      .subscribe({
        next: (res) => {
          this.isSaving.set(false);
          this.isAssignVocabOpen.set(false);
          this.toastService.show(`Đã gán ${res.data?.assignedCount ?? ids.length} từ vào Unit`, 'success');
          this.loadFoundation();
        },
        error: (err) => {
          this.isSaving.set(false);
          this.toastService.show(this.readError(err, 'Không thể gán từ vựng'), 'error');
        }
      });
  }

  deleteFoundationUnit(unit: FoundationUnitItem): void {
    this.confirm('Xóa Unit', `Unit "${unit.title}" và các Lesson bên trong sẽ bị xóa. Không thể hoàn tác.`, () => {
      this.toeicService.deleteFoundationUnit(unit.id).subscribe({
        next: () => {
          this.toastService.show('Đã xóa Unit', 'success');
          this.selectedUnitId.set(null);
          this.loadFoundation();
        },
        error: (err) => this.toastService.show(this.readError(err, 'Không thể xóa Unit'), 'error')
      });
    });
  }

  selectLesson(lesson: FoundationLessonItem): void {
    this.selectedLessonId.set(lesson.id);
  }

  openCreateLesson(): void {
    const unit = this.selectedUnit();
    this.lessonForm.set({
      ...this.emptyLessonForm(),
      number: (unit?.lessons.length || 0) + 1,
      tier: unit?.access_tier ?? this.emptyLessonForm().tier
    });
    this.isLessonModalOpen.set(true);
  }

  openEditLesson(lesson: FoundationLessonItem): void {
    this.selectedLessonId.set(lesson.id);
    this.lessonForm.set({
      id: lesson.id,
      number: lesson.lesson_number,
      title: lesson.title,
      summary: lesson.topic_summary || '',
      imageUrl: lesson.image_url || '',
      tier: lesson.access_tier
    });
    this.isLessonModalOpen.set(true);
  }

  saveLesson(): void {
    const unit = this.selectedUnit();
    const form = this.lessonForm();
    if (!unit || !form.title.trim() || !form.tier) {
      this.toastService.show('Vui lòng nhập tên Lesson và chọn gói truy cập', 'error');
      return;
    }
    const payload = {
      lesson_number: Number(form.number || 1),
      title: form.title.trim(),
      topic_summary: form.summary.trim() || null,
      image_url: form.imageUrl.trim() || null,
      access_tier: form.tier
    };
    this.isSaving.set(true);
    const request$ = form.id
      ? this.toeicService.updateFoundationLesson(form.id, payload)
      : this.toeicService.createFoundationLesson({ ...payload, unit_id: unit.id, order_index: payload.lesson_number });

    request$.subscribe({
      next: (res) => {
        this.isSaving.set(false);
        this.isLessonModalOpen.set(false);
        if (res.data?.id) this.selectedLessonId.set(res.data.id);
        this.toastService.show(form.id ? 'Đã cập nhật Lesson' : 'Đã thêm Lesson vào Unit', 'success');
        this.loadFoundation();
      },
      error: (err) => {
        this.isSaving.set(false);
        this.toastService.show(this.readError(err, 'Không thể lưu Lesson'), 'error');
      }
    });
  }

  deleteLesson(lesson: FoundationLessonItem): void {
    this.confirm('Xóa Lesson', `Lesson "${lesson.title}" sẽ bị xóa khỏi Unit. Không thể hoàn tác.`, () => {
      this.toeicService.deleteFoundationLesson(lesson.id).subscribe({
        next: () => {
          this.toastService.show('Đã xóa Lesson', 'success');
          if (this.selectedLessonId() === lesson.id) this.selectedLessonId.set(null);
          this.loadFoundation();
        },
        error: (err) => this.toastService.show(this.readError(err, 'Không thể xóa Lesson'), 'error')
      });
    });
  }

  openAddVocab(): void {
    this.vocabForm.set(this.emptyVocabForm());
    this.isVocabModalOpen.set(true);
  }

  openEditVocab(vocab: {
    id: number;
    word: string;
    pos?: string | null;
    ipa?: string | null;
    meaning: string;
    image_url?: string | null;
    example_sentence?: string | null;
    example_meaning?: string | null;
  }): void {
    this.vocabForm.set({
      id: vocab.id,
      word: vocab.word || '',
      pos: vocab.pos || '',
      ipa: vocab.ipa || '',
      meaning: vocab.meaning || '',
      imageUrl: vocab.image_url || '',
      example: vocab.example_sentence || '',
      exampleMeaning: vocab.example_meaning || ''
    });
    this.isVocabModalOpen.set(true);
  }

  saveLessonVocab(): void {
    const lesson = this.selectedLesson();
    const unit = this.selectedUnit();
    const form = this.vocabForm();
    if (!lesson || !form.word.trim() || !form.meaning.trim()) {
      this.toastService.show('Vui lòng nhập từ vựng và nghĩa tiếng Việt', 'error');
      return;
    }

    this.isSaving.set(true);
    const payload = {
      word: form.word.trim(),
      pos: form.pos || null,
      ipa: form.ipa.trim() || null,
      meaning: form.meaning.trim(),
      image_url: form.imageUrl.trim() || null,
      example_sentence: form.example.trim() || null,
      example_meaning: form.exampleMeaning.trim() || null
    };

    const onSuccess = () => {
      this.isSaving.set(false);
      this.isVocabModalOpen.set(false);
      this.toastService.show(form.id ? 'Đã cập nhật từ vựng' : 'Đã thêm từ vựng vào Lesson', 'success');
      this.loadFoundation();
    };
    const onError = (err: { error?: { error?: { message?: string }; message?: string } } | null) => {
      this.isSaving.set(false);
      this.toastService.show(this.readError(err, form.id ? 'Không thể cập nhật từ vựng' : 'Không thể thêm từ vựng'), 'error');
    };

    if (form.id) {
      this.vocabulariesService
        .updateVocabulary(form.id, payload as Partial<Vocabularies>)
        .subscribe({ next: onSuccess, error: onError });
    } else {
      this.toeicService
        .createLessonVocabulary({
          lesson_id: lesson.id,
          collection_id: unit?.collection_id ?? null,
          ...payload
        })
        .subscribe({ next: onSuccess, error: onError });
    }
  }

  deleteVocabFromLesson(vocabId: number, word: string): void {
    this.confirm('Xóa từ vựng', `Từ "${word}" sẽ bị xóa khỏi Lesson. Không thể hoàn tác.`, () => {
      this.toeicService.deleteVocabulary(vocabId).subscribe({
        next: () => {
          this.toastService.show('Đã xóa từ vựng', 'success');
          this.loadFoundation();
        },
        error: (err) => this.toastService.show(this.readError(err, 'Không thể xóa từ vựng'), 'error')
      });
    });
  }

  setTemplateSkill(skill: SkillCode | ''): void {
    const parts = this.partsFor(skill);
    this.patchTemplate({ skill, part: parts[0] ?? '' });
  }

  editTemplate(item: QuestionItem): void {
    const defaults = this.emptyTemplateForm();
    this.templateForm.set({
      id: item.id,
      skill: item.skill ?? defaults.skill,
      part: item.toeic_part ?? '',
      mode: item.question_type,
      cefr: item.cefr_level ?? defaults.cefr,
      toeicBand: item.toeic_band ?? '',
      tier: item.access_tier ?? defaults.tier,
      collectionId: item.collection_id ?? null,
      grammarPoint: item.grammar_point ?? '',
      questionText: item.question_text,
      optionsText: (item.options ?? []).join('\n'),
      correctAnswer: item.correct_answer,
      explanation: item.explanation ?? '',
      transcript: item.transcript ?? '',
      imageUrl: item.image_url ?? '',
      audioUrl: item.audio_url ?? ''
    });
  }

  resetTemplateForm(): void {
    this.templateForm.set(this.emptyTemplateForm());
  }

  saveReferenceTemplate(): void {
    const form = this.templateForm();
    if (!form.questionText.trim() || !form.correctAnswer.trim()) {
      this.toastService.show('Vui lòng nhập nội dung câu hỏi và đáp án đúng', 'error');
      return;
    }
    if (!form.skill || !form.cefr || !form.tier || !form.mode) {
      this.toastService.show('Vui lòng chọn kỹ năng, dạng bài, trình độ và gói truy cập', 'error');
      return;
    }

    const layout = this.templateLayout();
    const parsedOptions = this.splitLines(form.optionsText);
    const resolvedAnswer = this.resolveChoiceAnswer(form.correctAnswer.trim(), parsedOptions);
    if (this.templateUsesOptions() && (parsedOptions.length < 2 || !parsedOptions.includes(resolvedAnswer))) {
      this.toastService.show('Cần ít nhất 2 lựa chọn và phải chứa đáp án đúng', 'error');
      return;
    }

    const payload: Partial<QuestionItem> = {
      collection_id: form.collectionId,
      skill: form.skill,
      toeic_part: form.part.trim() || null,
      cefr_level: form.cefr,
      toeic_band: form.toeicBand || null,
      grammar_point: layout.showGrammar ? form.grammarPoint.trim() || null : null,
      question_type: form.mode,
      question_text: form.questionText.trim(),
      options: parsedOptions.length >= 2 ? parsedOptions : undefined,
      correct_answer: resolvedAnswer,
      explanation: form.explanation.trim() || null,
      transcript: layout.showTranscript ? form.transcript.trim() || null : null,
      image_url: layout.showImage ? form.imageUrl.trim() || null : null,
      audio_url: layout.showAudio ? form.audioUrl.trim() || null : null,
      access_tier: form.tier
    };

    this.isSaving.set(true);
    const request$ = form.id
      ? this.aiService.updateQuestion(form.id, payload)
      : this.aiService.createQuestion({ ...payload, is_reference: true, is_ai_generated: false, is_approved: false });

    request$.subscribe({
      next: () => {
        this.isSaving.set(false);
        this.resetTemplateForm();
        this.toastService.show(form.id ? 'Đã cập nhật câu hỏi' : 'Đã tạo câu hỏi', 'success');
        this.loadTemplates();
      },
      error: (err) => {
        this.isSaving.set(false);
        this.toastService.show(this.readError(err, 'Không thể lưu Template chuẩn'), 'error');
      }
    });
  }

  importTemplatesFromFile(files: File[]): void {
    const file = files[0];
    if (!file) return;
    this.isSaving.set(true);
    this.toeicService.importReferenceTemplates(file).subscribe({
      next: (res) => {
        this.isSaving.set(false);
        this.toastService.show(res.message || `Đã nhập ${res.data?.importedCount ?? 0} Template chuẩn`, 'success');
        this.loadTemplates();
      },
      error: (err) => {
        this.isSaving.set(false);
        this.toastService.show(this.readError(err, 'Không thể nhập file Template chuẩn'), 'error');
      }
    });
  }

  deleteTemplate(item: QuestionItem): void {
    this.confirm('Xóa Template chuẩn', `Template #${item.id} sẽ bị xóa khỏi ngân hàng câu hỏi. Không thể hoàn tác.`, () => {
      this.aiService.deleteQuestion(item.id).subscribe({
        next: () => {
          if (this.templateForm().id === item.id) this.resetTemplateForm();
          this.toastService.show(`Đã xóa Template #${item.id}`, 'success');
          this.loadTemplates();
        },
        error: (err) => this.toastService.show(this.readError(err, 'Không thể xóa Template chuẩn'), 'error')
      });
    });
  }

  editSpeakingPrompt(item: SpeakingPromptItem): void {
    this.speakingForm.set({
      id: item.id,
      part: item.toeic_part,
      title: item.title,
      level: item.level,
      tier: item.access_tier,
      prepSeconds: item.prep_seconds,
      speakSeconds: item.speak_seconds,
      promptText: item.prompt_text,
      contextText: item.context_text || '',
      imageUrl: item.image_url || '',
      audioUrl: item.audio_url || '',
      keywordsText: (item.target_keywords || []).join(', '),
      sampleAnswer: item.sample_answer || '',
      isReference: Boolean(item.is_reference),
      collectionId: item.collection_id ?? null
    });
  }

  resetSpeakingForm(): void {
    this.speakingForm.set(this.emptySpeakingForm());
  }

  saveSpeakingPrompt(): void {
    const form = this.speakingForm();
    if (!form.title.trim() || form.promptText.trim().length < 5) {
      this.toastService.show('Vui lòng nhập tiêu đề và đề bài tối thiểu 5 ký tự', 'error');
      return;
    }
    if (!form.part || !form.level || !form.tier) {
      this.toastService.show('Vui lòng chọn Part, trình độ và gói truy cập', 'error');
      return;
    }

    const payload: Partial<SpeakingPromptItem> = {
      collection_id: form.collectionId,
      toeic_part: form.part,
      title: form.title.trim(),
      level: form.level,
      access_tier: form.tier,
      prep_seconds: form.prepSeconds !== null && form.prepSeconds !== undefined && String(form.prepSeconds).trim() !== '' ? Number(form.prepSeconds) : undefined,
      speak_seconds: form.speakSeconds !== null && form.speakSeconds !== undefined && String(form.speakSeconds).trim() !== '' ? Number(form.speakSeconds) : undefined,
      prompt_text: form.promptText.trim(),
      context_text: form.contextText.trim() || null,
      image_url: form.imageUrl.trim() || null,
      audio_url: form.audioUrl.trim() || null,
      target_keywords: this.splitList(form.keywordsText),
      sample_answer: form.sampleAnswer.trim() || null,
      is_reference: form.isReference
    };

    this.isSaving.set(true);
    const request$ = form.id
      ? this.toeicService.updateSpeakingPrompt(form.id, payload)
      : this.toeicService.createSpeakingPrompt(payload);

    request$.subscribe({
      next: () => {
        this.isSaving.set(false);
        this.resetSpeakingForm();
        this.toastService.show(form.id ? 'Đã cập nhật đề Speaking' : 'Đã tạo đề Speaking', 'success');
        this.loadSpeakingPrompts();
      },
      error: (err) => {
        this.isSaving.set(false);
        this.toastService.show(this.readError(err, 'Không thể lưu đề Speaking'), 'error');
      }
    });
  }

  deleteSpeakingPrompt(item: SpeakingPromptItem): void {
    this.confirm('Xóa đề Speaking', `Đề "${item.title}" sẽ bị xóa. Không thể hoàn tác.`, () => {
      this.toeicService.deleteSpeakingPrompt(item.id).subscribe({
        next: () => {
          if (this.speakingForm().id === item.id) this.resetSpeakingForm();
          this.toastService.show('Đã xóa đề Speaking', 'success');
          this.loadSpeakingPrompts();
        },
        error: (err) => this.toastService.show(this.readError(err, 'Không thể xóa đề Speaking'), 'error')
      });
    });
  }

  editWritingPrompt(item: WritingPromptItem): void {
    const defaults = this.emptyWritingForm();
    this.writingForm.set({
      id: item.id,
      part: item.toeic_part || defaults.part,
      title: item.title,
      level: item.level,
      tier: item.access_tier || defaults.tier,
      minWords: item.min_words,
      maxWords: item.max_words,
      promptText: item.prompt_text,
      imageUrl: item.image_url || '',
      keywordsText: (item.target_keywords || []).join(', '),
      hintsText: (item.outline_hints || []).join('\n'),
      modelAnswer: item.model_answer || '',
      isReference: Boolean(item.is_reference),
      collectionId: item.collection_id ?? null
    });
  }

  resetWritingForm(): void {
    this.writingForm.set(this.emptyWritingForm());
  }

  saveWritingPrompt(): void {
    const form = this.writingForm();
    if (!form.title.trim() || form.promptText.trim().length < 5) {
      this.toastService.show('Vui lòng nhập tiêu đề và đề bài tối thiểu 5 ký tự', 'error');
      return;
    }
    if (!form.part || !form.level || !form.tier) {
      this.toastService.show('Vui lòng chọn Part, trình độ và gói truy cập', 'error');
      return;
    }

    const payload: Partial<WritingPromptItem> = {
      collection_id: form.collectionId,
      toeic_part: form.part,
      title: form.title.trim(),
      level: form.level,
      access_tier: form.tier,
      min_words: form.minWords !== null && form.minWords !== undefined && String(form.minWords).trim() !== '' ? Number(form.minWords) : undefined,
      max_words: form.maxWords !== null && form.maxWords !== undefined && String(form.maxWords).trim() !== '' ? Number(form.maxWords) : undefined,
      prompt_text: form.promptText.trim(),
      image_url: form.imageUrl.trim() || null,
      target_keywords: this.splitList(form.keywordsText),
      outline_hints: this.splitLines(form.hintsText),
      model_answer: form.modelAnswer.trim() || null,
      is_reference: form.isReference
    };

    this.isSaving.set(true);
    const request$ = form.id
      ? this.toeicService.updateWritingPrompt(form.id, payload)
      : this.toeicService.createWritingPrompt(payload);

    request$.subscribe({
      next: () => {
        this.isSaving.set(false);
        this.resetWritingForm();
        this.toastService.show(form.id ? 'Đã cập nhật đề Writing' : 'Đã tạo đề Writing', 'success');
        this.loadWritingPrompts();
      },
      error: (err) => {
        this.isSaving.set(false);
        this.toastService.show(this.readError(err, 'Không thể lưu đề Writing'), 'error');
      }
    });
  }

  deleteWritingPrompt(item: WritingPromptItem): void {
    this.confirm('Xóa đề Writing', `Đề "${item.title}" sẽ bị xóa. Không thể hoàn tác.`, () => {
      this.toeicService.deleteWritingPrompt(item.id).subscribe({
        next: () => {
          if (this.writingForm().id === item.id) this.resetWritingForm();
          this.toastService.show('Đã xóa đề Writing', 'success');
          this.loadWritingPrompts();
        },
        error: (err) => this.toastService.show(this.readError(err, 'Không thể xóa đề Writing'), 'error')
      });
    });
  }

  protected applyDefaults(options: ContentOptions): void {
    if (!this.selectedUnitId() && !this.isCreatingUnit()) {
      this.unitForm.update((form) => ({ ...form, cefr: options.defaults.unit.cefrLevel, tier: options.defaults.unit.accessTier }));
    }
    if (!this.templateForm().id) this.templateForm.set(this.emptyTemplateForm());
    if (!this.speakingForm().id) this.speakingForm.set(this.emptySpeakingForm());
    if (!this.writingForm().id) this.writingForm.set(this.emptyWritingForm());
  }

  protected partsFor(skill: string): string[] {
    const map = this.options()?.partsBySkill;
    if (!map || !skill) return [];
    return map[skill as SkillCode] ?? [];
  }

  private emptyUnitForm(): UnitForm {
    const defaults = this.contentOptions.options()?.defaults.unit;
    return {
      number: 1,
      title: '',
      description: '',
      cefr: defaults?.cefrLevel ?? '',
      tier: defaults?.accessTier ?? '',
      imageUrl: '',
      collectionId: null
    };
  }

  private emptyLessonForm(): LessonForm {
    return {
      id: null,
      number: 1,
      title: '',
      summary: '',
      imageUrl: '',
      tier: this.contentOptions.options()?.defaults.unit.accessTier ?? ''
    };
  }

  private emptyVocabForm(): VocabForm {
    return {
      id: null,
      word: '',
      pos: this.contentOptions.options()?.defaults.vocabulary.pos ?? '',
      ipa: '',
      meaning: '',
      imageUrl: '',
      example: '',
      exampleMeaning: ''
    };
  }

  private emptyTemplateForm(): TemplateForm {
    const defaults = this.contentOptions.options()?.defaults.template;
    return {
      id: null,
      skill: defaults?.skill ?? '',
      part: defaults?.part ?? '',
      mode: defaults?.questionType ?? '',
      cefr: defaults?.cefrLevel ?? '',
      toeicBand: '',
      tier: defaults?.accessTier ?? '',
      collectionId: null,
      grammarPoint: '',
      questionText: '',
      optionsText: '',
      correctAnswer: '',
      explanation: '',
      transcript: '',
      imageUrl: '',
      audioUrl: ''
    };
  }

  private emptySpeakingForm(): SpeakingForm {
    const defaults = this.contentOptions.options()?.defaults.speaking;
    return {
      id: null,
      part: defaults?.part ?? '',
      title: '',
      level: defaults?.cefrLevel ?? '',
      tier: defaults?.accessTier ?? '',
      prepSeconds: defaults?.prepSeconds ?? null,
      speakSeconds: defaults?.speakSeconds ?? null,
      promptText: '',
      contextText: '',
      imageUrl: '',
      audioUrl: '',
      keywordsText: '',
      sampleAnswer: '',
      isReference: false,
      collectionId: null
    };
  }

  private emptyWritingForm(): WritingForm {
    const defaults = this.contentOptions.options()?.defaults.writing;
    return {
      id: null,
      part: defaults?.part ?? '',
      title: '',
      level: defaults?.cefrLevel ?? '',
      tier: defaults?.accessTier ?? '',
      minWords: defaults?.minWords ?? null,
      maxWords: defaults?.maxWords ?? null,
      promptText: '',
      imageUrl: '',
      keywordsText: '',
      hintsText: '',
      modelAnswer: '',
      isReference: false,
      collectionId: null
    };
  }

  private resolveChoiceAnswer(answer: string, options: string[]): string {
    if (!this.templateUsesOptions() || options.includes(answer) || !/^[A-Za-z]$/.test(answer)) return answer;
    const index = answer.toUpperCase().charCodeAt(0) - 65;
    return options[index] ?? answer;
  }

  private splitLines(raw: string): string[] {
    return raw
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
  }

  private splitList(raw: string): string[] {
    return raw
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }

  private readError(err: { error?: { error?: { message?: string }; message?: string } } | null, fallback: string): string {
    return err?.error?.error?.message || err?.error?.message || fallback;
  }

  private confirm(title: string, message: string, onConfirm: () => void): void {
    const dialogRef = this.dialogService.open(ConfirmDialogComponent, {
      width: '450px',
      data: { title, message, type: 'error', confirmText: 'Xóa' }
    });
    dialogRef.afterClosed$.subscribe((result) => {
      if (result) onConfirm();
    });
  }
}
