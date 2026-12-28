import { ChangeDetectionStrategy, Component, OnInit, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { ErrorStateComponent } from '../../../shared/components/error-state/error-state.component';
import { AiService, PromptTemplate } from '../../../services/ai.service';
import { CatalogOptionsService, readApiError } from '../../../services/catalog-options.service';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { UI_KIT } from '../../../shared/ui';

@Component({
  selector: 'app-prompt-templates',
  standalone: true,
  imports: [FormsModule, PageHeaderComponent, ErrorStateComponent, ...UI_KIT],
  templateUrl: './prompt-templates.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PromptTemplatesComponent implements OnInit {
  private readonly aiService = inject(AiService);
  private readonly catalogOptions = inject(CatalogOptionsService);
  private readonly toastService = inject(ToastService);
  private readonly platformId = inject(PLATFORM_ID);

  readonly templates = signal<PromptTemplate[]>([]);
  readonly savedTemplates = signal<PromptTemplate[]>([]);
  readonly catalogModels = signal<string[]>([]);
  readonly selectedId = signal<string | null>(null);
  readonly isLoading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly isSaving = signal(false);

  readonly selectedTemplate = computed(() => this.templates().find((template) => template.id === this.selectedId()) ?? null);
  readonly dirtyIds = computed(() => {
    const saved = new Map(this.savedTemplates().map((template) => [template.id, template]));
    return this.templates()
      .filter((template) => {
        const original = saved.get(template.id);
        return (
          !original ||
          original.model !== template.model ||
          Number(original.temperature) !== Number(template.temperature) ||
          original.system_prompt !== template.system_prompt
        );
      })
      .map((template) => template.id);
  });
  readonly modelOptions = computed(() => {
    const current = this.selectedTemplate()?.model;
    const models = this.catalogModels();
    return current && !models.includes(current) ? [current, ...models] : models;
  });

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.catalogOptions.load().subscribe({
      next: (options) => this.catalogModels.set(options.geminiModels),
      error: () => this.toastService.show('Không thể tải danh sách mô hình', 'error')
    });
    this.loadTemplates();
  }

  loadTemplates(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);
    this.aiService.getPromptTemplates().subscribe({
      next: (res) => {
        const data = res.data || [];
        this.savedTemplates.set(data.map((template) => ({ ...template })));
        this.templates.set(data.map((template) => ({ ...template })));
        if (!data.some((template) => template.id === this.selectedId())) {
          this.selectedId.set(data.length > 0 ? data[0].id : null);
        }
        this.isLoading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(readApiError(err, 'Không thể tải danh sách mẫu prompt'));
        this.isLoading.set(false);
      }
    });
  }

  isDirty(id: string): boolean {
    return this.dirtyIds().includes(id);
  }

  patchSelected(patch: Partial<PromptTemplate>): void {
    const id = this.selectedId();
    if (id === null) return;
    this.templates.update((list) => list.map((template) => (template.id === id ? { ...template, ...patch } : template)));
  }

  revertSelected(): void {
    const id = this.selectedId();
    const original = this.savedTemplates().find((template) => template.id === id);
    if (!original) return;
    this.templates.update((list) => list.map((template) => (template.id === id ? { ...original } : template)));
  }

  saveAllTemplates(): void {
    this.isSaving.set(true);
    this.aiService.updatePromptTemplates(this.templates()).subscribe({
      next: () => {
        this.isSaving.set(false);
        this.savedTemplates.set(this.templates().map((template) => ({ ...template })));
        this.toastService.show('Đã lưu mẫu prompt', 'success');
      },
      error: (err) => {
        this.isSaving.set(false);
        this.toastService.show(readApiError(err, 'Không thể lưu mẫu prompt'), 'error');
      }
    });
  }
}
