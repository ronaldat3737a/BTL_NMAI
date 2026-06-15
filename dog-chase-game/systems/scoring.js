class ScoringSystem {
    constructor(targetScore) {
        this.score = 0;
        this.targetScore = targetScore;
        this.uiElement = document.getElementById("score-value");
    }

    addPoint() {
        this.score++;
        this.updateUI();
    }

    reset() {
        this.score = 0;
        this.updateUI();
    }

    updateUI() {
        if(this.uiElement) {
            this.uiElement.innerText = this.score;
        }
    }

    checkWin() {
        return this.score >= this.targetScore;
    }
}