import { Component, OnInit, signal, PLATFORM_ID, inject } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { CurriculumService, LearningPath } from '../../../services/curriculum.service';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { ErrorStateComponent } from '../../../shared/components/error-state/error-state.component';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-curriculum-paths',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, PageHeaderComponent, ErrorStateComponent, MatIconModule],
  templateUrl: './paths.html'
})
export class CurriculumPathsComponent implements OnInit {
  private curriculumService = inject(CurriculumService);
  private toastService = inject(ToastService);
  private fb = inject(FormBuilder);
  private platformId = inject(PLATFORM_ID);

  paths = signal<LearningPath[]>([]);
  isLoading = signal<boolean>(false);
  errorMessage = signal<string | null>(null);
  isModalOpen = signal<boolean>(false);
  isEditing = signal<boolean>(false);
  currentId = signal<number | null>(null);
  filterBand = signal<string>('ALL');

  bands = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

  pathForm: FormGroup = this.fb.group({
    title: ['', [Validators.required, Validators.maxLength(255)]],
    target_band: ['B1', Validators.required],
    description: [''],
    order_index: [0, [Validators.required, Validators.min(0)]]
  });

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadPaths();
    }
  }

  loadPaths(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);
    const band = this.filterBand() === 'ALL' ? undefined : this.filterBand();
    this.curriculumService.getPaths(band).subscribe({
      next: (res) => {
        this.paths.set(res.data || []);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(err?.error?.error?.message || err?.error?.message || 'Không thể tải danh sách lộ trình');
        this.isLoading.set(false);
      }
    });
  }

  onBandFilterChange(band: string): void {
    this.filterBand.set(band);
    this.loadPaths();
  }

  openCreateModal(): void {
    this.isEditing.set(false);
    this.currentId.set(null);
    this.pathForm.reset({
      title: '',
      target_band: 'B1',
      description: '',
      order_index: this.paths().length + 1
    });
    this.isModalOpen.set(true);
  }

  openEditModal(path: LearningPath): void {
    this.isEditing.set(true);
    this.currentId.set(path.id);
    this.pathForm.patchValue({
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
    if (this.pathForm.invalid) return;

    const data = this.pathForm.value;
    if (this.isEditing() && this.currentId()) {
      this.curriculumService.updatePath(this.currentId()!, data).subscribe({
        next: () => {
          this.closeModal();
          this.loadPaths();
        },
        error: (err) => {
          this.toastService.show(err?.error?.error?.message || err?.error?.message || 'Không thể cập nhật lộ trình', 'error');
        }
      });
    } else {
      this.curriculumService.createPath(data).subscribe({
        next: () => {
          this.closeModal();
          this.loadPaths();
        },
        error: (err) => {
          this.toastService.show(err?.error?.error?.message || err?.error?.message || 'Không thể tạo lộ trình', 'error');
        }
      });
    }
  }

  deletePath(id: number): void {
    if (confirm('Bạn có chắc chắn muốn xóa lộ trình này?')) {
      this.curriculumService.deletePath(id).subscribe({
        next: () => this.loadPaths(),
        error: (err) => {
          this.toastService.show(err?.error?.error?.message || err?.error?.message || 'Không thể xóa lộ trình', 'error');
        }
      });
    }
  }
}
