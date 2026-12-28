import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { ConfigService, IntegrationConfig, SystemConfig } from '../../services/config.service';
import {
  CatalogOptionsService,
  ConfigDataTypeOption,
  ConfigGroupDefinition,
  readApiError
} from '../../services/catalog-options.service';
import { ToastService } from '../../shared/ui/toast/toast.service';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { FormFieldComponent } from '../../shared/components/form-field/form-field.component';
import { ErrorStateComponent } from '../../shared/components/error-state/error-state.component';
import { TabItem, UI_KIT } from '../../shared/ui';

interface ConfigGroupView {
  id: string;
  label: string;
  items: SystemConfig[];
}

interface IntegrationGroupView {
  code: string;
  label: string;
  items: IntegrationConfig[];
}

interface IntegrationDraft {
  serviceCode: string;
  serviceName: string;
  configKey: string;
  configValue: string;
  isSecret: boolean;
  isEnabled: boolean;
  description: string;
}

interface ConfigDraft {
  key: string;
  value: string;
  dataType: string;
  description: string;
  isPublic: boolean;
}

interface FieldMetadata {
  title: string;
  subtitle: string;
  placeholder: string;
}

const FIELD_METADATA: Record<string, FieldMetadata> = {
  GEMINI_API_KEY: {
    title: 'Khóa API Google Gemini',
    subtitle: 'Dùng để gọi Gemini AI sinh bài đọc, câu hỏi TOEIC và chấm bài Speaking/Writing.',
    placeholder: 'Ví dụ: AIzaSy... (tạo tại Google AI Studio)'
  },
  GEMINI_MODEL_NAME: {
    title: 'Model AI mặc định',
    subtitle: 'Tên phiên bản Gemini dùng khi sinh nội dung và chấm điểm tự động.',
    placeholder: 'Ví dụ: gemini-flash-latest'
  },
  STRIPE_SECRET_KEY: {
    title: 'Stripe Secret Key',
    subtitle: 'Khóa bí mật dùng để tạo phiên thanh toán thẻ Visa/Mastercard trên Stripe.',
    placeholder: 'Ví dụ: sk_test_... (lấy từ Stripe Dashboard -> Developers -> API keys)'
  },
  STRIPE_PUBLISHABLE_KEY: {
    title: 'Stripe Publishable Key',
    subtitle: 'Khóa công khai của tài khoản Stripe (dùng khi nhúng Checkout phía client nếu cần).',
    placeholder: 'Ví dụ: pk_test_... (lấy từ Stripe Dashboard -> Developers -> API keys)'
  },
  STRIPE_WEBHOOK_SECRET: {
    title: 'Stripe Webhook Signing Secret',
    subtitle: 'Khóa bí mật dùng để xác thực chữ ký sự kiện thanh toán từ Stripe Webhook.',
    placeholder: 'Ví dụ: whsec_... (từ Stripe CLI hoặc Webhook endpoint)'
  },
  STRIPE_WEBHOOK_URL: {
    title: 'URL nhận Webhook Stripe',
    subtitle: 'Địa chỉ API công khai để Stripe gửi sự kiện checkout.session.completed về hệ thống.',
    placeholder: 'Ví dụ: https://api.memofit.vn/api/v1/subscriptions/webhook'
  },
  SMTP_HOST: {
    title: 'Máy chủ gửi Email (SMTP Host)',
    subtitle: 'Địa chỉ máy chủ thư dùng để gửi mã OTP đăng ký và đặt lại mật khẩu.',
    placeholder: 'Ví dụ: smtp.gmail.com'
  },
  SMTP_PORT: {
    title: 'Cổng kết nối SMTP',
    subtitle: 'Cổng mạng kết nối tới máy chủ email (thường là 587 cho TLS hoặc 465 cho SSL).',
    placeholder: 'Ví dụ: 587'
  },
  SMTP_USER: {
    title: 'Tài khoản Email gửi đi',
    subtitle: 'Địa chỉ email dùng để đăng nhập máy chủ SMTP và gửi thông báo cho học viên.',
    placeholder: 'Ví dụ: memofit.noreply@gmail.com'
  },
  SMTP_PASS: {
    title: 'Mật khẩu ứng dụng Email',
    subtitle: 'App Password (16 ký tự với Gmail) hoặc mật khẩu SMTP để xác thực gửi thư.',
    placeholder: 'Nhập mật khẩu ứng dụng SMTP'
  },
  SMTP_FROM: {
    title: 'Tên và địa chỉ người gửi hiển thị',
    subtitle: 'Tên thương hiệu và email hiển thị ở mục Người gửi trong hộp thư của học viên.',
    placeholder: 'Ví dụ: "Memofit Platform" <no-reply@memofit.vn>'
  },
  SPEECH_PROVIDER: {
    title: 'Nhà cung cấp chấm phát âm',
    subtitle: 'Dịch vụ nhận diện giọng nói và chấm điểm phát âm cho phần luyện Speaking.',
    placeholder: 'Ví dụ: AZURE_SPEECH, SPEECHACE hoặc OPENAI_WHISPER'
  },
  SPEECH_API_KEY: {
    title: 'Khóa API dịch vụ Giọng nói',
    subtitle: 'Khóa xác thực kết nối tới dịch vụ chấm phát âm Speaking đã chọn.',
    placeholder: 'Nhập API Key của nhà cung cấp Speech'
  },
  SPEECH_REGION: {
    title: 'Khu vực / Endpoint dịch vụ Giọng nói',
    subtitle: 'Mã vùng máy chủ (với Azure Speech) hoặc URL endpoint phụ trợ của dịch vụ Speech.',
    placeholder: 'Ví dụ: southeastasia'
  },
  STORAGE_PROVIDER: {
    title: 'Nơi lưu trữ tệp tải lên',
    subtitle: 'Chọn lưu trực tiếp trên máy chủ (LOCAL) hoặc lưu trữ đám mây (S3, R2).',
    placeholder: 'Ví dụ: LOCAL, S3 hoặc R2'
  },
  STORAGE_UPLOAD_DIR: {
    title: 'Thư mục hoặc Bucket lưu trữ',
    subtitle: 'Tên thư mục cục bộ hoặc tên Bucket trên S3/R2 dùng chứa âm thanh, hình ảnh đề thi.',
    placeholder: 'Ví dụ: uploads hoặc memofit-media'
  },
  STORAGE_MAX_FILE_SIZE_MB: {
    title: 'Dung lượng tệp tối đa (MB)',
    subtitle: 'Giới hạn kích thước tối đa cho mỗi tệp âm thanh, hình ảnh hoặc Excel khi tải lên.',
    placeholder: 'Ví dụ: 25'
  },
  STORAGE_ACCESS_KEY: {
    title: 'Khóa truy cập lưu trữ đám mây',
    subtitle: 'Access Key / Secret dùng khi cấu hình lưu trữ tệp qua Amazon S3 hoặc Cloudflare R2.',
    placeholder: 'Nhập Access Key lưu trữ (để trống nếu dùng LOCAL)'
  },
  DAILY_STUDY_TARGET_MINUTES: {
    title: 'Mục tiêu thời gian học mỗi ngày (phút)',
    subtitle: 'Số phút học mặc định gợi ý cho học viên mới khi chưa tự thiết lập mục tiêu cá nhân.',
    placeholder: 'Ví dụ: 15'
  },
  FOUNDATION_CEFR_LEVELS: {
    title: 'Danh sách 6 cấp độ CEFR phần Nền tảng',
    subtitle: 'Cấu hình tên và mô tả hiển thị cho các cấp độ A1 đến C2 trong lộ trình Nền tảng.',
    placeholder: 'Dữ liệu JSON danh sách cấp độ'
  },
  PRISMA_POOL_SIZE: {
    title: 'Số kết nối tối đa tới cơ sở dữ liệu',
    subtitle: 'Giới hạn số lượng kết nối đồng thời trong Pool của Prisma tới PostgreSQL.',
    placeholder: 'Ví dụ: 10'
  }
};

@Component({
  selector: 'app-global-configs',
  standalone: true,
  imports: [FormsModule, PageHeaderComponent, FormFieldComponent, ErrorStateComponent, ...UI_KIT],
  templateUrl: './global-configs.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class GlobalConfigsComponent implements OnInit {
  private readonly configService = inject(ConfigService);
  private readonly catalogOptions = inject(CatalogOptionsService);
  private readonly toastService = inject(ToastService);

  readonly activeMainTab = signal<string>('integrations');
  readonly configs = signal<SystemConfig[]>([]);
  readonly integrations = signal<IntegrationConfig[]>([]);
  readonly integrationSearch = signal('');
  readonly pendingIntegrations = signal<Record<string, { value?: string; enabled?: boolean }>>({});
  readonly isLoadingIntegrations = signal(false);
  readonly isSavingIntegrations = signal(false);
  readonly isIntegrationModalOpen = signal(false);
  readonly isSavingIntegrationDraft = signal(false);
  readonly integrationDraft = signal<IntegrationDraft>({
    serviceCode: 'CUSTOM',
    serviceName: '',
    configKey: '',
    configValue: '',
    isSecret: false,
    isEnabled: true,
    description: ''
  });
  readonly mainTabs = computed<TabItem[]>(() => [
    { id: 'integrations', label: 'Tích hợp dịch vụ', count: this.integrations().length },
    { id: 'operational', label: 'Tham số vận hành', count: this.configs().length }
  ]);
  readonly filteredIntegrations = computed(() => {
    const term = this.integrationSearch().trim().toLowerCase();
    return this.integrations().filter((item) => {
      if (!term) return true;
      return (
        this.integrationTitle(item).toLowerCase().includes(term) ||
        this.integrationSubtitle(item).toLowerCase().includes(term) ||
        item.service_name.toLowerCase().includes(term) ||
        item.service_code.toLowerCase().includes(term) ||
        item.config_key.toLowerCase().includes(term)
      );
    });
  });
  readonly integrationGroups = computed<IntegrationGroupView[]>(() => {
    const map = new Map<string, IntegrationGroupView>();
    for (const item of this.filteredIntegrations()) {
      let group = map.get(item.service_code);
      if (!group) {
        group = { code: item.service_code, label: item.service_name, items: [] };
        map.set(item.service_code, group);
      }
      group.items.push(item);
    }
    return [...map.values()];
  });
  readonly dirtyIntegrationKeys = computed(() => {
    const pending = this.pendingIntegrations();
    return this.integrations()
      .filter((item) => {
        const entry = pending[item.config_key];
        if (!entry) return false;
        const valueChanged = entry.value !== undefined && entry.value !== item.config_value;
        const enabledChanged = entry.enabled !== undefined && entry.enabled !== item.is_enabled;
        return valueChanged || enabledChanged;
      })
      .map((item) => item.config_key);
  });
  readonly isIntegrationDraftValid = computed(() => {
    const d = this.integrationDraft();
    return (
      /^[A-Z0-9_]+$/.test(d.serviceCode.trim().toUpperCase()) &&
      d.serviceName.trim().length > 0 &&
      /^[A-Z0-9_]+$/.test(d.configKey.trim().toUpperCase())
    );
  });
  readonly dataTypes = signal<ConfigDataTypeOption[]>([]);
  readonly groupDefinitions = signal<ConfigGroupDefinition[]>([]);
  readonly isLoading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly searchTerm = signal('');
  readonly scope = signal('ALL');
  readonly pendingValues = signal<Record<string, string>>({});
  readonly isSavingAll = signal(false);

  readonly isModalOpen = signal(false);
  readonly isEditing = signal(false);
  readonly isSavingDraft = signal(false);
  readonly draft = signal<ConfigDraft>({ key: '', value: '', dataType: '', description: '', isPublic: false });
  readonly pendingDelete = signal<SystemConfig | null>(null);
  readonly isDeleting = signal(false);

  readonly scopeTabs = computed<TabItem[]>(() => {
    const all = this.configs();
    return [
      { id: 'ALL', label: 'Tất cả', count: all.length },
      { id: 'PUBLIC', label: 'Công khai cho ứng dụng học viên', count: all.filter((cfg) => cfg.is_public).length },
      { id: 'PRIVATE', label: 'Nội bộ', count: all.filter((cfg) => !cfg.is_public).length }
    ];
  });

  readonly filteredConfigs = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const scope = this.scope();
    return this.configs().filter((cfg) => {
      if (scope === 'PUBLIC' && !cfg.is_public) return false;
      if (scope === 'PRIVATE' && cfg.is_public) return false;
      if (!term) return true;
      return (
        this.configTitle(cfg).toLowerCase().includes(term) ||
        this.configSubtitle(cfg).toLowerCase().includes(term) ||
        cfg.config_key.toLowerCase().includes(term) ||
        cfg.config_value.toLowerCase().includes(term)
      );
    });
  });

  readonly groups = computed<ConfigGroupView[]>(() => {
    const remaining = [...this.filteredConfigs()];
    const views: ConfigGroupView[] = [];
    for (const definition of this.groupDefinitions()) {
      const items = remaining.filter((cfg) => definition.prefixes.some((prefix) => cfg.config_key.startsWith(prefix)));
      items.forEach((cfg) => remaining.splice(remaining.indexOf(cfg), 1));
      if (items.length > 0) views.push({ id: definition.id, label: definition.label, items });
    }
    if (remaining.length > 0) views.push({ id: 'other', label: 'Khác', items: remaining });
    return views;
  });

  readonly dirtyKeys = computed(() => {
    const pending = this.pendingValues();
    return this.configs()
      .filter((cfg) => pending[cfg.config_key] !== undefined && pending[cfg.config_key] !== cfg.config_value)
      .map((cfg) => cfg.config_key);
  });

  readonly invalidDirtyKeys = computed(() =>
    this.dirtyKeys().filter((key) => {
      const cfg = this.configs().find((item) => item.config_key === key);
      return cfg ? !this.isValueValid(this.editorOf(cfg.data_type), this.pendingValues()[key]) : false;
    })
  );

  readonly draftEditor = computed(() => this.editorOf(this.draft().dataType));
  readonly isDraftValid = computed(() => {
    const draft = this.draft();
    return (
      /^[A-Z0-9_]+$/.test(draft.key.trim().toUpperCase()) &&
      !!draft.dataType &&
      this.isValueValid(this.draftEditor(), draft.value)
    );
  });

  ngOnInit(): void {
    this.catalogOptions.load().subscribe({
      next: (options) => {
        this.dataTypes.set(options.configDataTypes);
        this.groupDefinitions.set(options.configGroups);
      },
      error: () => this.toastService.show('Không thể tải danh mục nhóm tham số', 'error')
    });
    this.loadConfigs();
    this.loadIntegrations();
  }

  loadIntegrations(): void {
    this.isLoadingIntegrations.set(true);
    this.configService.getIntegrations().subscribe({
      next: (res) => {
        this.integrations.set(res.data || []);
        this.pendingIntegrations.set({});
        this.isLoadingIntegrations.set(false);
      },
      error: (err) => {
        this.isLoadingIntegrations.set(false);
        this.toastService.show(readApiError(err, 'Không thể tải cấu hình tích hợp'), 'error');
      }
    });
  }

  integrationTitle(item: IntegrationConfig): string {
    return FIELD_METADATA[item.config_key]?.title ?? this.humanizeKey(item.config_key);
  }

  integrationSubtitle(item: IntegrationConfig): string {
    return FIELD_METADATA[item.config_key]?.subtitle ?? (item.description || item.service_name);
  }

  integrationPlaceholder(item: IntegrationConfig): string {
    if (item.is_secret && item.has_value) {
      return 'Đã thiết lập — nhập khóa mới nếu muốn thay thế';
    }
    return FIELD_METADATA[item.config_key]?.placeholder ?? 'Nhập giá trị cấu hình';
  }

  configTitle(cfg: SystemConfig): string {
    return FIELD_METADATA[cfg.config_key]?.title ?? this.humanizeKey(cfg.config_key);
  }

  configSubtitle(cfg: SystemConfig): string {
    return FIELD_METADATA[cfg.config_key]?.subtitle ?? (cfg.description || 'Thông số vận hành hệ thống');
  }

  configPlaceholder(cfg: SystemConfig): string {
    return FIELD_METADATA[cfg.config_key]?.placeholder ?? (this.editorOf(cfg.data_type) === 'number' ? 'Nhập số' : 'Nhập giá trị');
  }

  private humanizeKey(key: string): string {
    return key
      .toLowerCase()
      .split('_')
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');
  }

  integrationValue(item: IntegrationConfig): string {
    return this.pendingIntegrations()[item.config_key]?.value ?? item.config_value;
  }

  integrationEnabled(item: IntegrationConfig): boolean {
    return this.pendingIntegrations()[item.config_key]?.enabled ?? item.is_enabled;
  }

  isIntegrationDirty(item: IntegrationConfig): boolean {
    return this.dirtyIntegrationKeys().includes(item.config_key);
  }

  setPendingIntegrationValue(item: IntegrationConfig, value: string): void {
    this.pendingIntegrations.update((prev) => ({
      ...prev,
      [item.config_key]: { ...prev[item.config_key], value }
    }));
  }

  setPendingIntegrationEnabled(item: IntegrationConfig, enabled: boolean): void {
    this.pendingIntegrations.update((prev) => ({
      ...prev,
      [item.config_key]: { ...prev[item.config_key], enabled }
    }));
  }

  discardPendingIntegrations(): void {
    this.pendingIntegrations.set({});
  }

  saveAllIntegrations(): void {
    const keys = this.dirtyIntegrationKeys();
    if (keys.length === 0) return;
    const pending = this.pendingIntegrations();
    const requests = keys.map((key) => {
      const item = this.integrations().find((i) => i.config_key === key)!;
      const entry = pending[key];
      return this.configService.updateIntegration(key, {
        ...(entry.value !== undefined && { config_value: entry.value }),
        ...(entry.enabled !== undefined && { is_enabled: entry.enabled }),
        ...(item.is_secret && entry.value === '' && { clear_secret: true })
      });
    });
    this.isSavingIntegrations.set(true);
    forkJoin(requests).subscribe({
      next: () => {
        this.isSavingIntegrations.set(false);
        this.toastService.show(`Đã lưu ${keys.length} cấu hình tích hợp`, 'success');
        this.loadIntegrations();
      },
      error: (err) => {
        this.isSavingIntegrations.set(false);
        this.toastService.show(readApiError(err, 'Không thể lưu cấu hình tích hợp'), 'error');
      }
    });
  }

  openCreateIntegrationModal(): void {
    this.integrationDraft.set({
      serviceCode: '',
      serviceName: '',
      configKey: '',
      configValue: '',
      isSecret: false,
      isEnabled: true,
      description: ''
    });
    this.isIntegrationModalOpen.set(true);
  }

  patchIntegrationDraft(patch: Partial<IntegrationDraft>): void {
    this.integrationDraft.update((prev) => ({ ...prev, ...patch }));
  }

  saveIntegrationDraft(): void {
    if (!this.isIntegrationDraftValid()) return;
    const d = this.integrationDraft();
    this.isSavingIntegrationDraft.set(true);
    this.configService
      .createIntegration({
        service_code: d.serviceCode.trim().toUpperCase(),
        service_name: d.serviceName.trim(),
        config_key: d.configKey.trim().toUpperCase(),
        config_value: d.configValue,
        is_secret: d.isSecret,
        is_enabled: d.isEnabled,
        description: d.description.trim()
      })
      .subscribe({
        next: () => {
          this.isSavingIntegrationDraft.set(false);
          this.isIntegrationModalOpen.set(false);
          this.toastService.show('Đã thêm cấu hình tích hợp dịch vụ', 'success');
          this.loadIntegrations();
        },
        error: (err) => {
          this.isSavingIntegrationDraft.set(false);
          this.toastService.show(readApiError(err, 'Không thể thêm cấu hình tích hợp'), 'error');
        }
      });
  }

  loadConfigs(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);
    this.configService.getConfigs().subscribe({
      next: (res) => {
        this.configs.set(res.data || []);
        this.pendingValues.set({});
        this.isLoading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(readApiError(err, 'Không thể tải cấu hình hệ thống'));
        this.isLoading.set(false);
      }
    });
  }

  typeOption(dataType: string): ConfigDataTypeOption | null {
    const key = (dataType || '').toUpperCase();
    return this.dataTypes().find((option) => option.value === key || option.aliases.includes(key)) ?? null;
  }

  editorOf(dataType: string): ConfigDataTypeOption['editor'] {
    return this.typeOption(dataType)?.editor ?? 'text';
  }

  typeLabel(dataType: string): string {
    return this.typeOption(dataType)?.label ?? dataType;
  }

  isValueValid(editor: ConfigDataTypeOption['editor'], value: string | undefined): boolean {
    if (value === undefined || value === null) return false;
    if (editor === 'number') return value.trim() !== '' && Number.isFinite(Number(value));
    if (editor === 'switch') return value === 'true' || value === 'false';
    if (editor === 'json') {
      try {
        JSON.parse(value);
        return true;
      } catch {
        return false;
      }
    }
    return true;
  }

  currentValue(cfg: SystemConfig): string {
    return this.pendingValues()[cfg.config_key] ?? cfg.config_value;
  }

  numberValue(cfg: SystemConfig): number | null {
    const raw = this.currentValue(cfg);
    return raw.trim() === '' || !Number.isFinite(Number(raw)) ? null : Number(raw);
  }

  isRowDirty(cfg: SystemConfig): boolean {
    return this.dirtyKeys().includes(cfg.config_key);
  }

  setPending(cfg: SystemConfig, value: string | number | boolean | null): void {
    const next = value === null ? '' : String(value);
    this.pendingValues.update((pending) => ({ ...pending, [cfg.config_key]: next }));
  }

  discardPending(): void {
    this.pendingValues.set({});
  }

  saveAllPending(): void {
    const keys = this.dirtyKeys();
    if (keys.length === 0 || this.invalidDirtyKeys().length > 0) return;
    const requests = keys.map((key) => {
      const cfg = this.configs().find((item) => item.config_key === key)!;
      return this.configService.updateConfig(key, {
        config_value: this.pendingValues()[key],
        data_type: this.typeOption(cfg.data_type)?.value ?? cfg.data_type,
        description: cfg.description,
        is_public: cfg.is_public
      });
    });
    this.isSavingAll.set(true);
    forkJoin(requests).subscribe({
      next: () => {
        this.isSavingAll.set(false);
        this.toastService.show(`Đã lưu ${keys.length} tham số`, 'success');
        this.loadConfigs();
      },
      error: (err) => {
        this.isSavingAll.set(false);
        this.toastService.show(readApiError(err, 'Không thể lưu tham số'), 'error');
        this.loadConfigs();
      }
    });
  }

  openCreateModal(): void {
    this.isEditing.set(false);
    this.draft.set({ key: '', value: '', dataType: this.dataTypes()[0]?.value ?? '', description: '', isPublic: false });
    this.isModalOpen.set(true);
  }

  openEditModal(cfg: SystemConfig): void {
    this.isEditing.set(true);
    this.draft.set({
      key: cfg.config_key,
      value: this.currentValue(cfg),
      dataType: this.typeOption(cfg.data_type)?.value ?? cfg.data_type,
      description: cfg.description || '',
      isPublic: !!cfg.is_public
    });
    this.isModalOpen.set(true);
  }

  patchDraft(patch: Partial<ConfigDraft>): void {
    this.draft.update((draft) => {
      const next = { ...draft, ...patch };
      if (patch.dataType && patch.dataType !== draft.dataType && this.editorOf(patch.dataType) === 'switch' && next.value !== 'true') {
        next.value = 'false';
      }
      return next;
    });
  }

  draftNumber(): number | null {
    const raw = this.draft().value;
    return raw.trim() === '' || !Number.isFinite(Number(raw)) ? null : Number(raw);
  }

  saveDraft(): void {
    if (!this.isDraftValid()) return;
    const draft = this.draft();
    this.isSavingDraft.set(true);
    this.configService
      .updateConfig(draft.key.trim().toUpperCase(), {
        config_value: draft.value,
        data_type: draft.dataType,
        description: draft.description.trim(),
        is_public: draft.isPublic
      })
      .subscribe({
        next: () => {
          this.isSavingDraft.set(false);
          this.isModalOpen.set(false);
          this.toastService.show('Đã lưu tham số', 'success');
          this.loadConfigs();
        },
        error: (err) => {
          this.isSavingDraft.set(false);
          this.toastService.show(readApiError(err, 'Không thể lưu tham số'), 'error');
        }
      });
  }

  confirmDelete(): void {
    const cfg = this.pendingDelete();
    if (!cfg) return;
    this.isDeleting.set(true);
    this.configService.deleteConfig(cfg.config_key).subscribe({
      next: () => {
        this.isDeleting.set(false);
        this.pendingDelete.set(null);
        this.toastService.show('Đã xóa tham số', 'success');
        this.loadConfigs();
      },
      error: (err) => {
        this.isDeleting.set(false);
        this.toastService.show(readApiError(err, 'Không thể xóa tham số'), 'error');
      }
    });
  }
}
