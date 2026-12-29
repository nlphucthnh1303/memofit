import { ChangeDetectionStrategy, Component, OnInit, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { ErrorStateComponent } from '../../../shared/components/error-state/error-state.component';
import { FormFieldComponent } from '../../../shared/components/form-field/form-field.component';
import { AiService } from '../../../services/ai.service';
import { CurriculumService, ReadingPassage } from '../../../services/curriculum.service';
import { CatalogOptionsService, readApiError } from '../../../services/catalog-options.service';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { UI_KIT } from '../../../shared/ui';

interface WordCheck {
  word: string;
  used: boolean;
}

@Component({
  selector: 'app-ai-reading-studio',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, RouterLink, PageHeaderComponent, ErrorStateComponent, FormFieldComponent, ...UI_KIT],
  templateUrl: './reading-studio.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AiReadingStudioComponent implements OnInit {
  private readonly aiService = inject(AiService);
  private readonly curriculumService = inject(CurriculumService);
  private readonly catalogOptions = inject(CatalogOptionsService);
  private readonly toastService = inject(ToastService);
  private readonly fb = inject(FormBuilder);
  private readonly platformId = inject(PLATFORM_ID);

  readonly cefrLevels = signal<string[]>([]);
  readonly isGenerating = signal(false);
  readonly isSaving = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly hasDraft = signal(false);
  readonly requestedWords = signal<string[]>([]);
  readonly draftContent = signal('');
  readonly savedPassages = signal<ReadingPassage[]>([]);
  readonly savedPassagesTotal = signal(0);
  readonly isDiscardModalOpen = signal(false);

  readonly studioForm: FormGroup = this.fb.group({
    topic: ['', [Validators.required, Validators.maxLength(200)]],
    targetBand: [null, Validators.required],
    targetWords: ['']
  });

  readonly draftForm: FormGroup = this.fb.group({
    title: ['', [Validators.required, Validators.maxLength(255)]],
    level: [null, Validators.required],
    audio_url: [''],
    content: ['', Validators.required]
  });

  readonly wordChecks = computed<WordCheck[]>(() => {
    const content = this.draftContent().toLowerCase();
    return this.requestedWords().map((word) => ({ word, used: content.includes(word.toLowerCase()) }));
  });
  readonly usedWordCount = computed(() => this.wordChecks().filter((check) => check.used).length);
  readonly draftWordCount = computed(() => {
    const text = this.draftContent().trim();
    return text ? text.split(/\s+/).length : 0;
  });
  readonly recentPassages = computed(() => this.savedPassages().slice(0, 5));

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.draftForm.get('content')?.valueChanges.subscribe((value) => this.draftContent.set(value || ''));
    this.catalogOptions.load().subscribe({
      next: (options) => this.cefrLevels.set(options.cefrLevels),
      error: () => this.toastService.show('Không thể tải danh sách cấp độ CEFR', 'error')
    });
    this.loadSavedPassages();
  }

  loadSavedPassages(): void {
    this.curriculumService.getReadingPassages({ includeUnapproved: 'true', page: 1, limit: 20 }).subscribe({
      next: (res) => {
        const list = res.data || [];
        this.savedPassages.set(list);
        this.savedPassagesTotal.set(res.meta?.total ?? list.length);
      },
      error: (err) => this.toastService.show(readApiError(err, 'Không thể tải kho bài đọc'), 'error')
    });
  }

  parseWords(raw: string | null): string[] {
    return (raw || '')
      .split(/[,\n]/)
      .map((word) => word.trim())
      .filter((word) => word.length > 0);
  }

  onGenerate(): void {
    if (this.studioForm.invalid) {
      this.studioForm.markAllAsTouched();
      return;
    }
    const value = this.studioForm.getRawValue();
    const words = this.parseWords(value.targetWords);
    this.isGenerating.set(true);
    this.errorMessage.set(null);
    this.aiService.generatePassage({ topic: value.topic.trim(), targetBand: value.targetBand, targetWords: words }).subscribe({
      next: (res) => {
        const passage = res.data;
        this.requestedWords.set(words.length > 0 ? words : passage.target_vocabularies || []);
        this.draftForm.reset({
          title: passage.title,
          level: passage.level || value.targetBand,
          audio_url: '',
          content: passage.content
        });
        this.hasDraft.set(true);
        this.isGenerating.set(false);
      },
      error: (err) => {
        this.errorMessage.set(readApiError(err, 'Không soạn được bài đọc'));
        this.isGenerating.set(false);
      }
    });
  }

  saveDraft(): void {
    if (this.draftForm.invalid) {
      this.draftForm.markAllAsTouched();
      return;
    }
    const raw = this.draftForm.getRawValue();
    this.isSaving.set(true);
    this.curriculumService
      .createReadingPassage({
        title: raw.title.trim(),
        level: raw.level,
        content: raw.content.trim(),
        audio_url: raw.audio_url?.trim() ? raw.audio_url.trim() : undefined,
        is_ai_generated: true,
        is_approved: false
      })
      .subscribe({
        next: () => {
          this.isSaving.set(false);
          this.hasDraft.set(false);
          this.toastService.show('Đã lưu bài đọc ở trạng thái Nháp chờ duyệt', 'success');
          this.loadSavedPassages();
        },
        error: (err) => {
          this.isSaving.set(false);
          this.toastService.show(readApiError(err, 'Không thể lưu bài đọc'), 'error');
        }
      });
  }

  discardDraft(): void {
    this.isDiscardModalOpen.set(false);
    this.hasDraft.set(false);
    this.requestedWords.set([]);
  }
}
