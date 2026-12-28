import { ChangeDetectionStrategy, Component, DOCUMENT, OnDestroy, OnInit, inject, input, output } from '@angular/core';
import { A11yModule } from '@angular/cdk/a11y';
import { ButtonComponent } from '../button/button.component';

let modalSequence = 0;
let openModalCount = 0;

@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [A11yModule, ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'requestClose()' },
  template: `
    <div class="mf-modal-overlay" (mousedown)="onOverlayPress($event)">
      <div
        class="mf-modal"
        [class.is-sm]="size() === 'sm'"
        [class.is-lg]="size() === 'lg'"
        [class.is-xl]="size() === 'xl'"
        role="dialog"
        aria-modal="true"
        [attr.aria-labelledby]="titleId"
        cdkTrapFocus
        [cdkTrapFocusAutoCapture]="true"
      >
        <div class="mf-modal-header">
          <div class="mf-modal-heading">
            <h2 class="mf-modal-title" [id]="titleId">{{ heading() }}</h2>
            @if (subtitle()) {
              <p class="mf-modal-subtitle">{{ subtitle() }}</p>
            }
          </div>
          <app-button [iconOnly]="true" icon="close" title="Đóng" (click)="requestClose()" />
        </div>
        <div class="mf-modal-body" [class.is-flush]="flush()">
          <ng-content />
        </div>
        <div class="mf-modal-footer">
          <ng-content select="[modalFooter]" />
        </div>
      </div>
    </div>
  `
})
export class ModalComponent implements OnInit, OnDestroy {
  readonly heading = input.required<string>();
  readonly subtitle = input<string>();
  readonly size = input<'sm' | 'md' | 'lg' | 'xl'>('md');
  readonly flush = input<boolean>(false);
  readonly dismissible = input<boolean>(true);
  readonly closed = output<void>();

  readonly titleId = `mf-modal-title-${++modalSequence}`;
  private readonly document = inject(DOCUMENT);

  ngOnInit(): void {
    openModalCount += 1;
    this.document.body.classList.add('mf-scroll-lock');
  }

  ngOnDestroy(): void {
    openModalCount = Math.max(0, openModalCount - 1);
    if (openModalCount === 0) {
      this.document.body.classList.remove('mf-scroll-lock');
    }
  }

  requestClose(): void {
    if (this.dismissible()) this.closed.emit();
  }

  onOverlayPress(event: MouseEvent): void {
    if (event.target === event.currentTarget) this.requestClose();
  }
}
