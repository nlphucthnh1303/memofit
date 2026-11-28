import { Component, OnInit, PLATFORM_ID, inject, signal, computed } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { ErrorStateComponent } from '../../shared/components/error-state/error-state.component';
import { ToastService } from '../../shared/ui/toast/toast.service';
import { AiService, QuestionItem } from '../../services/ai.service';
import { environment } from '../../environments/environment';
import {
  FoundationLessonItem,
  FoundationTopicItem,
  FoundationUnitItem,
  GrammarNoteItem,
  SpeakingPromptItem,
  ToeicAdminService,
  WritingPromptItem
} from '../../services/toeic-admin.service';

type StudioTab = 'FOUNDATION' | 'TEMPLATES' | 'SPEAKING' | 'WRITING';

@Component({
  selector: 'app-toeic-studio',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule, PageHeaderComponent, ErrorStateComponent],
  templateUrl: './toeic-studio.html'
})
export class ToeicStudioComponent implements OnInit {
  private toeicService = inject(ToeicAdminService);
  private aiService = inject(AiService);
  private toastService = inject(ToastService);
  private platformId = inject(PLATFORM_ID);

  activeTab = signal<StudioTab>('FOUNDATION');
  isLoading = signal<boolean>(false);
  isSaving = signal<boolean>(false);
  errorMessage = signal<string | null>(null);

  foundationUnits = signal<FoundationUnitItem[]>([]);
  foundationTopics = signal<FoundationTopicItem[]>([]);
  selectedUnitId = signal<number | null>(null);
  isCreatingUnit = signal<boolean>(false);
  unitNumber = signal<number>(1);
  unitTitle = signal<string>('');
  unitDescription = signal<string>('');
  unitCefr = signal<'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2'>('A2');
  unitTier = signal<'FREE' | 'PRO'>('FREE');
  unitImageUrl = signal<string>('');
  unitCollectionId = signal<number | null>(null);
  unitGrammarNotes = signal<GrammarNoteItem[]>([]);

  selectedLessonId = signal<number | null>(null);
  editingLessonId = signal<number | null>(null);
  lessonNumber = signal<number>(1);
  lessonTitle = signal<string>('');
  lessonSummary = signal<string>('');
  lessonImageUrl = signal<string>('');
  lessonTier = signal<'FREE' | 'PRO'>('FREE');

  vocabWord = signal<string>('');
  vocabPos = signal<string>('noun');
  vocabIpa = signal<string>('');
  vocabMeaning = signal<string>('');
  vocabImageUrl = signal<string>('');
  vocabExample = signal<string>('');

  referenceTemplates = signal<QuestionItem[]>([]);
  tplSkill = signal<'FOUNDATION' | 'LISTENING' | 'READING' | 'SPEAKING' | 'WRITING'>('READING');
  tplPart = signal<string>('PART_5');
  tplMode = signal<string>('MULTIPLE_CHOICE');
  tplCefr = signal<'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2'>('B1');
  tplTier = signal<'FREE' | 'PRO'>('FREE');
  tplCollectionId = signal<number | null>(null);
  tplGrammarPoint = signal<string>('');
  tplQuestionText = signal<string>('');
  tplOptionsText = signal<string>('');
  tplCorrectAnswer = signal<string>('');
  tplExplanation = signal<string>('');
  tplTranscript = signal<string>('');
  tplImageUrl = signal<string>('');

  speakingPrompts = signal<SpeakingPromptItem[]>([]);
  editingSpeakingId = signal<number | null>(null);
  spPart = signal<string>('SPEAKING_PART_1');
  spTitle = signal<string>('');
  spLevel = signal<'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2'>('B1');
  spTier = signal<'FREE' | 'PRO'>('PRO');
  spPrepSeconds = signal<number>(30);
  spSpeakSeconds = signal<number>(45);
  spPromptText = signal<string>('');
  spContextText = signal<string>('');
  spImageUrl = signal<string>('');
  spKeywordsText = signal<string>('');
  spSampleAnswer = signal<string>('');
  spIsReference = signal<boolean>(false);

  writingPrompts = signal<WritingPromptItem[]>([]);
  editingWritingId = signal<number | null>(null);
  wrPart = signal<string>('WRITING_PART_2');
  wrTitle = signal<string>('');
  wrLevel = signal<'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2'>('B1');
  wrTier = signal<'FREE' | 'PRO'>('FREE');
  wrMinWords = signal<number>(60);
  wrMaxWords = signal<number>(150);
  wrPromptText = signal<string>('');
  wrImageUrl = signal<string>('');
  wrKeywordsText = signal<string>('');
  wrHintsText = signal<string>('');
  wrModelAnswer = signal<string>('');
  wrIsReference = signal<boolean>(false);

  readonly cefrLevels: ('A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2')[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  readonly questionModes = [
    'MULTIPLE_CHOICE',
    'CLOZE_TEST',
    'COLLOCATION_MATCHING',
    'SENTENCE_INSERTION',
    'PARAPHRASE',
    'SENTENCE_BUILDING',
    'ERROR_CORRECTION',
    'LISTEN_SELECT',
    'DICTATION',
    'GAP_FILL_AUDIO'
  ];

  readonly speakingParts = [
    'SPEAKING_PART_1',
    'SPEAKING_PART_2',
    'SPEAKING_PART_3',
    'SPEAKING_PART_4',
    'SPEAKING_PART_5'
  ];

  readonly writingParts = ['WRITING_PART_1', 'WRITING_PART_2', 'WRITING_PART_3'];

  readonly apiOrigin = environment.apiUrl.replace(/\/api(?:\/v1)?\/?$/, '');

  selectedUnit = computed(() =>
    this.foundationUnits().find((u) => u.id === this.selectedUnitId()) || null
  );

  selectedLesson = computed(() => {
    const unit = this.selectedUnit();
    const lid = this.selectedLessonId();
    if (!unit || !lid) return null;
    return unit.lessons.find((l) => l.id === lid) || null;
  });

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadAllStudioData();
    }
  }

  resolveAssetUrl(path?: string | null): string | null {
    if (!path) return null;
    if (path.startsWith('http://') || path.startsWith('https://')) return path;
    return `${this.apiOrigin}${path}`;
  }

  setTab(tab: StudioTab): void {
    this.activeTab.set(tab);
  }

  loadAllStudioData(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.toeicService.getFoundationModules().subscribe({
      next: (res) => {
        const units = res.data?.units || [];
        const topics = res.data?.topics || [];
        this.foundationUnits.set(units);
        this.foundationTopics.set(topics);
        const currentUnit = units.find((u) => u.id === this.selectedUnitId()) || units[0] || null;
        if (currentUnit) {
          this.selectUnit(currentUnit);
        }
        this.isLoading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(err?.error?.message || 'Không thể tải dữ liệu TOEIC Studio');
        this.isLoading.set(false);
      }
    });

    this.toeicService.getReferenceTemplates().subscribe({
      next: (res) => this.referenceTemplates.set(res.data || [])
    });

    this.toeicService.getSpeakingPrompts().subscribe({
      next: (res) => this.speakingPrompts.set(res.data || [])
    });

    this.toeicService.getWritingPrompts().subscribe({
      next: (res) => this.writingPrompts.set(res.data || [])
    });
  }

  selectUnit(unit: FoundationUnitItem): void {
    this.isCreatingUnit.set(false);
    this.selectedUnitId.set(unit.id);
    this.unitNumber.set(unit.unit_number);
    this.unitTitle.set(unit.title);
    this.unitDescription.set(unit.description || '');
    this.unitCefr.set(unit.cefr_level || 'A2');
    this.unitTier.set(unit.access_tier || 'FREE');
    this.unitImageUrl.set(unit.image_url || '');
    this.unitCollectionId.set(unit.collection_id ?? null);
    this.unitGrammarNotes.set(
      Array.isArray(unit.grammar_notes)
        ? unit.grammar_notes.map((g) => ({
            title: g.title,
            formula: g.formula,
            explanation: g.explanation,
            examples: Array.isArray(g.examples) ? [...g.examples] : []
          }))
        : []
    );
    const matchingLesson =
      unit.lessons.find((l) => l.id === this.selectedLessonId()) || unit.lessons[0] || null;
    this.selectedLessonId.set(matchingLesson ? matchingLesson.id : null);
    this.resetLessonForm(unit);
  }

  startCreateUnit(): void {
    this.isCreatingUnit.set(true);
    this.selectedUnitId.set(null);
    this.selectedLessonId.set(null);
    this.unitNumber.set(this.foundationUnits().length + 1);
    this.unitTitle.set('');
    this.unitDescription.set('');
    this.unitCefr.set('A2');
    this.unitTier.set('FREE');
    this.unitImageUrl.set('');
    this.unitCollectionId.set(null);
    this.unitGrammarNotes.set([]);
  }

  addGrammarNote(): void {
    this.unitGrammarNotes.update((prev) => [
      ...prev,
      { title: '', formula: '', explanation: '', examples: [] }
    ]);
  }

  removeGrammarNote(index: number): void {
    this.unitGrammarNotes.update((prev) => prev.filter((_, idx) => idx !== index));
  }

  updateGrammarNoteExamples(index: number, rawText: string): void {
    const lines = rawText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    this.unitGrammarNotes.update((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, examples: lines } : item))
    );
  }

  saveFoundationUnit(): void {
    if (!this.unitTitle().trim()) {
      this.toastService.show('Vui lòng nhập tên Unit', 'error');
      return;
    }

    this.isSaving.set(true);
    if (this.isCreatingUnit() || !this.selectedUnitId()) {
      this.toeicService
        .createFoundationUnit({
          collection_id: this.unitCollectionId(),
          unit_number: Number(this.unitNumber() || 1),
          title: this.unitTitle().trim(),
          description: this.unitDescription().trim() || null,
          cefr_level: this.unitCefr(),
          access_tier: this.unitTier(),
          image_url: this.unitImageUrl().trim() || null,
          order_index: Number(this.unitNumber() || 1)
        })
        .subscribe({
          next: (res) => {
            this.isSaving.set(false);
            this.isCreatingUnit.set(false);
            if (res.data?.id) this.selectedUnitId.set(res.data.id);
            this.toastService.show('Đã tạo Unit nền tảng mới', 'success');
            this.loadAllStudioData();
          },
          error: (err) => {
            this.isSaving.set(false);
            this.toastService.show(err?.error?.message || 'Không thể tạo Unit', 'error');
          }
        });
      return;
    }

    const uid = this.selectedUnitId()!;
    this.toeicService
      .updateFoundationUnit(uid, {
        collection_id: this.unitCollectionId(),
        unit_number: Number(this.unitNumber() || 1),
        title: this.unitTitle().trim(),
        description: this.unitDescription().trim() || null,
        cefr_level: this.unitCefr(),
        access_tier: this.unitTier(),
        image_url: this.unitImageUrl().trim() || null
      })
      .subscribe({
        next: () => {
          const colId = this.unitCollectionId();
          const cleanNotes = this.unitGrammarNotes().filter(
            (n) => n.title.trim() && n.formula.trim() && n.explanation.trim()
          );
          if (colId) {
            this.toeicService
              .updateFoundationTopic(colId, {
                cefr_level: this.unitCefr(),
                access_tier: this.unitTier(),
                grammar_notes: cleanNotes
              })
              .subscribe({
                next: () => {
                  this.isSaving.set(false);
                  this.toastService.show('Đã cập nhật Unit & ngữ pháp Nền tảng', 'success');
                  this.loadAllStudioData();
                },
                error: () => {
                  this.isSaving.set(false);
                  this.loadAllStudioData();
                }
              });
          } else {
            this.isSaving.set(false);
            this.toastService.show('Đã cập nhật Unit Nền tảng', 'success');
            this.loadAllStudioData();
          }
        },
        error: (err) => {
          this.isSaving.set(false);
          this.toastService.show(err?.error?.message || 'Không thể lưu Unit nền tảng', 'error');
        }
      });
  }

  deleteFoundationUnit(unitId: number): void {
    if (!confirm('Bạn có chắc muốn xóa Unit này cùng các Lesson bên trong?')) return;
    this.toeicService.deleteFoundationUnit(unitId).subscribe({
      next: () => {
        this.toastService.show(`Đã xóa Unit #${unitId}`, 'success');
        this.selectedUnitId.set(null);
        this.loadAllStudioData();
      },
      error: (err) => {
        this.toastService.show(err?.error?.message || 'Không thể xóa Unit', 'error');
      }
    });
  }

  selectLesson(lesson: FoundationLessonItem): void {
    this.selectedLessonId.set(lesson.id);
    this.editingLessonId.set(null);
  }

  editLesson(lesson: FoundationLessonItem): void {
    this.editingLessonId.set(lesson.id);
    this.selectedLessonId.set(lesson.id);
    this.lessonNumber.set(lesson.lesson_number);
    this.lessonTitle.set(lesson.title);
    this.lessonSummary.set(lesson.topic_summary || '');
    this.lessonImageUrl.set(lesson.image_url || '');
    this.lessonTier.set(lesson.access_tier || 'FREE');
  }

  resetLessonForm(unit?: FoundationUnitItem | null): void {
    const active = unit ?? this.selectedUnit();
    this.editingLessonId.set(null);
    this.lessonNumber.set((active?.lessons.length || 0) + 1);
    this.lessonTitle.set('');
    this.lessonSummary.set('');
    this.lessonImageUrl.set('');
    this.lessonTier.set(active?.access_tier || 'FREE');
  }

  saveLesson(): void {
    const unit = this.selectedUnit();
    if (!unit || !this.lessonTitle().trim()) {
      this.toastService.show('Vui lòng nhập tiêu đề Lesson', 'error');
      return;
    }
    this.isSaving.set(true);
    const editId = this.editingLessonId();
    const request$ = editId
      ? this.toeicService.updateFoundationLesson(editId, {
          lesson_number: Number(this.lessonNumber() || 1),
          title: this.lessonTitle().trim(),
          topic_summary: this.lessonSummary().trim() || null,
          image_url: this.lessonImageUrl().trim() || null,
          access_tier: this.lessonTier()
        })
      : this.toeicService.createFoundationLesson({
          unit_id: unit.id,
          lesson_number: Number(this.lessonNumber() || 1),
          title: this.lessonTitle().trim(),
          topic_summary: this.lessonSummary().trim() || null,
          image_url: this.lessonImageUrl().trim() || null,
          access_tier: this.lessonTier(),
          order_index: Number(this.lessonNumber() || 1)
        });

    request$.subscribe({
      next: (res) => {
        this.isSaving.set(false);
        if (res.data?.id) this.selectedLessonId.set(res.data.id);
        this.resetLessonForm(unit);
        this.toastService.show(editId ? 'Đã cập nhật Lesson' : 'Đã thêm Lesson mới vào Unit', 'success');
        this.loadAllStudioData();
      },
      error: (err) => {
        this.isSaving.set(false);
        this.toastService.show(err?.error?.message || 'Không thể lưu Lesson', 'error');
      }
    });
  }

  deleteLesson(lessonId: number): void {
    if (!confirm('Bạn có chắc muốn xóa Lesson này?')) return;
    this.toeicService.deleteFoundationLesson(lessonId).subscribe({
      next: () => {
        this.toastService.show('Đã xóa Lesson', 'success');
        if (this.selectedLessonId() === lessonId) this.selectedLessonId.set(null);
        this.loadAllStudioData();
      },
      error: (err) => {
        this.toastService.show(err?.error?.message || 'Không thể xóa Lesson', 'error');
      }
    });
  }

  addWordToSelectedLesson(): void {
    const lesson = this.selectedLesson();
    const unit = this.selectedUnit();
    if (!lesson || !this.vocabWord().trim() || !this.vocabMeaning().trim()) {
      this.toastService.show('Vui lòng nhập từ vựng và nghĩa tiếng Việt', 'error');
      return;
    }

    this.isSaving.set(true);
    this.toeicService
      .createLessonVocabulary({
        lesson_id: lesson.id,
        collection_id: unit?.collection_id ?? null,
        word: this.vocabWord().trim(),
        pos: this.vocabPos().trim() || 'noun',
        ipa: this.vocabIpa().trim() || null,
        meaning: this.vocabMeaning().trim(),
        image_url: this.vocabImageUrl().trim() || null,
        example_sentence: this.vocabExample().trim() || null
      })
      .subscribe({
        next: () => {
          this.isSaving.set(false);
          this.vocabWord.set('');
          this.vocabIpa.set('');
          this.vocabMeaning.set('');
          this.vocabImageUrl.set('');
          this.vocabExample.set('');
          this.toastService.show('Đã thêm từ vựng vào Lesson', 'success');
          this.loadAllStudioData();
        },
        error: (err) => {
          this.isSaving.set(false);
          this.toastService.show(err?.error?.message || 'Không thể thêm từ vựng', 'error');
        }
      });
  }

  deleteVocabFromLesson(vocabId: number): void {
    if (!confirm('Xóa từ vựng này khỏi Lesson?')) return;
    this.toeicService.deleteVocabulary(vocabId).subscribe({
      next: () => {
        this.toastService.show('Đã xóa từ vựng', 'success');
        this.loadAllStudioData();
      },
      error: (err) => {
        this.toastService.show(err?.error?.message || 'Không thể xóa từ vựng', 'error');
      }
    });
  }

  createReferenceTemplate(): void {
    if (!this.tplQuestionText().trim() || !this.tplCorrectAnswer().trim()) {
      this.toastService.show('Vui lòng nhập nội dung câu hỏi và đáp án chuẩn', 'error');
      return;
    }

    const parsedOptions = this.tplOptionsText()
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    if (this.tplMode() === 'MULTIPLE_CHOICE' && (parsedOptions.length < 2 || !parsedOptions.includes(this.tplCorrectAnswer().trim()))) {
      this.toastService.show('Câu trắc nghiệm cần ít nhất 2 lựa chọn và phải chứa đáp án chuẩn', 'error');
      return;
    }

    this.isSaving.set(true);
    this.aiService
      .createQuestion({
        collection_id: this.tplCollectionId(),
        skill: this.tplSkill(),
        toeic_part: this.tplPart().trim() || null,
        cefr_level: this.tplCefr(),
        grammar_point: this.tplGrammarPoint().trim() || null,
        question_type: this.tplMode(),
        question_text: this.tplQuestionText().trim(),
        options: parsedOptions.length >= 2 ? parsedOptions : undefined,
        correct_answer: this.tplCorrectAnswer().trim(),
        explanation: this.tplExplanation().trim() || null,
        transcript: this.tplTranscript().trim() || null,
        image_url: this.tplImageUrl().trim() || null,
        access_tier: this.tplTier(),
        is_reference: true,
        is_ai_generated: false,
        is_approved: true
      })
      .subscribe({
        next: (res) => {
          this.isSaving.set(false);
          if (res.data) {
            this.referenceTemplates.update((prev) => [res.data, ...prev]);
          }
          this.tplQuestionText.set('');
          this.tplOptionsText.set('');
          this.tplCorrectAnswer.set('');
          this.tplExplanation.set('');
          this.tplTranscript.set('');
          this.toastService.show('Đã tạo Template chuẩn Lớp 1', 'success');
        },
        error: (err) => {
          this.isSaving.set(false);
          this.toastService.show(err?.error?.message || 'Không thể tạo Template chuẩn', 'error');
        }
      });
  }

  editSpeakingPrompt(item: SpeakingPromptItem): void {
    this.editingSpeakingId.set(item.id);
    this.spPart.set(item.toeic_part);
    this.spTitle.set(item.title);
    this.spLevel.set(item.level);
    this.spTier.set(item.access_tier);
    this.spPrepSeconds.set(item.prep_seconds);
    this.spSpeakSeconds.set(item.speak_seconds);
    this.spPromptText.set(item.prompt_text);
    this.spContextText.set(item.context_text || '');
    this.spImageUrl.set(item.image_url || '');
    this.spKeywordsText.set((item.target_keywords || []).join(', '));
    this.spSampleAnswer.set(item.sample_answer || '');
    this.spIsReference.set(Boolean(item.is_reference));
  }

  resetSpeakingForm(): void {
    this.editingSpeakingId.set(null);
    this.spPart.set('SPEAKING_PART_1');
    this.spTitle.set('');
    this.spLevel.set('B1');
    this.spTier.set('PRO');
    this.spPrepSeconds.set(30);
    this.spSpeakSeconds.set(45);
    this.spPromptText.set('');
    this.spContextText.set('');
    this.spImageUrl.set('');
    this.spKeywordsText.set('');
    this.spSampleAnswer.set('');
    this.spIsReference.set(false);
  }

  saveSpeakingPrompt(): void {
    if (!this.spTitle().trim() || this.spPromptText().trim().length < 5) {
      this.toastService.show('Vui lòng nhập tiêu đề và yêu cầu đề nói tối thiểu 5 ký tự', 'error');
      return;
    }

    const payload: Partial<SpeakingPromptItem> = {
      toeic_part: this.spPart(),
      title: this.spTitle().trim(),
      level: this.spLevel(),
      access_tier: this.spTier(),
      prep_seconds: Number(this.spPrepSeconds() || 30),
      speak_seconds: Number(this.spSpeakSeconds() || 45),
      prompt_text: this.spPromptText().trim(),
      context_text: this.spContextText().trim() || null,
      image_url: this.spImageUrl().trim() || null,
      target_keywords: this.spKeywordsText()
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean),
      sample_answer: this.spSampleAnswer().trim() || null,
      is_reference: this.spIsReference()
    };

    const editingId = this.editingSpeakingId();
    this.isSaving.set(true);

    const request = editingId
      ? this.toeicService.updateSpeakingPrompt(editingId, payload)
      : this.toeicService.createSpeakingPrompt(payload);

    request.subscribe({
      next: () => {
        this.isSaving.set(false);
        this.resetSpeakingForm();
        this.toastService.show(editingId ? 'Đã cập nhật đề Speaking' : 'Đã tạo đề Speaking mới', 'success');
        this.toeicService.getSpeakingPrompts().subscribe({
          next: (res) => this.speakingPrompts.set(res.data || [])
        });
      },
      error: (err) => {
        this.isSaving.set(false);
        this.toastService.show(err?.error?.message || 'Không thể lưu đề Speaking', 'error');
      }
    });
  }

  deleteSpeakingPrompt(id: number): void {
    if (!confirm('Bạn có chắc chắn muốn xoá đề Speaking này?')) return;
    this.toeicService.deleteSpeakingPrompt(id).subscribe({
      next: () => {
        this.speakingPrompts.update((prev) => prev.filter((item) => item.id !== id));
        this.toastService.show(`Đã xoá đề Speaking #${id}`, 'success');
      },
      error: (err) => {
        this.toastService.show(err?.error?.message || 'Không thể xoá đề Speaking', 'error');
      }
    });
  }

  editWritingPrompt(item: WritingPromptItem): void {
    this.editingWritingId.set(item.id);
    this.wrPart.set(item.toeic_part || 'WRITING_PART_3');
    this.wrTitle.set(item.title);
    this.wrLevel.set(item.level);
    this.wrTier.set(item.access_tier || 'FREE');
    this.wrMinWords.set(item.min_words);
    this.wrMaxWords.set(item.max_words);
    this.wrPromptText.set(item.prompt_text);
    this.wrImageUrl.set(item.image_url || '');
    this.wrKeywordsText.set((item.target_keywords || []).join(', '));
    this.wrHintsText.set((item.outline_hints || []).join('\n'));
    this.wrModelAnswer.set(item.model_answer || '');
    this.wrIsReference.set(Boolean(item.is_reference));
  }

  resetWritingForm(): void {
    this.editingWritingId.set(null);
    this.wrPart.set('WRITING_PART_2');
    this.wrTitle.set('');
    this.wrLevel.set('B1');
    this.wrTier.set('FREE');
    this.wrMinWords.set(60);
    this.wrMaxWords.set(150);
    this.wrPromptText.set('');
    this.wrImageUrl.set('');
    this.wrKeywordsText.set('');
    this.wrHintsText.set('');
    this.wrModelAnswer.set('');
    this.wrIsReference.set(false);
  }

  saveWritingPrompt(): void {
    if (!this.wrTitle().trim() || this.wrPromptText().trim().length < 5) {
      this.toastService.show('Vui lòng nhập tiêu đề và đề bài Writing tối thiểu 5 ký tự', 'error');
      return;
    }

    const payload: Partial<WritingPromptItem> = {
      toeic_part: this.wrPart(),
      title: this.wrTitle().trim(),
      level: this.wrLevel(),
      access_tier: this.wrTier(),
      min_words: Number(this.wrMinWords() || 60),
      max_words: Number(this.wrMaxWords() || 150),
      prompt_text: this.wrPromptText().trim(),
      image_url: this.wrImageUrl().trim() || null,
      target_keywords: this.wrKeywordsText()
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean),
      outline_hints: this.wrHintsText()
        .split('\n')
        .map((h) => h.trim())
        .filter(Boolean),
      model_answer: this.wrModelAnswer().trim() || null,
      is_reference: this.wrIsReference()
    };

    const editingId = this.editingWritingId();
    this.isSaving.set(true);

    const request = editingId
      ? this.toeicService.updateWritingPrompt(editingId, payload)
      : this.toeicService.createWritingPrompt(payload);

    request.subscribe({
      next: () => {
        this.isSaving.set(false);
        this.resetWritingForm();
        this.toastService.show(editingId ? 'Đã cập nhật đề Writing' : 'Đã tạo đề Writing mới', 'success');
        this.toeicService.getWritingPrompts().subscribe({
          next: (res) => this.writingPrompts.set(res.data || [])
        });
      },
      error: (err) => {
        this.isSaving.set(false);
        this.toastService.show(err?.error?.message || 'Không thể lưu đề Writing', 'error');
      }
    });
  }

  deleteWritingPrompt(id: number): void {
    if (!confirm('Bạn có chắc chắn muốn xoá đề Writing này?')) return;
    this.toeicService.deleteWritingPrompt(id).subscribe({
      next: () => {
        this.writingPrompts.update((prev) => prev.filter((item) => item.id !== id));
        this.toastService.show(`Đã xoá đề Writing #${id}`, 'success');
      },
      error: (err) => {
        this.toastService.show(err?.error?.message || 'Không thể xoá đề Writing', 'error');
      }
    });
  }
}
