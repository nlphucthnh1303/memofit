import React, { useState, useEffect } from "react";
import { X, Check, QrCode, Sparkles, Clock, Receipt, ExternalLink, RefreshCw, AlertCircle } from "lucide-react";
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
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-[#0a2533] border border-[#e1e5e8] dark:border-[#1c3b4a] rounded-3xl max-w-xl w-full p-6 relative shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-[#7c8c9a] hover:text-[#001e2b] dark:hover:text-white rounded-xl hover:bg-[#f4f7f6] dark:hover:bg-[#103242] transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 mb-4 border-b border-[#e1e5e8] dark:border-[#1c3b4a] pb-3">
          <button
            onClick={() => handleTabChange("pricing")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
              activeTab === "pricing"
                ? "bg-[#00ed64]/10 text-[#00684a] dark:text-[#00ed64]"
                : "text-[#5c6c7a] dark:text-[#a8b3bc] hover:text-[#001e2b] dark:hover:text-white"
            }`}
          >
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>Gói Cước PRO</span>
          </button>
          <button
            onClick={() => handleTabChange("history")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
              activeTab === "history"
                ? "bg-[#00ed64]/10 text-[#00684a] dark:text-[#00ed64]"
                : "text-[#5c6c7a] dark:text-[#a8b3bc] hover:text-[#001e2b] dark:hover:text-white"
            }`}
          >
            <Receipt className="w-4 h-4 text-emerald-600" />
            <span>Lịch Sử Đơn Hàng</span>
          </button>
        </div>

        {activeTab === "pricing" && !checkoutSession && (
          <div className="flex-1 overflow-y-auto pr-1 flex flex-col items-center">
            <div className="w-12 h-12 rounded-2xl bg-amber-400/20 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-2 shadow-xs">
              <Sparkles className="w-6 h-6 fill-amber-500" />
            </div>

            <h2 className="text-xl font-black text-[#001e2b] dark:text-[#f9fbfa] text-center">
              NÂNG CẤP MEMOFIT PRO
            </h2>
            <p className="text-[#5c6c7a] dark:text-[#a8b3bc] text-xs text-center mt-0.5 mb-5">
              Mở khóa toàn bộ kho đề thi, phòng luyện phát âm và trợ lý gia sư AI 24/7
            </p>

            {checkoutError && (
              <div className="w-full bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 rounded-2xl p-4 text-center space-y-2 mb-4">
                <AlertCircle className="w-5 h-5 text-rose-500 mx-auto" />
                <p className="text-xs font-semibold text-rose-700 dark:text-rose-400">{checkoutError}</p>
                <button
                  onClick={handleStartCheckout}
                  disabled={isProcessing}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-semibold transition disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isProcessing ? 'animate-spin' : ''}`} />
                  <span>Thử lại</span>
                </button>
              </div>
            )}

            {isLoading ? (
              <div className="p-8">
                <div className="w-8 h-8 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin" />
              </div>
            ) : (
              <div className="w-full flex flex-col gap-3 mb-6">
                {plans.map((p) => {
                  const isSelected = selectedPlanId === p.id;
                  const finalPrice = p.discount_price || p.price;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setSelectedPlanId(p.id)}
                      className={`p-4 rounded-2xl border text-left flex flex-col sm:flex-row sm:items-center justify-between gap-2 transition-all ${
                        isSelected
                          ? "border-[#00ed64] bg-[#00ed64]/5 shadow-xs ring-1 ring-[#00ed64]"
                          : "border-[#e1e5e8] dark:border-[#1c3b4a] bg-white dark:bg-[#0a2533] hover:border-slate-300 dark:hover:border-slate-600"
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-[#001e2b] dark:text-[#f9fbfa] text-sm">
                            {p.name}
                          </span>
                          {p.discount_price && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400">
                              Tiết kiệm {Math.round(((p.price - p.discount_price) / p.price) * 100)}%
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#5c6c7a] dark:text-[#a8b3bc] mt-0.5">
                          {p.description}
                        </p>
                      </div>

                      <div className="text-right">
                        <div className="font-black text-base text-[#001e2b] dark:text-[#f9fbfa]">
                          {formatVnd(finalPrice)}
                        </div>
                        {p.discount_price && (
                          <div className="text-xs line-through text-[#7c8c9a]">
                            {formatVnd(p.price)}
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            <button
              onClick={handleStartCheckout}
              disabled={isProcessing || !selectedPlanId}
              className="w-full py-3.5 bg-[#00ed64] hover:bg-[#00b545] text-[#001e2b] font-bold text-sm rounded-xl flex items-center justify-center gap-2 shadow-xs transition-all disabled:opacity-50"
            >
              <QrCode className="w-5 h-5" />
              <span>{isProcessing ? "Đang Khởi Tạo..." : "THANH TOÁN VIETQR PAYOS"}</span>
            </button>
          </div>
        )}

        {activeTab === "pricing" && checkoutSession && (
          <div className="flex-1 overflow-y-auto pr-1 flex flex-col items-center text-center">
            <h3 className="text-lg font-black text-[#001e2b] dark:text-[#f9fbfa] mb-1">
              QUÉT MÃ VIETQR THANH TOÁN
            </h3>
            <p className="text-xs text-[#5c6c7a] dark:text-[#a8b3bc] mb-4">
              Mở app ngân hàng quét mã QR để hệ thống tự động kích hoạt tài khoản PRO
            </p>

            <div className="p-4 bg-white dark:bg-[#103242] border border-[#e1e5e8] dark:border-[#1c3b4a] rounded-2xl shadow-sm mb-4 flex flex-col items-center max-w-xs w-full">
              {checkoutSession.qrCode &&
                (checkoutSession.qrCode.startsWith('https://') || checkoutSession.qrCode.startsWith('data:image/')) && (
                  <div className="w-48 h-48 bg-white rounded-xl p-2 flex items-center justify-center border border-slate-200">
                    <img
                      src={checkoutSession.qrCode}
                      alt="VietQR PayOS"
                      className="w-full h-full object-contain"
                    />
                  </div>
                )}

              <div className="w-full flex flex-col gap-1.5 mt-3 text-xs">
                <div className="flex justify-between py-1 border-b border-[#e1e5e8] dark:border-[#1c3b4a]">
                  <span className="text-[#7c8c9a]">Mã đơn hàng:</span>
                  <span className="font-bold text-[#001e2b] dark:text-[#f9fbfa]">
                    #{checkoutSession.orderCode}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-[#e1e5e8] dark:border-[#1c3b4a]">
                  <span className="text-[#7c8c9a]">Số tiền:</span>
                  <span className="font-black text-emerald-600 dark:text-emerald-400">
                    {formatVnd(checkoutSession.amount)}
                  </span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-[#7c8c9a]">Nội dung:</span>
                  <span className="font-bold text-[#001e2b] dark:text-[#f9fbfa]">
                    MEMOFIT{checkoutSession.orderCode}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2 w-full max-w-xs">
              <button
                onClick={handleConfirmPaid}
                disabled={isProcessing}
                className="w-full py-3 bg-[#00ed64] hover:bg-[#00b545] text-[#001e2b] font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition disabled:opacity-50"
              >
                <Check className="w-4 h-4" />
                <span>{isProcessing ? "Đang xác thực..." : "Tôi Đã Chuyển Khoản"}</span>
              </button>

              <div className="flex items-center gap-2">
                {checkoutSession.checkoutUrl && (
                  <a
                    href={checkoutSession.checkoutUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 py-2 px-3 border border-[#e1e5e8] dark:border-[#1c3b4a] rounded-xl text-xs font-semibold text-[#5c6c7a] dark:text-[#a8b3bc] hover:text-[#001e2b] dark:hover:text-white flex items-center justify-center gap-1.5"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Cổng PayOS</span>
                  </a>
                )}
                <button
                  onClick={() => setCheckoutSession(null)}
                  className="flex-1 py-2 px-3 border border-[#e1e5e8] dark:border-[#1c3b4a] rounded-xl text-xs font-semibold text-[#5c6c7a] dark:text-[#a8b3bc] hover:text-[#001e2b] dark:hover:text-white flex items-center justify-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Chọn Gói Khác</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === "history" && (
          <div className="flex-1 overflow-y-auto pr-1 flex flex-col">
            <h3 className="text-base font-bold text-[#001e2b] dark:text-[#f9fbfa] mb-3">
              Lịch Sử Giao Dịch
            </h3>

            {isLoading ? (
              <div className="p-8 flex justify-center">
                <div className="w-8 h-8 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin" />
              </div>
            ) : orders.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#7c8c9a]">
                Bạn chưa có giao dịch nào.
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {orders.map((ord) => (
                  <div
                    key={ord.id}
                    className="p-3.5 rounded-xl border border-[#e1e5e8] dark:border-[#1c3b4a] bg-[#f4f7f6] dark:bg-[#103242] flex items-center justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs text-[#001e2b] dark:text-[#f9fbfa]">
                          #{ord.orderCode}
                        </span>
                        <span className="text-xs font-medium text-[#5c6c7a] dark:text-[#a8b3bc]">
                          ({ord.plan?.name || ord.planType})
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-[11px] text-[#7c8c9a] mt-0.5">
                        <Clock className="w-3 h-3" />
                        <span>{new Date(ord.createdAt).toLocaleDateString("vi-VN")}</span>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="font-bold text-xs text-[#001e2b] dark:text-[#f9fbfa]">
                        {formatVnd(ord.amount)}
                      </div>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-md inline-block mt-0.5 ${
                          ord.status === "PAID"
                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400"
                            : "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400"
                        }`}
                      >
                        {ord.status === "PAID" ? "ĐÃ THANH TOÁN" : "CHỜ THANH TOÁN"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
