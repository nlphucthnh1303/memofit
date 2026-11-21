import { Component, OnInit, signal, inject, PLATFORM_ID, ChangeDetectorRef } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { ExamsService } from '../../../services/exams.service';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { ErrorStateComponent } from '../../../shared/components/error-state/error-state.component';

export interface ExamRowItem {
  id: number;
  title: string;
  description?: string | null;
  time_limit_minutes: number;
  total_questions: number;
}

@Component({
  selector: 'app-exam-list',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink, MatIconModule, PageHeaderComponent, ErrorStateComponent],
  templateUrl: './exam-list.html'
})
export class ExamListComponent implements OnInit {
  private examsService = inject(ExamsService);
  private toastService = inject(ToastService);
  private fb = inject(FormBuilder);
  private cdr = inject(ChangeDetectorRef);
  private platformId = inject<object>(PLATFORM_ID);

  exams = signal<ExamRowItem[]>([]);
  isLoading = signal<boolean>(false);
  errorMessage = signal<string | null>(null);

  isExamModalOpen = signal<boolean>(false);
  isEditingExam = signal<boolean>(false);
  currentExamId = signal<number | null>(null);

  examForm: FormGroup = this.fb.group({
    title: ['', [Validators.required, Validators.maxLength(255)]],
    description: [''],
    time_limit_minutes: [30, [Validators.required, Validators.min(1)]],
    total_questions: [20, [Validators.required, Validators.min(1)]]
  });

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadExams();
    }
  }

  loadExams(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);
    this.examsService.getExams().subscribe({
      next: (res) => {
        this.exams.set((res.data || []) as ExamRowItem[]);
        this.isLoading.set(false);
        this.cdr.markForCheck();
      },
      error: (err: { error?: { error?: { message?: string }; message?: string } }) => {
        this.errorMessage.set(err?.error?.error?.message || err?.error?.message || 'Không thể tải danh sách đề thi');
        this.isLoading.set(false);
        this.cdr.markForCheck();
      }
    });
  }

  openCreateModal(): void {
    this.isEditingExam.set(false);
    this.currentExamId.set(null);
    this.examForm.reset({
      title: '',
      description: '',
      time_limit_minutes: 30,
      total_questions: 20
    });
    this.isExamModalOpen.set(true);
  }

  openEditModal(exam: ExamRowItem): void {
    this.isEditingExam.set(true);
    this.currentExamId.set(exam.id);
    this.examForm.patchValue({
      title: exam.title,
      description: exam.description || '',
      time_limit_minutes: exam.time_limit_minutes || 30,
      total_questions: exam.total_questions || 20
    });
    this.isExamModalOpen.set(true);
  }

  closeExamModal(): void {
    this.isExamModalOpen.set(false);
  }

  saveExam(): void {
    if (this.examForm.invalid) return;

    const data = this.examForm.value;
    const examId = this.currentExamId();
    if (this.isEditingExam() && examId) {
      this.examsService.updateExam(examId, data).subscribe({
        next: () => {
          this.closeExamModal();
          this.loadExams();
        },
        error: (err: { error?: { error?: { message?: string }; message?: string } }) => {
          this.toastService.show(err?.error?.error?.message || err?.error?.message || 'Không thể cập nhật đề thi', 'error');
        }
      });
    } else {
      this.examsService.createExam(data).subscribe({
        next: () => {
          this.closeExamModal();
          this.loadExams();
        },
        error: (err: { error?: { error?: { message?: string }; message?: string } }) => {
          this.toastService.show(err?.error?.error?.message || err?.error?.message || 'Không thể tạo đề thi', 'error');
        }
      });
    }
  }

  deleteExam(id: number): void {
    if (confirm('Bạn có chắc chắn muốn xoá đề thi này?')) {
      this.examsService.deleteExam(id).subscribe({
        next: () => this.loadExams(),
        error: (err: { error?: { error?: { message?: string }; message?: string } }) => {
          this.toastService.show(err?.error?.error?.message || err?.error?.message || 'Không thể xoá đề thi', 'error');
        }
      });
    }
  }
}
