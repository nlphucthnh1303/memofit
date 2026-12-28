export interface DayRangeOption {
  days: number;
  label: string;
}

export interface BusinessReference {
  userRoles: string[];
  userStatuses: string[];
  subscriptionStatuses: string[];
  orderStatuses: string[];
  joinedRanges: DayRangeOption[];
  expiryHorizons: DayRangeOption[];
  orderRanges: DayRangeOption[];
  seriesRanges: DayRangeOption[];
  planDurations: DayRangeOption[];
  pageSizes: number[];
}
