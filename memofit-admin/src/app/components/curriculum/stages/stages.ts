import { ChangeDetectionStrategy, Component, OnInit, PLATFORM_ID, computed, inject, input, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { ErrorStateComponent } from '../../../shared/components/error-state/error-state.component';
import { FormFieldComponent } from '../../../shared/components/form-field/form-field.component';
import { CurriculumService, LearningPath, PathStage, PathTopic, ReadingPassage } from '../../../services/curriculum.service';
import { CollectionsService } from '../../../services/collections.service';
import { VideoService, InteractiveVideo } from '../../../services/video.service';
import { ExamsService } from '../../../services/exams.service';
import { CatalogOptionsService, readApiError } from '../../../services/catalog-options.service';
import { Collections } from '../../../models/collections.model';
import { Exams } from '../../../models/exams.model';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { TabItem, UI_KIT } from '../../../shared/ui';

interface StageGroup {
  key: string;
  title: string | null;
  stages: PathStage[];
}

type EditorMode = 'idle' | 'create' | 'edit';

@Component({
  selector: 'app-curriculum-stages',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, PageHeaderComponent, ErrorStateComponent, FormFieldComponent, ...UI_KIT],
  templateUrl: './stages.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CurriculumStagesComponent implements OnInit {
  private readonly curriculumService = inject(CurriculumService);
  private readonly collectionsService = inject(CollectionsService);
  private readonly videoService = inject(VideoService);
  private readonly examsService = inject(ExamsService);
  private readonly catalogOptions = inject(CatalogOptionsService);
  private readonly toastService = inject(ToastService);
  private readonly fb = inject(FormBuilder);
  private readonly platformId = inject(PLATFORM_ID);

  readonly pathId = input<string>();

  readonly viewTabs: TabItem[] = [
    { id: 'stages', label: 'Ải học' },
    { id: 'passages', label: 'Kho bài đọc' }
  ];
  readonly activeView = signal('stages');

  readonly paths = signal<LearningPath[]>([]);
  readonly passages = signal<ReadingPassage[]>([]);
  readonly collections = signal<Collections[]>([]);
  readonly videos = signal<InteractiveVideo[]>([]);
  readonly exams = signal<Exams[]>([]);
  readonly cefrLevels = signal<string[]>([]);
  readonly isLoading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly passagesError = signal<string | null>(null);

  readonly selectedPathId = signal<number | null>(null);
  readonly selectedStageId = signal<number | null>(null);
  readonly editorMode = signal<EditorMode>('idle');
  readonly isSavingStage = signal(false);
  readonly pendingDeleteStage = signal<PathStage | null>(null);
  readonly isDeletingStage = signal(false);

  readonly passageSearch = signal('');
  readonly passageLevel = signal('ALL');
  readonly isPassageModalOpen = signal(false);
  readonly editingPassageId = signal<number | null>(null);
  readonly isSavingPassage = signal(false);

  readonly isTopicModalOpen = signal(false);
  readonly isSavingTopic = signal(false);

  readonly stageForm: FormGroup = this.fb.group({
    path_id: [null, Validators.required],
    title: ['', [Validators.required, Validators.maxLength(255)]],
    topic_id: [null],
    order_index: [0, [Validators.required, Validators.min(0)]],
    passage_id: [null],
    collection_id: [null],
    video_id: [null],
    exam_id: [null]
  });

  readonly passageForm: FormGroup = this.fb.group({
    title: ['', [Validators.required, Validators.maxLength(255)]],
    level: [null, Validators.required],
    passage_type: ['SINGLE'],
    audio_url: [''],
    content: ['', Validators.required],
    second_content: [''],
    third_content: ['']
  });

  readonly topicForm: FormGroup = this.fb.group({
    title: ['', [Validators.required, Validators.maxLength(255)]],
    description: [''],
    order_index: [0, [Validators.required, Validators.min(0)]]
  });

  readonly selectedPath = computed(() => this.paths().find((path) => path.id === this.selectedPathId()) ?? null);

  readonly stageGroups = computed<StageGroup[]>(() => {
    const path = this.selectedPath();
    if (!path) return [];
    const groups: StageGroup[] = (path.topics || []).map((topic) => ({
      key: `topic-${topic.id}`,
      title: topic.title,
      stages: topic.stages || []
    }));
    const grouped = new Set(groups.flatMap((group) => group.stages.map((stage) => stage.id)));
    const loose = (path.stages || []).filter((stage) => !grouped.has(stage.id));
    if (loose.length > 0) {
      groups.push({ key: 'loose', title: groups.length > 0 ? 'Chưa xếp chủ đề' : null, stages: loose });
    }
    return groups;
  });

  readonly pathStages = computed(() => this.stageGroups().flatMap((group) => group.stages));
  readonly pathTopics = computed<PathTopic[]>(() => this.selectedPath()?.topics || []);
  readonly selectedStage = computed(() => this.pathStages().find((stage) => stage.id === this.selectedStageId()) ?? null);

  readonly passageUsage = computed(() => {
    const usage = new Map<number, number>();
    for (const path of this.paths()) {
      const stages = [...(path.topics || []).flatMap((topic) => topic.stages || []), ...(path.stages || [])];
      const seen = new Set<number>();
      for (const stage of stages) {
        if (seen.has(stage.id) || !stage.passage_id) continue;
        seen.add(stage.id);
        usage.set(stage.passage_id, (usage.get(stage.passage_id) || 0) + 1);
      }
    }
    return usage;
  });

  readonly filteredPassages = computed(() => {
    const level = this.passageLevel();
    const term = this.passageSearch().trim().toLowerCase();
    return this.passages().filter((passage) => {
      if (level !== 'ALL' && passage.level !== level) return false;
      if (!term) return true;
      return passage.title.toLowerCase().includes(term) || passage.content.toLowerCase().includes(term);
    });
  });

  readonly previewPassage = computed(() => {
    const id = this.stageFormPassageId();
    return id ? this.passages().find((passage) => passage.id === id) ?? null : null;
  });

  private readonly stageFormPassageId = signal<number | null>(null);

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.stageForm.get('passage_id')?.valueChanges.subscribe((value) => this.stageFormPassageId.set(value ?? null));
    this.catalogOptions.load().subscribe({
      next: (options) => this.cefrLevels.set(options.cefrLevels),
      error: () => this.toastService.show('Không thể tải danh sách cấp độ CEFR', 'error')
    });
    this.loadPaths();
    this.loadPassages();
    this.loadLinkSources();
  }

  loadPaths(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);
    this.curriculumService.getPaths().subscribe({
      next: (res) => {
        const data = res.data || [];
        this.paths.set(data);
        const requested = Number(this.pathId());
        const current = this.selectedPathId();
        if (!data.some((path) => path.id === current)) {
          const initial = data.find((path) => path.id === requested) ?? data[0] ?? null;
          this.selectedPathId.set(initial ? initial.id : null);
        }
        this.isLoading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(readApiError(err, 'Không thể tải danh sách lộ trình'));
        this.isLoading.set(false);
      }
    });
  }

  loadPassages(): void {
    this.passagesError.set(null);
    this.curriculumService.getReadingPassages().subscribe({
      next: (res) => this.passages.set(res.data || []),
      error: (err) => this.passagesError.set(readApiError(err, 'Không thể tải kho bài đọc'))
    });
  }

  loadLinkSources(): void {
    this.collectionsService.getCollections().subscribe({
      next: (res) => this.collections.set(res.data || []),
      error: (err) => this.toastService.show(readApiError(err, 'Không thể tải danh sách bộ từ vựng'), 'error')
    });
    this.videoService.getVideos().subscribe({
      next: (res) => this.videos.set(res.data || []),
      error: (err) => this.toastService.show(readApiError(err, 'Không thể tải danh sách video'), 'error')
    });
    this.examsService.getExams().subscribe({
      next: (res) => this.exams.set(res.data || []),
      error: (err) => this.toastService.show(readApiError(err, 'Không thể tải danh sách đề thi'), 'error')
    });
  }

  onPathChange(pathId: unknown): void {
    this.selectedPathId.set(typeof pathId === 'number' ? pathId : Number(pathId));
    this.selectedStageId.set(null);
    this.editorMode.set('idle');
  }

  startCreateStage(): void {
    this.selectedStageId.set(null);
    this.editorMode.set('create');
    this.stageForm.reset({
      path_id: this.selectedPathId(),
      title: '',
      topic_id: null,
      order_index: this.pathStages().length + 1,
      passage_id: null,
      collection_id: null,
      video_id: null,
      exam_id: null
    });
  }

  selectStage(stage: PathStage): void {
    this.selectedStageId.set(stage.id);
    this.editorMode.set('edit');
    this.stageForm.reset({
      path_id: stage.path_id,
      title: stage.title,
      topic_id: stage.topic_id ?? null,
      order_index: stage.order_index,
      passage_id: stage.passage_id ?? null,
      collection_id: stage.collection_id ?? null,
      video_id: stage.video_id ?? null,
      exam_id: stage.exam_id ?? null
    });
  }

  cancelEditor(): void {
    this.editorMode.set('idle');
    this.selectedStageId.set(null);
  }

  saveStage(): void {
    if (this.stageForm.invalid) {
      this.stageForm.markAllAsTouched();
      return;
    }
    const data = this.stageForm.getRawValue();
    const stageId = this.selectedStageId();
    const isEdit = this.editorMode() === 'edit' && stageId !== null;
    const request = isEdit ? this.curriculumService.updateStage(stageId, data) : this.curriculumService.createStage(data);
    this.isSavingStage.set(true);
    request.subscribe({
      next: (res) => {
        this.isSavingStage.set(false);
        this.toastService.show(isEdit ? 'Đã cập nhật ải học' : 'Đã thêm ải học', 'success');
        if (res.data?.id) {
          this.selectedStageId.set(res.data.id);
          this.editorMode.set('edit');
        }
        if (data.path_id) this.selectedPathId.set(data.path_id);
        this.loadPaths();
      },
      error: (err) => {
        this.isSavingStage.set(false);
        this.toastService.show(readApiError(err, isEdit ? 'Không thể cập nhật ải học' : 'Không thể tạo ải học'), 'error');
      }
    });
  }

  confirmDeleteStage(): void {
    const stage = this.pendingDeleteStage();
    if (!stage) return;
    this.isDeletingStage.set(true);
    this.curriculumService.deleteStage(stage.id).subscribe({
      next: () => {
        this.isDeletingStage.set(false);
        this.pendingDeleteStage.set(null);
        this.cancelEditor();
        this.toastService.show('Đã xóa ải học', 'success');
        this.loadPaths();
      },
      error: (err) => {
        this.isDeletingStage.set(false);
        this.toastService.show(readApiError(err, 'Không thể xóa ải học'), 'error');
      }
    });
  }

  openTopicModal(): void {
    this.topicForm.reset({ title: '', description: '', order_index: this.pathTopics().length + 1 });
    this.isTopicModalOpen.set(true);
  }

  saveTopic(): void {
    const pathId = this.selectedPathId();
    if (this.topicForm.invalid || pathId === null) {
      this.topicForm.markAllAsTouched();
      return;
    }
    this.isSavingTopic.set(true);
    this.curriculumService.createTopic({ path_id: pathId, ...this.topicForm.getRawValue() }).subscribe({
      next: () => {
        this.isSavingTopic.set(false);
        this.isTopicModalOpen.set(false);
        this.toastService.show('Đã thêm chủ đề', 'success');
        this.loadPaths();
      },
      error: (err) => {
        this.isSavingTopic.set(false);
        this.toastService.show(readApiError(err, 'Không thể tạo chủ đề'), 'error');
      }
    });
  }

  openCreatePassage(): void {
    this.editingPassageId.set(null);
    this.passageForm.reset({
      title: '',
      level: null,
      passage_type: 'SINGLE',
      audio_url: '',
      content: '',
      second_content: '',
      third_content: ''
    });
    this.isPassageModalOpen.set(true);
  }

  openEditPassage(passage: ReadingPassage): void {
    this.editingPassageId.set(passage.id);
    const sections = Array.isArray(passage.sections) ? passage.sections : [];
    this.passageForm.reset({
      title: passage.title,
      level: passage.level ?? null,
      passage_type: passage.passage_type ?? 'SINGLE',
      audio_url: passage.audio_url || '',
      content: passage.content,
      second_content: sections[0]?.content || '',
      third_content: sections[1]?.content || ''
    });
    this.isPassageModalOpen.set(true);
  }

  savePassage(): void {
    if (this.passageForm.invalid) {
      this.passageForm.markAllAsTouched();
      return;
    }
    const raw = this.passageForm.getRawValue();
    const sections: { label: string; content: string }[] = [];
    if ((raw.passage_type === 'DOUBLE' || raw.passage_type === 'TRIPLE') && raw.second_content?.trim()) {
      sections.push({ label: 'Đoạn 2', content: raw.second_content.trim() });
    }
    if (raw.passage_type === 'TRIPLE' && raw.third_content?.trim()) {
      sections.push({ label: 'Đoạn 3', content: raw.third_content.trim() });
    }
    const data = {
      title: raw.title,
      level: raw.level,
      passage_type: raw.passage_type || 'SINGLE',
      audio_url: raw.audio_url?.trim() ? raw.audio_url.trim() : null,
      content: raw.content,
      sections: sections.length > 0 ? sections : null
    };
    const id = this.editingPassageId();
    const request = id
      ? this.curriculumService.updateReadingPassage(id, data)
      : this.curriculumService.createReadingPassage(data);
    this.isSavingPassage.set(true);
    request.subscribe({
      next: (res) => {
        this.isSavingPassage.set(false);
        this.isPassageModalOpen.set(false);
        this.toastService.show(id ? 'Đã cập nhật bài đọc' : 'Đã lưu bài đọc', 'success');
        this.loadPassages();
        if (!id && res.data && this.editorMode() !== 'idle') {
          this.stageForm.patchValue({ passage_id: res.data.id });
        }
        if (id) this.loadPaths();
      },
      error: (err) => {
        this.isSavingPassage.set(false);
        this.toastService.show(readApiError(err, 'Không thể lưu bài đọc'), 'error');
      }
    });
  }

  wordCount(text: string): number {
    return text.trim() ? text.trim().split(/\s+/).length : 0;
  }
}
