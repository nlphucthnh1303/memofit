import { Component, OnInit, signal, inject, PLATFORM_ID, ChangeDetectorRef } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { ErrorStateComponent } from '../../../shared/components/error-state/error-state.component';
import { ExamsService } from '../../../services/exams.service';
import { ExamQuestionsService } from '../../../services/exam-questions.service';
import { QuestionsService } from '../../../services/questions.service';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { MatIconModule } from '@angular/material/icon';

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
  time_limit_minutes: number;
  total_questions: number;
  exam_questions?: ExamQuestionEntry[];
}

@Component({
  selector: 'app-exam-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink, PageHeaderComponent, ErrorStateComponent, MatIconModule],
  templateUrl: './exam-detail.html'
})
export class ExamDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private examsService = inject(ExamsService);
  private examQuestionsService = inject(ExamQuestionsService);
  private questionsService = inject(QuestionsService);
  private toastService = inject(ToastService);
  private cdr = inject(ChangeDetectorRef);
  private platformId = inject<object>(PLATFORM_ID);

  examId = signal<number | null>(null);
  exam = signal<ExamDetailRecord | null>(null);
  examQuestions = signal<ExamQuestionEntry[]>([]);
  isLoading = signal<boolean>(false);
  errorMessage = signal<string | null>(null);

  isAddModalOpen = signal<boolean>(false);
  bankQuestions = signal<QuestionBankDetail[]>([]);
  isBankLoading = signal<boolean>(false);
  bankSearchQuery = signal<string>('');
  bankTypeFilter = signal<string>('ALL');
  addingQuestionId = signal<number | null>(null);

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      const idParam = this.route.snapshot.paramMap.get('id');
      if (idParam) {
        const id = Number(idParam);
        if (!isNaN(id) && id > 0) {
          this.examId.set(id);
          this.loadExam();
        } else {
          this.errorMessage.set('Mã đề thi không hợp lệ');
        }
      } else {
        this.errorMessage.set('Không tìm thấy thông tin đề thi');
      }
    }
  }

  loadExam(): void {
    const id = this.examId();
    if (!id) return;

    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.examsService.getExam(id).subscribe({
      next: (res) => {
        const data = (res.data || res) as ExamDetailRecord;
        this.exam.set(data);
        const questionsList = (data.exam_questions || []).slice().sort((a, b) => (a.order_index || 0) - (b.order_index || 0));
        this.examQuestions.set(questionsList);
        this.isLoading.set(false);
        this.cdr.markForCheck();
      },
      error: (err: { error?: { error?: { message?: string }; message?: string } }) => {
        const msg = err?.error?.error?.message || err?.error?.message || 'Không thể tải thông tin đề thi';
        this.errorMessage.set(msg);
        this.isLoading.set(false);
        this.cdr.markForCheck();
      }
    });
  }

  openAddModal(): void {
    this.isAddModalOpen.set(true);
    this.bankSearchQuery.set('');
    this.bankTypeFilter.set('ALL');
    this.loadBankQuestions();
  }

  closeAddModal(): void {
    this.isAddModalOpen.set(false);
  }

  loadBankQuestions(): void {
    this.isBankLoading.set(true);
    this.questionsService.getQuestions({ is_approved: 'true', limit: 100 }).subscribe({
      next: (res) => {
        const items = (res.data || []) as QuestionBankDetail[];
        this.bankQuestions.set(items);
        this.isBankLoading.set(false);
        this.cdr.markForCheck();
      },
      error: (err: { error?: { error?: { message?: string }; message?: string } }) => {
        const msg = err?.error?.error?.message || err?.error?.message || 'Không thể tải danh sách câu hỏi ngân hàng';
        this.toastService.show(msg, 'error');
        this.isBankLoading.set(false);
        this.cdr.markForCheck();
      }
    });
  }

  get filteredBankQuestions(): QuestionBankDetail[] {
    const existingQuestionIds = new Set(this.examQuestions().map((eq) => eq.question_id));
    const search = this.bankSearchQuery().trim().toLowerCase();
    const typeFilter = this.bankTypeFilter();

    return this.bankQuestions().filter((q) => {
      if (existingQuestionIds.has(q.id)) {
        return false;
      }
      if (typeFilter !== 'ALL' && q.question_type !== typeFilter) {
        return false;
      }
      if (search) {
        const text = (q.question_text || '').toLowerCase();
        const answer = (q.correct_answer || '').toLowerCase();
        return text.includes(search) || answer.includes(search);
      }
      return true;
    });
  }

  addQuestionToExam(question: QuestionBankDetail): void {
    const examId = this.examId();
    if (!examId) return;

    this.addingQuestionId.set(question.id);
    const currentList = this.examQuestions();
    const maxOrder = currentList.length > 0 ? Math.max(...currentList.map((eq) => eq.order_index || 0)) : 0;
    const nextOrder = maxOrder + 1;

    this.examQuestionsService.createExamQuestion({
      exam_id: examId,
      question_id: question.id,
      order_index: nextOrder
    }).subscribe({
      next: () => {
        this.toastService.show('Đã thêm câu hỏi vào đề thi thành công', 'success');
        this.addingQuestionId.set(null);
        this.loadExam();
      },
      error: (err: { error?: { error?: { message?: string }; message?: string } }) => {
        const msg = err?.error?.error?.message || err?.error?.message || 'Không thể thêm câu hỏi vào đề thi';
        this.toastService.show(msg, 'error');
        this.addingQuestionId.set(null);
        this.cdr.markForCheck();
      }
    });
  }

  removeQuestion(examQuestionId: number): void {
    if (confirm('Bạn có chắc chắn muốn xóa câu hỏi này khỏi đề thi?')) {
      this.examQuestionsService.deleteExamQuestion(examQuestionId).subscribe({
        next: () => {
          this.toastService.show('Đã xóa câu hỏi khỏi đề thi', 'success');
          this.loadExam();
        },
        error: (err: { error?: { error?: { message?: string }; message?: string } }) => {
          const msg = err?.error?.error?.message || err?.error?.message || 'Không thể xóa câu hỏi khỏi đề thi';
          this.toastService.show(msg, 'error');
        }
      });
    }
  }

  moveUp(index: number): void {
    const list = this.examQuestions();
    if (index <= 0 || index >= list.length) return;

    const currentItem = list[index];
    const prevItem = list[index - 1];

    const currentOrder = currentItem.order_index ?? (index + 1);
    const prevOrder = prevItem.order_index ?? index;
    const targetPrevOrder = currentOrder === prevOrder ? prevOrder + 1 : currentOrder;

    this.examQuestionsService.updateExamQuestion(currentItem.id, { order_index: prevOrder }).subscribe({
      next: () => {
        this.examQuestionsService.updateExamQuestion(prevItem.id, { order_index: targetPrevOrder }).subscribe({
          next: () => {
            this.toastService.show('Đã cập nhật thứ tự câu hỏi', 'success');
            this.loadExam();
          },
          error: (err: { error?: { error?: { message?: string }; message?: string } }) => {
            const msg = err?.error?.error?.message || err?.error?.message || 'Lỗi khi cập nhật thứ tự';
            this.toastService.show(msg, 'error');
            this.loadExam();
          }
        });
      },
      error: (err: { error?: { error?: { message?: string }; message?: string } }) => {
        const msg = err?.error?.error?.message || err?.error?.message || 'Lỗi khi cập nhật thứ tự';
        this.toastService.show(msg, 'error');
      }
    });
  }

  moveDown(index: number): void {
    const list = this.examQuestions();
    if (index < 0 || index >= list.length - 1) return;

    const currentItem = list[index];
    const nextItem = list[index + 1];

    const currentOrder = currentItem.order_index ?? (index + 1);
    const nextOrder = nextItem.order_index ?? (index + 2);
    const targetCurrentOrder = currentOrder === nextOrder ? currentOrder + 1 : nextOrder;

    this.examQuestionsService.updateExamQuestion(currentItem.id, { order_index: targetCurrentOrder }).subscribe({
      next: () => {
        this.examQuestionsService.updateExamQuestion(nextItem.id, { order_index: currentOrder }).subscribe({
          next: () => {
            this.toastService.show('Đã cập nhật thứ tự câu hỏi', 'success');
            this.loadExam();
          },
          error: (err: { error?: { error?: { message?: string }; message?: string } }) => {
            const msg = err?.error?.error?.message || err?.error?.message || 'Lỗi khi cập nhật thứ tự';
            this.toastService.show(msg, 'error');
            this.loadExam();
          }
        });
      },
      error: (err: { error?: { error?: { message?: string }; message?: string } }) => {
        const msg = err?.error?.error?.message || err?.error?.message || 'Lỗi khi cập nhật thứ tự';
        this.toastService.show(msg, 'error');
      }
    });
  }
}
