import { Component, ChangeDetectionStrategy, signal, computed, inject, CUSTOM_ELEMENTS_SCHEMA, ChangeDetectorRef, OnInit, PLATFORM_ID } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgxSpinnerModule, NgxSpinnerService } from 'ngx-spinner';
import { ToastService } from '../../shared/ui/toast/toast.service';
import { DialogService } from '../../shared/ui/dialog/dialog.service';
import { ConfirmDialogComponent } from '../../shared/ui/dialog/confirm-dialog.component';
import { VocabulariesService } from '../../services/vocabularies.service';
import { CollectionsService } from '../../services/collections.service';
import { Vocabularies } from '../../models/vocabularies.model';
import { Collections } from '../../models/collections.model';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';
import { DecimalPipe, CommonModule, isPlatformBrowser } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { ErrorStateComponent } from '../../shared/components/error-state/error-state.component';
import { VocabularyImportRow } from '../../models/vocabulary-import.model';

@Component({
  selector: 'app-vocabulary',
  imports: [ReactiveFormsModule, NgxSpinnerModule, DecimalPipe, CommonModule, MatIconModule, PageHeaderComponent, ErrorStateComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './vocabulary.html',
  styleUrl: './vocabulary.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Vocabulary implements OnInit {
  showImportModal = signal<boolean>(false);
  showVocabularyModal = signal<boolean>(false);
  wordsList = signal<Vocabularies[]>([]);
  vocabularies = signal<Vocabularies[]>([]);
  collectionsList = signal<Collections[]>([]);
  currentCollection = signal<Collections | null>(null);
  errorMessage = signal<string | null>(null);
  searchKeyword = signal<string>('');

  currentPage = signal<number>(1);
  itemsPerPage = signal<number>(10);

  currentCollectionTitle = computed(() => {
    const col = this.currentCollection();
    if (col?.title) {
      return col.title;
    }
    const id = this.currentCollectionId();
    if (id) {
      const match = this.collectionsList().find(c => c.id === id);
      if (match?.title) {
        return match.title;
      }
    }
    return 'Từ Vựng';
  });

  totalPages = computed(() => Math.ceil(this.vocabularies().length / this.itemsPerPage()) || 1);

  paginatedWords = computed(() => {
    const start = (this.currentPage() - 1) * this.itemsPerPage();
    const end = start + this.itemsPerPage();
    return this.vocabularies().slice(start, end);
  });

  visiblePages = computed(() => {
    const total = this.totalPages();
    const current = this.currentPage();
    if (total <= 5) {
      return Array.from({ length: total }, (_, i) => i + 1);
    }

    if (current <= 3) {
      return [1, 2, 3, 4, '...', total];
    } else if (current >= total - 2) {
      return [1, '...', total - 3, total - 2, total - 1, total];
    } else {
      return [1, '...', current - 1, current, current + 1, '...', total];
    }
  });

  goToPage(page: number | string): void {
    if (typeof page === 'number' && page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
    }
  }

  nextPage(): void {
    if (this.currentPage() < this.totalPages()) {
      this.currentPage.update(p => p + 1);
    }
  }

  prevPage(): void {
    if (this.currentPage() > 1) {
      this.currentPage.update(p => p - 1);
    }
  }

  isEditMode = signal<boolean>(false);
  currentCollectionId = signal<number | null>(null);
  currentvocabularyId = signal<number | null>(null);

  private cdr = inject(ChangeDetectorRef);
  private fb = inject(FormBuilder);
  private spinner = inject(NgxSpinnerService);
  private toastService = inject(ToastService);
  private dialogService = inject(DialogService);
  private vocabulariesService = inject(VocabulariesService);
  private collectionsService = inject(CollectionsService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);

  vocabularyForm!: FormGroup;
  activeStatusFilter = signal<string>('ALL');

  importStep = signal<1 | 2 | 3>(1);
  previewData = signal<VocabularyImportRow[]>([]);
  selectedFile = signal<File | null>(null);
  onlyShowErrors = signal<boolean>(false);

  filteredPreviewData = computed(() => {
    if (this.onlyShowErrors()) {
      return this.previewData().filter(row => !row.isValid);
    }
    return this.previewData();
  });

  stats = computed(() => {
    const data = this.previewData();
    return {
      total: data.length,
      valid: data.filter(row => row.isValid).length,
      invalid: data.filter(row => !row.isValid).length
    };
  });

  hasFieldError(row: VocabularyImportRow, fieldName: string): boolean {
    return !row.isValid && (row.errors?.some(e => e.includes(fieldName)) ?? false);
  }

  ngOnInit(): void {
    this.initForm();
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        const numericId = +id;
        this.currentCollectionId.set(numericId);
        this.getVocabularies(numericId);
        this.getCollectionInfo(numericId);
      }
    });
    this.getCollectionsList();
  }

  private initForm(): void {
    this.vocabularyForm = this.fb.group({
      word: ['', [Validators.required, Validators.minLength(2)]],
      ipa: [''],
      pos: ['Nouns'],
      collection_id: ['', [Validators.required]],
      image_url: [''],
      meaning: ['', [Validators.required, Validators.minLength(5)]],
      example_sentence: ['']
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const control = this.vocabularyForm.get(fieldName);
    return !!(control && control.touched && control.invalid);
  }

  getCollectionsList(): void {
    this.collectionsService.getCollections().subscribe({
      next: (res) => {
        this.collectionsList.set(res.data || []);
      },
      error: (err) => {
        this.toastService.show(err?.error?.error?.message || err?.error?.message || 'Không thể tải danh sách bộ sưu tập', 'error');
      }
    });
  }

  getCollectionInfo(collectionId: number): void {
    this.collectionsService.getCollection(collectionId).subscribe({
      next: (res) => {
        if (res?.data) {
          this.currentCollection.set(res.data);
          this.cdr.detectChanges();
        }
      },
      error: (err: HttpErrorResponse) => {
        console.error('Lỗi khi tải thông tin bộ sưu tập:', err);
      }
    });
  }

  onRetry(): void {
    const colId = this.currentCollectionId();
    if (colId) {
      this.getVocabularies(colId);
      this.getCollectionInfo(colId);
    }
  }

  onSearchInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    const value = target?.value || '';
    this.searchKeyword.set(value);
    this.searchVocabularies(value);
  }

  searchVocabularies(keysearch: string): void {
    const query = keysearch.trim().toLowerCase();

    if (!query) {
      this.vocabularies.set(this.wordsList());
      this.currentPage.set(1);
      return;
    }
    const filtered = this.wordsList().filter(item =>
      item.word?.toLowerCase().includes(query) ||
      item.meaning?.toLowerCase().includes(query)
    );

    this.vocabularies.set(filtered);
    this.currentPage.set(1);
  }

  getVocabularies(collectionId: number): void {
    this.spinner.show();
    this.errorMessage.set(null);
    this.vocabulariesService.getVocabulariesDetailByCollectionId(collectionId).subscribe({
      next: (res) => {
        this.wordsList.set(res.data || []);
        this.searchVocabularies(this.searchKeyword());
        this.currentPage.set(1);
        this.spinner.hide();
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.spinner.hide();
        this.errorMessage.set(err?.error?.error?.message || err?.error?.message || 'Không thể tải danh sách từ vựng');
        this.cdr.detectChanges();
      }
    });
  }

  goBackToCollections(): void {
    this.router.navigate(['/dashboard/vocabulary']);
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
    this.importStep.set(1);
    this.previewData.set([]);
    this.selectedFile.set(null);
    this.onlyShowErrors.set(false);
  }

  downloadTemplate(): void {
    this.vocabulariesService.downloadImportTemplate().subscribe({
      next: (blob) => {
        if (!isPlatformBrowser(this.platformId)) {
          return;
        }
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'vocabulary_template.xlsx';
        a.click();
        window.URL.revokeObjectURL(url);
      },
      error: () => this.toastService.show('Không thể tải file mẫu', 'error')
    });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) {
      this.selectedFile.set(file);
      this.previewImport(file);
    }
  }

  previewImport(file: File): void {
    this.spinner.show();
    this.vocabulariesService.previewImportTemplate(file).subscribe({
      next: (res) => {
        this.previewData.set(res.data || []);
        this.importStep.set(2);
        this.spinner.hide();
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.spinner.hide();
        this.toastService.show(err?.error?.message || 'Lỗi khi kiểm tra file', 'error');
      }
    });
  }

  removePreviewRow(index: number): void {
    const currentData = [...this.previewData()];
    currentData.splice(index, 1);
    this.previewData.set(currentData);
  }

  toggleErrorFilter(): void {
    this.onlyShowErrors.update(v => !v);
  }

  confirmImport(): void {
    const validData = this.previewData()
      .filter(row => row.isValid)
      .map(row => row.data);

    if (validData.length === 0) {
      this.toastService.show('Không có dữ liệu hợp lệ để nhập', 'warning');
      return;
    }

    const user = this.getUserLogin();
    if (!user) {
      this.toastService.show('Vui lòng đăng nhập', 'error');
      return;
    }

    this.spinner.show();
    this.vocabulariesService.confirmImportTemplate(
      this.currentCollectionId()!,
      user.user.id,
      validData
    ).subscribe({
      next: (res) => {
        this.toastService.show(res.message || 'Nhập dữ liệu thành công', 'success');
        this.spinner.hide();
        this.closeImportModal();
        this.getVocabularies(this.currentCollectionId()!);
      },
      error: (err) => {
        this.spinner.hide();
        this.toastService.show(err?.error?.message || 'Lỗi khi nhập dữ liệu', 'error');
      }
    });
  }

  openVocabularyModal(): void {
    this.isEditMode.set(false);
    this.currentvocabularyId.set(null);
    this.vocabularyForm.reset({
      collection_id: this.currentCollectionId(),
      pos: 'Nouns',
      image_url: ''
    });
    this.showVocabularyModal.set(true);
  }

  closeVocabularyModal(): void {
    this.showVocabularyModal.set(false);
  }

  onEditWord(vocabulary: Vocabularies): void {
    this.isEditMode.set(true);
    this.currentvocabularyId.set(vocabulary.id!);
    this.vocabularyForm.patchValue({
      word: vocabulary.word,
      ipa: vocabulary.ipa,
      pos: vocabulary.pos || 'Nouns',
      collection_id: vocabulary.collection_id,
      image_url: vocabulary.image_url || '',
      meaning: vocabulary.meaning,
      example_sentence: vocabulary.example_sentence
    });
    this.showVocabularyModal.set(true);
  }

  onDeleteWord(id: number): void {
    const dialogRef = this.dialogService.open(ConfirmDialogComponent, {
      width: '450px',
      data: {
        title: 'Xóa Từ Vựng',
        message: 'Bạn có chắc chắn muốn xóa từ vựng này?',
        type: 'error',
        confirmText: 'Xóa ngay'
      }
    });

    dialogRef.afterClosed$.subscribe(result => {
      if (result) {
        this.spinner.show();
        this.vocabulariesService.deleteVocabulary(id).subscribe({
          next: () => {
            this.toastService.show('Đã xóa từ vựng', 'success');
            if (this.currentCollectionId()) {
              this.getVocabularies(this.currentCollectionId()!);
            }
          },
          error: () => {
            this.spinner.hide();
            this.toastService.show('Lỗi khi xóa từ vựng', 'error');
          }
        });
      }
    });
  }

  private getUserLogin() {
    if (!isPlatformBrowser(this.platformId)) {
      return null;
    }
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

  onSubmitVocabularyForm(): void {
    if (this.vocabularyForm.invalid) {
      this.vocabularyForm.markAllAsTouched();
      return;
    }

    this.spinner.show();
    const userLogin = this.getUserLogin();

    if (!userLogin) {
      this.toastService.show('Vui lòng đăng nhập để thực hiện!', 'error');
      this.spinner.hide();
      return;
    }

    const payload: Vocabularies = {
      id: this.isEditMode() ? (this.currentvocabularyId() || undefined) : undefined,
      collection_id: Number(this.vocabularyForm.get('collection_id')?.value),
      word: this.vocabularyForm.get('word')?.value,
      pos: this.vocabularyForm.get('pos')?.value || 'Nouns',
      ipa: this.vocabularyForm.get('ipa')?.value || '',
      image_url: this.vocabularyForm.get('image_url')?.value || null,
      meaning: this.vocabularyForm.get('meaning')?.value,
      example_sentence: this.vocabularyForm.get('example_sentence')?.value || '',
      example_meaning: undefined,
      created_at: undefined,
      is_delete: undefined
    };

    const request$ = this.isEditMode()
      ? this.vocabulariesService.updateVocabulary(payload.id!, payload)
      : this.vocabulariesService.createVocabulary(payload);

    request$
      .pipe(
        finalize(() => {
          this.spinner.hide();
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (res) => {
          const successMsg = res?.message || (this.isEditMode() ? 'Cập nhật từ vựng thành công!' : 'Thêm từ vựng thành công!');
          this.toastService.show(successMsg, 'success');
          this.closeVocabularyModal();
          this.getVocabularies(this.currentCollectionId()!);
        },
        error: (err) => {
          const errorMsg = err?.error?.message || 'Có lỗi xảy ra khi lưu từ vựng!';
          this.toastService.show(errorMsg, 'error');
        }
      });
  }
}
