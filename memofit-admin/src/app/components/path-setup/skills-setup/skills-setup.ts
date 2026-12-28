import { Component, OnInit, computed, signal } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { ErrorStateComponent } from '../../../shared/components/error-state/error-state.component';
import { FormFieldComponent } from '../../../shared/components/form-field/form-field.component';
import { ContentPagerComponent } from '../../../shared/components/content-pager/content-pager.component';
import { LabelPipe } from '../../../shared/pipes/label.pipe';
import { TabItem, UI_KIT } from '../../../shared/ui';
import { labelledOptions } from '../../../shared/content-select-options';
import { SkillCode } from '../../../services/content-options.service';
import { QuestionItem } from '../../../services/ai.service';
import { SpeakingPromptItem, WritingPromptItem } from '../../../services/toeic-admin.service';
import { PathSetupBase } from '../path-setup-base';

@Component({
  selector: 'app-skills-setup',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MatIconModule, PageHeaderComponent, ErrorStateComponent, FormFieldComponent, ContentPagerComponent, LabelPipe, ...UI_KIT],
  templateUrl: './skills-setup.html'
})
export class SkillsSetupComponent extends PathSetupBase implements OnInit {
  readonly activeSkill = signal<string>('LISTENING');
  readonly isTemplateModalOpen = signal(false);
  readonly isSpeakingModalOpen = signal(false);
  readonly isWritingModalOpen = signal(false);

  readonly skillTabs = computed<TabItem[]>(() =>
    this.skillOptions()
      .filter((option) => option.value !== 'FOUNDATION')
      .map((option) => ({ id: String(option.value), label: option.label }))
  );

  readonly partTabs = computed<TabItem[]>(() => [
    { id: '', label: 'Tất cả Part' },
    ...labelledOptions(this.partsFor(this.activeSkill()), 'part').map((option) => ({
      id: String(option.value),
      label: option.label
    }))
  ]);

  readonly activePart = computed(() => {
    const skill = this.activeSkill();
    if (skill === 'SPEAKING') return this.spPartFilter();
    if (skill === 'WRITING') return this.wrPartFilter();
    return this.tplPartFilter();
  });

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.contentOptions.load((options) => {
      this.applyDefaults(options);
      const firstSkill = (options.skills ?? []).find((skill) => skill !== 'FOUNDATION');
      if (firstSkill) this.selectSkill(firstSkill);
    });
    this.loadSkillData();
  }

  loadSkillData(): void {
    const skill = this.activeSkill();
    if (skill === 'SPEAKING') this.loadSpeakingPrompts();
    else if (skill === 'WRITING') this.loadWritingPrompts();
    else this.loadTemplates();
  }

  selectSkill(skill: string): void {
    this.activeSkill.set(skill);
    if (skill === 'SPEAKING') {
      this.setSpeakingFilter({ part: '' });
      return;
    }
    if (skill === 'WRITING') {
      this.setWritingFilter({ part: '' });
      return;
    }
    this.setTemplateSkill(skill as SkillCode);
    this.setTemplateSkillFilter(skill);
  }

  selectPart(part: string): void {
    const skill = this.activeSkill();
    if (skill === 'SPEAKING') {
      this.setSpeakingFilter({ part });
      return;
    }
    if (skill === 'WRITING') {
      this.setWritingFilter({ part });
      return;
    }
    this.setTemplatePartFilter(part);
  }

  openCreateTemplate(): void {
    super.resetTemplateForm();
    this.setTemplateSkill(this.activeSkill() as SkillCode);
    this.isTemplateModalOpen.set(true);
  }

  openCreateSpeaking(): void {
    super.resetSpeakingForm();
    this.isSpeakingModalOpen.set(true);
  }

  openCreateWriting(): void {
    super.resetWritingForm();
    this.isWritingModalOpen.set(true);
  }

  closeTemplateModal(): void {
    this.isTemplateModalOpen.set(false);
    super.resetTemplateForm();
  }

  closeSpeakingModal(): void {
    this.isSpeakingModalOpen.set(false);
    super.resetSpeakingForm();
  }

  closeWritingModal(): void {
    this.isWritingModalOpen.set(false);
    super.resetWritingForm();
  }

  override editTemplate(item: QuestionItem): void {
    super.editTemplate(item);
    this.isTemplateModalOpen.set(true);
  }

  override editSpeakingPrompt(item: SpeakingPromptItem): void {
    super.editSpeakingPrompt(item);
    this.isSpeakingModalOpen.set(true);
  }

  override editWritingPrompt(item: WritingPromptItem): void {
    super.editWritingPrompt(item);
    this.isWritingModalOpen.set(true);
  }

  override resetTemplateForm(): void {
    super.resetTemplateForm();
    this.isTemplateModalOpen.set(false);
  }

  override resetSpeakingForm(): void {
    super.resetSpeakingForm();
    this.isSpeakingModalOpen.set(false);
  }

  override resetWritingForm(): void {
    super.resetWritingForm();
    this.isWritingModalOpen.set(false);
  }
}
