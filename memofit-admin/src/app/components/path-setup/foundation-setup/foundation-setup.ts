import { Component, OnInit } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { ErrorStateComponent } from '../../../shared/components/error-state/error-state.component';
import { FormFieldComponent } from '../../../shared/components/form-field/form-field.component';
import { LabelPipe } from '../../../shared/pipes/label.pipe';
import { UI_KIT } from '../../../shared/ui';
import { PathSetupBase } from '../path-setup-base';

@Component({
  selector: 'app-foundation-setup',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule, PageHeaderComponent, ErrorStateComponent, FormFieldComponent, LabelPipe, ...UI_KIT],
  templateUrl: './foundation-setup.html'
})
export class FoundationSetupComponent extends PathSetupBase implements OnInit {
  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.contentOptions.load((options) => this.applyDefaults(options));
    this.loadFoundation();
  }
}
