import { Component, OnInit, signal, PLATFORM_ID, inject } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { AiService, QuestionItem } from '../../services/ai.service';
import { ErrorStateComponent } from '../../shared/components/error-state/error-state.component';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-question-bank',
  standalone: true,
  imports: [CommonModule, FormsModule, PageHeaderComponent, ErrorStateComponent, MatIconModule],
  templateUrl: './question-bank.html'
})
export class QuestionBankComponent implements OnInit {
  private aiService = inject(AiService);
  private platformId = inject(PLATFORM_ID);

  questions = signal<QuestionItem[]>([]);
  isLoading = signal<boolean>(false);
  errorMessage = signal<string | null>(null);
  activeFilter = signal<'ALL' | 'PENDING' | 'APPROVED' | 'AI'>('PENDING');

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadQuestions();
    }
  }

  loadQuestions(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);
    const filter = this.activeFilter();
    const params: Record<string, string> = {};
    if (filter === 'PENDING') params['is_approved'] = 'false';
    if (filter === 'APPROVED') params['is_approved'] = 'true';
    if (filter === 'AI') params['is_ai_generated'] = 'true';

    this.aiService.getQuestions(params).subscribe({
      next: (res) => {
        this.questions.set(res.data || []);
        this.isLoading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.errorMessage.set(err?.error?.error?.message || err?.error?.message || 'Không thể tải danh sách câu hỏi');
        this.isLoading.set(false);
      }
    });
  }

  setFilter(filter: 'ALL' | 'PENDING' | 'APPROVED' | 'AI'): void {
    this.activeFilter.set(filter);
    this.loadQuestions();
  }

  approveQuestion(q: QuestionItem): void {
    this.aiService.moderateQuestion(q.id, { is_approved: true }).subscribe({
      next: () => {
        this.questions.update((prev) =>
          prev.map((item) => (item.id === q.id ? { ...item, is_approved: true } : item))
        );
      }
    });
  }

  rejectQuestion(q: QuestionItem): void {
    this.aiService.moderateQuestion(q.id, { is_approved: false }).subscribe({
      next: () => {
        this.questions.update((prev) =>
          prev.map((item) => (item.id === q.id ? { ...item, is_approved: false } : item))
        );
      }
    });
  }

  deleteQuestion(id: number): void {
    if (confirm('Bạn có chắc chắn muốn xoá câu hỏi này khỏi ngân hàng?')) {
      this.aiService.deleteQuestion(id).subscribe({
        next: () => {
          this.questions.update((prev) => prev.filter((item) => item.id !== id));
        }
      });
    }
  }

  approveAllPending(): void {
    const pendings = this.questions().filter((q) => !q.is_approved);
    if (pendings.length === 0) return;

    pendings.forEach((q) => {
      this.approveQuestion(q);
    });
  }
}
