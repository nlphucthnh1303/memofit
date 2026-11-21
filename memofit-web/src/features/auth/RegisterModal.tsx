import React, { useState } from 'react';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { authService } from '../../services/authService';
import { type ApiError } from '../../services/apiClient';

export interface RegisterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (email: string, initialError?: string | null, initialCooldown?: number) => void;
  onSwitchToLogin: () => void;
}

export const RegisterModal: React.FC<RegisterModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  onSwitchToLogin
}) => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!username.trim() || !email.trim() || !password) {
      setError('Vui lòng điền đầy đủ các thông tin yêu cầu');
      return;
    }

    if (password.length < 6) {
      setError('Mật khẩu phải có tối thiểu 6 ký tự');
      return;
    }

    setIsLoading(true);
    try {
      await authService.register({ username, email, password });
      let sendError: string | null = null;
      let sendSuccess = false;
      try {
        await authService.sendOtp(email, 'REGISTER');
        sendSuccess = true;
      } catch (otpErr) {
        const apiError = otpErr as ApiError;
        sendError = apiError?.message || 'Không thể gửi mã xác thực';
      }
      onSuccess(email, sendError, sendSuccess ? 60 : 0);
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError?.message || 'Đăng ký thất bại. Vui lòng kiểm tra lại');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Tạo tài khoản học viên"
      description="Đăng ký tài khoản để bắt đầu lộ trình học cá nhân hóa"
      maxWidth="sm"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-2">
        <Input
          label="Tên hiển thị"
          placeholder="Ví dụ: Nguyễn Văn A"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />

        <Input
          label="Địa chỉ email"
          type="email"
          placeholder="name@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <Input
          label="Mật khẩu"
          type="password"
          placeholder="Tối thiểu 6 ký tự"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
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
          Tiếp tục xác thực OTP
        </Button>

        <div className="text-center mt-2">
          <span className="text-xs text-[#5c6c7a] dark:text-[#a8b3bc]">
            Đã có tài khoản?{' '}
            <button
              type="button"
              onClick={onSwitchToLogin}
              className="font-semibold text-[#00684a] dark:text-[#00ed64] hover:underline"
            >
              Đăng nhập
            </button>
          </span>
        </div>
      </form>
    </Modal>
  );
};
