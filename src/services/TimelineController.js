export class TimelineController {
  constructor() {
    this.events = [];
    this.currentIndex = -1;
    this.isPlaying = false;
    this.speed = 1.0; // multiplier
    this.onStepChange = null;
    this.timer = null;
  }

  setTrace(trace) {
    this.events = trace.events || [];
    this.currentIndex = -1;
    this.pause();
  }

  play() {
    if (this.isPlaying || this.currentIndex >= this.events.length - 1) return;
    this.isPlaying = true;
    this.nextStep();
  }

  pause() {
    this.isPlaying = false;
    if (this.timer) clearTimeout(this.timer);
  }

  nextStep() {
    if (this.currentIndex < this.events.length - 1) {
      this.currentIndex++;
      if (this.onStepChange) this.onStepChange(this.events[this.currentIndex], this.currentIndex);
      
      if (this.isPlaying) {
        const nextEvent = this.events[this.currentIndex + 1];
        const delay = nextEvent ? (nextEvent.timestamp - this.events[this.currentIndex].timestamp) : 500;
        const adjustedDelay = Math.max(50, (delay / this.speed));
        
        this.timer = setTimeout(() => this.nextStep(), adjustedDelay);
      }
    } else {
      this.pause();
    }
  }

  previousStep() {
    this.pause();
    if (this.currentIndex > 0) {
      this.currentIndex--;
      if (this.onStepChange) this.onStepChange(this.events[this.currentIndex], this.currentIndex);
    }
  }

  seek(index) {
    this.pause();
    this.currentIndex = Math.max(-1, Math.min(index, this.events.length - 1));
    if (this.currentIndex >= 0 && this.onStepChange) {
      this.onStepChange(this.events[this.currentIndex], this.currentIndex);
    }
  }

  setSpeed(val) {
    this.speed = val;
  }

  getProgress() {
    if (this.events.length === 0) return 0;
    return ((this.currentIndex + 1) / this.events.length) * 100;
  }
}
