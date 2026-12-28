import React, { useState } from 'react';
import { FileText, Trash } from '@phosphor-icons/react';
import { type WritingSubmission } from '../../services/writingService';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '../../components/ui/tabs';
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
        <Tabs value={statusFilter} onValueChange={(value) => setStatusFilter(value as typeof statusFilter)} className="min-w-0">
          <TabsList>
            <TabsTrigger value="ALL">Tất cả</TabsTrigger>
            <TabsTrigger value="EVALUATED">Đã chấm</TabsTrigger>
            <TabsTrigger value="DRAFT">Bản nháp</TabsTrigger>
          </TabsList>
        </Tabs>
        <span className="text-xs text-ink-muted tabular-nums">{filtered.length} bài viết</span>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<FileText className="w-6 h-6" />}
          title="Chưa có bài viết nào"
          description="Bài bạn lưu nháp hoặc đã chấm sẽ xuất hiện ở đây."
          actionText="Viết bài mới"
          onAction={onStartNew}
        />
      ) : (
        <div className="rounded-2xl border-2 border-line bg-surface divide-y divide-line overflow-hidden">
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
                    <h3 className="text-sm font-extrabold text-ink truncate">
                      {item.title || item.prompt?.title || 'Bài viết tự do'}
                    </h3>
                    {item.prompt?.level && (
                      <Badge variant="outline" size="sm">
                        {item.prompt.level}
                      </Badge>
                    )}
                    {item.status === 'EVALUATED' ? (
                      <Badge variant="success" size="sm">
                        Đã chấm{typeof item.score === 'number' ? ` · ${item.score}/100` : ''}
                      </Badge>
                    ) : (
                      <Badge variant="neutral" size="sm">
                        Bản nháp
                      </Badge>
                    )}
                  </div>

                  <p className="mt-1 text-sm text-ink-soft line-clamp-2">{item.content}</p>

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
                    <span>Mở bài viết</span>
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => onDeleteSubmission(item.id)}
                    aria-label="Xóa bài viết"
                    className="hover:bg-danger-soft hover:text-danger-ink"
                  >
                    <Trash />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
