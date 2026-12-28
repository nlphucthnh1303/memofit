import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonComponent, SelectComponent, SelectOption } from '../../ui';

@Component({
  selector: 'app-content-pager',
  standalone: true,
  imports: [FormsModule, ButtonComponent, SelectComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mf-pager">
      <span class="mf-num">
        @if (total() > 0) {
          <b>{{ rangeStart() }}–{{ rangeEnd() }}</b> trong {{ total() }} {{ unit() }}
        } @else {
          <b>0</b> {{ unit() }}
        }
      </span>
      <div class="content-pager-controls">
        @if (pageSizes().length > 1) {
          <div class="content-pager-size">
            <span>Mỗi trang</span>
            <app-select
              size="sm"
              ariaLabel="Số dòng mỗi trang"
              [options]="sizeOptions()"
              [ngModel]="pageSize()"
              (ngModelChange)="pageSizeChange.emit(+$event)"
            />
          </div>
        }
        <div class="mf-pager-pages">
          <app-button [iconOnly]="true" icon="chevron_left" title="Trang trước" [disabled]="page() <= 1" (click)="go(page() - 1)" />
          @for (item of visiblePages(); track $index) {
            @if (item === 0) {
              <span class="mf-pager-btn is-gap">…</span>
            } @else {
              <app-button
                size="sm"
                [variant]="item === page() ? 'outline' : 'ghost'"
                [pressed]="item === page()"
                [ariaLabel]="'Trang ' + item"
                (click)="go(item)"
              >
                {{ item }}
              </app-button>
            }
          }
          <app-button [iconOnly]="true" icon="chevron_right" title="Trang sau" [disabled]="page() >= totalPages()" (click)="go(page() + 1)" />
        </div>
      </div>
    </div>
  `
})
export class ContentPagerComponent {
  readonly page = input.required<number>();
  readonly pageSize = input.required<number>();
  readonly total = input.required<number>();
  readonly unit = input<string>('dòng');
  readonly pageSizes = input<number[]>([]);

  readonly pageChange = output<number>();
  readonly pageSizeChange = output<number>();

  readonly sizeOptions = computed<SelectOption[]>(() => this.pageSizes().map((size) => ({ value: size, label: String(size) })));
  readonly totalPages = computed(() => Math.max(1, Math.ceil(this.total() / Math.max(1, this.pageSize()))));
  readonly rangeStart = computed(() => (this.page() - 1) * this.pageSize() + 1);
  readonly rangeEnd = computed(() => Math.min(this.total(), this.page() * this.pageSize()));

  readonly visiblePages = computed<number[]>(() => {
    const total = this.totalPages();
    const current = this.page();
    if (total <= 7) {
      return Array.from({ length: total }, (_, index) => index + 1);
    }
    if (current <= 4) {
      return [1, 2, 3, 4, 5, 0, total];
    }
    if (current >= total - 3) {
      return [1, 0, total - 4, total - 3, total - 2, total - 1, total];
    }
    return [1, 0, current - 1, current, current + 1, 0, total];
  });

  go(target: number): void {
    if (target >= 1 && target <= this.totalPages() && target !== this.page()) {
      this.pageChange.emit(target);
    }
  }
}
