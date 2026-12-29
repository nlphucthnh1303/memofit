import { Component, ChangeDetectionStrategy, signal, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { DatePipe, isPlatformBrowser } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { Router, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { concatMap, debounceTime, distinctUntilChanged, finalize, of, Subject } from 'rxjs';
import { ToastService } from '../../shared/ui/toast/toast.service';
import { DialogService } from '../../shared/ui/dialog/dialog.service';
import { ConfirmDialogComponent } from '../../shared/ui/dialog/confirm-dialog.component';
import { CollectionsService } from '../../services/collections.service';
import { ContentOptionsService } from '../../services/content-options.service';
import { UploadService } from '../../services/upload.service';
import { Collections } from '../../models/collections.model';
import { ErrorStateComponent } from '../../shared/components/error-state/error-state.component';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { FormFieldComponent } from '../../shared/components/form-field/form-field.component';
import { ContentPagerComponent } from '../../shared/components/content-pager/content-pager.component';
import { SelectOption, UI_KIT } from '../../shared/ui';
import { environment } from '../../environments/environment';

type CollectionRow = Collections & { vocabulary_count?: number; is_public?: boolean };

@Component({
  selector: 'app-collection',
  standalone: true,
  imports: [
    DatePipe,
    FormsModule,
    ReactiveFormsModule,
    RouterLink,
    MatIconModule,
    ErrorStateComponent,
    PageHeaderComponent,
    FormFieldComponent,
    ContentPagerComponent,
    ...UI_KIT
  ],
  templateUrl: './collection.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class Collection implements OnInit {
  collectionsList = signal<CollectionRow[]>([]);
  errorMessage = signal<string | null>(null);
  isLoading = signal<boolean>(false);
  isSaving = signal<boolean>(false);
  showCollectionModal = signal<boolean>(false);
  isEditMode = signal<boolean>(false);
  currentCollectionId = signal<number | null>(null);

  searchCollection = signal<string>('');
  sortCollection = signal<string>('order');
  page = signal<number>(1);
  pageSize = signal<number>(0);
  total = signal<number>(0);
  imagePreview = signal<string | SafeUrl | null>(null);

  private searchSubject = new Subject<string>();
  private imageUrl = '';
  private readonly apiOrigin = environment.apiUrl.replace(/\/api(?:\/v1)?\/?$/, '');
  collectionForm!: FormGroup;

  private sanitizer = inject(DomSanitizer);
  private fb = inject(FormBuilder);
  private toastService = inject(ToastService);
  private dialogService = inject(DialogService);
  private collectionsService = inject(CollectionsService);
  private contentOptions = inject(ContentOptionsService);
  private uploadService = inject(UploadService);
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);

  readonly options = this.contentOptions.options;
  readonly sortOptions: SelectOption[] = [
    { value: 'order', label: 'Thứ tự hiển thị' },
    { value: 'desc', label: 'Mới tạo trước' },
    { value: 'asc', label: 'Cũ trước' }
  ];

  ngOnInit(): void {
    this.initForm();
    this.searchSubject.pipe(debounceTime(300), distinctUntilChanged()).subscribe((searchTerm) => {
      this.searchCollection.set(searchTerm);
      this.page.set(1);
      this.getCollectionsList();
    });
    if (isPlatformBrowser(this.platformId)) {
      this.contentOptions.load((options) => {
        this.pageSize.set(options.defaults.pageSize);
        this.getCollectionsList();
      });
    }
  }

  private initForm(): void {
    this.collectionForm = this.fb.group({
      collectionTitle: ['', [Validators.required, Validators.minLength(3)]],
      collectionDescription: [''],
      collectionOrderIndex: [0, [Validators.min(0)]],
      collectionIsPublic: [true],
      collectionImage: [null]
    });
  }

  openCollection(collectionId: number): void {
    this.router.navigate(['/dashboard/vocabulary', collectionId]);
  }

  onSearchChange(term: string): void {
    this.searchSubject.next(term || '');
  }

  setSort(sort: string): void {
    this.sortCollection.set(sort);
    this.page.set(1);
    this.getCollectionsList();
  }

  goToPage(page: number): void {
    this.page.set(page);
    this.getCollectionsList();
  }

  setPageSize(size: number): void {
    this.pageSize.set(size);
    this.page.set(1);
    this.getCollectionsList();
  }

  getCollectionsList(): void {
    if (!this.pageSize()) return;
    this.isLoading.set(true);
    this.errorMessage.set(null);
    this.collectionsService
      .getCollections(this.searchCollection(), this.sortCollection(), this.page(), this.pageSize())
      .subscribe({
        next: (res) => {
          const rows = (res.data || []) as CollectionRow[];
          this.collectionsList.set(rows);
          this.total.set(res.meta?.total ?? rows.length);
          this.isLoading.set(false);
        },
        error: (err) => {
          this.isLoading.set(false);
          this.errorMessage.set(err?.error?.error?.message || err?.error?.message || 'Không thể tải danh sách bộ sưu tập');
        }
      });
  }

  onDeleteCollection(collection: CollectionRow): void {
    const dialogRef = this.dialogService.open(ConfirmDialogComponent, {
      width: '450px',
      data: {
        title: 'Xóa bộ sưu tập',
        message: `Bộ sưu tập "${collection.title}" và liên kết của nó sẽ bị xóa. Không thể hoàn tác.`,
        type: 'error',
        confirmText: 'Xóa'
      }
    });

    dialogRef.afterClosed$.subscribe((result) => {
      if (!result) return;
      this.collectionsService.deleteCollection(collection.id!).subscribe({
        next: () => {
          this.toastService.show('Đã xóa bộ sưu tập', 'success');
          this.getCollectionsList();
        },
        error: (err) => this.toastService.show(err?.error?.message || 'Không thể xóa bộ sưu tập', 'error')
      });
    });
  }

  resolveAssetUrl(path?: string | null): string | null {
    if (!path) return null;
    if (path.startsWith('http://') || path.startsWith('https://')) return path;
    return `${this.apiOrigin}${path}`;
  }

  onEditCollection(collection: CollectionRow): void {
    this.isEditMode.set(true);
    this.currentCollectionId.set(collection.id!);
    this.imageUrl = collection.cover_image || '';
    this.imagePreview.set(this.resolveAssetUrl(collection.cover_image));
    this.collectionForm.reset({
      collectionTitle: collection.title,
      collectionDescription: collection.description,
      collectionOrderIndex: collection.order_index ?? 0,
      collectionIsPublic: collection.is_public !== false,
      collectionImage: null
    });
    this.showCollectionModal.set(true);
  }

  openCollectionModal(): void {
    this.isEditMode.set(false);
    this.currentCollectionId.set(null);
    this.imagePreview.set(null);
    this.imageUrl = '';
    this.collectionForm.reset({
      collectionTitle: '',
      collectionDescription: '',
      collectionOrderIndex: 0,
      collectionIsPublic: true,
      collectionImage: null
    });
    this.showCollectionModal.set(true);
  }

  toggleVisibility(collection: CollectionRow): void {
    if (!collection.id) return;
    const nextPublic = !collection.is_public;
    this.collectionsService.updateCollection(collection.id, { is_public: nextPublic }).subscribe({
      next: () => {
        this.toastService.show(nextPublic ? 'Đã bật hiển thị chủ đề' : 'Đã ẩn chủ đề', 'success');
        this.getCollectionsList();
      },
      error: (err) => this.toastService.show(err?.error?.message || 'Không thể cập nhật hiển thị', 'error')
    });
  }

  closeCollectionModal(): void {
    this.showCollectionModal.set(false);
  }

  isTitleInvalid(): boolean {
    const control = this.collectionForm.get('collectionTitle');
    return !!(control && control.touched && control.invalid);
  }

  onCoverPicked(files: File[]): void {
    const file = files[0];
    if (!file) return;
    this.collectionForm.patchValue({ collectionImage: file });
    const reader = new FileReader();
    reader.onload = () => {
      this.imagePreview.set(this.sanitizer.bypassSecurityTrustUrl(reader.result as string));
    };
    reader.readAsDataURL(file);
  }

  private getUserLogin() {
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

  onSubmitCollectionForm(): void {
    if (this.collectionForm.invalid) {
      this.collectionForm.markAllAsTouched();
      return;
    }

    const imageFile = this.collectionForm.get('collectionImage')?.value;
    const userLogin = this.getUserLogin();

    if (!userLogin) {
      this.toastService.show('Vui lòng đăng nhập để thực hiện', 'error');
      return;
    }

    this.isSaving.set(true);
    const upload$ = imageFile instanceof File ? this.uploadService.uploadImage(imageFile) : of({ url: this.imageUrl });

    upload$
      .pipe(
        concatMap((uploadRes) => {
          const payload: Collections = {
            user_id: userLogin.user.id,
            title: this.collectionForm.get('collectionTitle')?.value,
            description: this.collectionForm.get('collectionDescription')?.value,
            cover_image: uploadRes.url || this.imageUrl,
            order_index: Number(this.collectionForm.get('collectionOrderIndex')?.value ?? 0),
            is_public: Boolean(this.collectionForm.get('collectionIsPublic')?.value),
            is_delete: '0',
            id: this.currentCollectionId() || undefined,
            created_at: undefined
          };
          return this.isEditMode()
            ? this.collectionsService.updateCollection(this.currentCollectionId()!, payload)
            : this.collectionsService.createCollection(payload);
        }),
        finalize(() => this.isSaving.set(false))
      )
      .subscribe({
        next: (res) => {
          this.toastService.show(res?.message || (this.isEditMode() ? 'Đã cập nhật bộ sưu tập' : 'Đã tạo bộ sưu tập'), 'success');
          this.closeCollectionModal();
          this.getCollectionsList();
        },
        error: (err) => {
          this.toastService.show(err?.error?.message || 'Không thể lưu bộ sưu tập', 'error');
        }
      });
  }
}
