import React, { useState, useEffect } from 'react';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/button';
import { FormError } from '../../components/ui/FormError';
import { LinkButton } from '../../components/ui/LinkButton';
import { OtpInput } from '../../components/ui/OtpInput';
import { authService } from '../../services/authService';
import { useAuthStore } from '../../stores/authStore';
import { type ApiError } from '../../services/apiClient';

export interface OtpVerificationModalProps {
  isOpen: boolean;
  email: string;
  type?: 'REGISTER' | 'RESET_PASSWORD';
  initialError?: string | null;
  initialCooldown?: number;
  initialSent?: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const OtpVerificationModal: React.FC<OtpVerificationModalProps> = ({
  isOpen,
  email,
  type = 'REGISTER',
  initialError = null,
  initialCooldown = 0,
  initialSent,
  onClose,
  onSuccess
}) => {
  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [countdown, setCountdown] = useState<number>(300);
  const [resendCooldown, setResendCooldown] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isSent, setIsSent] = useState<boolean>(
    initialSent !== undefined ? initialSent : Boolean(!initialError && initialCooldown > 0)
  );

  useEffect(() => {
    if (isOpen) {
      setDigits(['', '', '', '', '', '']);
      setError(initialError || null);
      setCountdown(300);
      setResendCooldown(initialCooldown || 0);
      setIsSent(initialSent !== undefined ? initialSent : Boolean(!initialError && initialCooldown > 0));
    }
  }, [isOpen, initialError, initialCooldown, initialSent]);

  useEffect(() => {
    if (!isOpen) return;
    const timer = setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [isOpen]);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = digits.join('');
    if (code.length !== 6) {
      setError('Vui lòng nhập đủ 6 chữ số mã OTP');
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const res = await authService.verifyOtp(email, code, type);
      if (type === 'REGISTER' && res.data?.accessToken && res.data?.user) {
        useAuthStore.getState().setAuth(res.data.user, res.data.accessToken, res.data.refreshToken);
      }
      onSuccess();
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError?.message || 'Mã xác thực không hợp lệ');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    setError(null);
    try {
      await authService.sendOtp(email, type);
      setIsSent(true);
      setCountdown(300);
      setResendCooldown(60);
    } catch (err) {
      setIsSent(false);
      const apiError = err as ApiError;
      setResendCooldown(0);
      setError(apiError?.message || 'Không thể gửi lại mã xác thực');
    }
  };

  const formatCountdown = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Nhập mã xác thực"
      description={
        isSent
          ? `Mã 6 chữ số đã được gửi tới email ${email}`
          : `Nhập mã 6 chữ số được gửi tới email ${email}`
      }
      maxWidth="sm"
    >
      <form onSubmit={handleVerify} className="flex flex-col gap-4">
        <OtpInput value={digits} onChange={setDigits} autoFocus={isOpen} invalid={Boolean(error)} className="my-1" />

        {error && <FormError message={error} />}

        <div className="flex items-center justify-between gap-3 text-sm text-ink-soft">
          <span>Mã còn hiệu lực <strong className="text-ink tabular-nums">{formatCountdown(countdown)}</strong></span>
          <LinkButton onClick={handleResend} disabled={resendCooldown > 0} className="tabular-nums">
            {resendCooldown > 0 ? `Gửi lại mã (${resendCooldown}s)` : 'Gửi lại mã'}
          </LinkButton>
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          isLoading={isLoading}
          className="w-full mt-1"
        >
          Xác nhận
        </Button>
      </form>
    </Modal>
  );
};
