import { ChangeDetectionStrategy, Component, OnInit, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { DatePipe, isPlatformBrowser } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { ErrorStateComponent } from '../../../shared/components/error-state/error-state.component';
import { FormFieldComponent } from '../../../shared/components/form-field/form-field.component';
import { ExamsService } from '../../../services/exams.service';
import { readApiError } from '../../../services/catalog-options.service';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { UI_KIT } from '../../../shared/ui';

export interface ExamRowItem {
  id: number;
  title: string;
  description?: string | null;
  exam_type?: 'PART_PRACTICE' | 'FULL_MOCK';
  skill?: string | null;
  toeic_part?: string | null;
  status?: 'DRAFT' | 'PUBLISHED';
  access_tier?: 'FREE' | 'PRO';
  time_limit_minutes: number | null;
  total_questions: number | null;
  passing_score?: number | null;
  created_at?: string | null;
}

const PAGE_SIZE = 20;

@Component({
  selector: 'app-exam-list',
  standalone: true,
  imports: [DatePipe, FormsModule, ReactiveFormsModule, RouterLink, PageHeaderComponent, ErrorStateComponent, FormFieldComponent, ...UI_KIT],
  templateUrl: './exam-list.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ExamListComponent implements OnInit {
  private readonly examsService = inject(ExamsService);
  private readonly toastService = inject(ToastService);
  private readonly fb = inject(FormBuilder);
  private readonly platformId = inject<object>(PLATFORM_ID);

  readonly exams = signal<ExamRowItem[]>([]);
  readonly isLoading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly searchTerm = signal('');
  readonly sortOrder = signal('desc');
  readonly statusFilter = signal('');
  readonly publishingId = signal<number | null>(null);
  readonly tierFilter = signal('');
  readonly page = signal(1);
  readonly total = signal(0);
  readonly totalPages = signal(1);

  readonly isExamModalOpen = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly isSaving = signal(false);
  readonly pendingDelete = signal<ExamRowItem | null>(null);
  readonly isDeleting = signal(false);

  readonly rangeStart = computed(() => (this.total() === 0 ? 0 : (this.page() - 1) * PAGE_SIZE + 1));
  readonly rangeEnd = computed(() => Math.min(this.page() * PAGE_SIZE, this.total()));

  readonly examForm: FormGroup = this.fb.group({
    title: ['', [Validators.required, Validators.maxLength(255)]],
    description: [''],
    exam_type: ['FULL_MOCK', Validators.required],
    skill: [null],
    toeic_part: [null],
    status: ['DRAFT', Validators.required],
    access_tier: ['FREE', Validators.required],
    time_limit_minutes: [null, [Validators.required, Validators.min(1)]],
    total_questions: [null, [Validators.required, Validators.min(1)]],
    passing_score: [null, [Validators.min(0), Validators.max(100)]]
  });

  private searchTimer: ReturnType<typeof setTimeout> | null = null;

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) this.loadExams();
  }

  loadExams(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);
    this.examsService.getExams(this.searchTerm().trim() || undefined, this.sortOrder(), this.page(), PAGE_SIZE, {
      status: this.statusFilter() || undefined,
      access_tier: this.tierFilter() || undefined
    }).subscribe({
      next: (res) => {
        const data = (res.data || []) as unknown as ExamRowItem[];
        this.exams.set(data);
        this.total.set(res.meta?.total ?? data.length);
        this.totalPages.set(Math.max(1, res.meta?.totalPages ?? 1));
        this.isLoading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(readApiError(err, 'Không thể tải danh sách đề thi'));
        this.isLoading.set(false);
      }
    });
  }

  onSearchChange(value: string | number | null): void {
    this.searchTerm.set(value === null ? '' : String(value));
    if (this.searchTimer) clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => {
      this.page.set(1);
      this.loadExams();
    }, 300);
  }

  onSortChange(value: unknown): void {
    this.sortOrder.set(String(value));
    this.page.set(1);
    this.loadExams();
  }

  goToPage(next: number): void {
    if (next < 1 || next > this.totalPages() || next === this.page()) return;
    this.page.set(next);
    this.loadExams();
  }

  openCreateModal(): void {
    this.editingId.set(null);
    this.examForm.reset({
      title: '',
      description: '',
      exam_type: 'FULL_MOCK',
      skill: null,
      toeic_part: null,
      status: 'DRAFT',
      access_tier: 'FREE',
      time_limit_minutes: null,
      total_questions: null,
      passing_score: null
    });
    this.isExamModalOpen.set(true);
  }

  openEditModal(exam: ExamRowItem): void {
    this.editingId.set(exam.id);
    this.examForm.reset({
      title: exam.title,
      description: exam.description || '',
      exam_type: exam.exam_type || 'FULL_MOCK',
      skill: exam.skill || null,
      toeic_part: exam.toeic_part || null,
      status: exam.status || 'PUBLISHED',
      access_tier: exam.access_tier || 'FREE',
      time_limit_minutes: exam.time_limit_minutes ?? null,
      total_questions: exam.total_questions ?? null,
      passing_score: exam.passing_score ?? null
    });
    this.isExamModalOpen.set(true);
  }

  closeExamModal(): void {
    this.isExamModalOpen.set(false);
  }

  saveExam(): void {
    if (this.examForm.invalid) {
      this.examForm.markAllAsTouched();
      return;
    }
    const data = this.examForm.getRawValue();
    const id = this.editingId();
    const request = id ? this.examsService.updateExam(id, data) : this.examsService.createExam(data);
    this.isSaving.set(true);
    request.subscribe({
      next: () => {
        this.isSaving.set(false);
        this.closeExamModal();
        this.toastService.show(id ? 'Đã cập nhật đề thi' : 'Đã tạo đề thi', 'success');
        this.loadExams();
      },
      error: (err) => {
        this.isSaving.set(false);
        this.toastService.show(readApiError(err, id ? 'Không thể cập nhật đề thi' : 'Không thể tạo đề thi'), 'error');
      }
    });
  }

  publishExam(exam: ExamRowItem): void {
    this.publishingId.set(exam.id);
    this.examsService.updateExam(exam.id, { status: 'PUBLISHED' }).subscribe({
      next: () => {
        this.publishingId.set(null);
        this.toastService.show('Đã xuất bản đề thi', 'success');
        this.loadExams();
      },
      error: (err) => {
        this.publishingId.set(null);
        this.toastService.show(readApiError(err, 'Không thể xuất bản đề thi'), 'error');
      }
    });
  }

  confirmDelete(): void {
    const exam = this.pendingDelete();
    if (!exam) return;
    this.isDeleting.set(true);
    this.examsService.deleteExam(exam.id).subscribe({
      next: () => {
        this.isDeleting.set(false);
        this.pendingDelete.set(null);
        this.toastService.show('Đã xóa đề thi', 'success');
        this.loadExams();
      },
      error: (err) => {
        this.isDeleting.set(false);
        this.toastService.show(readApiError(err, 'Không thể xóa đề thi'), 'error');
      }
    });
  }
}
