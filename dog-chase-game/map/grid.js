class Grid {
    constructor(mapData, tileSize) {
        this.data = mapData;
        this.tileSize = tileSize;
        this.rows = mapData.length;
        this.cols = mapData[0].length;
    }

    isWalkable(col, row) {
        if (col < 0 || col >= this.cols || row < 0 || row >= this.rows) {
            return false;
        }
        return this.data[row][col] === 0;
    }
    
    // Check if a bounding box collides with walls
    checkCollision(x, y, width, height) {
        const leftCol = Math.floor(x / this.tileSize);
        const rightCol = Math.floor((x + width - 0.01) / this.tileSize); // -0.01 to prevent sliding on grid edge
        const topRow = Math.floor(y / this.tileSize);
        const bottomRow = Math.floor((y + height - 0.01) / this.tileSize);

        for (let r = topRow; r <= bottomRow; r++) {
            for (let c = leftCol; c <= rightCol; c++) {
                if (!this.isWalkable(c, r)) {
                    return true;
                }
            }
        }
        return false;
    }
}