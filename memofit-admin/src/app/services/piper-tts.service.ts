import { Injectable } from '@angular/core';
import * as ort from 'onnxruntime-web';

interface PiperConfig {
  phoneme_id_map: Record<string, number[]>;
  audio?: {
    sample_rate?: number;
  };
}

@Injectable({
  providedIn: 'root'
})
export class PiperTtsService {
  private session: ort.InferenceSession | null = null;
  private config: PiperConfig | null = null;

  constructor() {
    ort.env.wasm.wasmPaths = 'https://cdn.jsdelivr.net/npm/onnxruntime-web/dist/';
  }

  async initTTS() {
    if (this.session && this.config) return;

    try {
      const response = await fetch('assets/piper/en_US-lessac-low.onnx.json');
      this.config = (await response.json()) as PiperConfig;

      this.session = await ort.InferenceSession.create('assets/piper/en_US-lessac-low.onnx', {
        executionProviders: ['wasm'],
        graphOptimizationLevel: 'all'
      });
    } catch (error) {
      console.error('Lỗi khi khởi tạo Piper TTS:', error);
    }
  }

  async speak(text: string) {
    if (!this.session || !this.config) {
      await this.initTTS();
    }

    try {
      const phonemeIds = this.textToPhonemeIds(text.toLowerCase());
      const inputIds = [this.config!.phoneme_id_map['^'][0], ...phonemeIds, this.config!.phoneme_id_map['$'][0]];

      const inputTensor = new ort.Tensor('int64', BigInt64Array.from(inputIds.map(id => BigInt(id))), [1, inputIds.length]);
      const inputLengths = new ort.Tensor('int64', BigInt64Array.from([BigInt(inputIds.length)]), [1]);
      const scales = new ort.Tensor('float32', Float32Array.from([0.667, 1.0, 0.8]), [3]);

      const outputMap = await this.session!.run({
        'input': inputTensor,
        'input_lengths': inputLengths,
        'scales': scales
      });

      const outputAudio = outputMap['output'].data as Float32Array;
      this.playAudio(outputAudio);

    } catch (error) {
      console.error('Lỗi khi sinh giọng nói:', error);
    }
  }

  private textToPhonemeIds(text: string): number[] {
    const ids: number[] = [];
    if (!this.config) return ids;
    for (const char of text) {
      if (this.config.phoneme_id_map[char]) {
        ids.push(this.config.phoneme_id_map[char][0]);
      }
    }
    return ids;
  }

  private playAudio(audioData: Float32Array) {
    const audioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const audioCtx = new audioContextClass();
    const sampleRate = this.config?.audio?.sample_rate || 22050;

    const audioBuffer = audioCtx.createBuffer(1, audioData.length, sampleRate);
    audioBuffer.getChannelData(0).set(audioData);

    const source = audioCtx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(audioCtx.destination);
    source.start();
  }
}
