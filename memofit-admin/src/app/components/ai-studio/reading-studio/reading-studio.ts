import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { AiService, GeneratedPassage } from '../../../services/ai.service';
import { CurriculumService } from '../../../services/curriculum.service';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { ErrorStateComponent } from '../../../shared/components/error-state/error-state.component';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-ai-reading-studio',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, PageHeaderComponent, ErrorStateComponent, MatIconModule],
  templateUrl: './reading-studio.html'
})
export class AiReadingStudioComponent {
  private aiService = inject(AiService);
  private curriculumService = inject(CurriculumService);
  private toastService = inject(ToastService);
  private fb = inject(FormBuilder);

  isGenerating = signal<boolean>(false);
  isSaving = signal<boolean>(false);
  generatedPassage = signal<GeneratedPassage | null>(null);
  saveSuccessMessage = signal<string | null>(null);
  errorMessage = signal<string | null>(null);

  bands = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

  studioForm: FormGroup = this.fb.group({
    topic: ['Workplace Communication and Team Meetings', [Validators.required, Validators.maxLength(200)]],
    targetBand: ['B1', Validators.required],
    targetWords: ['agenda, deadline, collaborate, initiative']
  });

  onGenerate(): void {
    if (this.studioForm.invalid) return;

    this.isGenerating.set(true);
    this.errorMessage.set(null);
    this.saveSuccessMessage.set(null);
    const formVal = this.studioForm.value;
    const words = formVal.targetWords
      ? formVal.targetWords.split(',').map((w: string) => w.trim()).filter((w: string) => w.length > 0)
      : [];

    this.aiService
      .generatePassage({
        topic: formVal.topic,
        targetBand: formVal.targetBand,
        targetWords: words
      })
      .subscribe({
        next: (res) => {
          this.generatedPassage.set(res.data);
          this.isGenerating.set(false);
        },
        error: (err) => {
          this.errorMessage.set(err?.error?.error?.message || err?.error?.message || 'Có lỗi xảy ra khi sinh bài đọc');
          this.isGenerating.set(false);
        }
      });
  }

  saveToCurriculum(): void {
    const passage = this.generatedPassage();
    if (!passage) return;

    this.isSaving.set(true);
    this.curriculumService
      .createReadingPassage({
        title: passage.title,
        content: passage.content,
        level: passage.level
      })
      .subscribe({
        next: () => {
          this.isSaving.set(false);
          this.saveSuccessMessage.set('Đã lưu bài đọc thành công vào Kho Bài Đọc!');
        },
        error: (err) => {
          this.isSaving.set(false);
          this.toastService.show(err?.error?.error?.message || err?.error?.message || 'Có lỗi xảy ra khi lưu bài đọc', 'error');
        }
      });
  }
}
