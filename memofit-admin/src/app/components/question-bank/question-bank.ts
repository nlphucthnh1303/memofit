import { Component, OnInit, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { catchError, forkJoin, of } from 'rxjs';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { ErrorStateComponent } from '../../shared/components/error-state/error-state.component';
import { ContentPagerComponent } from '../../shared/components/content-pager/content-pager.component';
import { FormFieldComponent } from '../../shared/components/form-field/form-field.component';
import { AiService, QuestionItem } from '../../services/ai.service';
import { CurriculumService, ReadingPassage } from '../../services/curriculum.service';
import { ContentOptionsService, SkillCode } from '../../services/content-options.service';
import { ToastService } from '../../shared/ui/toast/toast.service';
import { DialogService } from '../../shared/ui/dialog/dialog.service';
import { ConfirmDialogComponent } from '../../shared/ui/dialog/confirm-dialog.component';
import { LabelPipe } from '../../shared/pipes/label.pipe';
import { SelectOption, TabItem, UI_KIT } from '../../shared/ui';
import { labelledOptions, withAllOption, withEmptyOption } from '../../shared/content-select-options';
import { environment } from '../../environments/environment';

type BankTab = 'PENDING' | 'APPROVED' | 'REJECTED' | 'AI' | 'PASSAGES' | 'REFERENCE' | 'ALL';

interface PassageForm {
  id: number;
  title: string;
  level: string;
  audioUrl: string;
  content: string;
  isApproved: boolean;
}

interface QuestionForm {
  id: number | null;
  passageId: number | null;
  passageTitle: string;
  skill: SkillCode | '';
  part: string;
  questionType: string;
  cefrLevel: string;
  toeicBand: string;
  accessTier: 'FREE' | 'PRO';
  grammarPoint: string;
  questionText: string;
  optionsText: string;
  correctAnswer: string;
  explanation: string;
  transcript: string;
  imageUrl: string;
  audioUrl: string;
  isApproved: boolean;
  isReference: boolean;
}

const tabParams: Record<Exclude<BankTab, 'PASSAGES'>, Record<string, string>> = {
  PENDING: { moderation_status: 'PENDING' },
  APPROVED: { moderation_status: 'APPROVED' },
  REJECTED: { moderation_status: 'REJECTED' },
  AI: { is_ai_generated: 'true' },
  REFERENCE: { is_reference: 'true' },
  ALL: {}
};

const questionTabOrder: Exclude<BankTab, 'PASSAGES'>[] = ['PENDING', 'APPROVED', 'REJECTED', 'AI', 'REFERENCE', 'ALL'];

@Component({
  selector: 'app-question-bank',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule, PageHeaderComponent, ErrorStateComponent, ContentPagerComponent, FormFieldComponent, LabelPipe, ...UI_KIT],
  templateUrl: './question-bank.html'
})
export class QuestionBankComponent implements OnInit {
  private aiService = inject(AiService);
  private curriculumService = inject(CurriculumService);
  private toastService = inject(ToastService);
  private dialogService = inject(DialogService);
  private contentOptions = inject(ContentOptionsService);
  private platformId = inject(PLATFORM_ID);
  private searchTimer: ReturnType<typeof setTimeout> | null = null;

  readonly options = this.contentOptions.options;
  readonly optionsError = this.contentOptions.loadError;
  readonly apiOrigin = environment.apiUrl.replace(/\/api(?:\/v1)?\/?$/, '');

  questions = signal<QuestionItem[]>([]);
  passages = signal<ReadingPassage[]>([]);
  isLoading = signal<boolean>(false);
  isBulkRunning = signal<boolean>(false);
  errorMessage = signal<string | null>(null);
  activeFilter = signal<string>('PENDING');
  searchFilter = signal<string>('');
  skillFilter = signal<string>('');
  partFilter = signal<string>('');
  tierFilter = signal<string>('');
  cefrFilter = signal<string>('');
  bandFilter = signal<string>('');
  page = signal<number>(1);
  pageSize = signal<number>(0);
  total = signal<number>(0);
  tabCounts = signal<Partial<Record<BankTab, number>>>({});
  selectedIds = signal<Set<number>>(new Set<number>());
  detailId = signal<number | null>(null);
  passageDetailId = signal<number | null>(null);

  isQuestionModalOpen = signal<boolean>(false);
  isSavingQuestion = signal<boolean>(false);
  questionForm = signal<QuestionForm>(this.emptyQuestionForm());

  isPassageModalOpen = signal<boolean>(false);
  isSavingPassage = signal<boolean>(false);
  passageForm = signal<PassageForm>(this.emptyPassageForm());

  readonly bankTabs = computed<TabItem[]>(() => {
    const counts = this.tabCounts();
    return [
      { id: 'PENDING', label: 'Chờ duyệt', count: counts.PENDING ?? null },
      { id: 'APPROVED', label: 'Đã duyệt', count: counts.APPROVED ?? null },
      { id: 'REJECTED', label: 'Từ chối', count: counts.REJECTED ?? null },
      { id: 'AI', label: 'Tạo bởi AI', count: counts.AI ?? null },
      { id: 'PASSAGES', label: 'Bài đọc', count: counts.PASSAGES ?? null },
      { id: 'REFERENCE', label: 'Template chuẩn', count: counts.REFERENCE ?? null },
      { id: 'ALL', label: 'Tất cả', count: counts.ALL ?? null }
    ];
  });

  readonly tierOptions = computed<SelectOption[]>(() => labelledOptions(this.options()?.accessTiers ?? [], 'tier'));
  readonly tierFilterOptions = computed(() => withAllOption('Tất cả gói', this.tierOptions()));
  readonly cefrOptions = computed<SelectOption[]>(() => labelledOptions(this.options()?.cefrLevels ?? []));
  readonly cefrFilterOptions = computed(() => withAllOption('Tất cả trình độ', this.cefrOptions()));
  readonly questionTypeOptions = computed<SelectOption[]>(() => labelledOptions(this.options()?.questionTypes ?? [], 'questionType'));
  readonly skillOptions = computed<SelectOption[]>(() => labelledOptions(this.options()?.skills ?? [], 'skill'));
  readonly bandOptions: SelectOption[] = [
    { value: '450', label: 'TOEIC 450' },
    { value: '650', label: 'TOEIC 650' },
    { value: '800+', label: 'TOEIC 800+' }
  ];
  readonly bandFormOptions: SelectOption[] = [{ value: '', label: 'Không gán' }, ...this.bandOptions];
  readonly bandFilterOptions: SelectOption[] = [{ value: '', label: 'Tất cả mức TOEIC' }, ...this.bandOptions];

  requiresOptions(questionType?: string | null): boolean {
    if (!questionType) return false;
    const choiceTypes = this.options()?.choiceQuestionTypes ?? [
      'MULTIPLE_CHOICE',
      'LISTEN_SELECT',
      'ERROR_CORRECTION',
      'SENTENCE_INSERTION',
      'PARAPHRASE'
    ];
    return choiceTypes.includes(questionType);
  }
  readonly skillFilterOptions = computed(() =>
    withAllOption('Tất cả kỹ năng', this.skillOptions())
  );
  readonly partFilterOptions = computed(() => {
    const map = this.options()?.partsBySkill;
    const skill = this.skillFilter();
    const parts = map && skill ? map[skill as SkillCode] ?? [] : [];
    return withAllOption('Tất cả Part', labelledOptions(parts, 'part'));
  });
  readonly modalPartOptions = computed(() => {
    const map = this.options()?.partsBySkill;
    const skill = this.questionForm().skill;
    const parts = map && skill ? map[skill] ?? [] : [];
    return withEmptyOption('Không chọn Part', labelledOptions(parts, 'part'));
  });

  readonly hasMetadataFilter = computed(
    () => !!(this.searchFilter().trim() || this.skillFilter() || this.partFilter() || this.tierFilter() || this.cefrFilter() || this.bandFilter())
  );

  readonly isPassagesTab = computed(() => this.activeFilter() === 'PASSAGES');
  readonly detail = computed(() => this.questions().find((q) => q.id === this.detailId()) ?? null);
  readonly passageDetail = computed(() => this.passages().find((p) => p.id === this.passageDetailId()) ?? null);
  readonly selectedCount = computed(() => this.selectedIds().size);
  readonly allSelected = computed(() => this.questions().length > 0 && this.questions().every((q) => this.selectedIds().has(q.id)));
  readonly someSelected = computed(() => this.selectedCount() > 0 && !this.allSelected());

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.contentOptions.load((options) => {
        this.pageSize.set(options.defaults.pageSize);
        this.questionForm.set(this.emptyQuestionForm());
        this.reload();
      });
    }
  }

  resolveAssetUrl(path?: string | null): string | null {
    if (!path) return null;
    if (path.startsWith('http://') || path.startsWith('https://')) return path;
    return `${this.apiOrigin}${path}`;
  }

  reload(): void {
    this.loadQuestions();
    this.loadCounts();
  }

  loadQuestions(): void {
    if (!this.pageSize()) return;
    if (this.isPassagesTab()) {
      this.loadPassages();
      return;
    }
    this.isLoading.set(true);
    this.errorMessage.set(null);
    const params = {
      ...this.metadataParams(),
      ...tabParams[this.activeFilter() as Exclude<BankTab, 'PASSAGES'>],
      page: this.page(),
      limit: this.pageSize()
    };

    this.aiService.getQuestions(params).subscribe({
      next: (res) => {
        const items = res.data || [];
        this.questions.set(items);
        this.total.set(res.meta?.total ?? items.length);
        const visibleIds = new Set(items.map((q) => q.id));
        this.selectedIds.update((prev) => new Set([...prev].filter((id) => visibleIds.has(id))));
        if (!items.some((q) => q.id === this.detailId())) {
          this.detailId.set(items[0]?.id ?? null);
        }
        this.isLoading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.errorMessage.set(this.readError(err, 'Không thể tải danh sách câu hỏi'));
        this.isLoading.set(false);
      }
    });
  }

  loadPassages(): void {
    if (!this.pageSize()) return;
    this.isLoading.set(true);
    this.errorMessage.set(null);
    this.curriculumService
      .getReadingPassages({
        includeUnapproved: 'true',
        page: this.page(),
        limit: this.pageSize(),
        search: this.searchFilter().trim() || undefined,
        level: this.cefrFilter() || undefined
      })
      .subscribe({
        next: (res) => {
          const items = res.data || [];
          this.passages.set(items);
          this.total.set(res.meta?.total ?? items.length);
          if (!items.some((p) => p.id === this.passageDetailId())) {
            this.passageDetailId.set(items[0]?.id ?? null);
          }
          this.isLoading.set(false);
        },
        error: (err: HttpErrorResponse) => {
          this.errorMessage.set(this.readError(err, 'Không thể tải danh sách bài đọc'));
          this.isLoading.set(false);
        }
      });
  }

  loadCounts(): void {
    const questionRequests = questionTabOrder.map((tab) =>
      this.aiService.getQuestions({ ...this.metadataParams(), ...tabParams[tab], page: 1, limit: 1 })
    );
    const passagesRequest = this.curriculumService
      .getReadingPassages({
        includeUnapproved: 'true',
        page: 1,
        limit: 1,
        search: this.searchFilter().trim() || undefined,
        level: this.cefrFilter() || undefined
      })
      .pipe(catchError(() => of(null)));

    forkJoin([...questionRequests, passagesRequest]).subscribe({
      next: (responses) => {
        const counts: Partial<Record<BankTab, number>> = {};
        questionTabOrder.forEach((tab, index) => {
          const totalForTab = responses[index]?.meta?.total;
          if (typeof totalForTab === 'number') counts[tab] = totalForTab;
        });
        const passageRes = responses[questionTabOrder.length];
        if (passageRes && typeof passageRes.meta?.total === 'number') {
          counts.PASSAGES = passageRes.meta.total;
        }
        this.tabCounts.set(counts);
      },
      error: () => this.tabCounts.set({})
    });
  }

  setTab(tab: string): void {
    this.activeFilter.set(tab);
    this.clearSelection();
    this.page.set(1);
    this.loadQuestions();
  }

  onSearchChange(value: string): void {
    this.searchFilter.set(value || '');
    if (this.searchTimer) clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => {
      this.applyMetadataFilters();
    }, 300);
  }

  setSkillFilter(skill: string): void {
    this.skillFilter.set(skill);
    this.partFilter.set('');
    this.applyMetadataFilters();
  }

  setFilter(target: 'part' | 'tier' | 'cefr' | 'band', value: string): void {
    if (target === 'part') this.partFilter.set(value);
    if (target === 'tier') this.tierFilter.set(value);
    if (target === 'cefr') this.cefrFilter.set(value);
    if (target === 'band') this.bandFilter.set(value);
    this.applyMetadataFilters();
  }

  resetMetadataFilters(): void {
    if (this.searchTimer) clearTimeout(this.searchTimer);
    this.searchFilter.set('');
    this.skillFilter.set('');
    this.partFilter.set('');
    this.tierFilter.set('');
    this.cefrFilter.set('');
    this.bandFilter.set('');
    this.applyMetadataFilters();
  }

  goToPage(page: number): void {
    this.page.set(page);
    this.loadQuestions();
  }

  setPageSize(size: number): void {
    this.pageSize.set(size);
    this.page.set(1);
    this.loadQuestions();
  }

  openDetail(question: QuestionItem): void {
    this.detailId.set(question.id);
  }

  openPassageDetail(passage: ReadingPassage): void {
    this.passageDetailId.set(passage.id);
  }

  openCreateQuestionModal(): void {
    this.questionForm.set(this.emptyQuestionForm());
    this.isQuestionModalOpen.set(true);
  }

  openCreateQuestionFromPassage(passage: ReadingPassage): void {
    this.questionForm.set({
      ...this.emptyQuestionForm(),
      passageId: passage.id,
      passageTitle: passage.title,
      skill: 'READING',
      part: 'PART_7',
      questionType: 'MULTIPLE_CHOICE',
      cefrLevel: passage.level || 'B1',
      isApproved: Boolean(passage.is_approved)
    });
    this.isQuestionModalOpen.set(true);
  }

  openEditQuestionModal(question: QuestionItem): void {
    const defaults = this.emptyQuestionForm();
    this.questionForm.set({
      id: question.id,
      passageId: question.passage_id ?? question.passage?.id ?? null,
      passageTitle: question.passage?.title || '',
      skill: (question.skill || defaults.skill) as SkillCode | '',
      part: question.toeic_part || '',
      questionType: question.question_type || defaults.questionType,
      cefrLevel: question.cefr_level || defaults.cefrLevel,
      toeicBand: question.toeic_band || '',
      accessTier: (question.access_tier || 'FREE') as 'FREE' | 'PRO',
      grammarPoint: question.grammar_point || '',
      questionText: question.question_text || '',
      optionsText: Array.isArray(question.options) ? question.options.join('\n') : '',
      correctAnswer: question.correct_answer || '',
      explanation: question.explanation || '',
      transcript: question.transcript || '',
      imageUrl: question.image_url || '',
      audioUrl: question.audio_url || '',
      isApproved: Boolean(question.is_approved),
      isReference: Boolean(question.is_reference)
    });
    this.isQuestionModalOpen.set(true);
  }

  closeQuestionModal(): void {
    this.isQuestionModalOpen.set(false);
  }

  patchQuestionForm(patch: Partial<QuestionForm>): void {
    this.questionForm.update((prev) => ({ ...prev, ...patch }));
  }

  onModalSkillChange(skill: SkillCode | ''): void {
    const map = this.options()?.partsBySkill;
    const parts = map && skill ? map[skill] ?? [] : [];
    this.patchQuestionForm({ skill, part: parts[0] ?? '' });
  }

  saveQuestion(): void {
    const form = this.questionForm();
    const trimmedText = form.questionText.trim();
    const trimmedAnswer = form.correctAnswer.trim();

    if (trimmedText.length < 5) {
      this.toastService.show('Nội dung câu hỏi cần ít nhất 5 ký tự', 'error');
      return;
    }
    if (!trimmedAnswer) {
      this.toastService.show('Vui lòng nhập đáp án đúng', 'error');
      return;
    }
    if (!form.skill || !form.questionType || !form.cefrLevel) {
      this.toastService.show('Vui lòng chọn kỹ năng, dạng câu hỏi và trình độ CEFR', 'error');
      return;
    }

    const parsedOptions = form.optionsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    if (this.requiresOptions(form.questionType)) {
      if (parsedOptions.length < 2 || parsedOptions.length > 6) {
        this.toastService.show('Câu trắc nghiệm cần 2 đến 6 lựa chọn (mỗi dòng 1 lựa chọn)', 'error');
        return;
      }
      if (!parsedOptions.includes(trimmedAnswer)) {
        this.toastService.show('Đáp án đúng phải trùng khớp với một trong các lựa chọn', 'error');
        return;
      }
    }

    const payload: Partial<QuestionItem> = {
      passage_id: form.passageId ?? null,
      skill: form.skill,
      toeic_part: form.part || null,
      question_type: form.questionType,
      cefr_level: form.cefrLevel as QuestionItem['cefr_level'],
      toeic_band: (form.toeicBand || null) as QuestionItem['toeic_band'],
      access_tier: form.accessTier,
      grammar_point: form.grammarPoint.trim() || null,
      question_text: trimmedText,
      options: this.requiresOptions(form.questionType) ? parsedOptions : null,
      correct_answer: trimmedAnswer,
      explanation: form.explanation.trim() || null,
      transcript: form.transcript.trim() || null,
      image_url: form.imageUrl.trim() || null,
      audio_url: form.audioUrl.trim() || null,
      is_approved: form.isApproved,
      is_reference: form.isReference
    };

    this.isSavingQuestion.set(true);
    const request$ = form.id
      ? this.aiService.updateQuestion(form.id, payload)
      : this.aiService.createQuestion({ ...payload, is_ai_generated: false });

    request$.subscribe({
      next: (res) => {
        this.isSavingQuestion.set(false);
        this.isQuestionModalOpen.set(false);
        const createdStatus = res.data?.moderation_status || (form.isApproved ? 'APPROVED' : 'PENDING');
        const currentTab = this.activeFilter();
        if (currentTab !== 'ALL' && currentTab !== 'PASSAGES' && currentTab !== createdStatus && !(currentTab === 'REFERENCE' && form.isReference)) {
          this.activeFilter.set(createdStatus);
          this.page.set(1);
        }
        if (res.data?.id && currentTab !== 'PASSAGES') this.detailId.set(res.data.id);
        this.toastService.show(form.id ? `Đã cập nhật câu hỏi #${form.id}` : 'Đã thêm câu hỏi mới', 'success');
        this.reload();
      },
      error: (err: HttpErrorResponse) => {
        this.isSavingQuestion.set(false);
        this.toastService.show(this.readError(err, 'Không thể lưu câu hỏi'), 'error');
      }
    });
  }

  isSelected(id: number): boolean {
    return this.selectedIds().has(id);
  }

  toggleSelected(id: number, checked: boolean): void {
    this.selectedIds.update((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  toggleAll(checked: boolean): void {
    this.selectedIds.set(checked ? new Set(this.questions().map((q) => q.id)) : new Set<number>());
  }

  clearSelection(): void {
    this.selectedIds.set(new Set<number>());
  }

  setApproval(question: QuestionItem, isApproved: boolean): void {
    this.aiService
      .moderateQuestion(question.id, {
        is_approved: isApproved,
        moderation_status: isApproved ? 'APPROVED' : 'PENDING',
        access_tier: question.access_tier,
        toeic_band: question.toeic_band ?? null
      })
      .subscribe({
        next: () => {
          this.toastService.show(
            isApproved ? `Đã duyệt và xuất bản câu hỏi #${question.id}` : `Đã chuyển câu hỏi #${question.id} về chờ duyệt`,
            'success'
          );
          this.reload();
        },
        error: (err: HttpErrorResponse) => this.toastService.show(this.readError(err, 'Không thể cập nhật trạng thái duyệt'), 'error')
      });
  }

  rejectQuestion(question: QuestionItem): void {
    this.aiService
      .moderateQuestion(question.id, {
        is_approved: false,
        moderation_status: 'REJECTED'
      })
      .subscribe({
        next: () => {
          this.toastService.show(`Đã từ chối câu hỏi #${question.id}`, 'success');
          this.reload();
        },
        error: (err: HttpErrorResponse) => this.toastService.show(this.readError(err, 'Không thể từ chối câu hỏi'), 'error')
      });
  }

  setToeicBand(question: QuestionItem, band: string): void {
    const normalized = (band || null) as QuestionItem['toeic_band'];
    if (normalized === (question.toeic_band ?? null)) return;
    this.aiService.updateQuestion(question.id, { toeic_band: normalized }).subscribe({
      next: () => {
        this.toastService.show(`Đã cập nhật mức TOEIC cho câu #${question.id}`, 'success');
        this.reload();
      },
      error: (err: HttpErrorResponse) => this.toastService.show(this.readError(err, 'Không thể cập nhật mức TOEIC'), 'error')
    });
  }

  setReference(question: QuestionItem, isReference: boolean): void {
    this.aiService.updateQuestion(question.id, { is_reference: isReference }).subscribe({
      next: () => {
        this.toastService.show(
          isReference ? `Đã gắn #${question.id} làm chuẩn mẫu` : `Đã gỡ Template chuẩn khỏi #${question.id}`,
          'success'
        );
        this.reload();
      },
      error: (err: HttpErrorResponse) => this.toastService.show(this.readError(err, 'Không thể cập nhật Template chuẩn'), 'error')
    });
  }

  setAccessTier(question: QuestionItem, tier: 'FREE' | 'PRO'): void {
    if (tier === question.access_tier) return;
    this.aiService.updateQuestion(question.id, { access_tier: tier }).subscribe({
      next: () => {
        this.toastService.show(`Đã đổi gói truy cập của câu #${question.id}`, 'success');
        this.reload();
      },
      error: (err: HttpErrorResponse) => this.toastService.show(this.readError(err, 'Không thể cập nhật gói truy cập'), 'error')
    });
  }

  deleteQuestion(question: QuestionItem): void {
    this.confirm('Xóa câu hỏi', `Câu hỏi #${question.id} sẽ bị xóa khỏi ngân hàng. Không thể hoàn tác.`, () => {
      this.aiService.deleteQuestion(question.id).subscribe({
        next: () => {
          this.toastService.show(`Đã xóa câu hỏi #${question.id}`, 'success');
          this.reload();
        },
        error: (err: HttpErrorResponse) => this.toastService.show(this.readError(err, 'Không thể xóa câu hỏi'), 'error')
      });
    });
  }

  bulkSetApproval(isApproved: boolean): void {
    const ids = [...this.selectedIds()];
    if (ids.length === 0) return;
    this.isBulkRunning.set(true);
    forkJoin(ids.map((id) => this.aiService.moderateQuestion(id, { is_approved: isApproved }))).subscribe({
      next: () => {
        this.isBulkRunning.set(false);
        this.clearSelection();
        this.toastService.show(
          isApproved ? `Đã duyệt ${ids.length} câu hỏi` : `Đã chuyển ${ids.length} câu hỏi về chờ duyệt`,
          'success'
        );
        this.reload();
      },
      error: (err: HttpErrorResponse) => {
        this.isBulkRunning.set(false);
        this.toastService.show(this.readError(err, 'Không thể cập nhật các câu hỏi đã chọn'), 'error');
        this.reload();
      }
    });
  }

  bulkSetTier(tier: 'FREE' | 'PRO'): void {
    const ids = [...this.selectedIds()];
    if (ids.length === 0) return;
    this.isBulkRunning.set(true);
    forkJoin(ids.map((id) => this.aiService.updateQuestion(id, { access_tier: tier }))).subscribe({
      next: () => {
        this.isBulkRunning.set(false);
        this.clearSelection();
        this.toastService.show(`Đã chuyển ${ids.length} câu hỏi sang gói ${tier}`, 'success');
        this.reload();
      },
      error: (err: HttpErrorResponse) => {
        this.isBulkRunning.set(false);
        this.toastService.show(this.readError(err, 'Không thể cập nhật gói cho các câu hỏi đã chọn'), 'error');
        this.reload();
      }
    });
  }

  bulkDelete(): void {
    const ids = [...this.selectedIds()];
    if (ids.length === 0) return;
    this.confirm('Xóa câu hỏi đã chọn', `${ids.length} câu hỏi sẽ bị xóa khỏi ngân hàng. Không thể hoàn tác.`, () => {
      this.isBulkRunning.set(true);
      forkJoin(ids.map((id) => this.aiService.deleteQuestion(id))).subscribe({
        next: () => {
          this.isBulkRunning.set(false);
          this.clearSelection();
          this.toastService.show(`Đã xóa ${ids.length} câu hỏi`, 'success');
          this.reload();
        },
        error: (err: HttpErrorResponse) => {
          this.isBulkRunning.set(false);
          this.toastService.show(this.readError(err, 'Không thể xóa các câu hỏi đã chọn'), 'error');
          this.reload();
        }
      });
    });
  }

  openEditPassageModal(passage: ReadingPassage): void {
    this.passageForm.set({
      id: passage.id,
      title: passage.title,
      level: passage.level || 'B1',
      audioUrl: passage.audio_url || '',
      content: passage.content,
      isApproved: Boolean(passage.is_approved)
    });
    this.isPassageModalOpen.set(true);
  }

  closePassageModal(): void {
    this.isPassageModalOpen.set(false);
  }

  patchPassageForm(patch: Partial<PassageForm>): void {
    this.passageForm.update((prev) => ({ ...prev, ...patch }));
  }

  savePassage(): void {
    const form = this.passageForm();
    if (!form.title.trim() || !form.content.trim()) {
      this.toastService.show('Vui lòng nhập tiêu đề và nội dung bài đọc', 'error');
      return;
    }
    this.isSavingPassage.set(true);
    this.curriculumService
      .updateReadingPassage(form.id, {
        title: form.title.trim(),
        level: form.level || 'B1',
        audio_url: form.audioUrl.trim() || null,
        content: form.content.trim(),
        is_approved: form.isApproved
      })
      .subscribe({
        next: () => {
          this.isSavingPassage.set(false);
          this.isPassageModalOpen.set(false);
          this.toastService.show(`Đã cập nhật bài đọc #${form.id}`, 'success');
          this.reload();
        },
        error: (err: HttpErrorResponse) => {
          this.isSavingPassage.set(false);
          this.toastService.show(this.readError(err, 'Không thể lưu bài đọc'), 'error');
        }
      });
  }

  setPassageApproval(passage: ReadingPassage, isApproved: boolean): void {
    this.curriculumService.updateReadingPassage(passage.id, { is_approved: isApproved }).subscribe({
      next: () => {
        this.toastService.show(
          isApproved ? `Đã duyệt bài đọc #${passage.id}` : `Đã chuyển bài đọc #${passage.id} về chờ duyệt`,
          'success'
        );
        this.reload();
      },
      error: (err: HttpErrorResponse) =>
        this.toastService.show(this.readError(err, 'Không thể cập nhật trạng thái bài đọc'), 'error')
    });
  }

  deletePassage(passage: ReadingPassage): void {
    this.confirm('Xóa bài đọc', `Bài đọc #${passage.id} sẽ bị xóa khỏi kho. Không thể hoàn tác.`, () => {
      this.curriculumService.deleteReadingPassage(passage.id).subscribe({
        next: () => {
          this.toastService.show(`Đã xóa bài đọc #${passage.id}`, 'success');
          this.reload();
        },
        error: (err: HttpErrorResponse) =>
          this.toastService.show(this.readError(err, 'Không thể xóa bài đọc'), 'error')
      });
    });
  }

  formatPassageType(type?: string | null): string {
    if (type === 'DOUBLE') return 'Đoạn kép';
    if (type === 'TRIPLE') return 'Đoạn ba';
    return 'Đoạn đơn';
  }

  private emptyPassageForm(): PassageForm {
    return {
      id: 0,
      title: '',
      level: 'B1',
      audioUrl: '',
      content: '',
      isApproved: false
    };
  }

  private emptyQuestionForm(): QuestionForm {
    const defaults = this.contentOptions.options()?.defaults.template;
    return {
      id: null,
      passageId: null,
      passageTitle: '',
      skill: (defaults?.skill ?? 'READING') as SkillCode | '',
      part: defaults?.part ?? 'PART_5',
      questionType: defaults?.questionType ?? 'MULTIPLE_CHOICE',
      cefrLevel: defaults?.cefrLevel ?? 'B1',
      toeicBand: '',
      accessTier: (defaults?.accessTier ?? 'FREE') as 'FREE' | 'PRO',
      grammarPoint: '',
      questionText: '',
      optionsText: '',
      correctAnswer: '',
      explanation: '',
      transcript: '',
      imageUrl: '',
      audioUrl: '',
      isApproved: false,
      isReference: false
    };
  }

  private applyMetadataFilters(): void {
    this.page.set(1);
    this.reload();
  }

  private metadataParams(): Record<string, string> {
    const params: Record<string, string> = {};
    if (this.searchFilter().trim()) params['search'] = this.searchFilter().trim();
    if (this.skillFilter()) params['skill'] = this.skillFilter();
    if (this.partFilter()) params['toeic_part'] = this.partFilter();
    if (this.tierFilter()) params['access_tier'] = this.tierFilter();
    if (this.cefrFilter()) params['cefr_level'] = this.cefrFilter();
    if (this.bandFilter()) params['toeic_band'] = this.bandFilter();
    return params;
  }

  private readError(err: HttpErrorResponse, fallback: string): string {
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
