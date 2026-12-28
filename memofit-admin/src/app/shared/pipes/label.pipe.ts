import { Pipe, PipeTransform } from '@angular/core';
import { LabelKind, labelFor } from '../labels';

@Pipe({
  name: 'mfLabel',
  standalone: true
})
export class LabelPipe implements PipeTransform {
  transform(value: string | null | undefined, kind: LabelKind, fallback = '—'): string {
    return labelFor(kind, value, fallback);
  }
}
