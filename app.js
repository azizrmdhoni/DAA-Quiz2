(function () {
    'use strict';

    const canvas = document.getElementById('gridCanvas');
    const ctx = canvas.getContext('2d');
    const gridSizeInput = document.getElementById('gridSize');
    const gridSizeLabel = document.getElementById('gridSizeLabel');
    const btnGenerate = document.getElementById('btnGenerate');
    const btnSolve = document.getElementById('btnSolve');
    const btnClear = document.getElementById('btnClear');
    const statusEl = document.getElementById('status');
    const statsEl = document.getElementById('stats');
    const stage = document.getElementById('stage');

    const EMPTY = 0, WALL = 1, START = 2, END = 3, VISITED = 4, PATH = 5;

    let grid = [];
    let rows = 0;
    let cols = 0;
    let cellSize = 0;
    let startCell = null;
    let endCell = null;  
    let isAnimating = false;
    let animTimeouts = [];

    const COLORS = {
        [EMPTY]:   '#ffffff',
        [WALL]:    '#2c3e50',
        [START]:   '#2ecc71',
        [END]:     '#e74c3c',
        [VISITED]: '#85c1e9',
        [PATH]:    '#f1c40f'
    };

    gridSizeInput.addEventListener('input', () => {
        const v = gridSizeInput.value;
        const g = 2 * v + 1;
        gridSizeLabel.textContent = `${g} × ${g}`;
    });

    btnGenerate.addEventListener('click', () => {
        if (isAnimating) return;
        generateMaze();
    });

    btnSolve.addEventListener('click', () => {
        if (isAnimating || !startCell || !endCell) return;
        solveMaze();
    });

    btnClear.addEventListener('click', () => {
        if (isAnimating) {
            animTimeouts.forEach(id => clearTimeout(id));
            animTimeouts = [];
            isAnimating = false;
        }
        clearSolution();
    });

    canvas.addEventListener('click', (e) => {
        if (isAnimating || grid.length === 0) return;
        handleCanvasClick(e);
    });

    window.addEventListener('resize', () => {
        if (grid.length > 0 && !isAnimating) {
            resizeCanvas();
            drawGrid();
        }
    });

    function generateMaze() {
        const rooms = parseInt(gridSizeInput.value);

        const cells = [];
        for (let r = 0; r < rooms; r++) {
            cells[r] = [];
            for (let c = 0; c < rooms; c++) {
                cells[r][c] = {
                    visited: false,
                    walls: { top: true, right: true, bottom: true, left: true }
                };
            }
        }

        const stack = [];
        let current = { r: 0, c: 0 };
        cells[0][0].visited = true;
        stack.push(current);

        while (stack.length > 0) {
            const neighbors = [];
            const dr = [[-1, 0, 'top', 'bottom'], [1, 0, 'bottom', 'top'],
                        [0, -1, 'left', 'right'], [0, 1, 'right', 'left']];

            for (const [dR, dC, wall, opp] of dr) {
                const nr = current.r + dR;
                const nc = current.c + dC;
                if (nr >= 0 && nr < rooms && nc >= 0 && nc < rooms && !cells[nr][nc].visited) {
                    neighbors.push({ r: nr, c: nc, wall, opp });
                }
            }

            if (neighbors.length > 0) {
                const chosen = neighbors[Math.floor(Math.random() * neighbors.length)];

                cells[current.r][current.c].walls[chosen.wall] = false;
                cells[chosen.r][chosen.c].walls[chosen.opp] = false;

                stack.push(current);
                current = { r: chosen.r, c: chosen.c };
                cells[current.r][current.c].visited = true;
            } else {
                current = stack.pop();
            }
        }

        const wallList = [];
        for (let r = 0; r < rooms; r++) {
            for (let c = 0; c < rooms; c++) {
                if (c < rooms - 1 && cells[r][c].walls.right) {
                    wallList.push({ r, c, nr: r, nc: c + 1, wall: 'right', opp: 'left' });
                }
                if (r < rooms - 1 && cells[r][c].walls.bottom) {
                    wallList.push({ r, c, nr: r + 1, nc: c, wall: 'bottom', opp: 'top' });
                }
            }
        }
        for (let i = wallList.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [wallList[i], wallList[j]] = [wallList[j], wallList[i]];
        }
        const toRemove = Math.floor(wallList.length * 0.15);
        for (let i = 0; i < toRemove; i++) {
            const w = wallList[i];
            cells[w.r][w.c].walls[w.wall] = false;
            cells[w.nr][w.nc].walls[w.opp] = false;
        }

        rows = 2 * rooms + 1;
        cols = 2 * rooms + 1;
        grid = [];
        for (let r = 0; r < rows; r++) {
            grid[r] = new Array(cols).fill(WALL);
        }

        for (let r = 0; r < rooms; r++) {
            for (let c = 0; c < rooms; c++) {
                const gr = 2 * r + 1;
                const gc = 2 * c + 1;
                grid[gr][gc] = EMPTY;

                if (!cells[r][c].walls.right && c < rooms - 1) {
                    grid[gr][gc + 1] = EMPTY;
                }
                if (!cells[r][c].walls.bottom && r < rooms - 1) {
                    grid[gr + 1][gc] = EMPTY;
                }
            }
        }

        startCell = null;
        endCell = null;

        resizeCanvas();
        drawGrid();

        btnSolve.disabled = true;
        setStatus('Click on a white cell to set the <b>Start</b> point (green).');
        statsEl.textContent = `${rows}×${cols} grid`;
    }

    function resizeCanvas() {
        const maxWidth = stage.clientWidth - 8;
        cellSize = Math.floor(maxWidth / cols);
        const w = cellSize * cols;
        const h = cellSize * rows;

        const dpr = window.devicePixelRatio || 1;
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        canvas.style.width = w + 'px';
        canvas.style.height = h + 'px';
        ctx.scale(dpr, dpr);
    }

    function drawGrid() {
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                drawCell(r, c);
            }
        }
    }

    function drawCell(r, c) {
        const x = c * cellSize;
        const y = r * cellSize;
        const val = grid[r][c];

        ctx.fillStyle = COLORS[val] || '#fff';
        ctx.fillRect(x, y, cellSize, cellSize);

        ctx.strokeStyle = '#ddd';
        ctx.lineWidth = 0.5;
        ctx.strokeRect(x, y, cellSize, cellSize);
    }

    function handleCanvasClick(e) {
        const rect = canvas.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const my = e.clientY - rect.top;
        const c = Math.floor(mx / cellSize);
        const r = Math.floor(my / cellSize);

        if (r < 0 || r >= rows || c < 0 || c >= cols) return;

        if (grid[r][c] === WALL) {
            setStatus('That cell is a wall! Pick a white cell.');
            return;
        }

        if (!startCell) {
            startCell = { r, c };
            grid[r][c] = START;
            drawCell(r, c);
            setStatus('Now click to set the <b>End</b> point (red).');
            btnSolve.disabled = true;
        } else if (!endCell) {
            if (r === startCell.r && c === startCell.c) return;
            endCell = { r, c };
            grid[r][c] = END;
            drawCell(r, c);
            setStatus('Ready! Click <b>Solve</b> to find the path.');
            btnSolve.disabled = false;
        } else {
            clearSolution();
            startCell = { r, c };
            endCell = null;
            grid[r][c] = START;
            drawGrid();
            setStatus('New start set. Now click to set the <b>End</b> point.');
            btnSolve.disabled = true;
        }
    }

    function clearSolution() {
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                if (grid[r][c] === VISITED || grid[r][c] === PATH || grid[r][c] === START || grid[r][c] === END) {
                    grid[r][c] = EMPTY;
                }
            }
        }
        startCell = null;
        endCell = null;
        drawGrid();
        btnSolve.disabled = true;
        setStatus('Cleared. Click on a white cell to set the <b>Start</b> point.');
    }

    function solveMaze() {
        isAnimating = true;
        btnSolve.disabled = true;
        btnGenerate.disabled = true;
        setStatus('Solving...');

        const t0 = performance.now();

        const visited = Array.from({ length: rows }, () => new Array(cols).fill(false));
        const parent = Array.from({ length: rows }, () => new Array(cols).fill(null));
        const visitOrder = [];

        const dirs = [[-1, 0], [0, 1], [1, 0], [0, -1]];

        const queue = [{ r: startCell.r, c: startCell.c }];
        visited[startCell.r][startCell.c] = true;

        let found = false;

        while (queue.length > 0) {
            const curr = queue.shift();

            if (curr.r === endCell.r && curr.c === endCell.c) {
                found = true;
                break;
            }

            for (const [dr, dc] of dirs) {
                const nr = curr.r + dr;
                const nc = curr.c + dc;

                if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
                if (visited[nr][nc]) continue;
                if (grid[nr][nc] === WALL) continue;

                visited[nr][nc] = true;
                parent[nr][nc] = { r: curr.r, c: curr.c };
                queue.push({ r: nr, c: nc });

                if (grid[nr][nc] !== START && grid[nr][nc] !== END) {
                    visitOrder.push({ r: nr, c: nc });
                }
            }
        }

        const elapsed = Math.round(performance.now() - t0);

        let path = [];
        if (found) {
            let curr = endCell;
            while (curr && !(curr.r === startCell.r && curr.c === startCell.c)) {
                path.unshift(curr);
                curr = parent[curr.r][curr.c];
            }
            path.unshift(startCell);
        }

        animateSolution(visitOrder, path, found, elapsed);
    }

    function animateSolution(visitOrder, path, found, elapsed) {
        animTimeouts = [];
        const delay = Math.max(1, Math.floor(200 / (rows * cols / 50)));
        let i = 0;

        function animateVisited() {
            if (i >= visitOrder.length) {
                if (found) {
                    animatePath(path, elapsed, visitOrder.length);
                } else {
                    setStatus('No path found! Try a different maze.');
                    statsEl.textContent = `${visitOrder.length} cells visited · ${elapsed}ms`;
                    isAnimating = false;
                    btnGenerate.disabled = false;
                }
                return;
            }

            const batch = delay <= 2 ? 8 : (delay <= 5 ? 4 : 1);
            for (let b = 0; b < batch && i < visitOrder.length; b++, i++) {
                const cell = visitOrder[i];
                grid[cell.r][cell.c] = VISITED;
                drawCell(cell.r, cell.c);
            }

            setStatus(`Exploring: ${i}/${visitOrder.length} cells...`);
            const id = setTimeout(animateVisited, delay);
            animTimeouts.push(id);
        }

        animateVisited();
    }

    function animatePath(path, elapsed, visitedCount) {
        let i = 0;
        const pathDelay = Math.max(15, Math.floor(300 / path.length));

        function drawNext() {
            if (i >= path.length) {
                drawCell(startCell.r, startCell.c);
                drawCell(endCell.r, endCell.c);
                setStatus(`Path found! ${path.length} steps.`);
                statsEl.textContent = `${visitedCount} visited · ${path.length} steps · ${elapsed}ms`;
                isAnimating = false;
                btnGenerate.disabled = false;
                return;
            }

            const cell = path[i];
            if (grid[cell.r][cell.c] !== START && grid[cell.r][cell.c] !== END) {
                grid[cell.r][cell.c] = PATH;
                drawCell(cell.r, cell.c);
            }
            i++;
            const id = setTimeout(drawNext, pathDelay);
            animTimeouts.push(id);
        }

        drawNext();
    }

    function setStatus(html) {
        statusEl.innerHTML = html;
    }

    const initG = 2 * gridSizeInput.value + 1;
    gridSizeLabel.textContent = `${initG} × ${initG}`;

})();
