import React, { useState } from 'react';
import { FileText, Trash2, ArrowUpRight } from 'lucide-react';
import { type WritingSubmission } from '../../services/writingService';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { EmptyState } from '../../components/feedback/EmptyState';
import { Skeleton } from '../../components/feedback/Skeleton';

interface WritingHistoryListProps {
  submissions: WritingSubmission[];
  isLoading: boolean;
  onOpenSubmission: (submission: WritingSubmission) => void;
  onDeleteSubmission: (id: number) => void;
  onStartNew: () => void;
}

export const WritingHistoryList: React.FC<WritingHistoryListProps> = ({
  submissions,
  isLoading,
  onOpenSubmission,
  onDeleteSubmission,
  onStartNew
}) => {
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'EVALUATED' | 'DRAFT'>('ALL');

  const filtered = submissions.filter((s) => statusFilter === 'ALL' || s.status === statusFilter);

  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-20 w-full" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-1.5">
          {(['ALL', 'EVALUATED', 'DRAFT'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`h-8 px-3 rounded-lg border text-xs font-medium transition-colors ${
                statusFilter === status
                  ? 'bg-brand-soft border-brand-line text-brand-ink'
                  : 'bg-surface border-line text-ink-soft hover:bg-sunken'
              }`}
            >
              {status === 'ALL' ? 'Tất cả' : status === 'EVALUATED' ? 'Đã chấm AI' : 'Bản nháp'}
            </button>
          ))}
        </div>
        <span className="text-xs text-ink-muted tabular-nums">{filtered.length} bài viết</span>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<FileText className="w-6 h-6" strokeWidth={1.75} />}
          title="Chưa có bài viết nào được lưu"
          description="Hãy hoàn thành một đoạn văn trong Studio để lưu nháp hoặc xem kết quả đánh giá của AI."
          actionText="Bắt đầu viết đoạn văn"
          onAction={onStartNew}
        />
      ) : (
        <div className="rounded-xl border border-line bg-surface divide-y divide-line overflow-hidden">
          {filtered.map((item) => {
            const usedCount = Array.isArray(item.used_keywords) ? item.used_keywords.length : 0;
            const totalKw = Array.isArray(item.target_keywords) ? item.target_keywords.length : 0;
            const dateLabel = item.updated_at || item.created_at;

            return (
              <div
                key={item.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-sunken/50 transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-sm font-semibold text-ink truncate">
                      {item.title || item.prompt?.title || 'Bài viết tự do'}
                    </h3>
                    {item.prompt?.level && (
                      <Badge variant="outline" size="sm">
                        {item.prompt.level}
                      </Badge>
                    )}
                    {item.status === 'EVALUATED' ? (
                      <Badge variant="success" size="sm">
                        Đã chấm · {item.score ?? 0}/100
                      </Badge>
                    ) : (
                      <Badge variant="neutral" size="sm">
                        Bản nháp
                      </Badge>
                    )}
                  </div>

                  <p className="mt-1 text-sm text-ink-soft line-clamp-2 font-serif">{item.content}</p>

                  <div className="mt-2 flex items-center gap-3 text-xs text-ink-muted tabular-nums flex-wrap">
                    <span>{item.word_count} từ</span>
                    {totalKw > 0 && (
                      <span>
                        {usedCount}/{totalKw} từ khóa
                      </span>
                    )}
                    {dateLabel && <span>{new Date(dateLabel).toLocaleString('vi-VN')}</span>}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Button variant="secondary" size="sm" onClick={() => onOpenSubmission(item)}>
                    <span>Mở trong Studio</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Button>
                  <button
                    type="button"
                    onClick={() => onDeleteSubmission(item.id)}
                    aria-label="Xóa bài viết"
                    className="w-9 h-9 rounded-lg border border-line text-ink-muted hover:text-danger hover:bg-danger-soft flex items-center justify-center transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
