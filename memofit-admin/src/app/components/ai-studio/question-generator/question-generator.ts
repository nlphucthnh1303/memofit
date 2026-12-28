import { ChangeDetectionStrategy, Component, OnInit, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { ErrorStateComponent } from '../../../shared/components/error-state/error-state.component';
import { FormFieldComponent } from '../../../shared/components/form-field/form-field.component';
import { AiService, QuestionItem } from '../../../services/ai.service';
import { ToeicAdminService } from '../../../services/toeic-admin.service';
import { CollectionsService } from '../../../services/collections.service';
import { VocabulariesService } from '../../../services/vocabularies.service';
import { CatalogOptionsService, GeneratorLimits, readApiError } from '../../../services/catalog-options.service';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { Collections } from '../../../models/collections.model';
import { Vocabularies } from '../../../models/vocabularies.model';
import { LabelPipe } from '../../../shared/pipes/label.pipe';
import { TabItem, UI_KIT } from '../../../shared/ui';

type GeneratorMode = 'ISOMORPHIC' | 'VOCABULARY';

interface DraftQuestion {
  question: QuestionItem;
  kept: boolean;
}

@Component({
  selector: 'app-ai-question-generator',
  standalone: true,
  imports: [
    FormsModule,
    ReactiveFormsModule,
    RouterLink,
    PageHeaderComponent,
    ErrorStateComponent,
    FormFieldComponent,
    LabelPipe,
    ...UI_KIT
  ],
  templateUrl: './question-generator.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AiQuestionGeneratorComponent implements OnInit {
  private readonly aiService = inject(AiService);
  private readonly toeicAdminService = inject(ToeicAdminService);
  private readonly collectionsService = inject(CollectionsService);
  private readonly vocabulariesService = inject(VocabulariesService);
  private readonly catalogOptions = inject(CatalogOptionsService);
  private readonly toastService = inject(ToastService);
  private readonly fb = inject(FormBuilder);
  private readonly platformId = inject(PLATFORM_ID);

  readonly mode = signal<string>('ISOMORPHIC');
  readonly skills = signal<string[]>([]);
  readonly questionTypes = signal<string[]>([]);
  readonly limits = signal<GeneratorLimits | null>(null);
  readonly templateSkill = signal('ALL');
  readonly templates = signal<QuestionItem[]>([]);
  readonly templatesError = signal<string | null>(null);
  readonly collections = signal<Collections[]>([]);
  readonly vocabularies = signal<Vocabularies[]>([]);
  readonly isLoadingVocabularies = signal(false);
  readonly selectedVocabularyIds = signal<number[]>([]);
  readonly selectedTemplateId = signal<number | null>(null);

  readonly drafts = signal<DraftQuestion[]>([]);
  readonly draftSource = signal<GeneratorMode | null>(null);
  readonly lastTemplateUsed = signal<QuestionItem | null>(null);
  readonly isGenerating = signal(false);
  readonly isSaving = signal(false);
  readonly successMessage = signal<string | null>(null);
  readonly errorMessage = signal<string | null>(null);

  readonly isoForm: FormGroup = this.fb.group({
    template_id: [null, Validators.required],
    collection_id: [null],
    count: [null, [Validators.required, Validators.min(1)]]
  });

  readonly genForm: FormGroup = this.fb.group({
    collection_id: [null, Validators.required],
    question_type: [null, Validators.required]
  });

  readonly modeTabs = computed<TabItem[]>(() => [
    { id: 'ISOMORPHIC', label: 'Sinh đồng dạng từ Template chuẩn', count: this.templates().length },
    { id: 'VOCABULARY', label: 'Sinh theo bộ từ vựng' }
  ]);

  readonly selectedTemplate = computed(
    () => this.templates().find((template) => template.id === this.selectedTemplateId()) ?? null
  );
  readonly keptDrafts = computed(() => this.drafts().filter((draft) => draft.kept));
  readonly vocabularyMax = computed(() => this.limits()?.vocabularyMax ?? this.vocabularies().length);
  readonly allVocabulariesSelected = computed(() => {
    const selectable = this.vocabularies().slice(0, this.vocabularyMax());
    return selectable.length > 0 && selectable.every((vocab) => vocab.id !== undefined && this.selectedVocabularyIds().includes(vocab.id));
  });

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.isoForm.get('template_id')?.valueChanges.subscribe((value) => this.onTemplateChange(value));
    this.genForm.get('collection_id')?.valueChanges.subscribe((value) => this.onCollectionChange(value));
    this.catalogOptions.load().subscribe({
      next: (options) => {
        this.skills.set(options.skills);
        this.questionTypes.set(options.generatorQuestionTypes);
        this.limits.set(options.generatorLimits);
        this.isoForm.get('count')?.setValidators([
          Validators.required,
          Validators.min(1),
          Validators.max(options.generatorLimits.isomorphicMax)
        ]);
        this.isoForm.patchValue({ count: options.generatorLimits.isomorphicDefault });
        if (options.generatorQuestionTypes.length > 0) {
          this.genForm.patchValue({ question_type: options.generatorQuestionTypes[0] });
        }
      },
      error: () => this.toastService.show('Không thể tải cấu hình công cụ sinh câu hỏi', 'error')
    });
    this.loadTemplates();
    this.loadCollections();
  }

  onModeChange(next: string): void {
    this.mode.set(next);
    this.errorMessage.set(null);
    this.successMessage.set(null);
  }

  onTemplateSkillChange(value: unknown): void {
    this.templateSkill.set(String(value));
    this.isoForm.patchValue({ template_id: null });
    this.loadTemplates();
  }

  loadTemplates(): void {
    this.templatesError.set(null);
    const skill = this.templateSkill();
    this.toeicAdminService.getReferenceTemplates(skill === 'ALL' ? undefined : { skill }).subscribe({
      next: (res) => {
        const list = res.data || [];
        this.templates.set(list);
        if (list.length > 0 && !list.some((template) => template.id === this.selectedTemplateId())) {
          this.isoForm.patchValue({ template_id: list[0].id });
        }
      },
      error: (err) => this.templatesError.set(readApiError(err, 'Không thể tải danh sách Template chuẩn'))
    });
  }

  loadCollections(): void {
    this.collectionsService.getCollections().subscribe({
      next: (res) => {
        const data = res.data || [];
        this.collections.set(data);
        if (data.length > 0 && data[0].id !== undefined) {
          this.genForm.patchValue({ collection_id: data[0].id });
        }
      },
      error: (err) => this.toastService.show(readApiError(err, 'Không thể tải danh sách bộ từ vựng'), 'error')
    });
  }

  private onTemplateChange(value: unknown): void {
    const id = value === null || value === undefined ? null : Number(value);
    this.selectedTemplateId.set(id);
    const template = this.templates().find((item) => item.id === id);
    this.isoForm.patchValue({ collection_id: template?.collection_id ?? null }, { emitEvent: false });
  }

  private onCollectionChange(value: unknown): void {
    const collectionId = Number(value);
    this.vocabularies.set([]);
    this.selectedVocabularyIds.set([]);
    if (!collectionId) return;
    this.isLoadingVocabularies.set(true);
    this.vocabulariesService.getVocabulariesByCollectionId(collectionId).subscribe({
      next: (res) => {
        this.vocabularies.set(res.data || []);
        this.isLoadingVocabularies.set(false);
      },
      error: (err) => {
        this.isLoadingVocabularies.set(false);
        this.toastService.show(readApiError(err, 'Không thể tải danh sách từ vựng'), 'error');
      }
    });
  }

  isVocabularySelected(id: number | undefined): boolean {
    return id !== undefined && this.selectedVocabularyIds().includes(id);
  }

  toggleVocabulary(id: number | undefined, checked: boolean): void {
    if (id === undefined) return;
    this.selectedVocabularyIds.update((ids) => {
      if (!checked) return ids.filter((item) => item !== id);
      if (ids.includes(id) || ids.length >= this.vocabularyMax()) return ids;
      return [...ids, id];
    });
  }

  toggleAllVocabularies(checked: boolean): void {
    if (!checked) {
      this.selectedVocabularyIds.set([]);
      return;
    }
    const ids = this.vocabularies()
      .slice(0, this.vocabularyMax())
      .map((vocab) => vocab.id)
      .filter((id): id is number => id !== undefined);
    this.selectedVocabularyIds.set(ids);
  }

  onGenerate(): void {
    if (this.mode() === 'ISOMORPHIC') {
      this.generateIsomorphic();
    } else {
      this.generateFromVocabulary();
    }
  }

  private generateIsomorphic(): void {
    if (this.isoForm.invalid) {
      this.isoForm.markAllAsTouched();
      return;
    }
    const value = this.isoForm.getRawValue();
    const template = this.selectedTemplate();
    this.startGenerating('ISOMORPHIC', template);
    this.toeicAdminService
      .generateIsomorphicDrafts(Number(value.template_id), {
        count: Number(value.count),
        collectionId: value.collection_id ? Number(value.collection_id) : undefined,
        autoSaveDraft: false
      })
      .subscribe({
        next: (res) => this.finishGenerating(res.data || []),
        error: (err) => this.failGenerating(err, 'Gemini không sinh được câu hỏi đồng dạng')
      });
  }

  private generateFromVocabulary(): void {
    if (this.genForm.invalid || this.selectedVocabularyIds().length === 0) {
      this.genForm.markAllAsTouched();
      return;
    }
    this.startGenerating('VOCABULARY', null);
    this.aiService
      .generateQuestions({
        vocabularyIds: this.selectedVocabularyIds(),
        questionType: this.genForm.getRawValue().question_type,
        autoSave: false
      })
      .subscribe({
        next: (res) => this.finishGenerating(res.data || []),
        error: (err) => this.failGenerating(err, 'Gemini không sinh được câu hỏi')
      });
  }

  private startGenerating(source: GeneratorMode, template: QuestionItem | null): void {
    this.isGenerating.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);
    this.draftSource.set(source);
    this.lastTemplateUsed.set(template);
  }

  private finishGenerating(questions: QuestionItem[]): void {
    this.drafts.set(questions.map((question) => ({ question, kept: true })));
    this.isGenerating.set(false);
  }

  private failGenerating(err: unknown, fallback: string): void {
    this.errorMessage.set(readApiError(err, fallback));
    this.isGenerating.set(false);
  }

  setDraftKept(index: number, kept: boolean): void {
    this.drafts.update((list) => list.map((draft, i) => (i === index ? { ...draft, kept } : draft)));
  }

  discardAll(): void {
    this.drafts.set([]);
    this.draftSource.set(null);
  }

  saveKeptDrafts(): void {
    const kept = this.keptDrafts().map((draft) => draft.question);
    if (kept.length === 0) return;
    const template = this.lastTemplateUsed();
    const isIsomorphic = this.draftSource() === 'ISOMORPHIC' && template !== null;
    const isoCollection = this.isoForm.getRawValue().collection_id;
    const genValue = this.genForm.getRawValue();

    const requests = kept.map((item) =>
      this.aiService.createQuestion(
        isIsomorphic
          ? {
              collection_id: isoCollection ? Number(isoCollection) : template.collection_id ?? null,
              passage_id: template.passage_id ?? null,
              skill: template.skill,
              toeic_part: template.toeic_part ?? null,
              cefr_level: template.cefr_level,
              grammar_point: item.grammar_point || template.grammar_point || null,
              vocabulary_tags: item.vocabulary_tags || null,
              question_type: template.question_type,
              question_text: item.question_text,
              options: Array.isArray(item.options) && item.options.length >= 2 ? item.options : undefined,
              correct_answer: item.correct_answer,
              wrong_answers: item.wrong_answers || [],
              explanation: item.explanation || null,
              access_tier: template.access_tier,
              is_reference: false,
              template_id: template.id,
              is_ai_generated: true,
              is_approved: false
            }
          : {
              vocabulary_id: item.vocabulary_id,
              collection_id: genValue.collection_id ? Number(genValue.collection_id) : null,
              question_type: item.question_type || genValue.question_type,
              question_text: item.question_text,
              options: Array.isArray(item.options) && item.options.length >= 2 ? item.options : undefined,
              correct_answer: item.correct_answer,
              wrong_answers: item.wrong_answers || [],
              explanation: item.explanation || null,
              is_ai_generated: true,
              is_approved: false
            }
      )
    );

    this.isSaving.set(true);
    forkJoin(requests).subscribe({
      next: () => {
        this.isSaving.set(false);
        this.successMessage.set(`Đã lưu ${kept.length} câu hỏi vào ngân hàng ở trạng thái chờ duyệt.`);
        this.discardAll();
        if (isIsomorphic) this.loadTemplates();
      },
      error: (err) => {
        this.isSaving.set(false);
        this.toastService.show(readApiError(err, 'Không thể lưu câu hỏi vào ngân hàng'), 'error');
      }
    });
  }
}
