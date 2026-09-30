import { SoundSynthPreset } from '../types';

class CalmAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activeNodes: AudioNode[] = [];
  private activeIntervals: number[] = [];
  private isPlaying = false;
  private currentPreset: SoundSynthPreset | null = null;
  private volume = 0.6;

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  public setVolume(val: number) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume * 0.5, this.ctx.currentTime, 0.1);
    }
  }

  public getVolume(): number {
    return this.volume;
  }

  public playGentleChime(frequency = 528, duration = 1.8) {
    try {
      const ctx = this.ensureContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(frequency, ctx.currentTime);

      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.12 * this.volume, ctx.currentTime + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch {
      // Ignore if audio context not yet unlocked
    }
  }

  public triggerHaptic(pattern: number | number[] = 35, enabled = true) {
    if (!enabled) return;
    try {
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate(pattern);
      }
    } catch {
      // Ignore on unsupported devices
    }
  }

  private createNoiseBuffer(ctx: AudioContext, type: 'white' | 'pink' | 'brown'): AudioBuffer {
    const bufferSize = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = buffer.getChannelData(0);

    if (type === 'white') {
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }
    } else if (type === 'pink') {
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        output[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
        output[i] *= 0.04;
        b6 = white * 0.115926;
      }
    } else {
      // Brown noise
      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = output[i];
        output[i] *= 0.22;
      }
    }
    return buffer;
  }

  public startSoundscape(preset: SoundSynthPreset, transcript?: string[], useVoice = true) {
    this.stop();
    const ctx = this.ensureContext();
    this.isPlaying = true;
    this.currentPreset = preset;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.001, ctx.currentTime);
    master.gain.linearRampToValueAtTime(this.volume * 0.5, ctx.currentTime + 0.8);
    master.connect(ctx.destination);
    this.masterGain = master;

    if (preset === 'rain' || preset === 'waterfall') {
      const noise = ctx.createBufferSource();
      noise.buffer = this.createNoiseBuffer(ctx, preset === 'rain' ? 'pink' : 'brown');
      noise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = preset === 'rain' ? 1200 : 750;

      noise.connect(filter);
      filter.connect(master);
      noise.start();
      this.activeNodes.push(noise, filter);
    } else if (preset === 'ocean') {
      const noise = ctx.createBufferSource();
      noise.buffer = this.createNoiseBuffer(ctx, 'brown');
      noise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 450;

      const waveGain = ctx.createGain();
      waveGain.gain.value = 0.5;

      // LFO for slow ocean swells (every ~8 seconds)
      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.12;

      const lfoScale = ctx.createGain();
      lfoScale.gain.value = 350;

      lfo.connect(lfoScale);
      lfoScale.connect(filter.frequency);

      noise.connect(filter);
      filter.connect(waveGain);
      waveGain.connect(master);

      noise.start();
      lfo.start();
      this.activeNodes.push(noise, filter, waveGain, lfo, lfoScale);
    } else if (preset === 'wind' || preset === 'forest' || preset === 'birds') {
      const noise = ctx.createBufferSource();
      noise.buffer = this.createNoiseBuffer(ctx, 'pink');
      noise.loop = true;

      const bandpass = ctx.createBiquadFilter();
      bandpass.type = 'bandpass';
      bandpass.frequency.value = 420;
      bandpass.Q.value = 2.2;

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.09;

      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 180;

      lfo.connect(lfoGain);
      lfoGain.connect(bandpass.frequency);

      noise.connect(bandpass);
      bandpass.connect(master);

      noise.start();
      lfo.start();
      this.activeNodes.push(noise, bandpass, lfo, lfoGain);

      if (preset === 'forest' || preset === 'birds') {
        const notes = [1046.5, 1174.66, 1318.51, 1567.98, 1760.0];
        const birdTimer = window.setInterval(() => {
          if (!this.isPlaying || !this.ctx || !this.masterGain) return;
          const now = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const birdGain = this.ctx.createGain();
          const baseFreq = notes[Math.floor(Math.random() * notes.length)];

          osc.type = 'sine';
          osc.frequency.setValueAtTime(baseFreq, now);
          osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.18, now + 0.12);
          osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.95, now + 0.28);

          birdGain.gain.setValueAtTime(0.0001, now);
          birdGain.gain.linearRampToValueAtTime(0.04, now + 0.05);
          birdGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);

          osc.connect(birdGain);
          birdGain.connect(this.masterGain);
          osc.start(now);
          osc.stop(now + 0.38);
        }, preset === 'birds' ? 2400 : 4200);
        this.activeIntervals.push(birdTimer);
      }
    } else if (preset === 'whitenoise' || preset === 'brownnoise') {
      const noise = ctx.createBufferSource();
      noise.buffer = this.createNoiseBuffer(ctx, preset === 'whitenoise' ? 'white' : 'brown');
      noise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = preset === 'whitenoise' ? 1600 : 600;

      noise.connect(filter);
      filter.connect(master);
      noise.start();
      this.activeNodes.push(noise, filter);
    } else {
      // Harmonic ambient drone pad (used for 'ambientpad' and all 'guided_*' presets)
      const freqs = [216, 324, 432, 540];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const padGain = ctx.createGain();
        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.value = f;

        padGain.gain.value = idx === 0 ? 0.16 : 0.06;
        osc.connect(padGain);
        padGain.connect(master);
        osc.start();
        this.activeNodes.push(osc, padGain);
      });

      if (preset.startsWith('guided_') && transcript && transcript.length > 0 && useVoice) {
        this.speakTranscriptLines(transcript);
      }
    }
  }

  private speakTranscriptLines(lines: string[]) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    lines.forEach((line, index) => {
      const timer = window.setTimeout(() => {
        if (!this.isPlaying) return;
        const utterance = new SpeechSynthesisUtterance(line);
        utterance.rate = 0.84;
        utterance.pitch = 0.96;
        utterance.volume = Math.min(1, this.volume * 0.9);
        window.speechSynthesis.speak(utterance);
      }, index * 9500 + 800);
      this.activeIntervals.push(timer);
    });
  }

  public stop() {
    this.isPlaying = false;
    this.currentPreset = null;

    this.activeIntervals.forEach((id) => clearInterval(id));
    this.activeIntervals = [];

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    this.activeNodes.forEach((node) => {
      try {
        if ('stop' in node && typeof (node as AudioBufferSourceNode).stop === 'function') {
          (node as AudioBufferSourceNode).stop();
        }
        node.disconnect();
      } catch {
        // Ignore already stopped nodes
      }
    });
    this.activeNodes = [];

    if (this.masterGain) {
      try {
        this.masterGain.disconnect();
      } catch {
        // Ignore
      }
      this.masterGain = null;
    }
  }

  public getStatus() {
    return {
      isPlaying: this.isPlaying,
      currentPreset: this.currentPreset,
      volume: this.volume,
    };
  }
}

export const audioEngine = new CalmAudioEngine();
