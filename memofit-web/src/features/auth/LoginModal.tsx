import React, { useState } from 'react';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/input';
import { Button } from '../../components/ui/button';
import { FormError } from '../../components/ui/FormError';
import { LinkButton } from '../../components/ui/LinkButton';
import { authService } from '../../services/authService';
import { useAuthStore } from '../../stores/authStore';
import { type ApiError } from '../../services/apiClient';

export interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  onSwitchToRegister: () => void;
  onSwitchToForgot: () => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  onSwitchToRegister,
  onSwitchToForgot
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const setAuth = useAuthStore((state) => state.setAuth);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError('Vui lòng nhập đầy đủ email và mật khẩu');
      return;
    }

    setIsLoading(true);
    try {
      const response = await authService.login({ email, password });
      setAuth(response.data.user, response.data.accessToken, response.data.refreshToken);
      onSuccess();
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError?.message || 'Email hoặc mật khẩu không chính xác');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Đăng nhập tài khoản"
      description="Đăng nhập để tiếp tục lộ trình học của bạn"
      maxWidth="sm"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input
          label="Địa chỉ email"
          type="email"
          placeholder="name@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <div className="flex flex-col gap-2">
          <Input
            label="Mật khẩu"
            type="password"
            placeholder="Nhập mật khẩu"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <div className="text-right">
            <LinkButton tone="muted" className="text-sm" onClick={onSwitchToForgot}>
              Quên mật khẩu?
            </LinkButton>
          </div>
        </div>

        {error && <FormError message={error} />}

        <Button
          type="submit"
          variant="primary"
          size="lg"
          isLoading={isLoading}
          className="w-full mt-1"
        >
          Đăng nhập ngay
        </Button>

        <div className="text-center">
          <span className="text-sm text-ink-soft">
            Chưa có tài khoản?{' '}
            <LinkButton onClick={onSwitchToRegister}>Đăng ký miễn phí</LinkButton>
          </span>
        </div>
      </form>
    </Modal>
  );
};
