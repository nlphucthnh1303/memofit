export interface PlanModel {
  id: number;
  plan_code: string;
  name: string;
  description: string;
  duration_days: number;
  billing_cycle?: 'MONTHLY' | 'QUARTERLY' | 'YEARLY' | 'LIFETIME';
  price: number;
  discount_price?: number | null;
  ai_daily_limit?: number | null;
  allowed_menus?: string[] | null;
  features: string[];
  is_active: boolean;
}

export interface SubscriptionOrderItem {
  id: number;
  user_id: number;
  plan_id?: number | null;
  orderCode?: string;
  order_code?: string | number | bigint;
  planType?: string;
  plan_type?: string;
  amount: number;
  status: string;
  payos_payment_link_id?: string | null;
  payosPaymentLinkId?: string | null;
  createdAt?: string | Date | null;
  created_at?: string | Date | null;
  paidAt?: string | Date | null;
  paid_at?: string | Date | null;
  user?: {
    id?: number;
    username?: string;
    email?: string;
  };
  users?: {
    id?: number;
    username?: string;
    email?: string;
  };
  plan?: PlanModel | null;
}

export interface UserSubscriptionItem {
  id: number;
  user_id: number;
  plan_id: number;
  start_date: string | Date;
  end_date: string | Date;
  status: string;
  is_auto_renew: boolean;
  created_at?: string | Date;
  user?: {
    id: number;
    username: string;
    email: string;
    current_streak?: number;
  };
  plan?: PlanModel;
}
