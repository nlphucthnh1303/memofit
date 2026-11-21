export interface ExecutiveOverview {
  totalUsers: number;
  totalActiveLearners: number;
  totalVocabularies: number;
  totalExams: number;
  totalSubscriptions: number;
  activeSubscriptions: number;
  totalOrders: number;
  totalRevenueVnd: number;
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
