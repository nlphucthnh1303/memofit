import { Routes } from '@angular/router';
import { Login } from './components/login/login';
import { ForgotPassword } from './components/forgot-password/forgot-password';
import { AuthencationOtp } from './components/authencation-otp/authencation-otp';
import { ChangePassword } from './components/change-password/change-password';
import { Dashboard } from './components/dashboard/dashboard';
import { Vocabulary } from './components/vocabulary/vocabulary';
import { Collection } from './components/collection/collection';
import { otpGuard } from './guards/otp.guard';
import { authGuard } from './guards/auth.guard';
import { Overview } from './components/overview/overview';
import { autoLoginGuard } from './guards/auto-login.guard';
import { RolesComponent } from './components/roles/roles';
import { GlobalConfigsComponent } from './components/global-configs/global-configs';
import { CurriculumPathsComponent } from './components/curriculum/paths/paths';
import { CurriculumStagesComponent } from './components/curriculum/stages/stages';
import { AiReadingStudioComponent } from './components/ai-studio/reading-studio/reading-studio';
import { AiQuestionGeneratorComponent } from './components/ai-studio/question-generator/question-generator';
import { PromptTemplatesComponent } from './components/ai-studio/prompt-templates/prompt-templates';
import { QuestionBankComponent } from './components/question-bank/question-bank';
import { VideoListComponent } from './components/media/video-list/video-list';
import { ExamListComponent } from './components/exams/exam-list/exam-list';
import { ExamDetailComponent } from './components/exams/exam-detail/exam-detail';
import { PlansComponent } from './components/billing/plans/plans';
import { SubscriptionsComponent } from './components/billing/subscriptions/subscriptions';
import { OrdersComponent } from './components/billing/orders/orders';
import { UsersCrmComponent } from './components/crm/users/users';
import { UserProfile360Component } from './components/crm/user-detail/user-detail';
import { ExecutiveAnalyticsComponent } from './components/analytics/executive-analytics';
import { ToeicStudioComponent } from './components/toeic-studio/toeic-studio';
import { Settings } from './components/settings/settings';

export const routes: Routes = [
  { path: 'login', component: Login, canActivate: [autoLoginGuard] },
  { path: 'forgot-password', component: ForgotPassword },
  { path: 'otp', component: AuthencationOtp, canActivate: [otpGuard] },
  { path: 'change-password', component: ChangePassword },
  {
    path: 'dashboard',
    component: Dashboard,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'overview', pathMatch: 'full' },
      { path: 'overview', component: Overview, data: { headerTitle: 'Tổng Quan' } },
      { path: 'toeic-studio', component: ToeicStudioComponent, data: { headerTitle: 'TOEIC 4 Kỹ Năng Studio' } },
      { path: 'roles', component: RolesComponent, data: { headerTitle: 'Vai Trò & Phân Quyền' } },
      { path: 'global-configs', component: GlobalConfigsComponent, data: { headerTitle: 'Cấu Hình Hệ Thống' } },
      { path: 'curriculum/paths', component: CurriculumPathsComponent, data: { headerTitle: 'Quản Lý Lộ Trình' } },
      { path: 'curriculum/stages', component: CurriculumStagesComponent, data: { headerTitle: 'Ải Học & Bài Đọc' } },
      { path: 'ai-studio/reading-studio', component: AiReadingStudioComponent, data: { headerTitle: 'AI Reading Studio' } },
      { path: 'ai-studio/question-generator', component: AiQuestionGeneratorComponent, data: { headerTitle: 'AI Question Generator' } },
      { path: 'ai-studio/prompt-templates', component: PromptTemplatesComponent, data: { headerTitle: 'Cấu Hình Prompt Gemini' } },
      { path: 'question-bank', component: QuestionBankComponent, data: { headerTitle: 'Ngân Hàng Câu Hỏi' } },
      { path: 'media/videos', component: VideoListComponent, data: { headerTitle: 'Video Bài Giảng' } },
      { path: 'exams/list', component: ExamListComponent, data: { headerTitle: 'Quản Lý Đề Thi' } },
      { path: 'exams/:id', component: ExamDetailComponent, data: { headerTitle: 'Chi Tiết Đề Thi' } },
      { path: 'billing/plans', component: PlansComponent, data: { headerTitle: 'Gói Cước PRO' } },
      { path: 'billing/subscriptions', component: SubscriptionsComponent, data: { headerTitle: 'Thuê Bao Đang Chạy' } },
      { path: 'billing/orders', component: OrdersComponent, data: { headerTitle: 'Đối Soát PayOS' } },
      { path: 'crm/users', component: UsersCrmComponent, data: { headerTitle: 'CRM Học Viên' } },
      { path: 'crm/users/:id', component: UserProfile360Component, data: { headerTitle: 'Hồ Sơ 360 Độ' } },
      { path: 'executive-analytics', component: ExecutiveAnalyticsComponent, data: { headerTitle: 'Báo Cáo Điều Hành' } },
      { path: 'vocabulary', component: Collection, data: { headerTitle: 'Bộ Sưu Tập' } },
      { path: 'vocabulary/:id', component: Vocabulary, data: { headerTitle: 'Từ Vựng' } },
      { path: 'settings', component: Settings, data: { headerTitle: 'Cài Đặt' } }
    ]
  },
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: '**', redirectTo: 'login' }
];
