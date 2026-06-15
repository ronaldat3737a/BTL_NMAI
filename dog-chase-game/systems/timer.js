class Timer {
    constructor(durationFrames) {
        this.duration = durationFrames;
        this.current = 0;
    }

    reset() {
        this.current = this.duration;
    }

    tick() {
        if (this.current > 0) {
            this.current--;
        }
    }

    isFinished() {
        return this.current <= 0;
    }
}