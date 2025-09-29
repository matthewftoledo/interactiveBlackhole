// Browser-friendly blackhole animation
function blackhole(element) {
    const container = document.querySelector(element);
    if (!container) return;
    let cw = container.offsetWidth;
    let ch = container.offsetHeight;
    const maxorbit = 255;
    let centery = ch / 2;
    let centerx = cw / 2;
    const startTime = Date.now();
    let currentTime = 0;
    const stars = [];
    let collapse = false;
    let expanse = false;
    let returning = false;
    const canvas = document.createElement('canvas');
    canvas.style.width = cw + 'px';
    canvas.style.height = ch + 'px';
    container.appendChild(canvas);
    const context = canvas.getContext('2d');
    context.globalCompositeOperation = 'multiply';

    function setDPI(canvas, dpi) {
        const ratio = dpi || window.devicePixelRatio || 1;
        const cssW = canvas.offsetWidth || cw;
        const cssH = canvas.offsetHeight || ch;
        canvas.width = Math.ceil(cssW * ratio);
        canvas.height = Math.ceil(cssH * ratio);
        // scale drawing so we can use CSS pixel coordinates
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
    }

    function rotate(cx, cy, x, y, angle) {
        const radians = angle;
        const cos = Math.cos(radians);
        const sin = Math.sin(radians);
        const nx = (cos * (x - cx)) + (sin * (y - cy)) + cx;
        const ny = (cos * (y - cy)) + (sin * (x - cx)) + cy;
        return [nx, ny];
    }

    setDPI(canvas, window.devicePixelRatio || 1);

    class Star {
        constructor() {
            const rands = [];
            rands.push(Math.random() * (maxorbit / 2) + 1);
            rands.push(Math.random() * (maxorbit / 2) + maxorbit);
            this.orbital = (rands.reduce((p, c) => p + c, 0) / rands.length);
            this.x = centerx;
            this.y = centery - this.orbital;
            this.yOrigin = centery - this.orbital;
            this.speed = (Math.floor(Math.random() * 2.5) + 1.5) * Math.PI / 180;
            this.rotation = 0;
            this.startRotation = (Math.floor(Math.random() * 360) + 1) * Math.PI / 180;
            this.id = stars.length;
            this.collapseBonus = this.orbital - (maxorbit * 0.7);
            if (this.collapseBonus < 0) this.collapseBonus = 0;
            this.color = 'rgba(255, 255, 255,' + (1 - ((this.orbital) / 255)) + ')';
            this.hoverPos = centery + (maxorbit / 2) + this.collapseBonus;
            this.expansePos = centery + (this.id % 100) * -10 + (Math.floor(Math.random() * 20) + 1);
            this.PrevR = this.startRotation;
            this.PrevX = this.x;
            this.PrevY = this.y;
            this.originalY = this.yOrigin;
            stars.push(this);
        }

        draw() {
            if (!expanse && !returning) {
                this.rotation = this.startRotation + (currentTime * this.speed);
                if (!collapse) {
                    if (this.y < this.yOrigin) {
                        this.y -= 2.5;
                    }
                    if (this.y < this.yOrigin - 4) {
                        this.y += (this.yOrigin - this.y) / 10;
                    }
                } else {
                    this.trail = 1;
                    if (this.y > this.hoverPos) {
                        this.y -= (this.hoverPos - this.y) / -5;
                    }
                    if (this.y < this.hoverPos - 4) {
                        this.y += 2.5;
                    }
                }
            } else if (expanse && !returning) {
                this.rotation = this.startRotation + (currentTime * (this.speed / 2));
                if (this.y > this.expansePos) {
                    this.y -= Math.floor(this.expansePos - this.y) / -80;
                }
            } else if (returning) {
                this.rotation = this.startRotation + (currentTime * this.speed);
                if (Math.abs(this.y - this.originalY) > 2) {
                    this.y += (this.originalY - this.y) / 50;
                } else {
                    this.y = this.originalY;
                    this.yOrigin = this.originalY;
                }
            }

            context.save();
            context.fillStyle = this.color;
            context.strokeStyle = this.color;
            context.beginPath();
            const oldPos = rotate(centerx, centery, this.PrevX, this.PrevY, this.PrevR);
            context.moveTo(oldPos[0], oldPos[1]);
            context.translate(centerx, centery);
            context.rotate(this.rotation);
            context.translate(-centerx, -centery);
            context.lineTo(this.x, this.y);
            context.stroke();
            context.restore();
            this.PrevR = this.rotation;
            this.PrevX = this.x;
            this.PrevY = this.y;
        }
    }

    // populate initial stars so something is visible
    for (let i = 0; i < 300; i++) new Star();

    const centerHover = container.querySelector('.centerHover');
    if (centerHover) {
        centerHover.addEventListener('click', function () {
            collapse = false;
            expanse = true;
            returning = false;
            this.classList.add('open');
            setTimeout(() => {
                expanse = false;
                returning = true;
                setTimeout(() => {
                    returning = false;
                    this.classList.remove('open');
                }, 8000);
            }, 25000);
        });

        centerHover.addEventListener('mouseenter', function () {
            if (expanse === false) collapse = true;
        });
    }

    // handle resize
    const resize = () => {
        cw = container.offsetWidth;
        ch = container.offsetHeight;
        centery = ch / 2;
        centerx = cw / 2;
        canvas.style.width = cw + 'px';
        canvas.style.height = ch + 'px';
        setDPI(canvas, window.devicePixelRatio || 1);
    };
    window.addEventListener('resize', resize);

    // animation loop
    function loop() {
        currentTime = (Date.now() - startTime) / 1000;
        // clear using CSS px coordinates
        context.clearRect(0, 0, cw, ch);
        for (let s of stars) s.draw();
        requestAnimationFrame(loop);
    }

    loop();
}

document.addEventListener('DOMContentLoaded', () => {
    blackhole('#blackhole');
});
