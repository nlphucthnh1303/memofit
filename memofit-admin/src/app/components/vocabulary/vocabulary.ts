import { Component, ChangeDetectionStrategy, signal, computed, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { DecimalPipe, isPlatformBrowser } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { finalize } from 'rxjs';
import { ToastService } from '../../shared/ui/toast/toast.service';
import { DialogService } from '../../shared/ui/dialog/dialog.service';
import { ConfirmDialogComponent } from '../../shared/ui/dialog/confirm-dialog.component';
import { VocabulariesService } from '../../services/vocabularies.service';
import { CollectionsService } from '../../services/collections.service';
import { ContentOptionsService } from '../../services/content-options.service';
import { Vocabularies } from '../../models/vocabularies.model';
import { Collections } from '../../models/collections.model';
import { VocabularyImportRow } from '../../models/vocabulary-import.model';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { ErrorStateComponent } from '../../shared/components/error-state/error-state.component';
import { FormFieldComponent } from '../../shared/components/form-field/form-field.component';
import { ContentPagerComponent } from '../../shared/components/content-pager/content-pager.component';
import { SelectOption, UI_KIT } from '../../shared/ui';
import { withAllOption } from '../../shared/content-select-options';
import { environment } from '../../environments/environment';

type ImportStep = 'UPLOAD' | 'REVIEW';

@Component({
  selector: 'app-vocabulary',
  standalone: true,
  imports: [
    DecimalPipe,
    FormsModule,
    ReactiveFormsModule,
    RouterLink,
    MatIconModule,
    PageHeaderComponent,
    ErrorStateComponent,
    FormFieldComponent,
    ContentPagerComponent,
    ...UI_KIT
  ],
  templateUrl: './vocabulary.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class Vocabulary implements OnInit {
  private fb = inject(FormBuilder);
  private toastService = inject(ToastService);
  private dialogService = inject(DialogService);
  private vocabulariesService = inject(VocabulariesService);
  private collectionsService = inject(CollectionsService);
  private contentOptions = inject(ContentOptionsService);
  private route = inject(ActivatedRoute);
  private platformId = inject(PLATFORM_ID);

  readonly options = this.contentOptions.options;
  readonly apiOrigin = environment.apiUrl.replace(/\/api(?:\/v1)?\/?$/, '');

  wordsList = signal<Vocabularies[]>([]);
  collectionsList = signal<Collections[]>([]);
  currentCollection = signal<Collections | null>(null);
  currentCollectionId = signal<number | null>(null);
  errorMessage = signal<string | null>(null);
  isLoading = signal<boolean>(false);
  isSaving = signal<boolean>(false);

  searchKeyword = signal<string>('');
  posFilter = signal<string>('');
  currentPage = signal<number>(1);
  itemsPerPage = signal<number>(0);

  showVocabularyModal = signal<boolean>(false);
  isEditMode = signal<boolean>(false);
  currentVocabularyId = signal<number | null>(null);
  vocabularyForm!: FormGroup;

  showImportModal = signal<boolean>(false);
  importStep = signal<ImportStep>('UPLOAD');
  isPreviewing = signal<boolean>(false);
  isImporting = signal<boolean>(false);
  previewData = signal<VocabularyImportRow[]>([]);
  selectedFile = signal<File | null>(null);
  onlyShowErrors = signal<boolean>(false);

  readonly currentCollectionTitle = computed(() => {
    const collection = this.currentCollection();
    if (collection?.title) return collection.title;
    const match = this.collectionsList().find((item) => item.id === this.currentCollectionId());
    return match?.title ?? '';
  });

  readonly usedPartsOfSpeech = computed(() => {
    const seen = new Set<string>();
    for (const item of this.wordsList()) {
      if (item.pos) seen.add(item.pos);
    }
    return [...seen].sort((a, b) => a.localeCompare(b));
  });

  readonly posOptions = computed<SelectOption[]>(() => this.options()?.partsOfSpeech ?? []);
  readonly posFilterOptions = computed(() =>
    withAllOption('Tất cả loại từ', this.usedPartsOfSpeech().map((pos) => ({ value: pos, label: this.posLabel(pos) })))
  );
  readonly collectionOptions = computed<SelectOption[]>(() =>
    this.collectionsList().map((item) => ({ value: item.id, label: item.title ?? '' }))
  );

  readonly vocabularies = computed(() => {
    const query = this.searchKeyword().trim().toLowerCase();
    const pos = this.posFilter();
    return this.wordsList().filter((item) => {
      if (pos && item.pos !== pos) return false;
      if (!query) return true;
      return !!(item.word?.toLowerCase().includes(query) || item.meaning?.toLowerCase().includes(query));
    });
  });

  readonly paginatedWords = computed(() => {
    const size = this.itemsPerPage() || this.vocabularies().length;
    const start = (this.currentPage() - 1) * size;
    return this.vocabularies().slice(start, start + size);
  });

  readonly withImageCount = computed(() => this.wordsList().filter((item) => !!item.image_url).length);
  readonly withExampleCount = computed(() => this.wordsList().filter((item) => !!item.example_sentence).length);

  readonly filteredPreviewData = computed(() =>
    this.onlyShowErrors() ? this.previewData().filter((row) => !row.isValid) : this.previewData()
  );

  readonly stats = computed(() => {
    const data = this.previewData();
    const valid = data.filter((row) => row.isValid).length;
    return { total: data.length, valid, invalid: data.length - valid };
  });

  ngOnInit(): void {
    this.initForm();
    if (!isPlatformBrowser(this.platformId)) return;
    this.contentOptions.load((options) => this.itemsPerPage.set(options.defaults.pageSize));
    this.route.paramMap.subscribe((params) => {
      const id = Number(params.get('id'));
      if (id) {
        this.currentCollectionId.set(id);
        this.getVocabularies(id);
        this.getCollectionInfo(id);
      }
    });
    this.getCollectionsList();
  }

  private initForm(): void {
    this.vocabularyForm = this.fb.group({
      word: ['', [Validators.required, Validators.minLength(2)]],
      ipa: [''],
      pos: [''],
      collection_id: [null, [Validators.required]],
      image_url: [''],
      audio_url: [''],
      collocationsText: [''],
      meaning: ['', [Validators.required, Validators.minLength(2)]],
      example_sentence: [''],
      example_meaning: ['']
    });
  }

  resolveAssetUrl(path?: string | null): string | null {
    if (!path) return null;
    if (path.startsWith('http://') || path.startsWith('https://')) return path;
    return `${this.apiOrigin}${path}`;
  }

  posLabel(value?: string | null): string {
    if (!value) return '';
    const key = this.normalizePos(value);
    return this.options()?.partsOfSpeech.find((item) => item.value === key)?.label ?? value;
  }

  isFieldInvalid(fieldName: string): boolean {
    const control = this.vocabularyForm.get(fieldName);
    return !!(control && control.touched && control.invalid);
  }

  hasFieldError(row: VocabularyImportRow, fieldName: string): boolean {
    return !row.isValid && (row.errors?.some((message) => message.includes(fieldName)) ?? false);
  }

  formatCollocations(value?: string[] | string | null): string {
    if (!value) return '';
    return Array.isArray(value) ? value.join(', ') : String(value);
  }

  setSearch(term: string): void {
    this.searchKeyword.set(term || '');
    this.currentPage.set(1);
  }

  setPosFilter(pos: string): void {
    this.posFilter.set(pos);
    this.currentPage.set(1);
  }

  setPageSize(size: number): void {
    this.itemsPerPage.set(size);
    this.currentPage.set(1);
  }

  getCollectionsList(): void {
    this.collectionsService.getCollections().subscribe({
      next: (res) => this.collectionsList.set(res.data || []),
      error: (err) => this.toastService.show(this.readError(err, 'Không thể tải danh sách bộ sưu tập'), 'error')
    });
  }

  getCollectionInfo(collectionId: number): void {
    this.collectionsService.getCollection(collectionId).subscribe({
      next: (res) => {
        if (res?.data) this.currentCollection.set(res.data);
      },
      error: (err: HttpErrorResponse) => this.toastService.show(this.readError(err, 'Không thể tải thông tin bộ sưu tập'), 'error')
    });
  }

  onRetry(): void {
    const collectionId = this.currentCollectionId();
    if (collectionId) {
      this.getVocabularies(collectionId);
      this.getCollectionInfo(collectionId);
    }
  }

  getVocabularies(collectionId: number): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);
    this.vocabulariesService.getVocabulariesDetailByCollectionId(collectionId).subscribe({
      next: (res) => {
        this.wordsList.set(res.data || []);
        this.currentPage.set(1);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.isLoading.set(false);
        this.errorMessage.set(this.readError(err, 'Không thể tải danh sách từ vựng'));
      }
    });
  }

  openImportModal(): void {
    this.resetImport();
    this.showImportModal.set(true);
  }

  closeImportModal(): void {
    this.showImportModal.set(false);
    this.resetImport();
  }

  resetImport(): void {
    this.importStep.set('UPLOAD');
    this.previewData.set([]);
    this.selectedFile.set(null);
    this.onlyShowErrors.set(false);
  }

  downloadTemplate(): void {
    this.vocabulariesService.downloadImportTemplate().subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = 'vocabulary_template.xlsx';
        anchor.click();
        window.URL.revokeObjectURL(url);
      },
      error: () => this.toastService.show('Không thể tải file mẫu', 'error')
    });
  }

  onImportFilePicked(files: File[]): void {
    const file = files[0];
    if (!file) return;
    this.selectedFile.set(file);
    this.isPreviewing.set(true);
    this.vocabulariesService
      .previewImportTemplate(file)
      .pipe(finalize(() => this.isPreviewing.set(false)))
      .subscribe({
        next: (res) => {
          this.previewData.set(res.data || []);
          this.importStep.set('REVIEW');
        },
        error: (err) => this.toastService.show(this.readError(err, 'Không thể kiểm tra file'), 'error')
      });
  }

  removePreviewRow(target: VocabularyImportRow): void {
    this.previewData.update((rows) => rows.filter((row) => row !== target));
  }

  confirmImport(): void {
    const validData = this.previewData()
      .filter((row) => row.isValid)
      .map((row) => row.data);

    if (validData.length === 0) {
      this.toastService.show('Không có dòng hợp lệ để nhập', 'warning');
      return;
    }

    const user = this.getUserLogin();
    if (!user) {
      this.toastService.show('Vui lòng đăng nhập', 'error');
      return;
    }

    this.isImporting.set(true);
    this.vocabulariesService
      .confirmImportTemplate(this.currentCollectionId()!, user.user.id, validData)
      .pipe(finalize(() => this.isImporting.set(false)))
      .subscribe({
        next: (res) => {
          this.toastService.show(res.message || 'Đã nhập từ vựng', 'success');
          this.closeImportModal();
          this.getVocabularies(this.currentCollectionId()!);
        },
        error: (err) => this.toastService.show(this.readError(err, 'Không thể nhập dữ liệu'), 'error')
      });
  }

  openVocabularyModal(): void {
    this.isEditMode.set(false);
    this.currentVocabularyId.set(null);
    this.vocabularyForm.reset({
      word: '',
      ipa: '',
      pos: this.options()?.defaults.vocabulary.pos ?? '',
      collection_id: this.currentCollectionId(),
      image_url: '',
      audio_url: '',
      collocationsText: '',
      meaning: '',
      example_sentence: '',
      example_meaning: ''
    });
    this.showVocabularyModal.set(true);
  }

  closeVocabularyModal(): void {
    this.showVocabularyModal.set(false);
  }

  onEditWord(vocabulary: Vocabularies): void {
    this.isEditMode.set(true);
    this.currentVocabularyId.set(vocabulary.id!);
    const collocations = Array.isArray(vocabulary.collocations)
      ? vocabulary.collocations.join(', ')
      : '';
    this.vocabularyForm.reset({
      word: vocabulary.word,
      ipa: vocabulary.ipa,
      pos: this.normalizePos(vocabulary.pos),
      collection_id: vocabulary.collection_id,
      image_url: vocabulary.image_url || '',
      audio_url: vocabulary.audio_url || '',
      collocationsText: collocations,
      meaning: vocabulary.meaning,
      example_sentence: vocabulary.example_sentence || '',
      example_meaning: vocabulary.example_meaning || ''
    });
    this.showVocabularyModal.set(true);
  }

  playAudioPreview(): void {
    const rawUrl = String(this.vocabularyForm.get('audio_url')?.value || '').trim();
    const resolved = this.resolveAssetUrl(rawUrl);
    if (!resolved) {
      this.toastService.show('Chưa có đường dẫn audio để nghe thử', 'warning');
      return;
    }
    const audio = new Audio(resolved);
    audio.play().catch(() => this.toastService.show('Không thể phát file audio này', 'error'));
  }

  onDeleteWord(vocabulary: Vocabularies): void {
    const dialogRef = this.dialogService.open(ConfirmDialogComponent, {
      width: '450px',
      data: {
        title: 'Xóa từ vựng',
        message: `Từ "${vocabulary.word}" sẽ bị xóa khỏi bộ sưu tập. Không thể hoàn tác.`,
        type: 'error',
        confirmText: 'Xóa'
      }
    });

    dialogRef.afterClosed$.subscribe((result) => {
      if (!result) return;
      this.vocabulariesService.deleteVocabulary(vocabulary.id!).subscribe({
        next: () => {
          this.toastService.show('Đã xóa từ vựng', 'success');
          if (this.currentCollectionId()) this.getVocabularies(this.currentCollectionId()!);
        },
        error: (err) => this.toastService.show(this.readError(err, 'Không thể xóa từ vựng'), 'error')
      });
    });
  }

  onSubmitVocabularyForm(): void {
    if (this.vocabularyForm.invalid) {
      this.vocabularyForm.markAllAsTouched();
      return;
    }

    if (!this.getUserLogin()) {
      this.toastService.show('Vui lòng đăng nhập để thực hiện', 'error');
      return;
    }

    const value = this.vocabularyForm.getRawValue();
    const collocations = String(value.collocationsText || '')
      .split(',')
      .map((item: string) => item.trim())
      .filter(Boolean);
    const payload: Vocabularies = {
      id: this.isEditMode() ? this.currentVocabularyId() || undefined : undefined,
      collection_id: Number(value.collection_id),
      word: value.word,
      pos: value.pos || undefined,
      ipa: value.ipa || '',
      image_url: value.image_url || null,
      audio_url: value.audio_url || null,
      collocations: collocations.length > 0 ? collocations : null,
      meaning: value.meaning,
      example_sentence: value.example_sentence || '',
      example_meaning: value.example_meaning || undefined,
      created_at: undefined,
      is_delete: undefined
    };

    const request$ = this.isEditMode()
      ? this.vocabulariesService.updateVocabulary(payload.id!, payload)
      : this.vocabulariesService.createVocabulary(payload);

    this.isSaving.set(true);
    request$.pipe(finalize(() => this.isSaving.set(false))).subscribe({
      next: (res) => {
        this.toastService.show(res?.message || (this.isEditMode() ? 'Đã cập nhật từ vựng' : 'Đã thêm từ vựng'), 'success');
        this.closeVocabularyModal();
        this.getVocabularies(this.currentCollectionId()!);
      },
      error: (err) => this.toastService.show(this.readError(err, 'Không thể lưu từ vựng'), 'error')
    });
  }

  private normalizePos(value?: string | null): string {
    if (!value) return '';
    const known = this.options()?.partsOfSpeech ?? [];
    const lower = value.trim().toLowerCase();
    if (known.some((item) => item.value === lower)) return lower;
    const singular = lower.replace(/s$/, '');
    if (known.some((item) => item.value === singular)) return singular;
    return value;
  }

  private getUserLogin() {
    if (!isPlatformBrowser(this.platformId)) return null;
    const storageType = localStorage.getItem('storage_type');
    const storage = storageType === 'session' ? sessionStorage : localStorage;
    const userLoginStr = storage.getItem('user_login');
    if (userLoginStr) {
      try {
        return JSON.parse(userLoginStr);
      } catch {
        return null;
      }
    }
    return null;
  }

  private readError(err: { error?: { error?: { message?: string }; message?: string } } | null, fallback: string): string {
    return err?.error?.error?.message || err?.error?.message || fallback;
  }
}
