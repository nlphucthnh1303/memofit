import { Component, OnInit, signal, PLATFORM_ID, inject } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { AiService, QuestionItem } from '../../../services/ai.service';
import { CollectionsService } from '../../../services/collections.service';
import { VocabulariesService } from '../../../services/vocabularies.service';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { ErrorStateComponent } from '../../../shared/components/error-state/error-state.component';
import { Collections } from '../../../models/collections.model';
import { Vocabularies } from '../../../models/vocabularies.model';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-ai-question-generator',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, PageHeaderComponent, ErrorStateComponent, MatIconModule],
  templateUrl: './question-generator.html'
})
export class AiQuestionGeneratorComponent implements OnInit {
  private aiService = inject(AiService);
  private collectionsService = inject(CollectionsService);
  private vocabulariesService = inject(VocabulariesService);
  private toastService = inject(ToastService);
  private fb = inject(FormBuilder);
  private platformId = inject(PLATFORM_ID);

  collections = signal<Collections[]>([]);
  vocabularies = signal<Vocabularies[]>([]);
  generatedQuestions = signal<QuestionItem[]>([]);
  isGenerating = signal<boolean>(false);
  isSaving = signal<boolean>(false);
  successMessage = signal<string | null>(null);
  errorMessage = signal<string | null>(null);

  genForm: FormGroup = this.fb.group({
    collection_id: [null, Validators.required],
    question_type: ['MULTIPLE_CHOICE', Validators.required],
    count: [5, [Validators.required, Validators.min(1), Validators.max(20)]]
  });

  questionTypes = [
    { id: 'MULTIPLE_CHOICE', label: 'Trắc nghiệm 4 lựa chọn (Multiple Choice)' },
    { id: 'CLOZE_TEST', label: 'Điền từ vào chỗ trống (Cloze Test)' }
  ];

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadCollections();
    }
  }

  loadCollections(): void {
    this.collectionsService.getCollections().subscribe({
      next: (res) => {
        const data = res.data || [];
        this.collections.set(data);
        if (data.length > 0 && data[0].id !== undefined) {
          this.genForm.patchValue({ collection_id: data[0].id });
          this.onCollectionChange(data[0].id);
        }
      },
      error: (err) => {
        this.toastService.show(err?.error?.error?.message || err?.error?.message || 'Không thể tải danh sách bộ sưu tập', 'error');
      }
    });
  }

  onCollectionChange(collectionId: number): void {
    if (!collectionId) return;
    this.vocabulariesService.getVocabulariesByCollectionId(collectionId).subscribe({
      next: (res) => {
        this.vocabularies.set(res.data || []);
      },
      error: (err) => {
        this.toastService.show(err?.error?.error?.message || err?.error?.message || 'Không thể tải danh sách từ vựng', 'error');
      }
    });
  }

  onGenerate(): void {
    if (this.genForm.invalid) return;

    const vocabs = this.vocabularies();
    if (vocabs.length === 0) {
      alert('Bộ sưu tập này chưa có từ vựng nào.');
      return;
    }

    const { question_type, count } = this.genForm.value;
    const selectedVocabIds = vocabs
      .slice(0, count)
      .map((v) => v.id)
      .filter((id): id is number => id !== undefined);

    this.isGenerating.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    this.aiService
      .generateQuestions({
        vocabularyIds: selectedVocabIds,
        questionType: question_type,
        autoSave: false
      })
      .subscribe({
        next: (res) => {
          this.generatedQuestions.set(res.data || []);
          this.isGenerating.set(false);
        },
        error: (err) => {
          this.errorMessage.set(err?.error?.error?.message || err?.error?.message || 'Có lỗi xảy ra khi sinh câu hỏi');
          this.isGenerating.set(false);
        }
      });
  }

  saveAllToBank(): void {
    const questions = this.generatedQuestions();
    if (questions.length === 0) return;

    this.isSaving.set(true);
    const { question_type } = this.genForm.value;
    const ids = questions
      .map((q) => q.vocabulary_id)
      .filter((id): id is number => id !== undefined);

    this.aiService
      .generateQuestions({
        vocabularyIds: ids,
        questionType: question_type,
        autoSave: true
      })
      .subscribe({
        next: () => {
          this.isSaving.set(false);
          this.successMessage.set('Đã lưu thành công toàn bộ câu hỏi vào Ngân Hàng Câu Hỏi (Trạng thái: Chờ duyệt)!');
          this.generatedQuestions.set([]);
        },
        error: (err) => {
          this.isSaving.set(false);
          this.toastService.show(err?.error?.error?.message || err?.error?.message || 'Không thể lưu câu hỏi vào ngân hàng', 'error');
        }
      });
  }

  removeQuestion(idx: number): void {
    this.generatedQuestions.update((prev) => prev.filter((_, i) => i !== idx));
  }
}
