import { apiClient } from './apiClient';

export interface SubscriptionPlan {
  id: number;
  plan_code: string;
  name: string;
  description: string;
  duration_days: number;
  price: number;
  discount_price?: number;
  features: string[];
  is_active: boolean;
}

export interface CheckoutSession {
  orderId: number;
  orderCode: string;
  amount: number;
  plan: SubscriptionPlan;
  checkoutUrl: string;
  qrCode: string;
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

  simulateWebhookSuccess: async (orderCode: string): Promise<any> => {
    const res: any = await apiClient.post('/subscriptions/webhook', {
      code: '00',
      orderCode
    });
    return res.data;
  }
};
