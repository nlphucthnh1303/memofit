import { ChangeDetectionStrategy, Component, OnInit, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { ErrorStateComponent } from '../../../shared/components/error-state/error-state.component';
import { FormFieldComponent } from '../../../shared/components/form-field/form-field.component';
import { VideoService, InteractiveVideo, VideoSubtitle } from '../../../services/video.service';
import { CatalogOptionsService, readApiError } from '../../../services/catalog-options.service';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { TabItem, UI_KIT } from '../../../shared/ui';

type PanelMode = 'idle' | 'create' | 'edit';

const PAGE_SIZE = 20;

@Component({
  selector: 'app-video-list',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, PageHeaderComponent, ErrorStateComponent, FormFieldComponent, ...UI_KIT],
  templateUrl: './video-list.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class VideoListComponent implements OnInit {
  private readonly videoService = inject(VideoService);
  private readonly catalogOptions = inject(CatalogOptionsService);
  private readonly toastService = inject(ToastService);
  private readonly fb = inject(FormBuilder);
  private readonly platformId = inject(PLATFORM_ID);

  readonly videos = signal<InteractiveVideo[]>([]);
  readonly cefrLevels = signal<string[]>([]);
  readonly knownCategories = signal<string[]>([]);
  readonly isLoading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly searchTerm = signal('');
  readonly levelFilter = signal('ALL');
  readonly categoryFilter = signal('ALL');
  readonly page = signal(1);
  readonly total = signal(0);
  readonly totalPages = signal(1);

  readonly panelMode = signal<PanelMode>('idle');
  readonly panelTab = signal('info');
  readonly selectedId = signal<number | null>(null);
  readonly isSavingVideo = signal(false);
  readonly pendingDelete = signal<InteractiveVideo | null>(null);
  readonly isDeleting = signal(false);

  readonly subtitleList = signal<VideoSubtitle[]>([]);
  readonly isLoadingSubtitles = signal(false);
  readonly subtitlesError = signal<string | null>(null);
  readonly isSavingSubtitles = signal(false);

  readonly videoForm: FormGroup = this.fb.group({
    title: ['', [Validators.required, Validators.maxLength(255)]],
    video_url: ['', [Validators.required]],
    duration_s: [null, [Validators.min(0)]],
    level: [null, Validators.required],
    category: ['', [Validators.required, Validators.maxLength(100)]]
  });

  readonly selectedVideo = computed(() => this.videos().find((video) => video.id === this.selectedId()) ?? null);
  readonly panelTabs = computed<TabItem[]>(() => [
    { id: 'info', label: 'Thông tin' },
    { id: 'subtitles', label: 'Phụ đề', count: this.subtitleList().length }
  ]);
  readonly invalidCueCount = computed(() => this.subtitleList().filter((cue) => !this.isCueValid(cue)).length);
  readonly rangeStart = computed(() => (this.total() === 0 ? 0 : (this.page() - 1) * PAGE_SIZE + 1));
  readonly rangeEnd = computed(() => Math.min(this.page() * PAGE_SIZE, this.total()));

  private searchTimer: ReturnType<typeof setTimeout> | null = null;

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.catalogOptions.load().subscribe({
      next: (options) => this.cefrLevels.set(options.cefrLevels),
      error: () => this.toastService.show('Không thể tải danh sách cấp độ CEFR', 'error')
    });
    this.loadVideos();
  }

  loadVideos(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);
    const params: Record<string, string | number> = { page: this.page(), limit: PAGE_SIZE };
    if (this.searchTerm().trim()) params['search'] = this.searchTerm().trim();
    if (this.levelFilter() !== 'ALL') params['level'] = this.levelFilter();
    if (this.categoryFilter() !== 'ALL') params['category'] = this.categoryFilter();
    this.videoService.getVideos(params).subscribe({
      next: (res) => {
        const data = res.data || [];
        this.videos.set(data);
        this.total.set(res.meta?.total ?? data.length);
        this.totalPages.set(Math.max(1, res.meta?.totalPages ?? 1));
        const categories = new Set(this.knownCategories());
        data.forEach((video) => video.category && categories.add(video.category));
        this.knownCategories.set([...categories].sort((a, b) => a.localeCompare(b)));
        this.isLoading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(readApiError(err, 'Không thể tải danh sách video'));
        this.isLoading.set(false);
      }
    });
  }

  onSearchChange(value: string | number | null): void {
    this.searchTerm.set(value === null ? '' : String(value));
    if (this.searchTimer) clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => this.applyFilters(), 300);
  }

  onLevelChange(value: unknown): void {
    this.levelFilter.set(String(value));
    this.applyFilters();
  }

  onCategoryChange(value: unknown): void {
    this.categoryFilter.set(String(value));
    this.applyFilters();
  }

  applyFilters(): void {
    this.page.set(1);
    this.loadVideos();
  }

  goToPage(next: number): void {
    if (next < 1 || next > this.totalPages() || next === this.page()) return;
    this.page.set(next);
    this.loadVideos();
  }

  formatDuration(seconds?: number | null): string {
    if (seconds === null || seconds === undefined) return '—';
    const minutes = Math.floor(seconds / 60);
    const rest = Math.floor(seconds % 60);
    return `${minutes}:${String(rest).padStart(2, '0')}`;
  }

  startCreate(): void {
    this.selectedId.set(null);
    this.panelMode.set('create');
    this.panelTab.set('info');
    this.subtitleList.set([]);
    this.videoForm.reset({ title: '', video_url: '', duration_s: null, level: null, category: '' });
  }

  selectVideo(video: InteractiveVideo): void {
    this.selectedId.set(video.id);
    this.panelMode.set('edit');
    this.videoForm.reset({
      title: video.title,
      video_url: video.video_url,
      duration_s: video.duration_s ?? null,
      level: video.level ?? null,
      category: video.category || ''
    });
    this.loadSubtitles(video.id);
  }

  closePanel(): void {
    this.panelMode.set('idle');
    this.selectedId.set(null);
  }

  loadSubtitles(videoId: number): void {
    this.isLoadingSubtitles.set(true);
    this.subtitlesError.set(null);
    this.subtitleList.set([]);
    this.videoService.getVideo(videoId).subscribe({
      next: (res) => {
        const cues = (res.data?.subtitles || []).map((cue) => ({
          start_time: Number(cue.start_time),
          end_time: Number(cue.end_time),
          text_en: cue.text_en,
          text_vi: cue.text_vi || ''
        }));
        this.subtitleList.set(cues);
        this.isLoadingSubtitles.set(false);
      },
      error: (err) => {
        this.subtitlesError.set(readApiError(err, 'Không thể tải phụ đề'));
        this.isLoadingSubtitles.set(false);
      }
    });
  }

  saveVideo(): void {
    if (this.videoForm.invalid) {
      this.videoForm.markAllAsTouched();
      return;
    }
    const data = this.videoForm.getRawValue();
    const id = this.selectedId();
    const isEdit = this.panelMode() === 'edit' && id !== null;
    const request = isEdit ? this.videoService.updateVideo(id, data) : this.videoService.createVideo(data);
    this.isSavingVideo.set(true);
    request.subscribe({
      next: (res) => {
        this.isSavingVideo.set(false);
        this.toastService.show(isEdit ? 'Đã cập nhật video' : 'Đã thêm video', 'success');
        if (!isEdit && res.data?.id) {
          this.selectedId.set(res.data.id);
          this.panelMode.set('edit');
        }
        this.loadVideos();
      },
      error: (err) => {
        this.isSavingVideo.set(false);
        this.toastService.show(readApiError(err, isEdit ? 'Không thể cập nhật video' : 'Không thể tạo video'), 'error');
      }
    });
  }

  confirmDelete(): void {
    const video = this.pendingDelete();
    if (!video) return;
    this.isDeleting.set(true);
    this.videoService.deleteVideo(video.id).subscribe({
      next: () => {
        this.isDeleting.set(false);
        this.pendingDelete.set(null);
        this.closePanel();
        this.toastService.show('Đã xóa video', 'success');
        this.loadVideos();
      },
      error: (err) => {
        this.isDeleting.set(false);
        this.toastService.show(readApiError(err, 'Không thể xóa video'), 'error');
      }
    });
  }

  isCueValid(cue: VideoSubtitle): boolean {
    return Number(cue.start_time) < Number(cue.end_time) && !!cue.text_en?.trim();
  }

  addCue(): void {
    const list = this.subtitleList();
    const last = list[list.length - 1];
    const start = last ? Number(last.end_time) : 0;
    this.subtitleList.set([...list, { start_time: start, end_time: start + 4, text_en: '', text_vi: '' }]);
  }

  updateCue(index: number, patch: Partial<VideoSubtitle>): void {
    this.subtitleList.update((list) => list.map((cue, i) => (i === index ? { ...cue, ...patch } : cue)));
  }

  removeCue(index: number): void {
    this.subtitleList.update((list) => list.filter((_, i) => i !== index));
  }

  saveSubtitles(): void {
    const id = this.selectedId();
    if (id === null || this.invalidCueCount() > 0) return;
    this.isSavingSubtitles.set(true);
    const payload = this.subtitleList().map((cue) => ({
      start_time: Number(cue.start_time),
      end_time: Number(cue.end_time),
      text_en: cue.text_en.trim(),
      text_vi: cue.text_vi?.trim() || ''
    }));
    this.videoService.saveSubtitles(id, payload).subscribe({
      next: () => {
        this.isSavingSubtitles.set(false);
        this.toastService.show('Đã lưu phụ đề', 'success');
        this.loadVideos();
      },
      error: (err) => {
        this.isSavingSubtitles.set(false);
        this.toastService.show(readApiError(err, 'Không thể lưu phụ đề'), 'error');
      }
    });
  }
}
