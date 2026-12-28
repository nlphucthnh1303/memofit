import { apiClient } from './apiClient';

export interface SubscriptionPlan {
  id: number;
  plan_code: string;
  name: string;
  description: string;
  duration_days: number;
  billing_cycle?: string;
  price: number;
  discount_price?: number;
  ai_daily_limit?: number | null;
  allowed_menus?: string[] | null;
  features: string[];
  is_active: boolean;
}

export interface CheckoutSession {
  orderId: number;
  orderCode: string;
  sessionId?: string | null;
  amount: number;
  plan: SubscriptionPlan;
  checkoutUrl: string;
}

export interface SubscriptionOrder {
  id: number;
  orderCode: string;
  planType: string;
  amount: number;
  status: string;
  createdAt: string;
  paidAt?: string;
  plan?: SubscriptionPlan;
}

export interface ActiveSubscription {
  id: number;
  user_id: number;
  plan_id: number;
  start_date: string;
  end_date: string;
  status: string;
  is_auto_renew: boolean;
  plan?: SubscriptionPlan;
}

export const subscriptionService = {
  getPlans: async (): Promise<SubscriptionPlan[]> => {
    const res: any = await apiClient.get('/subscriptions/plans');
    return res.data;
  },

  createCheckout: async (planId: number): Promise<CheckoutSession> => {
    const res: any = await apiClient.post('/subscriptions/checkout', { planId });
    return res.data;
  },

  getMyOrders: async (): Promise<SubscriptionOrder[]> => {
    const res: any = await apiClient.get('/subscriptions/orders/my');
    return res.data;
  },

  getMySubscription: async (): Promise<ActiveSubscription | null> => {
    const res: any = await apiClient.get('/subscriptions/my');
    return res.data;
  },

  redeemActivationCode: async (code: string): Promise<{ code: string; subscription: ActiveSubscription }> => {
    const res: any = await apiClient.post('/subscriptions/redeem', { code });
    return res.data;
  },

  verifySession: async (orderCode: string, sessionId?: string | null): Promise<{ success: boolean; status: string; orderId: number; orderCode: string }> => {
    const res: any = await apiClient.post('/subscriptions/verify-session', {
      orderCode,
      ...(sessionId ? { sessionId } : {})
    });
    return res.data;
  }
};
