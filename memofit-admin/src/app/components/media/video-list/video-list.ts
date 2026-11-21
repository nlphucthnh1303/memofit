import { Component, OnInit, signal, PLATFORM_ID, inject } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { VideoService, InteractiveVideo, VideoSubtitle } from '../../../services/video.service';
import { ErrorStateComponent } from '../../../shared/components/error-state/error-state.component';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-video-list',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, PageHeaderComponent, ErrorStateComponent, MatIconModule],
  templateUrl: './video-list.html'
})
export class VideoListComponent implements OnInit {
  private videoService = inject(VideoService);
  private fb = inject(FormBuilder);
  private platformId = inject(PLATFORM_ID);

  videos = signal<InteractiveVideo[]>([]);
  isLoading = signal<boolean>(false);
  errorMessage = signal<string | null>(null);

  isVideoModalOpen = signal<boolean>(false);
  isSubtitleModalOpen = signal<boolean>(false);
  isEditingVideo = signal<boolean>(false);
  currentVideoId = signal<number | null>(null);

  subtitleList = signal<VideoSubtitle[]>([]);
  bands = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

  videoForm: FormGroup = this.fb.group({
    title: ['', [Validators.required, Validators.maxLength(255)]],
    video_url: ['', [Validators.required]],
    duration_s: [180, [Validators.required, Validators.min(1)]],
    level: ['B1', Validators.required],
    category: ['Listening']
  });

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadVideos();
    }
  }

  loadVideos(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);
    this.videoService.getVideos().subscribe({
      next: (res) => {
        this.videos.set(res.data || []);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(err?.error?.error?.message || err?.error?.message || 'Không thể tải danh sách video bài giảng');
        this.isLoading.set(false);
      }
    });
  }

  openCreateVideoModal(): void {
    this.isEditingVideo.set(false);
    this.currentVideoId.set(null);
    this.videoForm.reset({
      title: '',
      video_url: '',
      duration_s: 180,
      level: 'B1',
      category: 'Listening'
    });
    this.isVideoModalOpen.set(true);
  }

  openEditVideoModal(v: InteractiveVideo): void {
    this.isEditingVideo.set(true);
    this.currentVideoId.set(v.id);
    this.videoForm.patchValue({
      title: v.title,
      video_url: v.video_url,
      duration_s: v.duration_s || 180,
      level: v.level || 'B1',
      category: v.category || 'Listening'
    });
    this.isVideoModalOpen.set(true);
  }

  closeVideoModal(): void {
    this.isVideoModalOpen.set(false);
  }

  saveVideo(): void {
    if (this.videoForm.invalid) return;

    const data = this.videoForm.value;
    if (this.isEditingVideo() && this.currentVideoId()) {
      this.videoService.updateVideo(this.currentVideoId()!, data).subscribe({
        next: () => {
          this.closeVideoModal();
          this.loadVideos();
        }
      });
    } else {
      this.videoService.createVideo(data).subscribe({
        next: () => {
          this.closeVideoModal();
          this.loadVideos();
        }
      });
    }
  }

  deleteVideo(id: number): void {
    if (confirm('Bạn có chắc chắn muốn xoá video bài giảng này?')) {
      this.videoService.deleteVideo(id).subscribe({
        next: () => this.loadVideos()
      });
    }
  }

  openSubtitleEditor(v: InteractiveVideo): void {
    this.currentVideoId.set(v.id);
    this.videoService.getVideo(v.id).subscribe({
      next: (res) => {
        const fullVideo = res.data;
        this.subtitleList.set(fullVideo.subtitles || []);
        this.isSubtitleModalOpen.set(true);
      }
    });
  }

  closeSubtitleEditor(): void {
    this.isSubtitleModalOpen.set(false);
  }

  addSubtitleCue(): void {
    const list = this.subtitleList();
    const lastCue = list[list.length - 1];
    const newStart = lastCue ? lastCue.end_time : 0;
    const newEnd = newStart + 4;

    this.subtitleList.update((prev) => [
      ...prev,
      {
        start_time: newStart,
        end_time: newEnd,
        text_en: '',
        text_vi: ''
      }
    ]);
  }

  removeSubtitleCue(index: number): void {
    this.subtitleList.update((prev) => prev.filter((_, i) => i !== index));
  }

  saveSubtitles(): void {
    if (!this.currentVideoId()) return;

    this.videoService
      .saveSubtitles(this.currentVideoId()!, this.subtitleList())
      .subscribe({
        next: () => {
          this.closeSubtitleEditor();
          this.loadVideos();
        }
      });
  }
}
