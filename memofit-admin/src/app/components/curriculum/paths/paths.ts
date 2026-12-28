import { ChangeDetectionStrategy, Component, OnInit, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { ErrorStateComponent } from '../../../shared/components/error-state/error-state.component';
import { FormFieldComponent } from '../../../shared/components/form-field/form-field.component';
import { CurriculumService, LearningPath, PathStage } from '../../../services/curriculum.service';
import { CatalogOptionsService, readApiError } from '../../../services/catalog-options.service';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { TabItem, UI_KIT } from '../../../shared/ui';

interface PathStructureGroup {
  key: string;
  title: string | null;
  stages: PathStage[];
}

@Component({
  selector: 'app-curriculum-paths',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, PageHeaderComponent, ErrorStateComponent, FormFieldComponent, ...UI_KIT],
  templateUrl: './paths.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CurriculumPathsComponent implements OnInit {
  private readonly curriculumService = inject(CurriculumService);
  private readonly catalogOptions = inject(CatalogOptionsService);
  private readonly toastService = inject(ToastService);
  private readonly fb = inject(FormBuilder);
  private readonly platformId = inject(PLATFORM_ID);

  readonly paths = signal<LearningPath[]>([]);
  readonly cefrLevels = signal<string[]>([]);
  readonly isLoading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly activeBand = signal('ALL');
  readonly searchTerm = signal('');
  readonly selectedId = signal<number | null>(null);
  readonly isModalOpen = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly isSaving = signal(false);
  readonly pendingDelete = signal<LearningPath | null>(null);
  readonly isDeleting = signal(false);

  readonly pathForm: FormGroup = this.fb.group({
    title: ['', [Validators.required, Validators.maxLength(255)]],
    target_band: [null, Validators.required],
    description: [''],
    order_index: [0, [Validators.required, Validators.min(0)]]
  });

  readonly bandTabs = computed<TabItem[]>(() => {
    const all = this.paths();
    return [
      { id: 'ALL', label: 'Tất cả', count: all.length },
      ...this.cefrLevels().map((band) => ({
        id: band,
        label: band,
        count: all.filter((path) => path.target_band === band).length
      }))
    ];
  });

  readonly filteredPaths = computed(() => {
    const band = this.activeBand();
    const term = this.searchTerm().trim().toLowerCase();
    return this.paths().filter((path) => {
      if (band !== 'ALL' && path.target_band !== band) return false;
      if (!term) return true;
      return path.title.toLowerCase().includes(term) || (path.description || '').toLowerCase().includes(term);
    });
  });

  readonly selectedPath = computed(() => this.paths().find((path) => path.id === this.selectedId()) ?? null);

  readonly selectedStructure = computed<PathStructureGroup[]>(() => {
    const path = this.selectedPath();
    if (!path) return [];
    const groups: PathStructureGroup[] = (path.topics || []).map((topic) => ({
      key: `topic-${topic.id}`,
      title: topic.title,
      stages: topic.stages || []
    }));
    const topicStageIds = new Set(groups.flatMap((group) => group.stages.map((stage) => stage.id)));
    const looseStages = (path.stages || []).filter((stage) => !topicStageIds.has(stage.id));
    if (looseStages.length > 0) {
      groups.push({ key: 'loose', title: groups.length > 0 ? 'Chưa xếp chủ đề' : null, stages: looseStages });
    }
    return groups;
  });

  readonly totalStages = computed(() => this.paths().reduce((sum, path) => sum + this.stageCount(path), 0));
  readonly totalLinkedPassages = computed(() =>
    this.paths().reduce((sum, path) => sum + this.allStages(path).filter((stage) => !!stage.reading_passage).length, 0)
  );

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.catalogOptions.load().subscribe({
      next: (options) => this.cefrLevels.set(options.cefrLevels),
      error: () => this.toastService.show('Không thể tải danh sách cấp độ CEFR', 'error')
    });
    this.loadPaths();
  }

  loadPaths(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);
    this.curriculumService.getPaths().subscribe({
      next: (res) => {
        const data = res.data || [];
        this.paths.set(data);
        if (!data.some((path) => path.id === this.selectedId())) {
          this.selectedId.set(data.length > 0 ? data[0].id : null);
        }
        this.isLoading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(readApiError(err, 'Không thể tải danh sách lộ trình'));
        this.isLoading.set(false);
      }
    });
  }

  allStages(path: LearningPath): PathStage[] {
    const fromTopics = (path.topics || []).flatMap((topic) => topic.stages || []);
    const seen = new Set(fromTopics.map((stage) => stage.id));
    return [...fromTopics, ...(path.stages || []).filter((stage) => !seen.has(stage.id))];
  }

  stageCount(path: LearningPath): number {
    return this.allStages(path).length;
  }

  selectPath(path: LearningPath): void {
    this.selectedId.set(path.id);
  }

  openCreateModal(): void {
    this.editingId.set(null);
    this.pathForm.reset({
      title: '',
      target_band: this.activeBand() === 'ALL' ? null : this.activeBand(),
      description: '',
      order_index: this.paths().length + 1
    });
    this.isModalOpen.set(true);
  }

  openEditModal(path: LearningPath): void {
    this.editingId.set(path.id);
    this.pathForm.reset({
      title: path.title,
      target_band: path.target_band,
      description: path.description || '',
      order_index: path.order_index
    });
    this.isModalOpen.set(true);
  }

  closeModal(): void {
    this.isModalOpen.set(false);
  }

  savePath(): void {
    if (this.pathForm.invalid) {
      this.pathForm.markAllAsTouched();
      return;
    }
    const data = this.pathForm.getRawValue();
    const id = this.editingId();
    const request = id ? this.curriculumService.updatePath(id, data) : this.curriculumService.createPath(data);
    this.isSaving.set(true);
    request.subscribe({
      next: (res) => {
        this.isSaving.set(false);
        this.closeModal();
        if (res.data?.id) this.selectedId.set(res.data.id);
        this.toastService.show(id ? 'Đã cập nhật lộ trình' : 'Đã thêm lộ trình', 'success');
        this.loadPaths();
      },
      error: (err) => {
        this.isSaving.set(false);
        this.toastService.show(readApiError(err, id ? 'Không thể cập nhật lộ trình' : 'Không thể tạo lộ trình'), 'error');
      }
    });
  }

  confirmDelete(): void {
    const path = this.pendingDelete();
    if (!path) return;
    this.isDeleting.set(true);
    this.curriculumService.deletePath(path.id).subscribe({
      next: () => {
        this.isDeleting.set(false);
        this.pendingDelete.set(null);
        this.toastService.show('Đã xóa lộ trình', 'success');
        this.loadPaths();
      },
      error: (err) => {
        this.isDeleting.set(false);
        this.toastService.show(readApiError(err, 'Không thể xóa lộ trình'), 'error');
      }
    });
  }
}
