class ChronoShard {
  constructor() {
    this.elMinutes = document.getElementById('minutes');
    this.elSeconds = document.getElementById('seconds');
    this.elPhaseLabel = document.getElementById('phaseLabel');
    this.elCycleCount = document.getElementById('cycleCount');

    this.btnStart = document.getElementById('btnStart');
    this.btnStop = document.getElementById('btnStop');
    this.btnReset = document.getElementById('btnReset');

    this.workMinSelect = document.getElementById('workMin');
    this.breakMinSelect = document.getElementById('breakMin');

    this.isRunning = false;
    this.phase = 'work'; // 'work' | 'break'
    this.cycle = 1;
    this.timeLeft = parseInt(this.workMinSelect.value) * 60;
    this.timerId = null;
    this.audioCtx = null;

    this.bindEvents();
    this.updateDisplay();
  }

  bindEvents() {
    this.btnStart.addEventListener('click', () => this.start());
    this.btnStop.addEventListener('click', () => this.stop());
    this.btnReset.addEventListener('click', () => this.reset());

    this.workMinSelect.addEventListener('change', () => {
      if (!this.isRunning && this.phase === 'work') this.reset();
    });
    this.breakMinSelect.addEventListener('change', () => {
      if (!this.isRunning && this.phase === 'break') this.reset();
    });
  }

  initAudio() {
    if (!this.audioCtx) {
      this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.audioCtx.state === 'suspended') this.audioCtx.resume();
  }

  playSound(type) {
    this.initAudio();
    if (!this.audioCtx) return;

    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();
    osc.connect(gain);
    gain.connect(this.audioCtx.destination);
    const now = this.audioCtx.currentTime;

    if (type === 'start') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(50, now);
      osc.frequency.exponentialRampToValueAtTime(10, now + 0.4);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
      osc.start(now);
      osc.stop(now + 0.5);
    } else if (type === 'end') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(600, now);
      osc.frequency.linearRampToValueAtTime(1200, now + 0.2);
      osc.frequency.linearRampToValueAtTime(600, now + 0.4);
      osc.frequency.linearRampToValueAtTime(1200, now + 0.6);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.linearRampToValueAtTime(0, now + 1.0);
      osc.start(now);
      osc.stop(now + 1.0);
    } else if (type === 'stop') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.exponentialRampToValueAtTime(40, now + 0.1);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
      osc.start(now);
      osc.stop(now + 0.15);
    } else if (type === 'reset') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(300, now);
      osc.frequency.exponentialRampToValueAtTime(80, now + 0.15);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
      osc.start(now);
      osc.stop(now + 0.2);
    }
  }

  updateDisplay() {
    const m = Math.floor(this.timeLeft / 60);
    const s = this.timeLeft % 60;
    this.elMinutes.textContent = m.toString().padStart(2, '0');
    this.elSeconds.textContent = s.toString().padStart(2, '0');
    this.elPhaseLabel.textContent = this.phase.toUpperCase();
    this.elCycleCount.textContent = `#${this.cycle}`;
    this.elPhaseLabel.classList.toggle('break', this.phase === 'break');
  }

  start() {
    if (this.isRunning) return;
    this.playSound('start');
    this.isRunning = true;
    this.btnStart.classList.replace('on', 'off');
    this.btnStop.classList.replace('off', 'on');
    this.btnStart.disabled = true;
    this.btnStop.disabled = false;
    this.timerId = setInterval(() => this.tick(), 1000);
  }

  stop() {
    if (!this.isRunning) return;
    this.playSound('stop');
    this.isRunning = false;
    this.btnStart.classList.replace('off', 'on');
    this.btnStop.classList.replace('on', 'off');
    this.btnStart.disabled = false;
    this.btnStop.disabled = true;
    clearInterval(this.timerId);
  }

  reset() {
    this.stop();
    this.playSound('reset');
    this.phase = 'work';
    this.cycle = 1;
    this.timeLeft = parseInt(this.workMinSelect.value) * 60;
    this.updateDisplay();
  }

  tick() {
    if (this.timeLeft > 0) {
      this.timeLeft--;
      this.updateDisplay();
    } else {
      this.playSound('end');
      this.phase = this.phase === 'work' ? 'break' : 'work';
      if (this.phase === 'work') this.cycle++;
      this.timeLeft = parseInt(this.phase === 'work' ? this.workMinSelect.value : this.breakMinSelect.value) * 60;
      this.updateDisplay();
    }
  }
}

document.addEventListener('DOMContentLoaded', () => new ChronoShard());