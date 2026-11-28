import React, { useState, useEffect } from "react";
import { Check, QrCode, Clock, ExternalLink, RefreshCw } from "lucide-react";
import confetti from "canvas-confetti";
import { useGameStore } from "../../stores/gameStore";
import {
  subscriptionService,
  type SubscriptionPlan,
  type CheckoutSession,
  type SubscriptionOrder
} from "../../services/subscriptionService";
import { useToast } from "../../components/feedback/ToastContainer";
import { type ApiError } from "../../services/apiClient";
import { Modal } from "../../components/ui/Modal";
import { Button, Spinner } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import { FormError } from "../../components/ui/FormError";

interface PaymentModalProps {
  onClose: () => void;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({ onClose }) => {
  const { setPro } = useGameStore();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<"pricing" | "history">("pricing");
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [selectedPlanId, setSelectedPlanId] = useState<number | null>(null);
  const [checkoutSession, setCheckoutSession] = useState<CheckoutSession | null>(null);
  const [orders, setOrders] = useState<SubscriptionOrder[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  useEffect(() => {
    loadPlans();
  }, []);

  const loadPlans = async () => {
    try {
      setIsLoading(true);
      const data = await subscriptionService.getPlans();
      setPlans(data);
      if (data.length > 0) {
        setSelectedPlanId(data[0].id);
      }
    } catch (error) {
      const apiError = error as ApiError;
      showToast(apiError?.message || "Không thể tải danh sách gói cước", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const loadOrders = async () => {
    try {
      setIsLoading(true);
      const data = await subscriptionService.getMyOrders();
      setOrders(data);
    } catch (error) {
      const apiError = error as ApiError;
      showToast(apiError?.message || "Không thể tải lịch sử đơn hàng", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleTabChange = (tab: "pricing" | "history") => {
    setActiveTab(tab);
    if (tab === "history") {
      loadOrders();
    }
  };

  const handleStartCheckout = async () => {
    if (!selectedPlanId) return;
    setCheckoutError(null);
    try {
      setIsProcessing(true);
      const session = await subscriptionService.createCheckout(selectedPlanId);
      setCheckoutSession(session);
    } catch (error) {
      const apiError = error as ApiError;
      setCheckoutError(apiError?.message || "Không thể khởi tạo phiên thanh toán");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleConfirmPaid = async () => {
    if (!checkoutSession) return;
    try {
      setIsProcessing(true);
      const res = await subscriptionService.simulateWebhookSuccess(checkoutSession.orderCode);
      if (res?.status === "PENDING" || res?.status === "pending") {
        showToast("Đơn hàng đang chờ ngân hàng xử lý", "info");
        return;
      }
      setPro(true);
      confetti({
        particleCount: 150,
        spread: 100,
        origin: { y: 0.5 }
      });
      showToast("Kích hoạt gói PRO thành công!", "success");
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (error) {
      const apiError = error as ApiError;
      showToast(apiError?.message || "Xác thực thanh toán thất bại", "error");
    } finally {
      setIsProcessing(false);
    }
  };

  const formatVnd = (amount: number) => {
    return new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(amount);
  };

  return (
    <Modal isOpen onClose={onClose} title="Memofit PRO" maxWidth="lg">
      <div className="flex flex-col gap-5">
        <div role="tablist" aria-label="Thanh toán" className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-sunken border border-line">
          {([
            { id: "pricing", label: "Gói cước PRO" },
            { id: "history", label: "Lịch sử đơn hàng" }
          ] as const).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={`h-9 rounded-lg text-sm font-medium transition-colors ${
                activeTab === tab.id ? "bg-surface text-ink border border-line font-semibold" : "text-ink-soft hover:text-ink"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === "pricing" && !checkoutSession && (
          <div className="flex flex-col gap-4">
            <p className="text-[15px] text-ink-soft leading-relaxed">
              Mở khóa toàn bộ kho đề kiểm tra và trợ lý gia sư AI.
            </p>

            {checkoutError && (
              <FormError message={checkoutError}>
                <button
                  type="button"
                  onClick={handleStartCheckout}
                  disabled={isProcessing}
                  className="self-start inline-flex items-center gap-1.5 font-bold underline underline-offset-2 disabled:opacity-50"
                >
                  <RefreshCw className={`w-4 h-4 ${isProcessing ? "animate-spin" : ""}`} strokeWidth={2.5} />
                  <span>Thử lại</span>
                </button>
              </FormError>
            )}

            {isLoading ? (
              <div className="py-10 flex justify-center">
                <Spinner className="w-8 h-8 text-brand" />
              </div>
            ) : plans.length === 0 ? (
              <p className="rounded-2xl bg-sunken px-4 py-6 text-center text-[15px] text-ink-soft">Hiện chưa có gói cước nào.</p>
            ) : (
              <div role="radiogroup" aria-label="Chọn gói cước" className="flex flex-col gap-3">
                {plans.map((p) => {
                  const isSelected = selectedPlanId === p.id;
                  const finalPrice = p.discount_price || p.price;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => setSelectedPlanId(p.id)}
                      className={`p-4 rounded-xl border text-left flex items-start justify-between gap-3 transition-colors ${
                        isSelected
                          ? "bg-brand-soft border-brand-line"
                          : "bg-surface border-line-strong hover:bg-sunken"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`text-base font-extrabold ${isSelected ? "text-brand-ink" : "text-ink"}`}>{p.name}</span>
                          {p.discount_price && (
                            <Badge variant="accent" size="sm">
                              Tiết kiệm {Math.round(((p.price - p.discount_price) / p.price) * 100)}%
                            </Badge>
                          )}
                        </div>
                        {p.description && <p className="text-sm text-ink-soft mt-1 leading-relaxed">{p.description}</p>}
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-base font-extrabold text-ink">{formatVnd(finalPrice)}</div>
                        {p.discount_price && <div className="text-sm line-through text-ink-muted">{formatVnd(p.price)}</div>}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            <Button size="lg" fullWidth onClick={handleStartCheckout} disabled={isProcessing || !selectedPlanId} isLoading={isProcessing}>
              {!isProcessing && <QrCode className="w-5 h-5" strokeWidth={2.25} />}
              <span>{isProcessing ? "Đang khởi tạo..." : "Thanh toán VietQR PayOS"}</span>
            </Button>
          </div>
        )}

        {activeTab === "pricing" && checkoutSession && (
          <div className="flex flex-col items-center text-center gap-4">
            <div>
              <h3 className="text-lg font-extrabold text-ink">Quét mã VietQR để thanh toán</h3>
              <p className="text-[15px] text-ink-soft mt-1">Mở ứng dụng ngân hàng và quét mã để kích hoạt tài khoản PRO</p>
            </div>

            <div className="w-full max-w-xs rounded-xl border border-line p-4 flex flex-col items-center gap-3">
              {checkoutSession.qrCode &&
              (checkoutSession.qrCode.startsWith("https://") || checkoutSession.qrCode.startsWith("data:image/")) ? (
                <div className="w-48 h-48 bg-white rounded-xl p-2 flex items-center justify-center">
                  <img src={checkoutSession.qrCode} alt="Mã VietQR PayOS" className="w-full h-full object-contain" />
                </div>
              ) : (
                <p className="rounded-xl bg-sunken px-3 py-3 text-sm text-ink-soft">
                  Không có mã QR hợp lệ cho đơn hàng này. Vui lòng dùng cổng thanh toán PayOS.
                </p>
              )}
              <dl className="w-full flex flex-col gap-2 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-muted">Mã đơn hàng</dt>
                  <dd className="font-bold text-ink">#{checkoutSession.orderCode}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-muted">Số tiền</dt>
                  <dd className="font-extrabold text-brand-ink">{formatVnd(checkoutSession.amount)}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-muted">Nội dung</dt>
                  <dd className="font-bold text-ink">MEMOFIT{checkoutSession.orderCode}</dd>
                </div>
              </dl>
            </div>

            <div className="w-full max-w-xs flex flex-col gap-2.5">
              <Button fullWidth onClick={handleConfirmPaid} isLoading={isProcessing}>
                {!isProcessing && <Check className="w-5 h-5" strokeWidth={2.5} />}
                <span>{isProcessing ? "Đang xác thực..." : "Tôi đã chuyển khoản"}</span>
              </Button>
              <div className="grid grid-cols-2 gap-2">
                {checkoutSession.checkoutUrl && (
                  <a
                    href={checkoutSession.checkoutUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="h-9 px-3 rounded-lg border border-line-strong text-sm font-medium text-ink-soft hover:text-ink hover:bg-sunken flex items-center justify-center gap-1.5"
                  >
                    <ExternalLink className="w-4 h-4" strokeWidth={2} />
                    <span>Cổng PayOS</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setCheckoutSession(null)}
                  className={`h-9 px-3 rounded-lg border border-line-strong text-sm font-medium text-ink-soft hover:text-ink hover:bg-sunken flex items-center justify-center gap-1.5 ${
                    checkoutSession.checkoutUrl ? "" : "col-span-2"
                  }`}
                >
                  <RefreshCw className="w-4 h-4" strokeWidth={2} />
                  <span>Chọn gói khác</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === "history" && (
          <div className="flex flex-col gap-3">
            {isLoading ? (
              <div className="py-10 flex justify-center">
                <Spinner className="w-8 h-8 text-brand" />
              </div>
            ) : orders.length === 0 ? (
              <p className="rounded-2xl bg-sunken px-4 py-8 text-center text-[15px] text-ink-soft">Bạn chưa có giao dịch nào.</p>
            ) : (
              orders.map((ord) => (
                <div key={ord.id} className="rounded-xl border border-line p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[15px] font-bold text-ink">#{ord.orderCode}</span>
                      <span className="text-sm text-ink-soft truncate">{ord.plan?.name || ord.planType}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-sm text-ink-muted mt-0.5">
                      <Clock className="w-3.5 h-3.5" strokeWidth={2.25} />
                      <span>{new Date(ord.createdAt).toLocaleDateString("vi-VN")}</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-[15px] font-extrabold text-ink">{formatVnd(ord.amount)}</div>
                    <Badge variant={ord.status === "PAID" ? "success" : "accent"} size="sm" className="mt-1">
                      {ord.status === "PAID" ? "Đã thanh toán" : "Chờ thanh toán"}
                    </Badge>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </Modal>
  );
};
