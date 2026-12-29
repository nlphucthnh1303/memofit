import React from 'react';
import { FileText, Image as ImageIcon } from '@phosphor-icons/react';
import { type ExamPassage } from '../../services/examService';
import { Badge } from '../../components/ui/badge';

interface ExamPassagePanelProps {
  passage?: ExamPassage | null;
  imageUrl?: string | null;
  imageAlt?: string;
}

const PASSAGE_TYPE_LABELS: Record<string, string> = {
  SINGLE: 'Đoạn đơn',
  DOUBLE: 'Đoạn kép',
  TRIPLE: 'Đoạn ba'
};

export const ExamPassagePanel: React.FC<ExamPassagePanelProps> = ({
  passage,
  imageUrl,
  imageAlt = 'Hình ảnh câu hỏi TOEIC'
}) => {
  if (!passage && !imageUrl) return null;

  return (
    <div className="flex flex-col gap-4 lg:sticky lg:top-24 self-start lg:max-h-[calc(100vh-180px)] lg:overflow-y-auto pr-0.5">
      {imageUrl && (
        <div className="rounded-2xl border-2 border-line bg-sunken overflow-hidden">
          <div className="px-3.5 py-2 border-b border-line bg-surface flex items-center gap-2 text-xs font-bold text-ink-muted">
            <ImageIcon className="size-3.5 text-brand" />
            <span>Hình ảnh minh họa</span>
          </div>
          <div className="p-3 flex justify-center bg-sunken">
            <img
              src={imageUrl}
              alt={imageAlt}
              loading="lazy"
              className="max-h-[360px] w-auto max-w-full rounded-xl object-contain"
            />
          </div>
        </div>
      )}

      {passage && (
        <article className="rounded-2xl border-2 border-line bg-surface p-4 sm:p-5 flex flex-col gap-3.5">
          <div className="flex items-start justify-between gap-2 pb-3 border-b border-line">
            <div className="flex items-start gap-2 min-w-0">
              <FileText className="size-4 text-brand shrink-0 mt-0.5" />
              <h3 className="font-heading text-sm font-extrabold text-ink leading-snug m-0">
                {passage.title}
              </h3>
            </div>
            {passage.passage_type && passage.passage_type !== 'SINGLE' && PASSAGE_TYPE_LABELS[passage.passage_type] && (
              <Badge variant="secondary" size="sm" className="shrink-0">
                {PASSAGE_TYPE_LABELS[passage.passage_type]}
              </Badge>
            )}
          </div>

          {passage.content && (
            <div className="text-sm text-ink whitespace-pre-line leading-relaxed">
              {passage.content}
            </div>
          )}

          {Array.isArray(passage.sections) &&
            passage.sections.map((section, idx) => (
              <div key={idx} className="pt-3 border-t border-line flex flex-col gap-1.5">
                {(section.label || section.title) && (
                  <p className="text-xs font-extrabold text-brand-ink m-0">
                    {section.label ? `${section.label}: ` : ''}
                    {section.title || ''}
                  </p>
                )}
                <p className="text-sm text-ink whitespace-pre-line leading-relaxed m-0">
                  {section.content}
                </p>
              </div>
            ))}
        </article>
      )}
    </div>
  );
};
