import React, { useState, useEffect } from "react";
import { Check, CreditCard, ArrowSquareOut, ArrowsClockwise } from "@phosphor-icons/react";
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
import { Button, Spinner, buttonVariants } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "../../components/ui/tabs";
import { FormError } from "../../components/ui/FormError";
import { ChoiceCard } from "../../components/ui/ChoiceCard";
import { LinkButton } from "../../components/ui/LinkButton";

interface PaymentModalProps {
  onClose: () => void;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({ onClose }) => {
  const { setPro, refreshAccessContext } = useGameStore();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<"pricing" | "history">("pricing");
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [activePlanId, setActivePlanId] = useState<number | null>(null);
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
      const [data, activeSub] = await Promise.all([
        subscriptionService.getPlans(),
        subscriptionService.getMySubscription().catch(() => null)
      ]);
      const currentPlanId = activeSub?.status === "ACTIVE" ? activeSub.plan_id : null;
      setActivePlanId(currentPlanId);
      setPlans(data);
      const firstAvailable = data.find((p) => p.id !== currentPlanId);
      setSelectedPlanId(firstAvailable ? firstAvailable.id : null);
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
      if (session.checkoutUrl) {
        window.location.href = session.checkoutUrl;
        return;
      }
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
      const res = await subscriptionService.verifySession(checkoutSession.orderCode, checkoutSession.sessionId);
      if (!res?.success || res?.status === "PENDING") {
        showToast("Đơn hàng chưa hoàn tất thanh toán trên Stripe", "info");
        return;
      }
      setPro(true);
      await refreshAccessContext().catch(() => {});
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
        <Tabs value={activeTab} onValueChange={(value) => handleTabChange(value as typeof activeTab)}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="pricing">Gói cước PRO</TabsTrigger>
            <TabsTrigger value="history">Lịch sử đơn hàng</TabsTrigger>
          </TabsList>
        </Tabs>

        {activeTab === "pricing" && !checkoutSession && (
          <div className="flex flex-col gap-4">
            <p className="text-sm text-ink-soft leading-relaxed">
              Gói PRO mở khóa toàn bộ bài luyện và chấm bài AI không giới hạn.
            </p>

            {checkoutError && (
              <FormError message={checkoutError}>
                <LinkButton tone="inherit" className="self-start underline" onClick={handleStartCheckout} disabled={isProcessing}>
                  <ArrowsClockwise className={isProcessing ? "animate-spin" : ""} />
                  <span>Thử lại</span>
                </LinkButton>
              </FormError>
            )}

            {isLoading ? (
              <div className="py-10 flex justify-center">
                <Spinner className="w-8 h-8 text-brand" />
              </div>
            ) : plans.length === 0 ? (
              <p className="rounded-xl bg-sunken px-4 py-6 text-center text-sm text-ink-soft">Hiện chưa có gói cước nào.</p>
            ) : (
              <div role="radiogroup" aria-label="Chọn gói cước" className="flex flex-col gap-3">
                {plans.map((p) => {
                  const isCurrentPlan = activePlanId === p.id;
                  const isSelected = !isCurrentPlan && selectedPlanId === p.id;
                  const finalPrice = p.discount_price || p.price;
                  return (
                    <ChoiceCard
                      key={p.id}
                      variant="tile"
                      semantics="radio"
                      selected={isSelected}
                      disabled={isCurrentPlan}
                      onClick={() => !isCurrentPlan && setSelectedPlanId(p.id)}
                      className="p-4 flex items-start justify-between gap-3 text-ink"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`font-heading text-base font-extrabold ${isSelected ? "text-brand-ink" : "text-ink"}`}>{p.name}</span>
                          {isCurrentPlan && (
                            <Badge variant="success" size="sm">Đang sử dụng</Badge>
                          )}
                          {!isCurrentPlan && p.discount_price && (
                            <Badge variant="accent" size="sm">
                              Tiết kiệm {Math.round(((p.price - p.discount_price) / p.price) * 100)}%
                            </Badge>
                          )}
                        </div>
                        {p.description && <p className="text-sm text-ink-soft mt-1 leading-relaxed">{p.description}</p>}
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          <Badge variant="outline" size="sm">
                            {p.ai_daily_limit === null || p.ai_daily_limit === undefined
                              ? 'AI không giới hạn'
                              : `${p.ai_daily_limit} lượt AI/ngày`}
                          </Badge>
                          {Array.isArray(p.allowed_menus) && p.allowed_menus.length > 0 && (
                            <Badge variant="secondary" size="sm">
                              {p.allowed_menus.length} tính năng mở khóa
                            </Badge>
                          )}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-heading text-base font-extrabold text-ink tabular-nums">{formatVnd(finalPrice)}</div>
                        {p.discount_price && <div className="text-sm line-through text-ink-muted tabular-nums">{formatVnd(p.price)}</div>}
                      </div>
                    </ChoiceCard>
                  );
                })}
              </div>
            )}

            <Button size="lg" fullWidth onClick={handleStartCheckout} disabled={isProcessing || !selectedPlanId} isLoading={isProcessing}>
              {!isProcessing && <CreditCard data-icon="inline-start" />}
              <span>{isProcessing ? "Đang khởi tạo Stripe…" : "Thanh toán bằng thẻ (Stripe)"}</span>
            </Button>
          </div>
        )}

        {activeTab === "pricing" && checkoutSession && (
          <div className="flex flex-col items-center text-center gap-4">
            <div>
              <h3 className="text-lg font-extrabold text-ink">Thanh toán qua Stripe</h3>
              <p className="text-sm text-ink-soft mt-1">
                Mở trang thanh toán bảo mật Stripe để nhập thẻ Visa / Mastercard (hỗ trợ thẻ test 4242...).
              </p>
            </div>

            <div className="w-full max-w-sm rounded-2xl border-2 border-line p-4 flex flex-col gap-3">
              <dl className="w-full flex flex-col gap-2 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-muted">Mã đơn hàng</dt>
                  <dd className="font-bold text-ink tabular-nums">#{checkoutSession.orderCode}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-muted">Gói cước</dt>
                  <dd className="font-bold text-ink">{checkoutSession.plan?.name}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-muted">Số tiền</dt>
                  <dd className="font-extrabold text-ink tabular-nums">{formatVnd(checkoutSession.amount)}</dd>
                </div>
              </dl>
            </div>

            <div className="w-full max-w-sm flex flex-col gap-2.5">
              {checkoutSession.checkoutUrl && (
                <a
                  href={checkoutSession.checkoutUrl}
                  className={buttonVariants({ size: "lg" }) + " w-full justify-center"}
                >
                  <ArrowSquareOut data-icon="inline-start" />
                  <span>Mở trang thanh toán Stripe</span>
                </a>
              )}
              <Button variant="outline" fullWidth onClick={handleConfirmPaid} isLoading={isProcessing}>
                {!isProcessing && <Check data-icon="inline-start" />}
                <span>{isProcessing ? "Đang kiểm tra…" : "Tôi đã thanh toán (Kiểm tra trạng thái)"}</span>
              </Button>
              <Button
                variant="ghost"
                size="sm"
                fullWidth
                onClick={() => setCheckoutSession(null)}
              >
                <ArrowsClockwise data-icon="inline-start" />
                <span>Chọn gói khác</span>
              </Button>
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
              <p className="rounded-xl bg-sunken px-4 py-8 text-center text-sm text-ink-soft">Bạn chưa có giao dịch nào.</p>
            ) : (
              orders.map((ord) => (
                <div key={ord.id} className="rounded-xl border-2 border-line p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold text-ink tabular-nums">#{ord.orderCode}</span>
                      <span className="text-sm text-ink-soft truncate">{ord.plan?.name || ord.planType}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-sm text-ink-muted mt-0.5">
                      <span className="tabular-nums">{new Date(ord.createdAt).toLocaleDateString("vi-VN")}</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-heading text-sm font-extrabold text-ink tabular-nums">{formatVnd(ord.amount)}</div>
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
