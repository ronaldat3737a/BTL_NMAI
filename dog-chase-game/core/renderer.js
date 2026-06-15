class Renderer {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.width = this.canvas.width;
        this.height = this.canvas.height;
    }

    clear() {
        this.ctx.clearRect(0, 0, this.width, this.height);
    }

    drawMap(grid) {
        for (let r = 0; r < grid.rows; r++) {
            for (let c = 0; c < grid.cols; c++) {
                if (!grid.isWalkable(c, r)) {
                    this.ctx.fillStyle = '#7f8c8d'; // Wall color
                    this.ctx.fillRect(c * grid.tileSize, r * grid.tileSize, grid.tileSize, grid.tileSize);
                    
                    // Simple wall styling
                    this.ctx.fillStyle = '#95a5a6';
                    this.ctx.fillRect(c * grid.tileSize + 2, r * grid.tileSize + 2, grid.tileSize - 4, grid.tileSize - 4);
                } else {
                    // Draw grid lines faintly
                    this.ctx.strokeStyle = 'rgba(255,255,255,0.05)';
                    this.ctx.strokeRect(c * grid.tileSize, r * grid.tileSize, grid.tileSize, grid.tileSize);
                }
            }
        }
    }
}