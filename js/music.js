// Crysis 3 風格混合管弦＋電子動態自適應配樂引擎（Web Audio API）
// 調性：D 小調 / 弗里吉亞張力變化，124 BPM，16 小節演進結構
const BPM = 124;
const STEP = 60 / BPM / 4; // 十六分音符秒數 (~0.12097s)
const BAR = STEP * 16;
const hz = m => 440 * Math.pow(2, (m - 69) / 12);

// 和弦進行（MIDI 音高：低音、中音區和絃）
const PROG = {
  // 悲壯廢土（主選單、探索、標準結局、片頭）
  dark: [
    [38, [50, 57, 60, 64, 65]], // Dm9
    [34, [46, 53, 57, 62, 65]], // Bbmaj7
    [31, [43, 50, 53, 58, 62]], // Gm7
    [33, [45, 50, 52, 57, 64]], // Asus4 -> A
    [38, [50, 57, 62, 65, 69]], // Dm
    [41, [53, 57, 60, 64, 69]], // Fmaj7
    [36, [48, 55, 60, 62, 64]], // Cadd9
    [34, [46, 53, 57, 62, 65]], // Bbmaj7
  ],
  // 激烈交戰 / Boss（含弗里吉亞半音張力 Eb / A7）
  war: [
    [38, [50, 57, 62, 65]], // Dm
    [38, [50, 57, 62, 65]], // Dm
    [34, [46, 53, 58, 62]], // Bb
    [36, [48, 55, 60, 64]], // C
    [38, [50, 57, 62, 65]], // Dm
    [39, [51, 55, 58, 62]], // Eb (Phrygian tension)
    [36, [48, 55, 60, 64]], // C
    [33, [45, 52, 55, 61]], // A7
  ],
  // 溫情重逢 / 真結局希望（D 小調昇華至大調色彩）
  hope: [
    [38, [50, 57, 62, 65]], // Dm
    [34, [46, 53, 57, 62]], // Bbmaj7
    [41, [53, 57, 60, 64]], // Fmaj7
    [36, [48, 55, 60, 64]], // C
    [41, [53, 57, 60, 67]], // Fadd9
    [36, [48, 55, 60, 64]], // C
    [31, [43, 50, 55, 62]], // Gm7(add9)
    [38, [50, 57, 62, 66]], // Dmaj (luminous dawn)
  ],
};

// 主題旋律（[stepInBar, midi, lenSteps, vel]）— 致敬 Crysis 3 "New York Memories" 的鋼琴與獨奏大提琴
const PIANO_THEME = [
  [[0, 74, 6, .75], [6, 72, 2, .52], [8, 69, 6, .68], [14, 64, 2, .45]], // Bar 0
  [[0, 65, 8, .72], [10, 69, 4, .55], [14, 72, 2, .50]],                 // Bar 1
  [[0, 70, 6, .70], [6, 69, 2, .50], [8, 67, 6, .62], [14, 65, 2, .46]], // Bar 2
  [[0, 64, 10, .68], [12, 62, 4, .48]],                                   // Bar 3
  [[0, 74, 6, .80], [6, 76, 2, .58], [8, 77, 6, .76], [14, 76, 2, .52]], // Bar 4
  [[0, 72, 8, .74], [8, 69, 4, .60], [12, 72, 4, .56]],                  // Bar 5
  [[0, 76, 6, .72], [6, 74, 2, .50], [8, 72, 6, .64], [14, 67, 2, .48]], // Bar 6
  [[0, 69, 10, .68], [12, 65, 4, .46]],                                  // Bar 7
];

const CELLO_THEME = [
  [[0, 50, 14, .75]],
  [[0, 53, 8, .70], [8, 57, 8, .66]],
  [[0, 55, 10, .72], [10, 53, 6, .60]],
  [[0, 52, 12, .74], [12, 49, 4, .58]],
  [[0, 50, 6, .80], [6, 53, 4, .72], [10, 57, 6, .82]],
  [[0, 60, 10, .86], [10, 57, 6, .74]],
  [[0, 55, 8, .76], [8, 52, 8, .70]],
  [[0, 50, 14, .72]],
];

export class CrysisScore {
  constructor(sound) {
    this.sound = sound;
    this.c = sound.ctx;
    this.vol = sound.mvol ?? .75;
    this.mood = sound._mood || 'menu';
    this.opt = sound._moodOpt || {};
    this.combat = 0;
    this.tension = 0;
    this.boss = false;
    this.duckK = 0;
    this.stepIdx = 0;
    this.nt = this.c.currentTime + 0.12;
    this.buildBus();
    this.buildPad();
  }

  buildBus() {
    const c = this.c;
    // 獨立配樂匯流排：柔化飽和 -> 閃避 -> 音量 -> 主輸出
    this.out = c.createGain();
    this.out.gain.value = this.vol * 0.56;
    this.duck = c.createGain();
    this.duck.gain.value = 1;
    this.sat = c.createWaveShaper();
    const cv = new Float32Array(512);
    for (let i = 0; i < 512; i++) { const x = i / 256 - 1; cv[i] = Math.tanh(x * 1.35) / 1.1; }
    this.sat.curve = cv;
    this.sat.connect(this.duck);
    this.duck.connect(this.out);
    this.out.connect(this.sound.master);

    // 電影廳堂混響（3.4 秒立體聲脈衝響應）
    this.hall = c.createConvolver();
    this.hallG = c.createGain();
    this.hallG.gain.value = 0.62;
    this.hallLP = c.createBiquadFilter();
    this.hallLP.type = 'lowpass';
    this.hallLP.frequency.value = 4600;
    this.hall.buffer = this.makeHallIR(3.4);
    this.hall.connect(this.hallLP);
    this.hallLP.connect(this.hallG);
    this.hallG.connect(this.sat);

    // 節拍同步附點八分延遲（Crysis 3 鋼琴與合成脈衝標誌性空間感）
    this.delL = c.createDelay(1.0);
    this.delR = c.createDelay(1.0);
    this.delL.delayTime.value = STEP * 3;
    this.delR.delayTime.value = STEP * 6;
    this.delF = c.createBiquadFilter();
    this.delF.type = 'lowpass';
    this.delF.frequency.value = 2100;
    this.delFb = c.createGain();
    this.delFb.gain.value = 0.28;
    this.delOut = c.createGain();
    this.delOut.gain.value = 0.34;
    const m = c.createChannelMerger(2);
    this.delL.connect(this.delF);
    this.delF.connect(this.delFb);
    this.delFb.connect(this.delR);
    this.delR.connect(m, 0, 1);
    this.delL.connect(m, 0, 0);
    m.connect(this.delOut);
    this.delOut.connect(this.sat);
    this.delOut.connect(this.hall);

    // 短雜訊緩衝（鋼琴擊槌、戰鼓皮膜、戰術滴答聲）
    const n = (c.sampleRate * 0.5) | 0;
    this.nb = c.createBuffer(1, n, c.sampleRate);
    const d = this.nb.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  }

  makeHallIR(dur) {
    const c = this.c, sr = c.sampleRate, len = (sr * dur) | 0;
    const b = c.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const u = i / len;
        const env = Math.pow(1 - u, 2.3) * (i < sr * 0.03 ? i / (sr * 0.03) : 1);
        const raw = (Math.random() * 2 - 1) * env;
        lp = lp * 0.62 + raw * 0.38;
        d[i] = lp * (0.85 + 0.15 * Math.sin(i * 0.0012 + ch));
      }
      // 早期反射
      for (const [ms, amp] of [[18, .28], [31, .22], [47, .16], [68, .12]]) {
        const idx = (sr * ms / 1000) | 0;
        if (idx < len) d[idx] += (ch ? -1 : 1) * amp;
      }
    }
    return b;
  }

  buildPad() {
    const c = this.c;
    this.padG = c.createGain();
    this.padG.gain.value = 0.0001;
    this.padF = c.createBiquadFilter();
    this.padF.type = 'lowpass';
    this.padF.frequency.value = 280;
    this.padF.Q.value = 1.2;
    this.padF.connect(this.padG);
    this.padG.connect(this.sat);
    this.padG.connect(this.hall);
    this.padV = [];
    // 四聲部低沉氛圍鋪底（D2 / D2微失諧 / A2 / F3）
    for (const [m, det, pan, gain] of [[38, -5, -0.4, 0.22], [38, 6, 0.4, 0.22], [45, -3, -0.65, 0.14], [53, 4, 0.65, 0.09]]) {
      const o = c.createOscillator(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain();
      o.type = 'sawtooth';
      o.frequency.value = hz(m);
      o.detune.value = det;
      g.gain.value = gain;
      l.frequency.value = 0.05 + Math.abs(det) * 0.011;
      lg.gain.value = gain * 0.42;
      l.connect(lg); lg.connect(g.gain);
      const pn = c.createStereoPanner ? c.createStereoPanner() : null;
      o.connect(g);
      if (pn) { pn.pan.value = pan; g.connect(pn); pn.connect(this.padF); } else g.connect(this.padF);
      o.start(); l.start();
      this.padV.push({ o, g, base: m });
    }
  }

  setVol(v) {
    this.vol = v;
    if (this.out) this.out.gain.setTargetAtTime(v * 0.56, this.c.currentTime, 0.08);
  }

  setMood(mood, opt = {}) {
    if (this.mood === mood && JSON.stringify(this.opt) === JSON.stringify(opt)) return;
    this.mood = mood || 'explore';
    this.opt = opt || {};
    this.updatePad();
  }

  setIntensity(combat, tension = 0, boss = false) {
    this.combat = combat || 0;
    this.tension = tension || 0;
    this.boss = !!boss;
    this.updatePad();
  }

  duckMusic(k) {
    this.duckK = Math.max(0, Math.min(1, k));
    if (this.duck) this.duck.gain.setTargetAtTime(1 - this.duckK * 0.48, this.c.currentTime, 0.22);
  }

  activeMode() {
    if (this.mood === 'menu' || this.mood === 'intro' || this.mood === 'emotion') return this.mood;
    if (this.boss && this.combat > 0.15) return 'boss';
    if (this.combat > 0.28) return 'combat';
    if (this.tension > 0.25 || this.combat > 0.08) return 'tension';
    return 'explore';
  }

  updatePad() {
    const t = this.c.currentTime, m = this.activeMode(), ch = this.opt.chapter || 0;
    const targetG = { menu: 0.24, intro: 0.22, emotion: 0.20, explore: 0.16, tension: 0.22, combat: 0.26, boss: 0.30 }[m] || 0.16;
    const chF = [240, 290, 210, 260, 340, 270, 310][ch] || 260;
    const targetF = { menu: 360, intro: 300, emotion: this.opt.hope ? 680 : 420, explore: chF, tension: 380 + this.tension * 340, combat: 540 + this.combat * 480, boss: 820 }[m] || 280;
    this.padG.gain.setTargetAtTime(targetG, t, 0.8);
    this.padF.frequency.setTargetAtTime(targetF, t, 0.9);
    const barChord = (this.stepIdx >> 4) % 8;
    const prog = (m === 'combat' || m === 'boss') ? PROG.war : (this.opt.hope && m === 'emotion') ? PROG.hope : PROG.dark;
    const root = prog[barChord][0];
    this.padV[0].o.frequency.setTargetAtTime(hz(root), t, 0.45);
    this.padV[1].o.frequency.setTargetAtTime(hz(root), t, 0.45);
    this.padV[2].o.frequency.setTargetAtTime(hz(root + 7), t, 0.45);
    this.padV[3].o.frequency.setTargetAtTime(hz(this.opt.hope && barChord === 7 ? root + 16 : root + 15), t, 0.45);
  }

  // ---- 樂器合成 ----
  feltPiano(t, midi, dur, vel = 0.6) {
    const c = this.c, f0 = hz(midi), g = c.createGain(), lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(3600, 620 + vel * 2100), t);
    lp.frequency.exponentialRampToValueAtTime(Math.max(220, f0 * 1.4), t + dur * 0.85);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vel * 0.28, t + 0.012);
    g.gain.exponentialRampToValueAtTime(vel * 0.08, t + Math.min(0.45, dur * 0.4));
    g.gain.exponentialRampToValueAtTime(0.0003, t + dur + 0.35);

    const o1 = c.createOscillator(), o2 = c.createOscillator(), o3 = c.createOscillator();
    o1.type = 'sine'; o1.frequency.value = f0;
    o2.type = 'triangle'; o2.frequency.value = f0; o2.detune.value = 1.5;
    o3.type = 'sine'; o3.frequency.value = f0 * 2;
    const g2 = c.createGain(), g3 = c.createGain();
    g2.gain.value = 0.42; g3.gain.value = 0.14 * vel;
    o1.connect(lp); o2.connect(g2); g2.connect(lp); o3.connect(g3); g3.connect(lp);
    lp.connect(g);

    // 柔和毛氈擊槌聲
    const ns = c.createBufferSource(), nf = c.createBiquadFilter(), ng = c.createGain();
    ns.buffer = this.nb; nf.type = 'bandpass'; nf.frequency.value = 520 + (midi - 60) * 18; nf.Q.value = 1.2;
    ng.gain.setValueAtTime(vel * 0.06, t); ng.gain.exponentialRampToValueAtTime(0.0004, t + 0.045);
    ns.connect(nf); nf.connect(ng); ng.connect(g);

    // 立體聲定位 + 大量廳堂混響 + 延遲尾韻
    const pn = c.createStereoPanner ? c.createStereoPanner() : null;
    if (pn) { pn.pan.value = Math.max(-0.55, Math.min(0.55, (midi - 66) * 0.032)); g.connect(pn); pn.connect(this.sat); } else g.connect(this.sat);
    const rs = c.createGain(); rs.gain.value = 0.72;
    g.connect(rs); rs.connect(this.hall);
    const ds = c.createGain(); ds.gain.value = 0.32; g.connect(ds); ds.connect(this.delL);

    const stopAt = t + dur + 0.45;
    o1.start(t); o2.start(t); o3.start(t); ns.start(t);
    o1.stop(stopAt); o2.stop(stopAt); o3.stop(stopAt); ns.stop(t + 0.06);
  }

  cello(t, midi, dur, vel = 0.65, vib = 1) {
    const c = this.c, f0 = hz(midi), g = c.createGain();
    const body1 = c.createBiquadFilter(), body2 = c.createBiquadFilter(), lp = c.createBiquadFilter();
    body1.type = 'peaking'; body1.frequency.value = 320; body1.Q.value = 1.8; body1.gain.value = 6;
    body2.type = 'peaking'; body2.frequency.value = 960; body2.Q.value = 2.0; body2.gain.value = 3.5;
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(520, t);
    lp.frequency.linearRampToValueAtTime(1150 + vel * 950, t + Math.min(0.32, dur * 0.35));
    lp.frequency.exponentialRampToValueAtTime(480, t + dur + 0.2);

    const atk = Math.min(0.28, dur * 0.26);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vel * 0.20, t + atk);
    g.gain.setValueAtTime(vel * 0.17, Math.max(t + atk, t + dur - 0.18));
    g.gain.exponentialRampToValueAtTime(0.0003, t + dur + 0.28);

    const lfo = c.createOscillator(), lg = c.createGain();
    lfo.frequency.value = 5.2;
    lg.gain.setValueAtTime(0, t);
    lg.gain.linearRampToValueAtTime(vib * 6.5, t + atk + 0.18);
    lfo.connect(lg);

    const oscs = [-7, 0, 7].map(det => {
      const o = c.createOscillator();
      o.type = 'sawtooth'; o.frequency.value = f0; o.detune.value = det;
      lg.connect(o.detune);
      o.connect(body1);
      o.start(t); o.stop(t + dur + 0.35);
      return o;
    });
    lfo.start(t); lfo.stop(t + dur + 0.35);
    body1.connect(body2); body2.connect(lp); lp.connect(g);
    const pn = c.createStereoPanner ? c.createStereoPanner() : null;
    if (pn) { pn.pan.value = -0.22; g.connect(pn); pn.connect(this.sat); } else g.connect(this.sat);
    const rs = c.createGain(); rs.gain.value = 0.85; g.connect(rs); rs.connect(this.hall);
    return oscs;
  }

  braaam(t, midi, dur = 1.9, vel = 0.85) {
    const c = this.c, f0 = hz(midi), g = c.createGain(), lp = c.createBiquadFilter(), ws = c.createWaveShaper();
    const cv = new Float32Array(256);
    for (let i = 0; i < 256; i++) { const x = i / 128 - 1; cv[i] = Math.tanh(x * 2.8); }
    ws.curve = cv;
    lp.type = 'lowpass'; lp.Q.value = 2.1;
    lp.frequency.setValueAtTime(140, t);
    lp.frequency.exponentialRampToValueAtTime(1450 * (0.65 + vel * 0.45), t + Math.min(0.24, dur * 0.22));
    lp.frequency.exponentialRampToValueAtTime(240, t + dur);

    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vel * 0.34, t + 0.09);
    g.gain.exponentialRampToValueAtTime(vel * 0.19, t + dur * 0.45);
    g.gain.exponentialRampToValueAtTime(0.0004, t + dur + 0.4);

    // 雙八度銅管疊加 + 純低頻正弦波
    const specs = [[f0, -9, 'sawtooth', .28], [f0, 9, 'sawtooth', .28], [f0 * 0.5, -5, 'sawtooth', .36], [f0 * 0.5, 5, 'sawtooth', .36], [f0 * 1.5, 0, 'sawtooth', .12], [f0 * 0.5, 0, 'sine', .48]];
    for (const [fq, dt, ty, gv] of specs) {
      const o = c.createOscillator(), og = c.createGain();
      o.type = ty; o.frequency.value = fq; o.detune.value = dt;
      og.gain.value = gv;
      o.connect(og); og.connect(ws);
      o.start(t); o.stop(t + dur + 0.48);
    }
    ws.connect(lp); lp.connect(g); g.connect(this.sat);
    const rs = c.createGain(); rs.gain.value = 0.9; g.connect(rs); rs.connect(this.hall);
  }

  synthPulse(t, midi, dur, vel = 0.5, cutoff = 580) {
    const c = this.c, f0 = hz(midi), g = c.createGain(), lp = c.createBiquadFilter();
    lp.type = 'lowpass'; lp.Q.value = 2.6;
    lp.frequency.setValueAtTime(cutoff * 1.9, t);
    lp.frequency.exponentialRampToValueAtTime(Math.max(110, cutoff * 0.35), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vel * 0.25, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0004, t + dur);

    const o1 = c.createOscillator(), o2 = c.createOscillator();
    o1.type = 'sawtooth'; o1.frequency.value = f0; o1.detune.value = -4;
    o2.type = 'square'; o2.frequency.value = f0 * 0.5; o2.detune.value = 4;
    const g2 = c.createGain(); g2.gain.value = 0.32;
    o1.connect(lp); o2.connect(g2); g2.connect(lp);
    lp.connect(g); g.connect(this.sat);
    const ds = c.createGain(); ds.gain.value = 0.16; g.connect(ds); ds.connect(this.delL);
    o1.start(t); o2.start(t);
    o1.stop(t + dur + 0.03); o2.stop(t + dur + 0.03);
  }

  warDrum(t, vel = 0.8, sub = 1) {
    const c = this.c, g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vel * 0.48, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0004, t + 0.42);
    const o = c.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(sub ? 108 : 142, t);
    o.frequency.exponentialRampToValueAtTime(sub ? 33 : 56, t + 0.24);
    o.connect(g);
    const ns = c.createBufferSource(), nf = c.createBiquadFilter(), ng = c.createGain();
    ns.buffer = this.nb; nf.type = 'lowpass'; nf.frequency.value = sub ? 520 : 1200;
    ng.gain.setValueAtTime(vel * 0.26, t); ng.gain.exponentialRampToValueAtTime(0.0004, t + 0.09);
    ns.connect(nf); nf.connect(ng); ng.connect(g);
    g.connect(this.sat);
    const rs = c.createGain(); rs.gain.value = sub ? 0.55 : 0.4; g.connect(rs); rs.connect(this.hall);
    o.start(t); ns.start(t); o.stop(t + 0.45); ns.stop(t + 0.12);
  }

  warSnare(t, vel = 0.6) {
    const c = this.c, g = c.createGain();
    const ns = c.createBufferSource(), nf = c.createBiquadFilter();
    ns.buffer = this.nb; nf.type = 'bandpass'; nf.frequency.value = 1850; nf.Q.value = 0.7;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vel * 0.34, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0004, t + 0.22);
    ns.connect(nf); nf.connect(g);
    const o = c.createOscillator(), og = c.createGain();
    o.type = 'triangle'; o.frequency.setValueAtTime(210, t); o.frequency.exponentialRampToValueAtTime(92, t + 0.08);
    og.gain.setValueAtTime(vel * 0.24, t); og.gain.exponentialRampToValueAtTime(0.0004, t + 0.12);
    o.connect(og); og.connect(this.sat);
    g.connect(this.sat);
    const rs = c.createGain(); rs.gain.value = 0.58; g.connect(rs); rs.connect(this.hall);
    ns.start(t); o.start(t); ns.stop(t + 0.25); o.stop(t + 0.14);
  }

  tacTick(t, vel = 0.3, accent = false) {
    const c = this.c, ns = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    ns.buffer = this.nb;
    f.type = accent ? 'bandpass' : 'highpass';
    f.frequency.value = accent ? 4800 : 7200;
    f.Q.value = accent ? 3.2 : 1;
    g.gain.setValueAtTime(vel * 0.18, t);
    g.gain.exponentialRampToValueAtTime(0.0004, t + (accent ? 0.055 : 0.028));
    ns.connect(f); f.connect(g);
    const pn = c.createStereoPanner ? c.createStereoPanner() : null;
    if (pn) { pn.pan.value = ((this.stepIdx % 4) - 1.5) * 0.28; g.connect(pn); pn.connect(this.sat); } else g.connect(this.sat);
    ns.start(t); ns.stop(t + 0.07);
  }

  // ---- 單次過場 / 事件提示音 ----
  cue(name) {
    if (!this.sound.on || this.c.state !== 'running' || this.vol <= 0.001) return;
    const t = this.c.currentTime + 0.02;
    if (name === 'card') {
      this.warDrum(t, 1.0, 1);
      this.braaam(t, 38, 2.8, 0.85);
      this.feltPiano(t + 0.06, 69, 3.2, 0.58);
      this.feltPiano(t + 0.14, 74, 3.4, 0.45);
    } else if (name === 'alert') {
      this.warDrum(t, 0.72, 1);
      this.braaam(t, 38, 0.95, 0.72);
      this.tacTick(t, 0.8, true);
      this.tacTick(t + 0.08, 0.6, true);
    } else if (name === 'clear') {
      this.feltPiano(t, 67, 1.8, 0.52);
      this.feltPiano(t + 0.26, 65, 2.2, 0.48);
      this.feltPiano(t + 0.52, 62, 3.2, 0.62);
      this.cello(t + 0.1, 50, 3.4, 0.52, 0.8);
    } else if (name === 'death') {
      this.braaam(t, 38, 2.6, 0.65);
      this.cello(t, 53, 1.2, 0.68, 0.6);
      this.cello(t + 1.1, 52, 1.3, 0.62, 0.7);
      this.cello(t + 2.2, 50, 2.6, 0.56, 0.9);
    }
  }

  // ---- 排程器（0.18s 前瞻視窗） ----
  update(paused) {
    if (!this.sound.on || this.c.state !== 'running' || this.vol <= 0.001) {
      this.nt = this.c.currentTime + 0.1;
      return;
    }
    if (paused && this.mood !== 'menu') {
      this.nt = this.c.currentTime + 0.12;
      return;
    }
    const now = this.c.currentTime;
    if (this.nt < now - 0.15) this.nt = now + 0.05;
    while (this.nt < now + 0.18) {
      this.scheduleStep(this.nt, this.stepIdx++);
      this.nt += STEP;
    }
  }

  scheduleStep(t, idx) {
    const s = idx % 16;
    const bar = (idx >> 4) % 16;
    const b8 = bar % 8;
    const mode = this.activeMode();

    if (s === 0) this.updatePad();

    const prog = (mode === 'combat' || mode === 'boss') ? PROG.war : (this.opt.hope && mode === 'emotion') ? PROG.hope : PROG.dark;
    const [root, chord] = prog[b8];

    if (mode === 'menu') {
      // 主選單：Crysis 3 標誌性鋼琴 + 獨奏大提琴 + 遙遠銅管與時鐘脈衝
      if (s === 0) {
        this.feltPiano(t, root, 4.2, 0.42);
        this.feltPiano(t, root + 12, 3.6, 0.34);
        if (bar === 0 || bar === 8) this.braaam(t, root, 3.0, 0.42);
      }
      if (s === 4 || s === 8 || s === 12) this.tacTick(t, s === 4 ? 0.16 : 0.11, s === 4);
      const pn = PIANO_THEME[b8];
      for (const [at, m, len, v] of pn) if (at === s) this.feltPiano(t, m, len * STEP * 1.4, v * 0.72);
      if (bar >= 4 && bar < 16) {
        const cn = CELLO_THEME[b8];
        for (const [at, m, len, v] of cn) if (at === s) this.cello(t, m, len * STEP, v * 0.62, 1.0);
      }
      if (bar >= 8 && (s === 0 || s === 6 || s === 12)) this.warDrum(t, s === 0 ? 0.36 : 0.20, 1);
      return;
    }

    if (mode === 'intro') {
      // 片頭：從極簡暗流逐漸推進到悲壯銅管高潮
      if (s === 0) {
        this.feltPiano(t, root, 3.2, 0.36);
        if (bar >= 4 && b8 % 2 === 0) this.braaam(t, root, 2.4, 0.45 + bar * 0.03);
      }
      if (s % 2 === 0) this.synthPulse(t, root, STEP * 1.8, 0.22 + Math.min(0.32, bar * 0.025), 260 + bar * 38);
      if (bar >= 2 && s % 4 === 2) this.tacTick(t, 0.22, s === 10);
      if (bar >= 4 && (s === 0 || s === 6 || s === 10)) this.warDrum(t, 0.38 + bar * 0.025, 1);
      if (bar >= 6) {
        const cn = CELLO_THEME[b8];
        for (const [at, m, len, v] of cn) if (at === s) this.cello(t, m, len * STEP, v * 0.75, 1.1);
      }
      return;
    }

    if (mode === 'emotion') {
      // 溫情 / 悲慟 / 結局：收掉打擊樂，鋼琴與大提琴推到前景
      const hope = !!this.opt.hope;
      if (s === 0) {
        this.feltPiano(t, root, 4.4, 0.40);
        this.feltPiano(t, chord[1], 3.8, 0.28);
      }
      if (s === 6) this.feltPiano(t, chord[2], 2.8, 0.25);
      const pn = PIANO_THEME[b8];
      for (const [at, m, len, v] of pn) {
        if (at === s) this.feltPiano(t, hope && b8 >= 4 ? m + (m === 77 ? 1 : 0) : m, len * STEP * 1.5, v * 0.68);
      }
      const cn = CELLO_THEME[b8];
      for (const [at, m, len, v] of cn) if (at === s) this.cello(t, hope && b8 === 7 ? m + 4 : m, len * STEP, v * 0.65, 1.15);
      return;
    }

    if (mode === 'explore') {
      // 探索：蒼涼留白、偶發鋼琴單音與低鳴大提琴
      if (s === 0 && (bar % 2 === 0)) this.feltPiano(t, root + 24, 3.8, 0.24);
      if (s === 8 && (bar % 4 === 1)) this.feltPiano(t, chord[chord.length - 1] + 12, 3.2, 0.20);
      if (s === 0 && (bar % 4 === 2)) this.cello(t, root + 12, BAR * 1.3, 0.34, 0.8);
      if (s === 0 && (bar % 8 === 0)) this.synthPulse(t, root, STEP * 4, 0.20, 220);
      return;
    }

    if (mode === 'tension') {
      // 潛行與警戒：緊繃十六分電子貝斯脈衝 + 戰術時鐘滴答 + 半音高壓弦樂
      const k = Math.max(0.25, this.tension);
      const pat = [1, 0, 1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1, 0, 1, 1];
      if (pat[s]) this.synthPulse(t, root + (s === 14 ? 1 : 0), STEP * 0.9, (0.24 + k * 0.24) * (s % 4 === 0 ? 1.15 : 0.72), 340 + k * 420);
      if (s % 2 === 0) this.tacTick(t, 0.16 + k * 0.18, s % 8 === 4);
      if (s === 0 && b8 % 2 === 0) this.warDrum(t, 0.28 + k * 0.28, 1);
      if (s === 0 && b8 % 4 === 2) this.cello(t, root + 13, BAR * 0.8, 0.28 + k * 0.22, 0.5);
      return;
    }

    // ---- combat / boss ----
    const boss = mode === 'boss';
    const k = boss ? 1.0 : Math.min(1, 0.45 + this.combat * 0.55);
    // 驅動性 Crysis 3 十六分音符合成低音（重音在 0, 3, 6, 8, 11, 14）
    const acc = (s === 0 || s === 3 || s === 6 || s === 8 || s === 11 || s === 14) ? 1.15 : 0.68;
    const oct = (s === 7 || s === 15) ? 12 : 0;
    this.synthPulse(t, root + oct, STEP * 0.85, (0.34 + k * 0.26) * acc, 540 + k * (boss ? 980 : 680));

    // 戰鼓與工業小鼓
    const kick = boss ? [0, 3, 6, 8, 10, 12, 14] : [0, 3, 6, 10, 12];
    if (kick.includes(s)) this.warDrum(t, (s === 0 ? 0.96 : 0.72) * k, 1);
    if (s === 4 || s === 12 || (boss && s === 15)) this.warSnare(t, (s === 15 ? 0.42 : 0.72) * k);
    this.tacTick(t, (s % 2 ? 0.22 : 0.34) * k, s % 4 === 2);

    // 史詩銅管 BRAAAM 與斷奏大提琴
    if (s === 0 && (boss || b8 % 2 === 0)) this.braaam(t, root, boss ? 1.7 : 1.35, (boss ? 0.88 : 0.62) * k);
    if (boss && s === 10 && b8 % 2 === 1) this.braaam(t, root + 1, 0.75, 0.65);

    if (bar >= 8 || boss) {
      // B 段：激昂旋律大提琴線 + 鋼琴高音點綴
      const cn = CELLO_THEME[b8];
      for (const [at, m, len, v] of cn) if (at === s) this.cello(t, m + (boss ? 12 : 0), len * STEP, v * 0.76 * k, 1.2);
      if (s === 0 || s === 6 || s === 12) this.feltPiano(t, root + 24, STEP * 3, 0.34 * k);
    }
  }
}
