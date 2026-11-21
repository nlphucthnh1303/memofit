import React, { useState, useEffect } from 'react';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { authService } from '../../services/authService';

export interface ForgotPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  onSwitchToLogin: () => void;
}

export const ForgotPasswordModal: React.FC<ForgotPasswordModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  onSwitchToLogin
}) => {
  const [step, setStep] = useState<'EMAIL' | 'RESET'>('EMAIL');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setStep('EMAIL');
      setOtp('');
      setNewPassword('');
      setError(null);
    }
  }, [isOpen]);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim()) {
      setError('Vui lòng nhập địa chỉ email');
      return;
    }

    setIsLoading(true);
    try {
      await authService.sendOtp(email, 'RESET_PASSWORD');
      setStep('RESET');
    } catch (err: any) {
      setError(err?.message || 'Không thể gửi mã xác nhận. Vui lòng thử lại');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!otp.trim() || !newPassword) {
      setError('Vui lòng nhập đầy đủ mã OTP và mật khẩu mới');
      return;
    }

    if (newPassword.length < 6) {
      setError('Mật khẩu mới phải có tối thiểu 6 ký tự');
      return;
    }

    setIsLoading(true);
    try {
      await authService.resetPassword({ email, password: newPassword, otp });
      onSuccess();
    } catch (err: any) {
      setError(err?.message || 'Đặt lại mật khẩu thất bại');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={step === 'EMAIL' ? 'Quên mật khẩu' : 'Đặt lại mật khẩu'}
      description={
        step === 'EMAIL'
          ? 'Nhập email để nhận mã OTP khôi phục mật khẩu'
          : `Nhập mã OTP 6 số đã gửi tới ${email} và mật khẩu mới`
      }
      maxWidth="sm"
    >
      {step === 'EMAIL' ? (
        <form onSubmit={handleSendOtp} className="flex flex-col gap-4 mt-2">
          <Input
            label="Địa chỉ email đã đăng ký"
            type="email"
            placeholder="name@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          {error && (
            <div className="text-xs text-[#ea2b2b] bg-[#fee2e2]/60 dark:bg-[#3d1414]/60 p-2.5 rounded-lg border border-[#ea2b2b]/30">
              {error}
            </div>
          )}

          <Button
            type="submit"
            variant="primary"
            size="md"
            isLoading={isLoading}
            className="w-full mt-2"
          >
            Gửi mã xác nhận
          </Button>

          <div className="text-center mt-2">
            <button
              type="button"
              onClick={onSwitchToLogin}
              className="text-xs text-[#5c6c7a] dark:text-[#a8b3bc] hover:underline"
            >
              Quay lại đăng nhập
            </button>
          </div>
        </form>
      ) : (
        <form onSubmit={handleResetPassword} className="flex flex-col gap-4 mt-2">
          <Input
            label="Mã OTP 6 chữ số"
            placeholder="123456"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            maxLength={6}
            required
          />

          <Input
            label="Mật khẩu mới"
            type="password"
            placeholder="Tối thiểu 6 ký tự"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />

          {error && (
            <div className="text-xs text-[#ea2b2b] bg-[#fee2e2]/60 dark:bg-[#3d1414]/60 p-2.5 rounded-lg border border-[#ea2b2b]/30">
              {error}
            </div>
          )}

          <Button
            type="submit"
            variant="primary"
            size="md"
            isLoading={isLoading}
            className="w-full mt-2"
          >
            Đổi mật khẩu & Đăng nhập
          </Button>

          <div className="text-center mt-2">
            <button
              type="button"
              onClick={() => setStep('EMAIL')}
              className="text-xs text-[#5c6c7a] dark:text-[#a8b3bc] hover:underline"
            >
              Gửi lại tới email khác
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
};
