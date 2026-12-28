import * as React from "react";
import { Pause, Play } from "@phosphor-icons/react";
import { cn } from "cn";
import { IconButton } from "./IconButton";

export interface AudioPlayerProps {
  src: string;
  label?: string;
  playbackRate?: number;
  className?: string;
}

const formatClock = (seconds: number) => {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
};

function AudioPlayer({ src, label = "Trình phát audio", playbackRate = 1, className }: AudioPlayerProps) {
  const audioRef = React.useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [current, setCurrent] = React.useState(0);
  const [duration, setDuration] = React.useState(0);

  React.useEffect(() => {
    if (audioRef.current) audioRef.current.playbackRate = playbackRate;
  }, [playbackRate, src]);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio.play().catch(() => setIsPlaying(false));
    } else {
      audio.pause();
    }
  };

  const seekTo = (seconds: number) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(duration) || duration <= 0) return;
    audio.currentTime = Math.max(0, Math.min(duration, seconds));
  };

  const handleTrackClick = (event: React.MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width > 0) seekTo(((event.clientX - rect.left) / rect.width) * duration);
  };

  const handleTrackKey = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowRight") seekTo(current + 5);
    if (event.key === "ArrowLeft") seekTo(current - 5);
    if (event.key === "Home") seekTo(0);
    if (event.key === "End") seekTo(duration);
  };

  const percent = duration > 0 ? (current / duration) * 100 : 0;

  return (
    <div data-slot="audio-player" role="group" aria-label={label} className={cn("flex w-full items-center gap-3", className)}>
      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setIsPlaying(false)}
        onTimeUpdate={(event) => setCurrent(event.currentTarget.currentTime)}
        onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
      />
      <IconButton variant="brand" size="md" label={isPlaying ? "Tạm dừng" : "Phát"} onClick={toggle}>
        {isPlaying ? <Pause /> : <Play />}
      </IconButton>
      <div
        role="slider"
        tabIndex={0}
        aria-label="Vị trí phát"
        aria-valuemin={0}
        aria-valuemax={Math.round(duration)}
        aria-valuenow={Math.round(current)}
        aria-valuetext={`${formatClock(current)} trên ${formatClock(duration)}`}
        onClick={handleTrackClick}
        onKeyDown={handleTrackKey}
        className="group/track relative h-6 flex-1 min-w-0 cursor-pointer rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
      >
        <span className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-active" />
        <span className="absolute left-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-brand" style={{ width: `${percent}%` }} />
        <span
          className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-brand bg-surface"
          style={{ left: `${percent}%` }}
        />
      </div>
      <span className="shrink-0 text-xs font-semibold text-ink-muted tabular-nums">
        {formatClock(current)} / {formatClock(duration)}
      </span>
    </div>
  );
}

export { AudioPlayer };
