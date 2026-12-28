import { ChangeDetectionStrategy, Component, ElementRef, input, output, signal, viewChild } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-file-picker',
  standalone: true,
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'mf-input-host' },
  template: `
    <div
      class="mf-file"
      [class.is-dragging]="dragging()"
      [class.is-disabled]="disabled()"
      (dragover)="onDragOver($event)"
      (dragleave)="dragging.set(false)"
      (drop)="onDrop($event)"
    >
      <input
        #native
        type="file"
        class="mf-file-native"
        [accept]="accept()"
        [multiple]="multiple()"
        [disabled]="disabled()"
        [attr.aria-label]="label()"
        (change)="onNativeChange(native)"
      />
      <mat-icon aria-hidden="true">{{ icon() }}</mat-icon>
      <span class="mf-file-text">
        <span class="mf-file-label">{{ fileName() || label() }}</span>
        @if (hint() && !fileName()) {
          <span class="mf-file-hint">{{ hint() }}</span>
        }
      </span>
      <button type="button" class="mf-btn mf-btn-secondary mf-btn-sm" [disabled]="disabled()" (click)="native.click()">
        {{ fileName() ? 'Đổi tệp' : 'Chọn tệp' }}
      </button>
    </div>
  `
})
export class FilePickerComponent {
  readonly accept = input<string>('');
  readonly label = input<string>('Kéo thả tệp vào đây');
  readonly hint = input<string>();
  readonly icon = input<string>('upload_file');
  readonly multiple = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly picked = output<File[]>();

  readonly dragging = signal(false);
  readonly fileName = signal('');
  private readonly native = viewChild.required<ElementRef<HTMLInputElement>>('native');

  reset(): void {
    this.fileName.set('');
    this.native().nativeElement.value = '';
  }

  onNativeChange(element: HTMLInputElement): void {
    this.emit(Array.from(element.files ?? []));
  }

  onDragOver(event: DragEvent): void {
    if (this.disabled()) return;
    event.preventDefault();
    this.dragging.set(true);
  }

  onDrop(event: DragEvent): void {
    if (this.disabled()) return;
    event.preventDefault();
    this.dragging.set(false);
    this.emit(Array.from(event.dataTransfer?.files ?? []));
  }

  private emit(files: File[]): void {
    if (files.length === 0) return;
    const accepted = this.multiple() ? files : files.slice(0, 1);
    this.fileName.set(accepted.map((file) => file.name).join(', '));
    this.picked.emit(accepted);
  }
}
