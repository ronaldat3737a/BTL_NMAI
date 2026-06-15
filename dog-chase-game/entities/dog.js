class Dog {
    constructor(startX, startY) {
        this.startX = startX;
        this.startY = startY;
        this.x = startX;
        this.y = startY;
        this.width = 24;
        this.height = 24;
        this.speed = 2.0; 
        
        this.fsm = new StateMachine("IDLE");
        this.path = [];
        this.pathUpdateTimer = 0;
        this.chaseTimer = new Timer(300); // 5 seconds at 60fps
        
        this.setupFSM();
    }

    setupFSM() {
        this.fsm.addState("IDLE", {
            onEnter: () => {
                this.color = "#95a5a6"; // Gray (sleeping)
            },
            onUpdate: () => {
                // Do nothing, just sleep
            }
        });

        this.fsm.addState("CHASE", {
            onEnter: () => {
                this.color = "#e67e22"; // Orange (angry)
                this.chaseTimer.reset();
                this.speed = 3.2; // Fast! (almost player speed)
            },
            onUpdate: (player, grid) => {
                this.chaseTimer.tick();
                
                if (this.chaseTimer.isFinished()) {
                    this.fsm.setState("RETURN");
                    return;
                }
                
                // Update A* path periodically
                this.pathUpdateTimer--;
                if (this.pathUpdateTimer <= 0) {
                    this.updatePath(player.x, player.y, grid);
                    this.pathUpdateTimer = 15; // Every 1/4 second update path
                }
                
                this.moveAlongPath();
            }
        });

        this.fsm.addState("RETURN", {
            onEnter: () => {
                this.color = "#f1c40f"; // Yellow
                this.speed = 2.0; // Walk back slowly
                this.updatePath(this.startX, this.startY, game.grid);
            },
            onUpdate: (player, grid) => {
                // If arrived home
                if (Helpers.distance(this.x, this.y, this.startX, this.startY) < 5) {
                    this.x = this.startX;
                    this.y = this.startY;
                    this.fsm.setState("IDLE");
                    return;
                }
                
                this.pathUpdateTimer--;
                if (this.pathUpdateTimer <= 0) {
                    this.updatePath(this.startX, this.startY, grid);
                    this.pathUpdateTimer = 30;
                }
                
                this.moveAlongPath();
            }
        });
    }

    hit() {
        this.fsm.setState("CHASE");
    }

    async updatePath(targetX, targetY, grid) {
        if (this.isRequestingPath) return; // Wait until previous API request finishes
        
        let startCol = Helpers.toGrid(this.x + this.width/2, grid.tileSize);
        let startRow = Helpers.toGrid(this.y + this.height/2, grid.tileSize);
        let endCol = Helpers.toGrid(targetX + 12, grid.tileSize);
        let endRow = Helpers.toGrid(targetY + 12, grid.tileSize);
        
        // Prevent going out of bounds
        endCol = Math.max(0, Math.min(endCol, grid.cols - 1));
        endRow = Math.max(0, Math.min(endRow, grid.rows - 1));
        
        this.isRequestingPath = true;
        try {
            let res = await fetch("http://localhost:8000/api/path", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    startX: startCol,
                    startY: startRow,
                    targetX: endCol,
                    targetY: endRow
                })
            });
            if (res.ok) {
                let data = await res.json();
                this.path = data.path;
            }
        } catch (e) {
            console.error("Pathfinding API error:", e);
        } finally {
            this.isRequestingPath = false;
        }
    }

    moveAlongPath() {
        if (!this.path || this.path.length === 0) return;
        
        let targetNode = this.path[0];
        
        let targetWorldX = targetNode.x * TILE_SIZE + TILE_SIZE/2 - this.width/2;
        let targetWorldY = targetNode.y * TILE_SIZE + TILE_SIZE/2 - this.height/2;
        
        let dist = Helpers.distance(this.x, this.y, targetWorldX, targetWorldY);
        
        if (dist < this.speed) {
            this.x = targetWorldX;
            this.y = targetWorldY;
            this.path.shift(); // Reached this node
        } else {
            let dx = (targetWorldX - this.x) / dist;
            let dy = (targetWorldY - this.y) / dist;
            this.x += dx * this.speed;
            this.y += dy * this.speed;
        }
    }

    update(player, grid) {
        this.fsm.update(player, grid);
    }

    draw(ctx) {
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        
        // Draw eyes depending on state
        ctx.fillStyle = "white";
        ctx.fillRect(this.x + 4, this.y + 4, 6, 6);
        ctx.fillRect(this.x + 14, this.y + 4, 6, 6);
        
        if (this.fsm.state === "CHASE") {
            ctx.fillStyle = "#c0392b"; // Red angry eyes
            ctx.fillRect(this.x + 5, this.y + 5, 4, 4);
            ctx.fillRect(this.x + 15, this.y + 5, 4, 4);
        } else if (this.fsm.state === "IDLE") {
            ctx.fillStyle = "black";
            ctx.fillRect(this.x + 5, this.y + 6, 4, 2); // Sleepy eyes
            ctx.fillRect(this.x + 15, this.y + 6, 4, 2);
        } else {
            ctx.fillStyle = "black";
            ctx.fillRect(this.x + 5, this.y + 5, 4, 4);
            ctx.fillRect(this.x + 15, this.y + 5, 4, 4);
        }
    }
}