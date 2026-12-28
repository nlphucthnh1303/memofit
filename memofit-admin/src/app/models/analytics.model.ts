export interface QuestionsByPartItem {
  part: string;
  count: number;
}

export interface ExecutiveOverview {
  totalUsers: number;
  totalActiveLearners: number;
  totalVocabularies: number;
  totalExams: number;
  totalSubscriptions: number;
  activeSubscriptions: number;
  totalOrders: number;
  totalRevenueVnd: number;
  aiCallsToday?: number;
  aiCallsTotal?: number;
  questionsByPart?: QuestionsByPartItem[];
}

export interface RecentUserItem {
  id: number;
  username: string;
  email: string;
  role: string;
  status: string;
  created_at: string | Date;
}

export interface ExecutiveOverviewData {
  overview: ExecutiveOverview;
  recentUsers: RecentUserItem[];
}

export interface ExecutiveSeriesPoint {
  date: string;
  newLearners: number;
  paidOrders: number;
  revenueVnd: number;
}
