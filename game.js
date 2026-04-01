const BOARD_SIZE = 15;
const CELL_SIZE = 40;
const PADDING = 20;
const CANVAS_SIZE = BOARD_SIZE * CELL_SIZE + PADDING * 2;

const EMPTY = 0;
const BLACK = 1;
const WHITE = 2;

class GobangGame {
  constructor() {
    this.canvas = document.getElementById('game-board');
    this.ctx = this.canvas.getContext('2d');
    this.playerIndicator = document.getElementById('player-indicator');
    this.restartBtn = document.getElementById('restart-btn');
    this.messageEl = document.getElementById('game-message');

    this.board = [];
    this.currentPlayer = BLACK;
    this.gameOver = false;
    this.isProcessingClick = false;

    this.init();
  }

  init() {
    this.canvas.width = CANVAS_SIZE;
    this.canvas.height = CANVAS_SIZE;

    this.resetBoard();
    this.drawBoard();
    this.bindEvents();
  }

  resetBoard() {
    this.board = Array(BOARD_SIZE)
      .fill(null)
      .map(() => Array(BOARD_SIZE).fill(EMPTY));
    this.currentPlayer = BLACK;
    this.gameOver = false;
    this.updatePlayerIndicator();
    this.messageEl.textContent = '';
    this.messageEl.className = 'message';
  }

  bindEvents() {
    // 鼠标事件
    this.canvas.addEventListener('click', (e) => this.handleClick(e));

    // 触摸事件 - 移动端支持
    this.canvas.addEventListener('touchstart', (e) => {
      e.preventDefault();
      const touch = e.touches[0];
      const clickEvent = {
        clientX: touch.clientX,
        clientY: touch.clientY
      };
      this.handleClick(clickEvent);
    }, { passive: false });

    this.restartBtn.addEventListener('click', () => {
      this.resetBoard();
      this.drawBoard();
    });
  }

  handleClick(e) {
    // 快速点击防护
    if (this.gameOver || this.isProcessingClick) return;

    this.isProcessingClick = true;

    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.canvas.width / rect.width;
    const scaleY = this.canvas.height / rect.height;

    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    const col = Math.round((x - PADDING) / CELL_SIZE);
    const row = Math.round((y - PADDING) / CELL_SIZE);

    // 边界验证
    if (col < 0 || col >= BOARD_SIZE || row < 0 || row >= BOARD_SIZE) {
      this.isProcessingClick = false;
      return;
    }

    if (this.board[row][col] !== EMPTY) {
      this.isProcessingClick = false;
      return;
    }

    this.placePiece(row, col);

    // 释放锁
    setTimeout(() => {
      this.isProcessingClick = false;
    }, 100);
  }

  placePiece(row, col) {
    this.board[row][col] = this.currentPlayer;
    this.drawPiece(row, col, this.currentPlayer);

    const winningPieces = this.checkWin(row, col);
    if (winningPieces) {
      this.gameOver = true;
      const winner = this.currentPlayer === BLACK ? '黑棋' : '白棋';
      this.messageEl.textContent = `${winner}获胜！`;
      this.messageEl.className = 'message win';
      this.highlightWinLine(winningPieces);
      return;
    }

    if (this.checkDraw()) {
      this.gameOver = true;
      this.messageEl.textContent = '平局！';
      this.messageEl.className = 'message';
      return;
    }

    this.currentPlayer = this.currentPlayer === BLACK ? WHITE : BLACK;
    this.updatePlayerIndicator();
  }

  updatePlayerIndicator() {
    this.playerIndicator.className =
      this.currentPlayer === BLACK ? 'black' : 'white';
  }

  drawBoard() {
    this.ctx.fillStyle = '#f0c78a';
    this.ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    this.ctx.strokeStyle = '#333';
    this.ctx.lineWidth = 1;

    for (let i = 0; i < BOARD_SIZE; i++) {
      this.ctx.beginPath();
      this.ctx.moveTo(PADDING, PADDING + i * CELL_SIZE);
      this.ctx.lineTo(CANVAS_SIZE - PADDING, PADDING + i * CELL_SIZE);
      this.ctx.stroke();

      this.ctx.beginPath();
      this.ctx.moveTo(PADDING + i * CELL_SIZE, PADDING);
      this.ctx.lineTo(PADDING + i * CELL_SIZE, CANVAS_SIZE - PADDING);
      this.ctx.stroke();
    }

    const starPoints = [
      [3, 3], [3, 7], [3, 11],
      [7, 3], [7, 7], [7, 11],
      [11, 3], [11, 7], [11, 11],
    ];

    this.ctx.fillStyle = '#333';
    for (const [row, col] of starPoints) {
      this.ctx.beginPath();
      this.ctx.arc(
        PADDING + col * CELL_SIZE,
        PADDING + row * CELL_SIZE,
        4,
        0,
        Math.PI * 2
      );
      this.ctx.fill();
    }

    for (let row = 0; row < BOARD_SIZE; row++) {
      for (let col = 0; col < BOARD_SIZE; col++) {
        if (this.board[row][col] !== EMPTY) {
          this.drawPiece(row, col, this.board[row][col]);
        }
      }
    }
  }

  drawPiece(row, col, player) {
    const x = PADDING + col * CELL_SIZE;
    const y = PADDING + row * CELL_SIZE;
    const radius = CELL_SIZE * 0.4;

    const gradient = this.ctx.createRadialGradient(
      x - radius * 0.3,
      y - radius * 0.3,
      0,
      x,
      y,
      radius
    );

    if (player === BLACK) {
      gradient.addColorStop(0, '#555');
      gradient.addColorStop(1, '#000');
    } else {
      gradient.addColorStop(0, '#fff');
      gradient.addColorStop(1, '#ccc');
    }

    this.ctx.beginPath();
    this.ctx.arc(x, y, radius, 0, Math.PI * 2);
    this.ctx.fillStyle = gradient;
    this.ctx.fill();

    this.ctx.strokeStyle = '#333';
    this.ctx.lineWidth = 1;
    this.ctx.stroke();
  }

  checkWin(row, col) {
    const directions = [
      [[0, 1], [0, -1]],
      [[1, 0], [-1, 0]],
      [[1, 1], [-1, -1]],
      [[1, -1], [-1, 1]],
    ];

    const player = this.board[row][col];

    for (const [[dx1, dy1], [dx2, dy2]] of directions) {
      let count = 1;
      const winningPieces = [[row, col]];

      let r = row + dx1;
      let c = col + dy1;
      while (r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE) {
        if (this.board[r][c] === player) {
          count++;
          winningPieces.push([r, c]);
          r += dx1;
          c += dy1;
        } else {
          break;
        }
      }

      r = row + dx2;
      c = col + dy2;
      while (r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE) {
        if (this.board[r][c] === player) {
          count++;
          winningPieces.push([r, c]);
          r += dx2;
          c += dy2;
        } else {
          break;
        }
      }

      if (count >= 5) {
        return winningPieces;
      }
    }

    return null;
  }

  checkDraw() {
    for (let row = 0; row < BOARD_SIZE; row++) {
      for (let col = 0; col < BOARD_SIZE; col++) {
        if (this.board[row][col] === EMPTY) {
          return false;
        }
      }
    }
    return true;
  }

  highlightWinLine(winningPieces) {
    this.ctx.save();
    this.ctx.strokeStyle = '#ff0000';
    this.ctx.lineWidth = 3;
    this.ctx.shadowColor = '#ff0000';
    this.ctx.shadowBlur = 10;

    for (const [row, col] of winningPieces) {
      const x = PADDING + col * CELL_SIZE;
      const y = PADDING + row * CELL_SIZE;
      const radius = CELL_SIZE * 0.35;

      this.ctx.beginPath();
      this.ctx.arc(x, y, radius, 0, Math.PI * 2);
      this.ctx.stroke();
    }

    this.ctx.restore();
  }
}

new GobangGame();
