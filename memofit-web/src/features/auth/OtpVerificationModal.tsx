import React, { useState, useEffect, useRef } from 'react';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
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
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (isOpen) {
      setDigits(['', '', '', '', '', '']);
      setError(initialError || null);
      setCountdown(300);
      setResendCooldown(initialCooldown || 0);
      setIsSent(initialSent !== undefined ? initialSent : Boolean(!initialError && initialCooldown > 0));
      setTimeout(() => {
        inputsRef.current[0]?.focus();
      }, 100);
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

  const handleChange = (index: number, value: string) => {
    const char = value.slice(-1);
    if (char && !/^\d+$/.test(char)) return;

    const newDigits = [...digits];
    newDigits[index] = char;
    setDigits(newDigits);

    if (char && index < 5) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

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
      title="Xác thực mã bảo mật OTP"
      description={
        isSent
          ? `Mã 6 chữ số đã được gửi tới email ${email}`
          : `Nhập mã 6 chữ số được gửi tới email ${email}`
      }
      maxWidth="sm"
    >
      <form onSubmit={handleVerify} className="flex flex-col gap-4 mt-2">
        <div className="flex justify-between gap-2 my-2">
          {digits.map((digit, idx) => (
            <input
              key={idx}
              ref={(el) => {
                inputsRef.current[idx] = el;
              }}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(idx, e.target.value)}
              onKeyDown={(e) => handleKeyDown(idx, e)}
              className="w-11 h-13 text-center text-xl font-bold rounded-xl border border-[#e1e5e8] dark:border-[#1c3b4a] bg-white dark:bg-[#0a2533] text-[#001e2b] dark:text-[#f9fbfa] focus:border-[#00ed64] focus:ring-2 focus:ring-[#00ed64]/20 outline-none transition-all shadow-xs"
            />
          ))}
        </div>

        {error && (
          <div className="text-xs text-[#ea2b2b] bg-[#fee2e2]/60 dark:bg-[#3d1414]/60 p-2.5 rounded-lg border border-[#ea2b2b]/30 text-center">
            {error}
          </div>
        )}

        <div className="flex items-center justify-between text-xs text-[#5c6c7a] dark:text-[#a8b3bc] px-1">
          <span>Thời gian còn lại: <strong>{formatCountdown(countdown)}</strong></span>
          <button
            type="button"
            onClick={handleResend}
            disabled={resendCooldown > 0}
            className="font-semibold text-[#00684a] dark:text-[#00ed64] hover:underline disabled:opacity-50 disabled:hover:no-underline cursor-pointer disabled:cursor-not-allowed"
          >
            {resendCooldown > 0 ? `Gửi lại mã (${resendCooldown}s)` : 'Gửi lại mã'}
          </button>
        </div>

        <Button
          type="submit"
          variant="primary"
          size="md"
          isLoading={isLoading}
          className="w-full mt-2"
        >
          Xác nhận kích hoạt
        </Button>
      </form>
    </Modal>
  );
};
