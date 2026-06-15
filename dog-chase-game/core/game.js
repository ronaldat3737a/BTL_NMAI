class Game {
    constructor() {
        this.state = "MENU"; // MENU, PLAYING, WIN, LOSE
        this.renderer = new Renderer('gameCanvas');
        this.input = new InputManager();
        this.grid = new Grid(MAP_DATA, TILE_SIZE);
        this.scoring = new ScoringSystem(5); // Target score: 5
        
        this.ui = {
            title: document.getElementById('title'),
            instruction: document.getElementById('instruction'),
            message: document.getElementById('message'),
            scoreDisplay: document.getElementById('score-display'),
            uiLayer: document.getElementById('ui-layer')
        };
        
        this.init();
    }

    init() {
        // Spawn locations (Ensure they are on walkable tiles!)
        // Player at col 1, row 1
        this.player = new Player(48, 48);
        
        this.dogs = [
            // Dog at col 18, row 1
            new Dog(720, 48),
            // Dog at col 18, row 12
            new Dog(720, 480)
        ];
        
        this.projectiles = [];
        this.scoring.reset();
    }

    addProjectile(p) {
        this.projectiles.push(p);
    }

    update() {
        if (this.state === "MENU") {
            if (this.input.isKeyPressed('enter')) {
                this.startGame();
            }
            return;
        }

        if (this.state === "WIN" || this.state === "LOSE") {
            if (this.input.isKeyPressed('enter')) {
                this.state = "MENU";
                this.showMenu();
            }
            return;
        }

        if (this.state === "PLAYING") {
            // Update entities
            this.player.update(this.input, this.grid, this);
            
            for (let dog of this.dogs) {
                dog.update(this.player, this.grid);
            }
            
            for (let i = this.projectiles.length - 1; i >= 0; i--) {
                let p = this.projectiles[i];
                p.update(this.grid);
                if (!p.active) {
                    this.projectiles.splice(i, 1);
                }
            }

            this.checkCollisions();
            this.checkGameEnd();
        }
    }

    checkCollisions() {
        // Projectile vs Dog
        for (let i = this.projectiles.length - 1; i >= 0; i--) {
            let p = this.projectiles[i];
            if (!p.active) continue;

            for (let dog of this.dogs) {
                if (CollisionSystem.checkCircleAABB(p.x, p.y, p.radius, dog.x, dog.y, dog.width, dog.height)) {
                    p.active = false;
                    if (dog.fsm.state !== "CHASE") {
                        dog.hit();
                        this.scoring.addPoint();
                    }
                    break;
                }
            }
        }

        // Dog vs Player
        for (let dog of this.dogs) {
            if (CollisionSystem.checkAABB(this.player.x, this.player.y, this.player.width, this.player.height,
                                          dog.x, dog.y, dog.width, dog.height)) {
                this.endGame("LOSE");
            }
        }
    }

    checkGameEnd() {
        if (this.scoring.checkWin()) {
            this.endGame("WIN");
        }
    }

    startGame() {
        this.init();
        this.state = "PLAYING";
        
        this.ui.uiLayer.style.background = 'transparent';
        this.ui.title.style.display = 'none';
        this.ui.instruction.style.display = 'none';
        this.ui.message.innerText = '';
        this.ui.scoreDisplay.style.display = 'block';
        this.ui.uiLayer.style.pointerEvents = 'none';
    }

    showMenu() {
        this.ui.uiLayer.style.background = 'rgba(0, 0, 0, 0.3)';
        this.ui.title.style.display = 'block';
        this.ui.instruction.style.display = 'block';
        this.ui.instruction.innerHTML = 'Press ENTER to Start<br><br>WASD/Arrows to Move<br>SPACE to throw flip-flop';
        this.ui.message.innerText = '';
        this.ui.scoreDisplay.style.display = 'none';
    }

    endGame(result) {
        this.state = result;
        this.ui.uiLayer.style.background = 'rgba(0, 0, 0, 0.5)';
        this.ui.scoreDisplay.style.display = 'none';
        this.ui.message.innerText = result === "WIN" ? "YOU WIN!" : "GAME OVER!";
        this.ui.message.style.color = result === "WIN" ? "#2ecc71" : "#e74c3c";
        this.ui.instruction.innerText = 'Press ENTER to Return to Menu';
        this.ui.instruction.style.display = 'block';
    }

    draw() {
        this.renderer.clear();
        this.renderer.drawMap(this.grid);

        if (this.state === "PLAYING" || this.state === "WIN" || this.state === "LOSE") {
            for (let p of this.projectiles) p.draw(this.renderer.ctx);
            for (let dog of this.dogs) dog.draw(this.renderer.ctx);
            this.player.draw(this.renderer.ctx);
        }
    }
}