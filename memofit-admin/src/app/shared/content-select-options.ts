import { LabelKind, labelFor } from './labels';
import { SelectOption } from './ui';

export function labelledOptions(values: readonly string[], kind?: LabelKind): SelectOption[] {
  return values.map((value) => ({ value, label: kind ? labelFor(kind, value) : value }));
}

export function withAllOption(allLabel: string, options: SelectOption[]): SelectOption[] {
  return [{ value: '', label: allLabel }, ...options];
}

export function withEmptyOption(emptyLabel: string, options: SelectOption[]): SelectOption[] {
  return [{ value: null, label: emptyLabel }, ...options];
}
