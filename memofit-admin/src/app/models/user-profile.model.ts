export interface UserSubscriptionSummary {
  id: number;
  plan_id: number;
  status: string;
  start_date: string | Date;
  end_date: string | Date;
  plan?: {
    id: number;
    name: string;
    plan_code: string;
    price: number;
  };
}

export interface UserProfileItem {
  id: number;
  role_id?: number | null;
  username: string;
  email: string;
  phone_number?: string | null;
  avatar_url?: string | null;
  role: string;
  status: string;
  current_streak?: number;
  longest_streak?: number;
  last_login_at?: string | Date | null;
  created_at?: string | Date;
  updated_at?: string | Date;
  is_delete?: string;
  admin_role?: {
    id: number;
    role_code: string;
    name: string;
  } | null;
  user_subscriptions?: UserSubscriptionSummary[];
}

export interface UserProfileDetail extends UserProfileItem {
  user_study_goals?: {
    id?: number;
    daily_target_minutes?: number;
    daily_words_target?: number;
    target_band?: string | null;
  }[];
  user_streak_history?: {
    id: number;
    study_date: string | Date;
    words_learned: number;
    study_time_seconds: number;
  }[];
  quiz_sessions?: {
    id: number;
    started_at: string | Date;
    ended_at?: string | Date | null;
    session_type?: string | null;
  }[];
}
