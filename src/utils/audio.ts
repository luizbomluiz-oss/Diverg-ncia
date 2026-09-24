// Web Audio API Synthesizer for Brazilian Presidential Simulation Sound Effects

class SoundManager {
  private ctx: AudioContext | null = null;
  public enabled: boolean = true;
  public volume: number = 0.8;

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        const savedVol = localStorage.getItem('planalto_sound_volume');
        if (savedVol !== null) {
          this.volume = parseFloat(savedVol);
        }
        const savedMusicVol = localStorage.getItem('planalto_music_volume');
        if (savedMusicVol !== null) {
          this.musicVolume = parseFloat(savedMusicVol);
        }
      } catch (e) {}
    }
  }

  public setVolume(val: number) {
    this.volume = Math.max(0, Math.min(1, val));
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('planalto_sound_volume', String(this.volume));
      } catch (e) {}
    }
  }

  private initCtx() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // Click / Button navigation sound
  playClick() {
    if (!this.enabled || this.volume <= 0) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(480, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(240, this.ctx.currentTime + 0.05);
      gain.gain.setValueAtTime(0.12 * this.volume, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.05);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.05);
    } catch {
      // ignore audio context restrictions
    }
  }

  // Stamp / Executive Decree Signed (deep resonant thud + metallic ring)
  playStamp() {
    if (!this.enabled || this.volume <= 0) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      
      // Low thud
      const osc1 = this.ctx.createOscillator();
      const gain1 = this.ctx.createGain();
      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(140, now);
      osc1.frequency.exponentialRampToValueAtTime(40, now + 0.18);
      gain1.gain.setValueAtTime(0.4 * this.volume, now);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc1.connect(gain1);
      gain1.connect(this.ctx.destination);
      osc1.start(now);
      osc1.stop(now + 0.2);

      // Higher seal chime
      const osc2 = this.ctx.createOscillator();
      const gain2 = this.ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(523.25, now + 0.04);
      osc2.frequency.exponentialRampToValueAtTime(659.25, now + 0.25);
      gain2.gain.setValueAtTime(0.15 * this.volume, now + 0.04);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc2.connect(gain2);
      gain2.connect(this.ctx.destination);
      osc2.start(now + 0.04);
      osc2.stop(now + 0.3);
    } catch {
      // ignore
    }
  }

  // Congress Gavel / Hammer sound
  playGavel() {
    if (!this.enabled || this.volume <= 0) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(200, now);
      osc.frequency.exponentialRampToValueAtTime(60, now + 0.12);
      gain.gain.setValueAtTime(0.3 * this.volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.15);
    } catch {
      // ignore
    }
  }

  // Crisis Alert / Breaking News fanfare
  playCrisis() {
    if (!this.enabled || this.volume <= 0) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      [330, 440, 370, 520].forEach((freq, i) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now + i * 0.08);
        gain.gain.setValueAtTime(0.15 * this.volume, now + i * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.14);
        osc.connect(gain);
        gain.connect(this.ctx!.destination);
        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 0.15);
      });
    } catch {
      // ignore
    }
  }

  // Victory fanfare / Reelection / Law Passed
  playVictory() {
    if (!this.enabled || this.volume <= 0) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
      notes.forEach((freq, i) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.1);
        gain.gain.setValueAtTime(0.2 * this.volume, now + i * 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.1 + 0.4);
        osc.connect(gain);
        gain.connect(this.ctx!.destination);
        osc.start(now + i * 0.1);
        osc.stop(now + i * 0.1 + 0.45);
      });
    } catch {
      // ignore
    }
  }

  // Impeachment / Defeat sound
  playDefeat() {
    if (!this.enabled || this.volume <= 0) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const notes = [440, 415.3, 392, 349.23];
      notes.forEach((freq, i) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now + i * 0.15);
        gain.gain.setValueAtTime(0.2 * this.volume, now + i * 0.15);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.15 + 0.35);
        osc.connect(gain);
        gain.connect(this.ctx!.destination);
        osc.start(now + i * 0.15);
        osc.stop(now + i * 0.15 + 0.4);
      });
    } catch {
      // ignore
    }
  }

  // Social / Zap notification pop
  playNotification() {
    if (!this.enabled || this.volume <= 0) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(700, now);
      osc.frequency.exponentialRampToValueAtTime(1050, now + 0.08);
      gain.gain.setValueAtTime(0.1 * this.volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.12);
    } catch {
      // ignore
    }
  }

  // Coin / Emendas / Budget sound
  playCoin() {
    if (!this.enabled || this.volume <= 0) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(987.77, now); // B5
      osc.frequency.setValueAtTime(1318.51, now + 0.08); // E6
      gain.gain.setValueAtTime(0.15 * this.volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.25);
    } catch {
      // ignore
    }
  }

  playSuccess() {
    this.playVictory();
  }

  playError() {
    this.playDefeat();
  }

  playBargain() {
    this.playCoin();
  }

  // --- Background Music Player ---
  private audioElement: HTMLAudioElement | null = null;
  public musicVolume: number = 0.5;
  public currentTrackIndex: number = 0;
  public isMusicPlaying: boolean = false;

  public setMusicVolume(val: number) {
    this.musicVolume = Math.max(0, Math.min(1, val));
    if (this.audioElement) {
      this.audioElement.volume = this.musicVolume;
    }
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('planalto_music_volume', String(this.musicVolume));
      } catch (e) {}
    }
  }

  public playMusic(trackIdx?: number) {
    if (trackIdx !== undefined) {
      this.currentTrackIndex = Math.max(0, Math.min(MUSIC_TRACKS.length - 1, trackIdx));
    }
    const track = MUSIC_TRACKS[this.currentTrackIndex];
    if (!track) return;

    try {
      if (!this.audioElement) {
        this.audioElement = new Audio(track.file);
        this.audioElement.loop = true;
        this.audioElement.volume = this.musicVolume;
        this.audioElement.addEventListener('ended', () => {
          this.nextTrack();
        });
      } else {
        const currentSrc = this.audioElement.src;
        if (!currentSrc.includes(track.file)) {
          this.audioElement.src = track.file;
        }
      }
      this.audioElement.volume = this.musicVolume;
      this.audioElement.play().then(() => {
        this.isMusicPlaying = true;
      }).catch(() => {
        // Autoplay policy or missing file
        this.isMusicPlaying = false;
      });
    } catch (e) {
      this.isMusicPlaying = false;
    }
  }

  public pauseMusic() {
    if (this.audioElement) {
      this.audioElement.pause();
    }
    this.isMusicPlaying = false;
  }

  public toggleMusic() {
    if (this.isMusicPlaying) {
      this.pauseMusic();
    } else {
      this.playMusic();
    }
    return this.isMusicPlaying;
  }

  private anthemTimer: any = null;
  private anthemNoteIndex = 0;
  private anthemMelody = [
    { freq: 392.00, duration: 400 }, // O-u-vi-ram
    { freq: 523.25, duration: 800 },
    { freq: 659.25, duration: 400 },
    { freq: 783.99, duration: 800 },
    { freq: 659.25, duration: 400 },
    { freq: 523.25, duration: 400 },
    { freq: 587.33, duration: 400 },
    { freq: 659.25, duration: 800 },
    { freq: 698.46, duration: 400 },
    { freq: 659.25, duration: 400 },
    { freq: 587.33, duration: 400 },
    { freq: 523.25, duration: 400 },
    { freq: 493.88, duration: 400 },
    { freq: 523.25, duration: 1000 },
    // "De um povo heroico o brado retumbante..."
    { freq: 523.25, duration: 400 },
    { freq: 698.46, duration: 800 },
    { freq: 880.00, duration: 400 },
    { freq: 783.99, duration: 800 },
    { freq: 698.46, duration: 400 },
    { freq: 659.25, duration: 400 },
    { freq: 587.33, duration: 400 },
    { freq: 523.25, duration: 800 },
    { freq: 493.88, duration: 400 },
    { freq: 440.00, duration: 400 },
    { freq: 392.00, duration: 400 },
    { freq: 349.23, duration: 1200 }
  ];

  public startAnthemLoop() {
    if (this.anthemTimer || !this.enabled) return;
    try {
      this.initCtx();
      const playNext = () => {
        if (!this.anthemTimer) return;
        const note = this.anthemMelody[this.anthemNoteIndex];
        this.playCustomTone(note.freq, note.duration);
        this.anthemNoteIndex = (this.anthemNoteIndex + 1) % this.anthemMelody.length;
        const nextDelay = note.duration + 80;
        this.anthemTimer = setTimeout(playNext, nextDelay);
      };
      playNext();
    } catch (e) {}
  }

  public stopAnthemLoop() {
    if (this.anthemTimer) {
      clearTimeout(this.anthemTimer);
      this.anthemTimer = null;
    }
  }

  public playCustomTone(freq: number, durationMs: number) {
    if (!this.enabled || this.volume <= 0) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      const durSec = durationMs / 1000;
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.2 * this.volume, now + 0.05);
      gain.gain.setValueAtTime(0.18 * this.volume, now + durSec - 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, now + durSec);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + durSec);
    } catch {}
  }

  public playAnthemNote() {
    const note = this.anthemMelody[this.anthemNoteIndex];
    this.playCustomTone(note.freq, note.duration);
    this.anthemNoteIndex = (this.anthemNoteIndex + 1) % this.anthemMelody.length;
  }

  public nextTrack() {
    this.currentTrackIndex = (this.currentTrackIndex + 1) % MUSIC_TRACKS.length;
    if (this.isMusicPlaying || this.audioElement) {
      this.playMusic(this.currentTrackIndex);
    }
  }

  public prevTrack() {
    this.currentTrackIndex = (this.currentTrackIndex - 1 + MUSIC_TRACKS.length) % MUSIC_TRACKS.length;
    if (this.isMusicPlaying || this.audioElement) {
      this.playMusic(this.currentTrackIndex);
    }
  }
}

export interface MusicTrack {
  id: string;
  name: string;
  file: string;
}

export const MUSIC_TRACKS: MusicTrack[] = [
  { id: 'tema_gabinete', name: 'Tema do Planalto (Sóbrio & Solene)', file: '/audio/music/tema_gabinete.mp3' },
  { id: 'brasil_profundo', name: 'Brasil Profundo (Acústico / Regional)', file: '/audio/music/brasil_profundo.mp3' },
  { id: 'tensao_congresso', name: 'Crise & Tensão Institucional', file: '/audio/music/tensao_congresso.mp3' },
  { id: 'desenvolvimento', name: 'Desenvolvimento & Prosperidade', file: '/audio/music/desenvolvimento.mp3' }
];

export const sound = new SoundManager();
