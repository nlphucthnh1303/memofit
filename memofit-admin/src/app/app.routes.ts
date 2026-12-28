import { Routes } from '@angular/router';
import { Login } from './components/login/login';
import { ForgotPassword } from './components/forgot-password/forgot-password';
import { AuthencationOtp } from './components/authencation-otp/authencation-otp';
import { ChangePassword } from './components/change-password/change-password';
import { Dashboard } from './components/dashboard/dashboard';
import { otpGuard } from './guards/otp.guard';
import { authGuard } from './guards/auth.guard';
import { autoLoginGuard } from './guards/auto-login.guard';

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
      { path: 'overview', loadComponent: () => import('./components/overview/overview').then((m) => m.Overview), data: { headerTitle: 'Tổng quan' } },
      { path: 'path-setup', redirectTo: 'path-setup/foundation', pathMatch: 'full' },
      { path: 'path-setup/foundation', loadComponent: () => import('./components/path-setup/foundation-setup/foundation-setup').then((m) => m.FoundationSetupComponent), data: { headerTitle: 'Thiết lập nền tảng' } },
      { path: 'path-setup/skills', loadComponent: () => import('./components/path-setup/skills-setup/skills-setup').then((m) => m.SkillsSetupComponent), data: { headerTitle: 'Thiết lập 4 kỹ năng' } },
      { path: 'toeic-studio', redirectTo: 'path-setup/foundation', pathMatch: 'full' },
      { path: 'roles', loadComponent: () => import('./components/access-control/access-control').then((m) => m.AccessControlComponent), data: { headerTitle: 'Phân quyền' } },
      { path: 'global-configs', redirectTo: 'settings', pathMatch: 'full' },
      { path: 'curriculum/stages', loadComponent: () => import('./components/curriculum/stages/stages').then((m) => m.CurriculumStagesComponent), data: { headerTitle: 'Ải học & bài đọc' } },
      { path: 'ai-studio/reading-studio', loadComponent: () => import('./components/ai-studio/reading-studio/reading-studio').then((m) => m.AiReadingStudioComponent), data: { headerTitle: 'Soạn bài đọc AI' } },
      { path: 'ai-studio/question-generator', loadComponent: () => import('./components/ai-studio/question-generator/question-generator').then((m) => m.AiQuestionGeneratorComponent), data: { headerTitle: 'Sinh câu hỏi AI' } },
      { path: 'ai-studio/prompt-templates', loadComponent: () => import('./components/ai-studio/prompt-templates/prompt-templates').then((m) => m.PromptTemplatesComponent), data: { headerTitle: 'Mẫu prompt Gemini' } },
      { path: 'question-bank', loadComponent: () => import('./components/question-bank/question-bank').then((m) => m.QuestionBankComponent), data: { headerTitle: 'Ngân hàng câu hỏi' } },
      { path: 'media/videos', loadComponent: () => import('./components/media/video-list/video-list').then((m) => m.VideoListComponent), data: { headerTitle: 'Video bài giảng' } },
      { path: 'exams/list', loadComponent: () => import('./components/exams/exam-list/exam-list').then((m) => m.ExamListComponent), data: { headerTitle: 'Đề thi' } },
      { path: 'exams/:id', loadComponent: () => import('./components/exams/exam-detail/exam-detail').then((m) => m.ExamDetailComponent), data: { headerTitle: 'Chi tiết đề thi' } },
      { path: 'billing/plans', loadComponent: () => import('./components/billing/plans/plans').then((m) => m.PlansComponent), data: { headerTitle: 'Gói cước PRO' } },
      { path: 'billing/subscriptions', loadComponent: () => import('./components/billing/subscriptions/subscriptions').then((m) => m.SubscriptionsComponent), data: { headerTitle: 'Thuê bao' } },
      { path: 'billing/orders', loadComponent: () => import('./components/billing/orders/orders').then((m) => m.OrdersComponent), data: { headerTitle: 'Đơn hàng Stripe' } },
      { path: 'crm/users', loadComponent: () => import('./components/crm/users/users').then((m) => m.UsersCrmComponent), data: { headerTitle: 'Học viên' } },
      { path: 'crm/users/:id', loadComponent: () => import('./components/crm/user-detail/user-detail').then((m) => m.UserProfile360Component), data: { headerTitle: 'Hồ sơ học viên' } },
      { path: 'executive-analytics', loadComponent: () => import('./components/analytics/executive-analytics').then((m) => m.ExecutiveAnalyticsComponent), data: { headerTitle: 'Báo cáo điều hành' } },
      { path: 'vocabulary', loadComponent: () => import('./components/collection/collection').then((m) => m.Collection), data: { headerTitle: 'Kho từ vựng' } },
      { path: 'vocabulary/:id', loadComponent: () => import('./components/vocabulary/vocabulary').then((m) => m.Vocabulary), data: { headerTitle: 'Từ vựng' } },
      { path: 'settings', loadComponent: () => import('./components/global-configs/global-configs').then((m) => m.GlobalConfigsComponent), data: { headerTitle: 'Cài đặt' } },
      { path: 'account', loadComponent: () => import('./components/settings/settings').then((m) => m.Settings), data: { headerTitle: 'Cài đặt tài khoản' } }
    ]
  },
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: '**', redirectTo: 'login' }
];
