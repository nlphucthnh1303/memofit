import { Component, OnInit, signal, PLATFORM_ID, inject } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { AiService, PromptTemplate } from '../../../services/ai.service';
import { ErrorStateComponent } from '../../../shared/components/error-state/error-state.component';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-prompt-templates',
  standalone: true,
  imports: [CommonModule, FormsModule, PageHeaderComponent, ErrorStateComponent, MatIconModule],
  templateUrl: './prompt-templates.html'
})
export class PromptTemplatesComponent implements OnInit {
  templates = signal<PromptTemplate[]>([]);
  isLoading = signal<boolean>(false);
  errorMessage = signal<string | null>(null);
  isSaving = signal<boolean>(false);
  saveSuccessMessage = signal<string | null>(null);

  models = ['gemini-2.0-flash-lite', 'gemini-1.5-flash', 'gemini-1.5-pro'];

  private aiService = inject(AiService);
  private platformId = inject(PLATFORM_ID);

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadTemplates();
    }
  }

  loadTemplates(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);
    this.aiService.getPromptTemplates().subscribe({
      next: (res) => {
        this.templates.set(res.data || []);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(err?.error?.error?.message || err?.error?.message || 'Không thể tải danh sách mẫu prompt');
        this.isLoading.set(false);
      }
    });
  }

  saveAllTemplates(): void {
    this.isSaving.set(true);
    this.saveSuccessMessage.set(null);
    this.aiService.updatePromptTemplates(this.templates()).subscribe({
      next: () => {
        this.isSaving.set(false);
        this.saveSuccessMessage.set('Đã lưu cấu hình mẫu prompt thành công!');
      },
      error: () => {
        this.isSaving.set(false);
      }
    });
  }
}
