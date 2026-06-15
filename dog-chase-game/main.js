let game;

function loop() {
    game.update();
    game.draw();
    requestAnimationFrame(loop);
}

window.onload = () => {
    game = new Game();
    requestAnimationFrame(loop);
};