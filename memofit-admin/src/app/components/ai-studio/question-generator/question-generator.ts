import { Component, OnInit, signal, PLATFORM_ID, inject, computed } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { forkJoin } from 'rxjs';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { AiService, QuestionItem } from '../../../services/ai.service';
import { ToeicAdminService } from '../../../services/toeic-admin.service';
import { CollectionsService } from '../../../services/collections.service';
import { VocabulariesService } from '../../../services/vocabularies.service';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { ErrorStateComponent } from '../../../shared/components/error-state/error-state.component';
import { Collections } from '../../../models/collections.model';
import { Vocabularies } from '../../../models/vocabularies.model';
import { MatIconModule } from '@angular/material/icon';

type GeneratorMode = 'ISOMORPHIC' | 'VOCABULARY';

@Component({
  selector: 'app-ai-question-generator',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    PageHeaderComponent,
    ErrorStateComponent,
    MatIconModule
  ],
  templateUrl: './question-generator.html'
})
export class AiQuestionGeneratorComponent implements OnInit {
  private aiService = inject(AiService);
  private toeicAdminService = inject(ToeicAdminService);
  private collectionsService = inject(CollectionsService);
  private vocabulariesService = inject(VocabulariesService);
  private toastService = inject(ToastService);
  private fb = inject(FormBuilder);
  private platformId = inject(PLATFORM_ID);

  mode = signal<GeneratorMode>('ISOMORPHIC');
  templates = signal<QuestionItem[]>([]);
  collections = signal<Collections[]>([]);
  vocabularies = signal<Vocabularies[]>([]);
  generatedQuestions = signal<QuestionItem[]>([]);
  lastTemplateUsed = signal<QuestionItem | null>(null);
  isGenerating = signal<boolean>(false);
  isSaving = signal<boolean>(false);
  successMessage = signal<string | null>(null);
  errorMessage = signal<string | null>(null);

  isoForm: FormGroup = this.fb.group({
    template_id: [null, Validators.required],
    collection_id: [null],
    count: [3, [Validators.required, Validators.min(1), Validators.max(10)]]
  });

  genForm: FormGroup = this.fb.group({
    collection_id: [null, Validators.required],
    question_type: ['MULTIPLE_CHOICE', Validators.required],
    count: [5, [Validators.required, Validators.min(1), Validators.max(20)]]
  });

  readonly questionTypes = [
    { id: 'MULTIPLE_CHOICE', label: 'Trắc nghiệm 4 lựa chọn' },
    { id: 'CLOZE_TEST', label: 'Điền từ vào chỗ trống' }
  ];

  selectedTemplate = computed(() => {
    const id = Number(this.isoForm.get('template_id')?.value);
    return this.templates().find((t) => t.id === id) || null;
  });

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadTemplates();
      this.loadCollections();
    }
  }

  setMode(nextMode: GeneratorMode): void {
    this.mode.set(nextMode);
    this.generatedQuestions.set([]);
    this.successMessage.set(null);
    this.errorMessage.set(null);
  }

  loadTemplates(): void {
    this.toeicAdminService.getReferenceTemplates().subscribe({
      next: (res) => {
        const list = res.data || [];
        this.templates.set(list);
        if (list.length > 0 && !this.isoForm.get('template_id')?.value) {
          this.isoForm.patchValue({
            template_id: list[0].id,
            collection_id: list[0].collection_id ?? null
          });
        }
      },
      error: (err) => {
        this.toastService.show(err?.error?.message || 'Không thể tải danh sách Template chuẩn', 'error');
      }
    });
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

  onTemplateSelectChange(templateIdValue: string | number): void {
    const template = this.templates().find((t) => t.id === Number(templateIdValue));
    if (template?.collection_id) {
      this.isoForm.patchValue({ collection_id: template.collection_id });
    }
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
    if (this.mode() === 'ISOMORPHIC') {
      this.onGenerateIsomorphic();
      return;
    }
    this.onGenerateFromVocab();
  }

  onGenerateIsomorphic(): void {
    if (this.isoForm.invalid) return;
    const templateId = Number(this.isoForm.value.template_id);
    const collectionId = this.isoForm.value.collection_id ? Number(this.isoForm.value.collection_id) : undefined;
    const count = Number(this.isoForm.value.count || 3);
    const tpl = this.templates().find((t) => t.id === templateId) || null;

    this.isGenerating.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);
    this.lastTemplateUsed.set(tpl);

    this.toeicAdminService
      .generateIsomorphicDrafts(templateId, {
        count,
        collectionId,
        autoSaveDraft: false
      })
      .subscribe({
        next: (res) => {
          this.generatedQuestions.set(res.data || []);
          this.isGenerating.set(false);
        },
        error: (err) => {
          this.errorMessage.set(err?.error?.error?.message || err?.error?.message || 'Gemini AI không sinh được câu hỏi đồng dạng');
          this.isGenerating.set(false);
        }
      });
  }

  onGenerateFromVocab(): void {
    if (this.genForm.invalid) return;

    const vocabs = this.vocabularies();
    if (vocabs.length === 0) {
      this.toastService.show('Bộ sưu tập này chưa có từ vựng nào.', 'error');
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
    this.lastTemplateUsed.set(null);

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

    if (this.mode() === 'ISOMORPHIC') {
      this.saveIsomorphicDrafts(questions);
      return;
    }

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
          this.successMessage.set('Đã lưu toàn bộ câu hỏi vào Ngân Hàng Câu Hỏi ở trạng thái Chờ duyệt.');
          this.generatedQuestions.set([]);
        },
        error: (err) => {
          this.isSaving.set(false);
          this.toastService.show(err?.error?.error?.message || err?.error?.message || 'Không thể lưu câu hỏi vào ngân hàng', 'error');
        }
      });
  }

  private saveIsomorphicDrafts(questions: QuestionItem[]): void {
    const tpl = this.lastTemplateUsed();
    if (!tpl) return;

    const targetCollectionId = this.isoForm.value.collection_id ? Number(this.isoForm.value.collection_id) : tpl.collection_id ?? null;
    this.isSaving.set(true);

    const requests = questions.map((item) =>
      this.aiService.createQuestion({
        collection_id: targetCollectionId,
        passage_id: tpl.passage_id ?? null,
        skill: tpl.skill || 'READING',
        toeic_part: tpl.toeic_part ?? null,
        cefr_level: tpl.cefr_level || 'B1',
        grammar_point: item.grammar_point || tpl.grammar_point || null,
        vocabulary_tags: item.vocabulary_tags || null,
        question_type: tpl.question_type,
        question_text: item.question_text,
        options: Array.isArray(item.options) && item.options.length >= 2 ? item.options : undefined,
        correct_answer: item.correct_answer,
        wrong_answers: item.wrong_answers || [],
        explanation: item.explanation || null,
        access_tier: tpl.access_tier || 'FREE',
        is_reference: false,
        template_id: tpl.id,
        is_ai_generated: true,
        is_approved: false
      })
    );

    forkJoin(requests).subscribe({
      next: () => {
        this.isSaving.set(false);
        this.successMessage.set(`Đã lưu ${questions.length} bản nháp đồng dạng từ Template #${tpl.id} vào Ngân Hàng Câu Hỏi để chờ duyệt.`);
        this.generatedQuestions.set([]);
        this.loadTemplates();
      },
      error: (err) => {
        this.isSaving.set(false);
        this.toastService.show(err?.error?.message || 'Không thể lưu bản nháp đồng dạng', 'error');
      }
    });
  }

  removeQuestion(idx: number): void {
    this.generatedQuestions.update((prev) => prev.filter((_, i) => i !== idx));
  }
}
