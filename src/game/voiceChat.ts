import type { MultiplayerClient } from './multiplayer';
import type { MultiplayerPlayerState, VoiceChatHudState, VoiceChatMode } from './types';

interface PeerLink {
  pc: RTCPeerConnection;
  audioEl: HTMLAudioElement;
  connected: boolean;
  makingOffer: boolean;
  polite: boolean;
  joinedAt: number;
}

const RTC_CONFIG: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
};

function encodeInt16ToBase64(samples: Int16Array): string {
  const bytes = new Uint8Array(samples.buffer, samples.byteOffset, samples.byteLength);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function decodeBase64ToFloat32(b64: string): Float32Array {
  const binary = atob(b64);
  const len = Math.floor(binary.length / 2);
  const bytes = new Uint8Array(len * 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const int16 = new Int16Array(bytes.buffer);
  const out = new Float32Array(int16.length);
  for (let i = 0; i < int16.length; i++) {
    out[i] = int16[i] / 32768;
  }
  return out;
}

export class VoiceChatManager {
  private mpClient: MultiplayerClient;
  private onStateChange: () => void;

  private joined = false;
  private connecting = false;
  private muted = false;
  private speaking = false;
  private mode: VoiceChatMode = 'open';
  private pttActive = false;
  private outputVolume = 0.9;
  private mutedPeers = new Set<string>();
  private error: string | null = null;

  private localStream: MediaStream | null = null;
  private peers = new Map<string, PeerLink>();
  private currentRoomPlayers: MultiplayerPlayerState[] = [];

  // Local microphone analysis + fallback PCM streaming
  private audioCtx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private freqBuf: Uint8Array<ArrayBuffer> | null = null;
  private speakTimer: number | null = null;
  private pcmSource: MediaStreamAudioSourceNode | null = null;
  private pcmProcessor: ScriptProcessorNode | null = null;
  private silenceGain: GainNode | null = null;
  private pcmBuffer: number[] = [];
  private peerNextPlayTime = new Map<string, number>();

  constructor(mpClient: MultiplayerClient, onStateChange: () => void) {
    this.mpClient = mpClient;
    this.onStateChange = onStateChange;
  }

  public getHudState(): VoiceChatHudState {
    const connectedPeerIds: string[] = [];
    this.peers.forEach((p, id) => {
      if (p.connected) connectedPeerIds.push(id);
    });
    return {
      joined: this.joined,
      connecting: this.connecting,
      muted: this.muted,
      speaking: this.speaking,
      mode: this.mode,
      pttActive: this.pttActive,
      outputVolume: this.outputVolume,
      mutedPeerIds: Array.from(this.mutedPeers),
      connectedPeerIds,
      error: this.error,
    };
  }

  private isTransmitting(): boolean {
    if (!this.joined || this.muted) return false;
    return this.mode === 'open' || this.pttActive;
  }

  private syncTrackEnabled(): void {
    const tx = this.isTransmitting();
    if (this.localStream) {
      this.localStream.getAudioTracks().forEach((track) => {
        track.enabled = tx;
      });
    }
    if (!tx && this.speaking) {
      this.speaking = false;
      this.mpClient.sendVoiceSpeaking(false);
    }
  }

  public async join(): Promise<void> {
    if (this.joined || this.connecting) return;
    if (!this.mpClient.connected || !this.mpClient.roomCode) {
      this.error = 'Join a co-op room first to use voice chat.';
      this.onStateChange();
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      this.error = 'Microphone capture is unavailable in this browser.';
      this.onStateChange();
      return;
    }

    this.connecting = true;
    this.error = null;
    this.onStateChange();

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
        video: false,
      });

      this.localStream = stream;
      this.joined = true;
      this.connecting = false;
      this.syncTrackEnabled();
      this.setupLocalAudioPipeline(stream);

      this.mpClient.sendVoiceState(true, !this.isTransmitting());
      this.syncPeers(this.currentRoomPlayers);
      this.onStateChange();
    } catch (err) {
      this.connecting = false;
      this.joined = false;
      const msg = err instanceof Error ? err.message : 'Microphone access denied.';
      this.error = msg.includes('Permission') || msg.includes('NotAllowed')
        ? 'Allow microphone permission in browser to talk.'
        : msg;
      this.onStateChange();
    }
  }

  public leave(): void {
    const wasJoined = this.joined;
    this.joined = false;
    this.connecting = false;
    this.speaking = false;
    this.pttActive = false;

    if (this.speakTimer !== null) {
      clearInterval(this.speakTimer);
      this.speakTimer = null;
    }

    try {
      this.pcmProcessor?.disconnect();
      this.pcmSource?.disconnect();
      this.silenceGain?.disconnect();
      this.analyser?.disconnect();
    } catch {
      // Ignore already disconnected nodes
    }
    this.pcmProcessor = null;
    this.pcmSource = null;
    this.silenceGain = null;
    this.analyser = null;
    this.freqBuf = null;
    this.pcmBuffer = [];

    if (this.localStream) {
      this.localStream.getTracks().forEach((t) => t.stop());
      this.localStream = null;
    }

    this.peers.forEach((_, peerId) => this.closePeer(peerId));
    this.peers.clear();
    this.peerNextPlayTime.clear();

    if (wasJoined && this.mpClient.connected) {
      this.mpClient.sendVoiceState(false, true);
    }
    this.onStateChange();
  }

  public toggleMute(): void {
    this.muted = !this.muted;
    this.syncTrackEnabled();
    if (this.joined && this.mpClient.connected) {
      this.mpClient.sendVoiceState(true, !this.isTransmitting());
    }
    this.onStateChange();
  }

  public setMode(mode: VoiceChatMode): void {
    this.mode = mode;
    if (mode === 'open') {
      this.pttActive = false;
    }
    this.syncTrackEnabled();
    if (this.joined && this.mpClient.connected) {
      this.mpClient.sendVoiceState(true, !this.isTransmitting());
    }
    this.onStateChange();
  }

  public setPttActive(active: boolean): void {
    if (this.pttActive === active) return;
    this.pttActive = active;
    if (this.mode === 'ptt') {
      this.syncTrackEnabled();
      if (this.joined && this.mpClient.connected) {
        this.mpClient.sendVoiceState(true, !this.isTransmitting());
      }
      this.onStateChange();
    }
  }

  public setOutputVolume(vol: number): void {
    this.outputVolume = Math.max(0, Math.min(1, vol));
    this.peers.forEach((peer, peerId) => {
      peer.audioEl.volume = this.mutedPeers.has(peerId) ? 0 : this.outputVolume;
    });
    this.onStateChange();
  }

  public togglePeerMute(peerId: string): void {
    if (this.mutedPeers.has(peerId)) {
      this.mutedPeers.delete(peerId);
    } else {
      this.mutedPeers.add(peerId);
    }
    const peer = this.peers.get(peerId);
    if (peer) {
      peer.audioEl.volume = this.mutedPeers.has(peerId) ? 0 : this.outputVolume;
    }
    this.onStateChange();
  }

  private ensureAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.audioCtx) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      this.audioCtx = new Ctor();
    }
    if (this.audioCtx.state === 'suspended') {
      void this.audioCtx.resume().catch(() => {});
    }
    return this.audioCtx;
  }

  private setupLocalAudioPipeline(stream: MediaStream): void {
    const ctx = this.ensureAudioContext();
    if (!ctx) return;

    const source = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    source.connect(analyser);
    this.pcmSource = source;
    this.analyser = analyser;
    this.freqBuf = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));

    // Monitor RMS speech activity for speaking indicator
    this.speakTimer = window.setInterval(() => {
      if (!this.joined || !this.analyser || !this.freqBuf) return;
      if (!this.isTransmitting()) {
        if (this.speaking) {
          this.speaking = false;
          this.mpClient.sendVoiceSpeaking(false);
          this.onStateChange();
        }
        return;
      }
      this.analyser.getByteTimeDomainData(this.freqBuf);
      let sumSq = 0;
      for (let i = 0; i < this.freqBuf.length; i++) {
        const v = (this.freqBuf[i] - 128) / 128;
        sumSq += v * v;
      }
      const rms = Math.sqrt(sumSq / this.freqBuf.length);
      const nowSpeaking = rms > 0.022;
      if (nowSpeaking !== this.speaking) {
        this.speaking = nowSpeaking;
        this.mpClient.sendVoiceSpeaking(nowSpeaking);
        this.onStateChange();
      }
    }, 100);

    // Lightweight fallback PCM packetizer (active ONLY for peers where direct WebRTC isn't connected)
    const processor = ctx.createScriptProcessor(2048, 1, 1);
    const silent = ctx.createGain();
    silent.gain.value = 0;
    source.connect(processor);
    processor.connect(silent);
    silent.connect(ctx.destination);
    this.pcmProcessor = processor;
    this.silenceGain = silent;

    const targetRate = 8000;
    const step = Math.max(1, Math.round(ctx.sampleRate / targetRate));
    const effectiveRate = Math.round(ctx.sampleRate / step);

    processor.onaudioprocess = (ev) => {
      if (!this.joined || !this.isTransmitting()) {
        this.pcmBuffer = [];
        return;
      }
      // Only send WS fallback audio if at least one voice-joined peer does not have a live WebRTC audio link
      const now = performance.now();
      const needsFallback = this.currentRoomPlayers.some((pl) => {
        if (pl.id === this.mpClient.playerId || !pl.voiceJoined) return false;
        const link = this.peers.get(pl.id);
        return !link || (!link.connected && now - link.joinedAt > 3500);
      });
      if (!needsFallback) {
        this.pcmBuffer = [];
        return;
      }

      const input = ev.inputBuffer.getChannelData(0);
      let maxAbs = 0;
      for (let i = 0; i < input.length; i += step) {
        const s = input[i];
        if (Math.abs(s) > maxAbs) maxAbs = Math.abs(s);
        this.pcmBuffer.push(Math.max(-1, Math.min(1, s)));
      }
      if (maxAbs < 0.012 && this.pcmBuffer.length < 800) {
        // Gate silence so idle mics use zero fallback bandwidth
        if (this.pcmBuffer.length > 800) this.pcmBuffer.length = 0;
        return;
      }

      if (this.pcmBuffer.length >= 800) {
        const sliceLen = Math.min(1600, this.pcmBuffer.length);
        const int16 = new Int16Array(sliceLen);
        for (let i = 0; i < sliceLen; i++) {
          int16[i] = Math.round(this.pcmBuffer[i] * 32767);
        }
        this.pcmBuffer.splice(0, sliceLen);
        this.mpClient.sendVoiceAudio(encodeInt16ToBase64(int16), effectiveRate);
      }
    };
  }

  public syncPeers(players: MultiplayerPlayerState[]): void {
    this.currentRoomPlayers = players;
    const selfId = this.mpClient.playerId;
    if (!this.joined || !selfId) {
      if (this.peers.size > 0) {
        this.peers.forEach((_, id) => this.closePeer(id));
        this.peers.clear();
      }
      return;
    }

    const activeVoicePeerIds = new Set(
      players.filter((p) => p.id !== selfId && p.voiceJoined).map((p) => p.id),
    );

    // Close peers who left room or exited voice chat
    for (const existingId of Array.from(this.peers.keys())) {
      if (!activeVoicePeerIds.has(existingId)) {
        this.closePeer(existingId);
      }
    }

    // Create connections to new voice-joined peers
    for (const peerId of activeVoicePeerIds) {
      if (!this.peers.has(peerId)) {
        const initiator = selfId < peerId;
        void this.createPeerLink(peerId, initiator);
      }
    }
  }

  private async createPeerLink(peerId: string, initiateOffer: boolean): Promise<PeerLink> {
    const pc = new RTCPeerConnection(RTC_CONFIG);
    const audioEl = document.createElement('audio');
    audioEl.autoplay = true;
    (audioEl as HTMLAudioElement & { playsInline?: boolean }).playsInline = true;
    audioEl.volume = this.mutedPeers.has(peerId) ? 0 : this.outputVolume;
    audioEl.style.display = 'none';
    document.body.appendChild(audioEl);

    const link: PeerLink = {
      pc,
      audioEl,
      connected: false,
      makingOffer: false,
      polite: !initiateOffer,
      joinedAt: performance.now(),
    };
    this.peers.set(peerId, link);

    if (this.localStream) {
      for (const track of this.localStream.getAudioTracks()) {
        pc.addTrack(track, this.localStream);
      }
    }

    pc.onicecandidate = (e) => {
      if (e.candidate && this.mpClient.connected) {
        this.mpClient.sendVoiceSignal(peerId, {
          type: 'candidate',
          candidate: e.candidate.toJSON(),
        });
      }
    };

    pc.ontrack = (e) => {
      const [remoteStream] = e.streams;
      if (remoteStream && audioEl.srcObject !== remoteStream) {
        audioEl.srcObject = remoteStream;
        void audioEl.play().catch(() => {});
      }
    };

    pc.onconnectionstatechange = () => {
      const st = pc.connectionState;
      const nowConn = st === 'connected';
      if (link.connected !== nowConn) {
        link.connected = nowConn;
        this.onStateChange();
      }
    };

    pc.oniceconnectionstatechange = () => {
      const st = pc.iceConnectionState;
      const nowConn = st === 'connected' || st === 'completed';
      if (link.connected !== nowConn) {
        link.connected = nowConn;
        this.onStateChange();
      }
    };

    if (initiateOffer) {
      try {
        link.makingOffer = true;
        const offer = await pc.createOffer();
        if (pc.signalingState === 'stable') {
          await pc.setLocalDescription(offer);
          this.mpClient.sendVoiceSignal(peerId, {
            type: 'sdp',
            description: pc.localDescription?.toJSON(),
          });
        }
      } catch {
        // Fallback audio handles connectivity automatically if WebRTC offer fails
      } finally {
        link.makingOffer = false;
      }
    }

    return link;
  }

  public async handleSignal(fromId: string, signal: Record<string, unknown>): Promise<void> {
    if (!this.joined) return;
    let link = this.peers.get(fromId);
    if (!link) {
      const selfId = this.mpClient.playerId || '';
      link = await this.createPeerLink(fromId, selfId < fromId);
    }
    const { pc } = link;

    try {
      if (signal.type === 'sdp' && signal.description) {
        const desc = signal.description as RTCSessionDescriptionInit;
        const offerCollision =
          desc.type === 'offer' && (link.makingOffer || pc.signalingState !== 'stable');
        if (offerCollision && !link.polite) {
          return;
        }
        await pc.setRemoteDescription(new RTCSessionDescription(desc));
        if (desc.type === 'offer') {
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);
          this.mpClient.sendVoiceSignal(fromId, {
            type: 'sdp',
            description: pc.localDescription?.toJSON(),
          });
        }
      } else if (signal.type === 'candidate' && signal.candidate) {
        await pc.addIceCandidate(new RTCIceCandidate(signal.candidate as RTCIceCandidateInit));
      }
    } catch {
      // Ignore transient ICE/SDP race errors; fallback PCM stream covers if needed
    }
  }

  public handleFallbackAudio(fromId: string, data: string, sampleRate: number): void {
    if (!this.joined || this.mutedPeers.has(fromId) || this.outputVolume <= 0.01) return;
    const link = this.peers.get(fromId);
    if (link?.connected) return; // WebRTC direct audio is active; avoid double playback!

    const ctx = this.ensureAudioContext();
    if (!ctx) return;

    try {
      const floats = decodeBase64ToFloat32(data);
      if (floats.length === 0) return;
      const buf = ctx.createBuffer(1, floats.length, sampleRate);
      buf.getChannelData(0).set(floats);

      const src = ctx.createBufferSource();
      src.buffer = buf;
      const gain = ctx.createGain();
      gain.gain.value = this.outputVolume;
      src.connect(gain);
      gain.connect(ctx.destination);

      const now = ctx.currentTime;
      const prevEnd = this.peerNextPlayTime.get(fromId) ?? now;
      const startAt = prevEnd < now || prevEnd > now + 0.35 ? now + 0.03 : prevEnd;
      src.start(startAt);
      this.peerNextPlayTime.set(fromId, startAt + buf.duration);
    } catch {
      // Ignore malformed chunk
    }
  }

  private closePeer(peerId: string): void {
    const link = this.peers.get(peerId);
    if (!link) return;
    try {
      link.pc.onicecandidate = null;
      link.pc.ontrack = null;
      link.pc.close();
      link.audioEl.srcObject = null;
      link.audioEl.remove();
    } catch {
      // Ignore
    }
    this.peers.delete(peerId);
    this.peerNextPlayTime.delete(peerId);
  }

  public dispose(): void {
    this.leave();
    if (this.audioCtx) {
      void this.audioCtx.close().catch(() => {});
      this.audioCtx = null;
    }
  }
}
