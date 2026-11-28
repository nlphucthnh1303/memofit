import { useState } from 'react';
import { AppShell } from './components/layout/AppShell';
import { LandingHeroView } from './features/landing/LandingHeroView';
import { RegisterModal } from './features/auth/RegisterModal';
import { OtpVerificationModal } from './features/auth/OtpVerificationModal';
import { LoginModal } from './features/auth/LoginModal';
import { ForgotPasswordModal } from './features/auth/ForgotPasswordModal';
import { OnboardingQuestionnaireModal } from './features/onboarding/OnboardingQuestionnaireModal';
import { FoundationView } from './features/foundation/FoundationView';
import { ListeningView } from './features/listening/ListeningView';
import { ReadingView } from './features/reading/ReadingView';
import { SpeakingView } from './features/speaking/SpeakingView';
import { WritingView } from './features/writing/WritingView';
import { AdaptiveView } from './features/adaptive/AdaptiveView';
import { ExamView } from './features/exam/ExamView';
import { PaymentModal } from './features/payment/PaymentModal';
import { SrsReviewView } from './features/srs/SrsReviewView';
import { UserProfileView } from './features/profile/UserProfileView';
import { useGameStore } from './stores/gameStore';
import { useAuthStore } from './stores/authStore';
import { useToast } from './components/feedback/ToastContainer';

export function App() {
  const { activeTab } = useGameStore();
  const { isAuthenticated } = useAuthStore();
  const { showToast } = useToast();

  const [isPaymentOpen, setIsPaymentOpen] = useState(false);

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
          onSwitchToOtp={(email) => {
            setPendingEmail(email);
            setOtpInitialError(null);
            setOtpInitialCooldown(0);
            setOtpInitialSent(false);
            setAuthModal('OTP');
          }}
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
        {activeTab === 'foundation' && <FoundationView onOpenPayment={() => setIsPaymentOpen(true)} />}
        {activeTab === 'listening' && <ListeningView onOpenPayment={() => setIsPaymentOpen(true)} />}
        {activeTab === 'reading' && <ReadingView onOpenPayment={() => setIsPaymentOpen(true)} />}
        {activeTab === 'speaking' && <SpeakingView onOpenPayment={() => setIsPaymentOpen(true)} />}
        {activeTab === 'writing' && <WritingView onOpenPayment={() => setIsPaymentOpen(true)} />}
        {activeTab === 'adaptive' && <AdaptiveView />}
        {activeTab === 'srs' && <SrsReviewView />}
        {activeTab === 'exam' && <ExamView />}
        {activeTab === 'profile' && <UserProfileView onOpenPayment={() => setIsPaymentOpen(true)} />}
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
