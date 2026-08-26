import type { AudioFrame } from './visualMath';

export type AudioMode = 'demo' | 'microphone' | 'file';

export class LocalAudioEngine {
  private context?: AudioContext;
  private analyser?: AnalyserNode;
  private source?: AudioNode;
  private media?: HTMLAudioElement;
  private stream?: MediaStream;
  private objectUrl?: string;
  private frequency?: Uint8Array<ArrayBuffer>;

  async useMicrophone(): Promise<void> {
    this.stop();
    this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    this.context = new AudioContext();
    this.source = this.context.createMediaStreamSource(this.stream);
    this.attachAnalyser();
  }

  async useFile(file: File): Promise<void> {
    this.stop();
    this.context = new AudioContext();
    this.objectUrl = URL.createObjectURL(file);
    this.media = new Audio(this.objectUrl);
    this.media.loop = true;
    this.source = this.context.createMediaElementSource(this.media);
    this.attachAnalyser();
    this.analyser?.connect(this.context.destination);
    await this.media.play();
  }

  read(): AudioFrame | null {
    if (!this.analyser || !this.frequency) return null;
    this.analyser.getByteFrequencyData(this.frequency);
    const average = (start: number, end: number) => {
      let total = 0;
      for (let i = start; i < end; i += 1) total += this.frequency![i];
      return total / Math.max(1, end - start) / 255;
    };
    const bass = average(1, 12);
    const mids = average(12, 56);
    const highs = average(56, this.frequency.length);
    const energy = bass * 0.55 + mids * 0.3 + highs * 0.15;
    return { bass, mids, highs, energy, beat: Math.max(0, (bass - 0.42) * 1.7) };
  }

  stop(): void {
    this.media?.pause();
    this.stream?.getTracks().forEach((track) => track.stop());
    void this.context?.close();
    if (this.objectUrl) URL.revokeObjectURL(this.objectUrl);
    this.context = undefined; this.analyser = undefined; this.source = undefined; this.media = undefined; this.stream = undefined; this.objectUrl = undefined; this.frequency = undefined;
  }

  private attachAnalyser(): void {
    this.analyser = this.context!.createAnalyser();
    this.analyser.fftSize = 256;
    this.analyser.smoothingTimeConstant = 0.7;
    this.frequency = new Uint8Array(this.analyser.frequencyBinCount);
    this.source!.connect(this.analyser);
  }
}
