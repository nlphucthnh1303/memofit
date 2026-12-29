import { useEffect, useState } from 'react';
import { AppShell } from './components/layout/AppShell';
import { LandingHeroView } from './features/landing/LandingHeroView';
import { RegisterModal } from './features/auth/RegisterModal';
import { OtpVerificationModal } from './features/auth/OtpVerificationModal';
import { LoginModal } from './features/auth/LoginModal';
import { ForgotPasswordModal } from './features/auth/ForgotPasswordModal';
import { OnboardingQuestionnaireModal } from './features/onboarding/OnboardingQuestionnaireModal';
import { FoundationView } from './features/foundation/FoundationView';
import { LearnerDashboardView } from './features/dashboard/LearnerDashboardView';
import { ListeningView } from './features/listening/ListeningView';
import { ReadingView } from './features/reading/ReadingView';
import { SpeakingView } from './features/speaking/SpeakingView';
import { WritingView } from './features/writing/WritingView';
import { PaymentModal } from './features/payment/PaymentModal';
import { SrsReviewView } from './features/srs/SrsReviewView';
import { NotebookView } from './features/notebook/NotebookView';
import { ExamView } from './features/exam/ExamView';
import { UserProfileView } from './features/profile/UserProfileView';
import { useGameStore } from './stores/gameStore';
import { useAuthStore } from './stores/authStore';
import { useToast } from './components/feedback/ToastContainer';
import { subscriptionService } from './services/subscriptionService';

export function App() {
  const { activeTab, enabledMenus, refreshAccessContext, setPro } = useGameStore();
  const { isAuthenticated } = useAuthStore();
  const { showToast } = useToast();

  const [isPaymentOpen, setIsPaymentOpen] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) return;
    const params = new URLSearchParams(window.location.search);
    const paymentStatus = params.get('payment');
    const orderCode = params.get('orderCode');
    const sessionId = params.get('session_id');
    if (!paymentStatus) return;

    const cleanUrl = () => {
      window.history.replaceState({}, document.title, window.location.pathname);
    };

    if (paymentStatus === 'cancel') {
      showToast('Bạn đã hủy phiên thanh toán Stripe', 'info');
      cleanUrl();
      return;
    }

    if (paymentStatus === 'success' && orderCode) {
      subscriptionService
        .verifySession(orderCode, sessionId)
        .then(async (res) => {
          if (res?.success) {
            setPro(true);
            await refreshAccessContext().catch(() => {});
            showToast('Thanh toán Stripe thành công! Gói PRO đã được kích hoạt.', 'success');
          } else {
            showToast('Đơn hàng đang chờ xác nhận thanh toán từ Stripe', 'info');
          }
        })
        .catch(() => {
          showToast('Không thể xác thực trạng thái thanh toán Stripe', 'error');
        })
        .finally(cleanUrl);
    }
  }, [isAuthenticated, refreshAccessContext, setPro, showToast]);

  const [authModal, setAuthModal] = useState<'LOGIN' | 'REGISTER' | 'OTP' | 'FORGOT' | 'ONBOARDING' | null>(null);
  const [pendingEmail, setPendingEmail] = useState('');
  const [otpInitialError, setOtpInitialError] = useState<string | null>(null);
  const [otpInitialCooldown, setOtpInitialCooldown] = useState<number>(0);
  const [otpInitialSent, setOtpInitialSent] = useState<boolean>(false);

  if (!isAuthenticated) {
    return (
      <>
        <LandingHeroView
          onGetStarted={() => setAuthModal('REGISTER')}
          onLogin={() => setAuthModal('LOGIN')}
        />

        <RegisterModal
          isOpen={authModal === 'REGISTER'}
          onClose={() => setAuthModal(null)}
          onSuccess={(email, initialError, initialCooldown) => {
            setPendingEmail(email);
            setOtpInitialError(initialError ?? null);
            setOtpInitialCooldown(initialCooldown ?? 0);
            setOtpInitialSent(!initialError && (initialCooldown ?? 0) > 0);
            setAuthModal('OTP');
          }}
          onSwitchToLogin={() => setAuthModal('LOGIN')}
        />

        <OtpVerificationModal
          isOpen={authModal === 'OTP'}
          email={pendingEmail}
          type="REGISTER"
          initialError={otpInitialError}
          initialCooldown={otpInitialCooldown}
          initialSent={otpInitialSent}
          onClose={() => {
            setAuthModal(null);
            setOtpInitialError(null);
            setOtpInitialCooldown(0);
            setOtpInitialSent(false);
          }}
          onSuccess={() => {
            showToast('Xác thực tài khoản thành công', 'success');
            setAuthModal('ONBOARDING');
          }}
        />

        <LoginModal
          isOpen={authModal === 'LOGIN'}
          onClose={() => setAuthModal(null)}
          onSuccess={() => {
            showToast('Đăng nhập thành công', 'success');
            setAuthModal(null);
          }}
          onSwitchToRegister={() => setAuthModal('REGISTER')}
          onSwitchToForgot={() => setAuthModal('FORGOT')}
        />

        <ForgotPasswordModal
          isOpen={authModal === 'FORGOT'}
          onClose={() => setAuthModal(null)}
          onSuccess={() => {
            showToast('Đặt lại mật khẩu thành công. Vui lòng đăng nhập lại', 'success');
            setAuthModal('LOGIN');
          }}
          onSwitchToLogin={() => setAuthModal('LOGIN')}
        />

        <OnboardingQuestionnaireModal
          isOpen={authModal === 'ONBOARDING'}
          onClose={() => setAuthModal(null)}
          onCompleted={() => {
            showToast('Chào mừng bạn đến với lộ trình TOEIC 4 kỹ năng Memofit', 'success');
            setAuthModal(null);
          }}
        />
      </>
    );
  }

  return (
    <AppShell onOpenPayment={() => setIsPaymentOpen(true)}>
      <div className="flex flex-col w-full">
        {enabledMenus.includes(activeTab) ? (
          <>
            {activeTab === 'dashboard' && <LearnerDashboardView />}
            {activeTab === 'foundation' && <FoundationView onOpenPayment={() => setIsPaymentOpen(true)} />}
            {activeTab === 'listening' && <ListeningView onOpenPayment={() => setIsPaymentOpen(true)} />}
            {activeTab === 'reading' && <ReadingView onOpenPayment={() => setIsPaymentOpen(true)} />}
            {activeTab === 'speaking' && <SpeakingView onOpenPayment={() => setIsPaymentOpen(true)} />}
            {activeTab === 'writing' && <WritingView onOpenPayment={() => setIsPaymentOpen(true)} />}
            {activeTab === 'srs' && <SrsReviewView />}
            {activeTab === 'notebook' && <NotebookView />}
            {activeTab === 'exam' && <ExamView onOpenPayment={() => setIsPaymentOpen(true)} />}
            {activeTab === 'profile' && <UserProfileView onOpenPayment={() => setIsPaymentOpen(true)} />}
          </>
        ) : (
          <div className="mx-auto max-w-md my-12 rounded-2xl border-2 border-line bg-surface p-6 text-center">
            <p className="font-heading text-base font-bold text-ink">Tính năng hiện đang bị khóa</p>
            <p className="mt-2 text-sm text-ink-muted">
              Tính năng này chưa được bật cho gói cước hoặc tài khoản của bạn.
            </p>
          </div>
        )}
      </div>

      {authModal === 'ONBOARDING' && (
        <OnboardingQuestionnaireModal
          isOpen={true}
          onClose={() => setAuthModal(null)}
          onCompleted={() => {
            showToast('Chào mừng bạn đến với lộ trình TOEIC 4 kỹ năng Memofit', 'success');
            setAuthModal(null);
          }}
        />
      )}

      {isPaymentOpen && <PaymentModal onClose={() => setIsPaymentOpen(false)} />}
    </AppShell>
  );
}

export default App;
