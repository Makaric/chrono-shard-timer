class ChronoShard {
  constructor() {
    this.workMin = 25;
    this.breakMin = 5;
    this.remaining = this.workMin * 60;
    this.phase = 'work'; // 'work' | 'break'
    this.cycle = 1;
    this.timer = null;
    this.running = false;

    this.els = {
      minutes: document.getElementById('minutes'),
      seconds: document.getElementById('seconds'),
      phase: document.getElementById('phaseLabel'),
      cycle: document.getElementById('cycleCount'),
      start: document.getElementById('btnStart'),
      stop: document.getElementById('btnStop'),
      reset: document.getElementById('btnReset'),
      workSel: document.getElementById('workMin'),
      breakSel: document.getElementById('breakMin')
    };

    this.els.start.addEventListener('click', () => this.start());
    this.els.stop.addEventListener('click', () => this.stop());
    this.els.reset.addEventListener('click', () => this.reset());
    this.els.workSel.addEventListener('change', () => this.configure());
    this.els.breakSel.addEventListener('change', () => this.configure());

    this.updateDisplay();
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.els.start.disabled = true;
    this.els.stop.disabled = false;
    this.els.workSel.disabled = true;
    this.els.breakSel.disabled = true;

    this.timer = setInterval(() => this.tick(), 1000);
  }

  stop() {
    if (!this.running) return;
    this.running = false;
    clearInterval(this.timer);
    this.timer = null;
    this.els.start.disabled = false;
    this.els.stop.disabled = true;
  }

  reset() {
    this.stop();
    this.phase = 'work';
    this.remaining = this.workMin * 60;
    this.cycle = 1;
    this.els.workSel.disabled = false;
    this.els.breakSel.disabled = false;
    this.updateDisplay();
  }

  configure() {
    this.workMin = parseInt(this.els.workSel.value, 10);
    this.breakMin = parseInt(this.els.breakSel.value, 10);
    if (!this.running) {
      this.remaining = this.workMin * 60;
      this.updateDisplay();
    }
  }

  tick() {
    this.remaining--;

    if (this.remaining < 0) {
      this.switchPhase();
    }

    this.updateDisplay();
  }

  switchPhase() {
    if (this.phase === 'work') {
      this.phase = 'break';
      this.remaining = this.breakMin * 60;
    } else {
      this.phase = 'work';
      this.remaining = this.workMin * 60;
      this.cycle++;
    }
  }

  updateDisplay() {
    const min = Math.floor(this.remaining / 60);
    const sec = this.remaining % 60;

    this.els.minutes.textContent = String(min).padStart(2, '0');
    this.els.seconds.textContent = String(sec).padStart(2, '0');
    this.els.phase.textContent = this.phase === 'work' ? 'WORK' : 'BREAK';
    this.els.phase.classList.toggle('break', this.phase === 'break');
    this.els.cycle.textContent = `#${this.cycle}`;
  }
}

document.addEventListener('DOMContentLoaded', () => new ChronoShard());
