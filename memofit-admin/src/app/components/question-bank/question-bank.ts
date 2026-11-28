import { Component, OnInit, signal, PLATFORM_ID, inject, computed } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { AiService, QuestionItem } from '../../services/ai.service';
import { ErrorStateComponent } from '../../shared/components/error-state/error-state.component';
import { ToastService } from '../../shared/ui/toast/toast.service';
import { MatIconModule } from '@angular/material/icon';

type BankTab = 'PENDING' | 'APPROVED' | 'AI' | 'REFERENCE' | 'ALL';

@Component({
  selector: 'app-question-bank',
  standalone: true,
  imports: [CommonModule, FormsModule, PageHeaderComponent, ErrorStateComponent, MatIconModule],
  templateUrl: './question-bank.html'
})
export class QuestionBankComponent implements OnInit {
  private aiService = inject(AiService);
  private toastService = inject(ToastService);
  private platformId = inject(PLATFORM_ID);

  questions = signal<QuestionItem[]>([]);
  isLoading = signal<boolean>(false);
  errorMessage = signal<string | null>(null);
  activeFilter = signal<BankTab>('PENDING');
  skillFilter = signal<string>('');
  tierFilter = signal<string>('');
  cefrFilter = signal<string>('');

  readonly skillOptions = [
    { value: '', label: 'Tất cả kỹ năng' },
    { value: 'FOUNDATION', label: 'Foundation' },
    { value: 'LISTENING', label: 'Listening' },
    { value: 'READING', label: 'Reading' },
    { value: 'SPEAKING', label: 'Speaking' },
    { value: 'WRITING', label: 'Writing' }
  ];

  readonly tierOptions = [
    { value: '', label: 'Tất cả gói' },
    { value: 'FREE', label: 'FREE' },
    { value: 'PRO', label: 'PRO' }
  ];

  readonly cefrOptions = ['', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

  pendingCount = computed(() => this.questions().filter((q) => !q.is_approved).length);

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadQuestions();
    }
  }

  loadQuestions(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);
    const filter = this.activeFilter();
    const params: Record<string, string | number> = { limit: 100 };
    if (filter === 'PENDING') params['is_approved'] = 'false';
    if (filter === 'APPROVED') params['is_approved'] = 'true';
    if (filter === 'AI') params['is_ai_generated'] = 'true';
    if (filter === 'REFERENCE') params['is_reference'] = 'true';
    if (this.skillFilter()) params['skill'] = this.skillFilter();
    if (this.tierFilter()) params['access_tier'] = this.tierFilter();
    if (this.cefrFilter()) params['cefr_level'] = this.cefrFilter();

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

  setFilter(filter: BankTab): void {
    this.activeFilter.set(filter);
    this.loadQuestions();
  }

  onMetadataFilterChange(): void {
    this.loadQuestions();
  }

  resetMetadataFilters(): void {
    this.skillFilter.set('');
    this.tierFilter.set('');
    this.cefrFilter.set('');
    this.loadQuestions();
  }

  approveQuestion(q: QuestionItem): void {
    this.aiService.moderateQuestion(q.id, { is_approved: true }).subscribe({
      next: () => {
        this.questions.update((prev) =>
          prev.map((item) => (item.id === q.id ? { ...item, is_approved: true } : item))
        );
        this.toastService.show(`Đã duyệt câu hỏi #${q.id}`, 'success');
      },
      error: (err: HttpErrorResponse) => {
        this.toastService.show(err?.error?.message || 'Không thể duyệt câu hỏi', 'error');
      }
    });
  }

  rejectQuestion(q: QuestionItem): void {
    this.aiService.moderateQuestion(q.id, { is_approved: false }).subscribe({
      next: () => {
        this.questions.update((prev) =>
          prev.map((item) => (item.id === q.id ? { ...item, is_approved: false } : item))
        );
        this.toastService.show(`Đã chuyển câu hỏi #${q.id} về chờ duyệt`, 'info');
      },
      error: (err: HttpErrorResponse) => {
        this.toastService.show(err?.error?.message || 'Không thể cập nhật trạng thái', 'error');
      }
    });
  }

  toggleReferenceTemplate(q: QuestionItem): void {
    const nextReference = !q.is_reference;
    this.aiService.updateQuestion(q.id, { is_reference: nextReference }).subscribe({
      next: (res) => {
        const updated = res.data;
        this.questions.update((prev) =>
          prev.map((item) => (item.id === q.id ? { ...item, is_reference: updated?.is_reference ?? nextReference } : item))
        );
        this.toastService.show(
          nextReference ? `Đã gắn #${q.id} làm Template chuẩn Lớp 1` : `Đã gỡ Template chuẩn khỏi #${q.id}`,
          'success'
        );
      },
      error: (err: HttpErrorResponse) => {
        this.toastService.show(err?.error?.message || 'Không thể cập nhật trạng thái Template', 'error');
      }
    });
  }

  toggleAccessTier(q: QuestionItem): void {
    const nextTier = q.access_tier === 'PRO' ? 'FREE' : 'PRO';
    this.aiService.updateQuestion(q.id, { access_tier: nextTier }).subscribe({
      next: (res) => {
        const updated = res.data;
        this.questions.update((prev) =>
          prev.map((item) => (item.id === q.id ? { ...item, access_tier: updated?.access_tier ?? nextTier } : item))
        );
        this.toastService.show(`Đã chuyển câu #${q.id} sang gói ${nextTier}`, 'success');
      },
      error: (err: HttpErrorResponse) => {
        this.toastService.show(err?.error?.message || 'Không thể cập nhật gói truy cập', 'error');
      }
    });
  }

  deleteQuestion(id: number): void {
    if (confirm('Bạn có chắc chắn muốn xoá câu hỏi này khỏi ngân hàng?')) {
      this.aiService.deleteQuestion(id).subscribe({
        next: () => {
          this.questions.update((prev) => prev.filter((item) => item.id !== id));
          this.toastService.show(`Đã xoá câu hỏi #${id}`, 'success');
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
