import { Component, OnInit, signal, PLATFORM_ID, inject } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { CurriculumService, LearningPath, PathStage, ReadingPassage, PathTopic } from '../../../services/curriculum.service';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { ErrorStateComponent } from '../../../shared/components/error-state/error-state.component';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-curriculum-stages',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, PageHeaderComponent, ErrorStateComponent, MatIconModule],
  templateUrl: './stages.html'
})
export class CurriculumStagesComponent implements OnInit {
  private curriculumService = inject(CurriculumService);
  private toastService = inject(ToastService);
  private fb = inject(FormBuilder);
  private platformId = inject(PLATFORM_ID);

  paths = signal<LearningPath[]>([]);
  selectedPathId = signal<number | null>(null);
  stages = signal<PathStage[]>([]);
  passages = signal<ReadingPassage[]>([]);
  isLoading = signal<boolean>(false);
  errorMessage = signal<string | null>(null);

  isStageModalOpen = signal<boolean>(false);
  isPassageModalOpen = signal<boolean>(false);
  isEditingStage = signal<boolean>(false);
  currentStageId = signal<number | null>(null);

  stageForm: FormGroup = this.fb.group({
    path_id: [null, Validators.required],
    title: ['', [Validators.required, Validators.maxLength(255)]],
    passage_id: [null],
    collection_id: [null],
    order_index: [0, [Validators.required, Validators.min(0)]]
  });

  passageForm: FormGroup = this.fb.group({
    title: ['', [Validators.required, Validators.maxLength(255)]],
    level: ['B1', Validators.required],
    audio_url: [''],
    content: ['', Validators.required]
  });

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadPaths();
      this.loadPassages();
    }
  }

  loadPaths(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);
    this.curriculumService.getPaths().subscribe({
      next: (res) => {
        const data = res.data || [];
        this.paths.set(data);
        if (data.length > 0) {
          this.selectPath(data[0].id);
        } else {
          this.stages.set([]);
          this.isLoading.set(false);
        }
      },
      error: (err) => {
        this.errorMessage.set(err?.error?.error?.message || err?.error?.message || 'Không thể tải danh sách lộ trình');
        this.isLoading.set(false);
      }
    });
  }

  loadPassages(): void {
    this.curriculumService.getReadingPassages().subscribe({
      next: (res) => {
        this.passages.set(res.data || []);
      },
      error: (err) => {
        this.toastService.show(err?.error?.error?.message || err?.error?.message || 'Không thể tải danh sách bài đọc', 'error');
      }
    });
  }

  retryLoad(): void {
    if (!this.selectedPathId() || this.paths().length === 0) {
      this.loadPaths();
    } else {
      this.selectPath(this.selectedPathId()!);
    }
  }

  selectPath(pathId: number): void {
    this.selectedPathId.set(pathId);
    this.isLoading.set(true);
    this.errorMessage.set(null);
    this.curriculumService.getPath(pathId).subscribe({
      next: (res) => {
        const path = res.data;
        let allStages: PathStage[] = [];
        if (path?.topics && path.topics.length > 0) {
          path.topics.forEach((t: PathTopic) => {
            if (t.stages) allStages = allStages.concat(t.stages);
          });
        }
        if (path?.stages && path.stages.length > 0) {
          allStages = allStages.concat(path.stages);
        }
        this.stages.set(allStages);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(err?.error?.error?.message || err?.error?.message || 'Không thể tải danh sách ải học');
        this.isLoading.set(false);
      }
    });
  }

  openCreateStageModal(): void {
    this.isEditingStage.set(false);
    this.currentStageId.set(null);
    this.stageForm.reset({
      path_id: this.selectedPathId(),
      title: '',
      passage_id: null,
      collection_id: null,
      order_index: this.stages().length + 1
    });
    this.isStageModalOpen.set(true);
  }

  openEditStageModal(stage: PathStage): void {
    this.isEditingStage.set(true);
    this.currentStageId.set(stage.id);
    this.stageForm.patchValue({
      path_id: stage.path_id,
      title: stage.title,
      passage_id: stage.passage_id || null,
      order_index: stage.order_index
    });
    this.isStageModalOpen.set(true);
  }

  closeStageModal(): void {
    this.isStageModalOpen.set(false);
  }

  saveStage(): void {
    if (this.stageForm.invalid) return;

    const data = this.stageForm.value;
    if (this.isEditingStage() && this.currentStageId()) {
      this.curriculumService.updateStage(this.currentStageId()!, data).subscribe({
        next: () => {
          this.closeStageModal();
          if (this.selectedPathId()) this.selectPath(this.selectedPathId()!);
        },
        error: (err) => {
          this.toastService.show(err?.error?.error?.message || err?.error?.message || 'Không thể cập nhật ải học', 'error');
        }
      });
    } else {
      this.curriculumService.createStage(data).subscribe({
        next: () => {
          this.closeStageModal();
          if (this.selectedPathId()) this.selectPath(this.selectedPathId()!);
        },
        error: (err) => {
          this.toastService.show(err?.error?.error?.message || err?.error?.message || 'Không thể tạo ải học', 'error');
        }
      });
    }
  }

  deleteStage(id: number): void {
    if (confirm('Bạn có chắc chắn muốn xoá ải học này?')) {
      this.curriculumService.deleteStage(id).subscribe({
        next: () => {
          if (this.selectedPathId()) this.selectPath(this.selectedPathId()!);
        },
        error: (err) => {
          this.toastService.show(err?.error?.error?.message || err?.error?.message || 'Không thể xoá ải học', 'error');
        }
      });
    }
  }

  openPassageEditor(): void {
    this.passageForm.reset({
      title: '',
      level: 'B1',
      audio_url: '',
      content: ''
    });
    this.isPassageModalOpen.set(true);
  }

  closePassageEditor(): void {
    this.isPassageModalOpen.set(false);
  }

  savePassage(): void {
    if (this.passageForm.invalid) return;
    this.curriculumService.createReadingPassage(this.passageForm.value).subscribe({
      next: (res) => {
        this.closePassageEditor();
        this.loadPassages();
        if (res.data) {
          this.stageForm.patchValue({ passage_id: res.data.id });
        }
      },
      error: (err) => {
        this.toastService.show(err?.error?.error?.message || err?.error?.message || 'Không thể lưu bài đọc', 'error');
      }
    });
  }
}
