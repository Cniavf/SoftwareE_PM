class AnimationPlayer {
  constructor() {
    this.steps = [];
    this.currentIndex = -1;
    this.isPlaying = false;
    this.speed = 1000;
    this.timer = null;
    this.onStepChange = null;
  }

  load(steps) {
    this.stop();
    this.steps = steps || [];
    this.currentIndex = this.steps.length > 0 ? 0 : -1;
    if (this.onStepChange) this.onStepChange(this.currentStep(), this.currentIndex, this.steps.length);
  }

  appendSteps(newSteps) {
    if (!newSteps || newSteps.length === 0) return;
    const startIndex = this.steps.length;
    this.steps.push(...newSteps);
    this.currentIndex = startIndex;
    if (this.onStepChange) this.onStepChange(this.currentStep(), this.currentIndex, this.steps.length);
  }

  currentStep() {
    if (this.currentIndex < 0 || this.currentIndex >= this.steps.length) return null;
    return this.steps[this.currentIndex];
  }

  play() {
    if (!this.steps.length) return;
    this.isPlaying = true;
    this._tick();
  }

  pause() {
    this.isPlaying = false;
    if (this.timer) { clearTimeout(this.timer); this.timer = null; }
  }

  togglePlay() {
    if (this.isPlaying) this.pause(); else this.play();
    return this.isPlaying;
  }

  next() {
    this.pause();
    if (this.currentIndex < this.steps.length - 1) {
      this.currentIndex++;
      if (this.onStepChange) this.onStepChange(this.currentStep(), this.currentIndex, this.steps.length);
    }
  }

  prev() {
    this.pause();
    if (this.currentIndex > 0) {
      this.currentIndex--;
      if (this.onStepChange) this.onStepChange(this.currentStep(), this.currentIndex, this.steps.length);
    }
  }

  first() {
    this.pause();
    this.currentIndex = 0;
    if (this.onStepChange) this.onStepChange(this.currentStep(), this.currentIndex, this.steps.length);
  }

  last() {
    this.pause();
    this.currentIndex = this.steps.length - 1;
    if (this.onStepChange) this.onStepChange(this.currentStep(), this.currentIndex, this.steps.length);
  }

  goTo(index) {
    this.pause();
    this.currentIndex = Math.max(0, Math.min(index, this.steps.length - 1));
    if (this.onStepChange) this.onStepChange(this.currentStep(), this.currentIndex, this.steps.length);
  }

  setSpeed(ms) {
    this.speed = ms;
  }

  stop() {
    this.pause();
    this.currentIndex = -1;
    this.steps = [];
  }

  _tick() {
    if (!this.isPlaying) return;
    this.timer = setTimeout(() => {
      if (this.currentIndex < this.steps.length - 1) {
        this.currentIndex++;
        if (this.onStepChange) this.onStepChange(this.currentStep(), this.currentIndex, this.steps.length);
        this._tick();
      } else {
        this.isPlaying = false;
      }
    }, this.speed);
  }
}
