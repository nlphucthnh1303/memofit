import { BadgeComponent } from './badge/badge.component';
import { ButtonComponent } from './button/button.component';
import { CheckboxComponent } from './checkbox/checkbox.component';
import { FilePickerComponent } from './file-picker/file-picker.component';
import { InputComponent } from './input/input.component';
import { ListRowComponent } from './list-row/list-row.component';
import { ModalComponent } from './modal/modal.component';
import { OptionComponent } from './select/option.component';
import { SelectComponent } from './select/select.component';
import { SliderComponent } from './slider/slider.component';
import { SwitchComponent } from './switch/switch.component';
import { TabsComponent } from './tabs/tabs.component';
import { TextareaComponent } from './textarea/textarea.component';

export { BadgeComponent, type BadgeTone } from './badge/badge.component';
export { ButtonComponent, type ButtonSize, type ButtonVariant } from './button/button.component';
export { CheckboxComponent } from './checkbox/checkbox.component';
export { FilePickerComponent } from './file-picker/file-picker.component';
export { InputComponent } from './input/input.component';
export { ListRowComponent } from './list-row/list-row.component';
export { ModalComponent } from './modal/modal.component';
export { OptionComponent } from './select/option.component';
export { SelectComponent, type SelectOption } from './select/select.component';
export { SliderComponent } from './slider/slider.component';
export { SwitchComponent } from './switch/switch.component';
export { TabsComponent, type TabItem } from './tabs/tabs.component';
export { TextareaComponent } from './textarea/textarea.component';

export const UI_KIT = [
  BadgeComponent,
  ButtonComponent,
  CheckboxComponent,
  FilePickerComponent,
  InputComponent,
  ListRowComponent,
  ModalComponent,
  OptionComponent,
  SelectComponent,
  SliderComponent,
  SwitchComponent,
  TabsComponent,
  TextareaComponent
] as const;
