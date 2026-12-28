import { useCallback, useEffect, useRef, useState } from 'react';
import { apiClient } from '../services/apiClient';
import { resolveAssetUrl } from '../lib/assetUrl';

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionResultEvent) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface SpeechRecognitionResultEvent {
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      [index: number]: { transcript: string };
    };
  };
}

const ttsUrlCache = new Map<string, string>();

export const useSpeech = () => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const requestSeqRef = useRef(0);

  const isTtsSupported = typeof window !== 'undefined';
  const isSttSupported =
    typeof window !== 'undefined' &&
    Boolean(
      (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown }).SpeechRecognition ||
        (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition
    );

  const stopSpeaking = useCallback(() => {
    requestSeqRef.current += 1;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  const speakWithBrowserFallback = useCallback((text: string, rate: number) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setSpeechError('Trình duyệt không hỗ trợ phát âm thanh tự động.');
      setIsSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice =
      voices.find((voice) => voice.lang.toLowerCase().startsWith('en-us')) ||
      voices.find((voice) => voice.lang.toLowerCase().startsWith('en'));
    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }
    utterance.lang = 'en-US';
    utterance.rate = rate;
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  }, []);

  const playAudioUrl = useCallback(
    async (resolvedUrl: string, rate: number, seq: number) => {
      if (requestSeqRef.current !== seq) return;
      const audio = new Audio(resolvedUrl);
      audio.playbackRate = rate;
      audioRef.current = audio;

      return await new Promise<void>((resolve, reject) => {
        audio.onended = () => {
          if (audioRef.current === audio) {
            audioRef.current = null;
            setIsSpeaking(false);
          }
          resolve();
        };
        audio.onerror = () => {
          if (audioRef.current === audio) {
            audioRef.current = null;
            setIsSpeaking(false);
          }
          reject(new Error('Audio load error'));
        };
        setIsSpeaking(true);
        audio.play().catch((err) => {
          if (audioRef.current === audio) {
            audioRef.current = null;
            setIsSpeaking(false);
          }
          reject(err);
        });
      });
    },
    []
  );

  const speak = useCallback(
    async (text: string, rate = 1, audioUrl?: string | null) => {
      const cleanText = text.replace(/\s+/g, ' ').trim();
      if (!isTtsSupported || !cleanText) {
        setSpeechError('Trình duyệt không hỗ trợ phát âm thanh tự động.');
        return;
      }

      stopSpeaking();
      setSpeechError(null);
      const seq = ++requestSeqRef.current;

      const resolvedDirect = resolveAssetUrl(audioUrl);
      if (resolvedDirect) {
        try {
          await playAudioUrl(resolvedDirect, rate, seq);
          return;
        } catch {
          if (requestSeqRef.current !== seq) return;
        }
      }

      const cachedUrl = ttsUrlCache.get(cleanText);
      if (cachedUrl) {
        try {
          await playAudioUrl(cachedUrl, rate, seq);
          return;
        } catch {
          ttsUrlCache.delete(cleanText);
          if (requestSeqRef.current !== seq) return;
        }
      }

      try {
        setIsSpeaking(true);
        const response = await apiClient.post<unknown, { success: boolean; data: { url: string } }>('/media/tts', {
          text: cleanText
        });
        if (requestSeqRef.current !== seq) return;
        const resolved = resolveAssetUrl(response?.data?.url);
        if (!resolved) {
          throw new Error('Missing TTS audio URL');
        }
        ttsUrlCache.set(cleanText, resolved);
        await playAudioUrl(resolved, rate, seq);
      } catch {
        if (requestSeqRef.current !== seq) return;
        speakWithBrowserFallback(cleanText, rate);
      }
    },
    [isTtsSupported, playAudioUrl, speakWithBrowserFallback, stopSpeaking]
  );

  const startRecognition = useCallback(
    (onTranscript: (text: string) => void) => {
      if (!isSttSupported) {
        setSpeechError('Trình duyệt chưa hỗ trợ thu âm trực tiếp. Vui lòng nhập hoặc dán nội dung bài nói.');
        return;
      }
      setSpeechError(null);
      const Constructor =
        (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionInstance }).SpeechRecognition ||
        (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionInstance }).webkitSpeechRecognition;

      if (!Constructor) return;

      const recognition = new Constructor();
      recognition.lang = 'en-US';
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onresult = (event) => {
        let combined = '';
        for (let i = 0; i < event.results.length; i++) {
          combined += event.results[i][0].transcript + ' ';
        }
        onTranscript(combined.trim());
      };

      recognition.onerror = () => {
        setIsListening(false);
        setSpeechError('Không thể thu âm từ micro. Bạn có thể kiểm tra quyền micro hoặc nhập nội dung trực tiếp.');
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
      setIsListening(true);
    },
    [isSttSupported]
  );

  const stopRecognition = useCallback(() => {
    recognitionRef.current?.stop();
    setIsListening(false);
  }, []);

  useEffect(() => {
    return () => {
      stopSpeaking();
      recognitionRef.current?.stop();
    };
  }, [stopSpeaking]);

  return {
    isTtsSupported,
    isSttSupported,
    isSpeaking,
    isListening,
    speechError,
    speak,
    stopSpeaking,
    startRecognition,
    stopRecognition
  };
};
