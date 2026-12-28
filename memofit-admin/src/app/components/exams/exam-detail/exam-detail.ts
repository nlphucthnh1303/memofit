import { ChangeDetectionStrategy, Component, OnInit, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { ErrorStateComponent } from '../../../shared/components/error-state/error-state.component';
import { FormFieldComponent } from '../../../shared/components/form-field/form-field.component';
import { ExamsService } from '../../../services/exams.service';
import { ExamQuestionsService } from '../../../services/exam-questions.service';
import { AiService, QuestionItem } from '../../../services/ai.service';
import { CatalogOptionsService, readApiError } from '../../../services/catalog-options.service';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { LabelPipe } from '../../../shared/pipes/label.pipe';
import { UI_KIT } from '../../../shared/ui';

export interface QuestionBankDetail {
  id: number;
  question_type: string;
  question_text: string;
  correct_answer: string;
  options?: string[] | null;
  explanation?: string | null;
}

export interface ExamQuestionEntry {
  id: number;
  exam_id: number;
  question_id: number;
  order_index: number;
  questions?: QuestionBankDetail;
}

export interface ExamDetailRecord {
  id: number;
  title: string;
  description?: string | null;
  status?: 'DRAFT' | 'PUBLISHED';
  access_tier?: 'FREE' | 'PRO';
  time_limit_minutes: number | null;
  total_questions: number | null;
  passing_score?: number | null;
  exam_questions?: ExamQuestionEntry[];
}

const BANK_PAGE_SIZE = 20;

@Component({
  selector: 'app-exam-detail',
  standalone: true,
  imports: [
    FormsModule,
    ReactiveFormsModule,
    RouterLink,
    MatIconModule,
    PageHeaderComponent,
    ErrorStateComponent,
    FormFieldComponent,
    LabelPipe,
    ...UI_KIT
  ],
  templateUrl: './exam-detail.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ExamDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly examsService = inject(ExamsService);
  private readonly examQuestionsService = inject(ExamQuestionsService);
  private readonly aiService = inject(AiService);
  private readonly catalogOptions = inject(CatalogOptionsService);
  private readonly toastService = inject(ToastService);
  private readonly fb = inject(FormBuilder);
  private readonly platformId = inject<object>(PLATFORM_ID);

  readonly examId = signal<number | null>(null);
  readonly exam = signal<ExamDetailRecord | null>(null);
  readonly examQuestions = signal<ExamQuestionEntry[]>([]);
  readonly isLoading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly reorderingId = signal<number | null>(null);
  readonly pendingRemove = signal<ExamQuestionEntry | null>(null);
  readonly isRemoving = signal(false);

  readonly skills = signal<string[]>([]);
  readonly cefrLevels = signal<string[]>([]);
  readonly bankQuestions = signal<QuestionItem[]>([]);
  readonly isBankLoading = signal(false);
  readonly bankError = signal<string | null>(null);
  readonly bankSearch = signal('');
  readonly bankSkill = signal('ALL');
  readonly bankLevel = signal('ALL');
  readonly bankType = signal('ALL');
  readonly bankPage = signal(1);
  readonly bankTotal = signal(0);
  readonly bankTotalPages = signal(1);
  readonly addingQuestionId = signal<number | null>(null);

  readonly isEditModalOpen = signal(false);
  readonly isSavingExam = signal(false);

  readonly examForm: FormGroup = this.fb.group({
    title: ['', [Validators.required, Validators.maxLength(255)]],
    description: [''],
    status: ['DRAFT', Validators.required],
    access_tier: ['FREE', Validators.required],
    time_limit_minutes: [null, [Validators.required, Validators.min(1)]],
    total_questions: [null, [Validators.required, Validators.min(1)]],
    passing_score: [null, [Validators.min(0), Validators.max(100)]]
  });

  readonly targetCount = computed(() => this.exam()?.total_questions ?? 0);
  readonly isComplete = computed(() => this.targetCount() > 0 && this.examQuestions().length >= this.targetCount());
  readonly missingCount = computed(() => Math.max(0, this.targetCount() - this.examQuestions().length));

  readonly bankTypes = computed(() => [...new Set(this.bankQuestions().map((question) => question.question_type))].sort());

  readonly availableBankQuestions = computed(() => {
    const assigned = new Set(this.examQuestions().map((entry) => entry.question_id));
    const term = this.bankSearch().trim().toLowerCase();
    const type = this.bankType();
    return this.bankQuestions().filter((question) => {
      if (assigned.has(question.id)) return false;
      if (type !== 'ALL' && question.question_type !== type) return false;
      if (!term) return true;
      return (
        (question.question_text || '').toLowerCase().includes(term) ||
        (question.correct_answer || '').toLowerCase().includes(term)
      );
    });
  });

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isInteger(id) || id <= 0) {
      this.errorMessage.set('Mã đề thi không hợp lệ');
      return;
    }
    this.examId.set(id);
    this.catalogOptions.load().subscribe({
      next: (options) => {
        this.skills.set(options.skills);
        this.cefrLevels.set(options.cefrLevels);
      },
      error: () => this.toastService.show('Không thể tải danh sách bộ lọc', 'error')
    });
    this.loadExam();
    this.loadBankQuestions();
  }

  loadExam(): void {
    const id = this.examId();
    if (!id) return;
    this.isLoading.set(true);
    this.errorMessage.set(null);
    this.examsService.getExam(id).subscribe({
      next: (res) => {
        const data = res.data as unknown as ExamDetailRecord;
        this.exam.set(data);
        this.examQuestions.set((data.exam_questions || []).slice().sort((a, b) => (a.order_index || 0) - (b.order_index || 0)));
        this.isLoading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(readApiError(err, 'Không thể tải thông tin đề thi'));
        this.isLoading.set(false);
      }
    });
  }

  loadBankQuestions(): void {
    this.isBankLoading.set(true);
    this.bankError.set(null);
    const params: Record<string, string | number | boolean> = {
      is_approved: true,
      page: this.bankPage(),
      limit: BANK_PAGE_SIZE
    };
    if (this.bankSkill() !== 'ALL') params['skill'] = this.bankSkill();
    if (this.bankLevel() !== 'ALL') params['cefr_level'] = this.bankLevel();
    this.aiService.getQuestions(params).subscribe({
      next: (res) => {
        const data = res.data || [];
        this.bankQuestions.set(data);
        this.bankTotal.set(res.meta?.total ?? data.length);
        this.bankTotalPages.set(Math.max(1, res.meta?.totalPages ?? 1));
        this.isBankLoading.set(false);
      },
      error: (err) => {
        this.bankError.set(readApiError(err, 'Không thể tải ngân hàng câu hỏi'));
        this.isBankLoading.set(false);
      }
    });
  }

  onBankFilterChange(kind: 'skill' | 'level', value: unknown): void {
    if (kind === 'skill') this.bankSkill.set(String(value));
    if (kind === 'level') this.bankLevel.set(String(value));
    this.bankType.set('ALL');
    this.bankPage.set(1);
    this.loadBankQuestions();
  }

  goToBankPage(next: number): void {
    if (next < 1 || next > this.bankTotalPages() || next === this.bankPage()) return;
    this.bankPage.set(next);
    this.loadBankQuestions();
  }

  addQuestionToExam(question: QuestionItem): void {
    const examId = this.examId();
    if (!examId) return;
    this.addingQuestionId.set(question.id);
    const orders = this.examQuestions().map((entry) => entry.order_index || 0);
    const nextOrder = (orders.length > 0 ? Math.max(...orders) : 0) + 1;
    this.examQuestionsService.createExamQuestion({ exam_id: examId, question_id: question.id, order_index: nextOrder }).subscribe({
      next: () => {
        this.addingQuestionId.set(null);
        this.toastService.show('Đã thêm câu hỏi vào đề', 'success');
        this.loadExam();
      },
      error: (err) => {
        this.addingQuestionId.set(null);
        this.toastService.show(readApiError(err, 'Không thể thêm câu hỏi vào đề'), 'error');
      }
    });
  }

  confirmRemove(): void {
    const entry = this.pendingRemove();
    if (!entry) return;
    this.isRemoving.set(true);
    this.examQuestionsService.deleteExamQuestion(entry.id).subscribe({
      next: () => {
        this.isRemoving.set(false);
        this.pendingRemove.set(null);
        this.toastService.show('Đã gỡ câu hỏi khỏi đề', 'success');
        this.loadExam();
      },
      error: (err) => {
        this.isRemoving.set(false);
        this.toastService.show(readApiError(err, 'Không thể gỡ câu hỏi khỏi đề'), 'error');
      }
    });
  }

  move(index: number, direction: -1 | 1): void {
    const list = this.examQuestions();
    const target = index + direction;
    if (target < 0 || target >= list.length) return;
    const current = list[index];
    const neighbour = list[target];
    const currentOrder = current.order_index ?? index + 1;
    const neighbourOrder = neighbour.order_index ?? target + 1;
    const swappedNeighbourOrder = currentOrder === neighbourOrder ? neighbourOrder - direction : currentOrder;

    this.reorderingId.set(current.id);
    this.examQuestionsService.updateExamQuestion(current.id, { order_index: neighbourOrder }).subscribe({
      next: () => {
        this.examQuestionsService.updateExamQuestion(neighbour.id, { order_index: swappedNeighbourOrder }).subscribe({
          next: () => {
            this.reorderingId.set(null);
            this.loadExam();
          },
          error: (err) => {
            this.reorderingId.set(null);
            this.toastService.show(readApiError(err, 'Không thể cập nhật thứ tự'), 'error');
            this.loadExam();
          }
        });
      },
      error: (err) => {
        this.reorderingId.set(null);
        this.toastService.show(readApiError(err, 'Không thể cập nhật thứ tự'), 'error');
      }
    });
  }

  openEditModal(): void {
    const exam = this.exam();
    if (!exam) return;
    this.examForm.reset({
      title: exam.title,
      description: exam.description || '',
      status: exam.status || 'DRAFT',
      access_tier: exam.access_tier || 'FREE',
      time_limit_minutes: exam.time_limit_minutes ?? null,
      total_questions: exam.total_questions ?? null,
      passing_score: exam.passing_score ?? null
    });
    this.isEditModalOpen.set(true);
  }

  saveExam(): void {
    const id = this.examId();
    if (this.examForm.invalid || !id) {
      this.examForm.markAllAsTouched();
      return;
    }
    this.isSavingExam.set(true);
    this.examsService.updateExam(id, this.examForm.getRawValue()).subscribe({
      next: () => {
        this.isSavingExam.set(false);
        this.isEditModalOpen.set(false);
        this.toastService.show('Đã cập nhật đề thi', 'success');
        this.loadExam();
      },
      error: (err) => {
        this.isSavingExam.set(false);
        this.toastService.show(readApiError(err, 'Không thể cập nhật đề thi'), 'error');
      }
    });
  }
}
