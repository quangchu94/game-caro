const BOARD_SIZE = 20;
const WIN_LENGTH = 5;
const HUMAN = "human";
const COMPUTER = "computer";
const THINK_DELAY = 260;

const boardElement = document.getElementById("board");
const statusText = document.getElementById("statusText");
const scoreText = document.getElementById("scoreText");
const restartButton = document.getElementById("restartButton");

const directions = [
  [0, 1],
  [1, 0],
  [1, 1],
  [1, -1],
];

let board = [];
let cells = [];
let currentTurn = COMPUTER;
let firstPlayer = COMPUTER;
let nextFirstPlayer = COMPUTER;
let gameOver = false;
let lastMove = null;
let moveCount = 0;
let scores = {
  human: 0,
  computer: 0,
};

function createBoard() {
  boardElement.innerHTML = "";
  cells = [];

  for (let row = 0; row < BOARD_SIZE; row += 1) {
    const cellRow = [];

    for (let col = 0; col < BOARD_SIZE; col += 1) {
      const cell = document.createElement("button");
      cell.type = "button";
      cell.className = "cell";
      cell.dataset.row = row;
      cell.dataset.col = col;
      cell.setAttribute("role", "gridcell");
      cell.setAttribute("aria-label", `Hàng ${row + 1}, cột ${col + 1}`);
      cell.addEventListener("click", handleCellClick);
      boardElement.appendChild(cell);
      cellRow.push(cell);
    }

    cells.push(cellRow);
  }
}

function startGame() {
  board = Array.from({ length: BOARD_SIZE }, () => Array(BOARD_SIZE).fill(""));
  firstPlayer = nextFirstPlayer;
  currentTurn = firstPlayer;
  gameOver = false;
  lastMove = null;
  moveCount = 0;
  boardElement.classList.remove("locked");

  for (let row = 0; row < BOARD_SIZE; row += 1) {
    for (let col = 0; col < BOARD_SIZE; col += 1) {
      const cell = cells[row][col];
      cell.textContent = "";
      cell.disabled = false;
      cell.className = "cell";
      cell.setAttribute("aria-label", `Hàng ${row + 1}, cột ${col + 1}`);
    }
  }

  updateScoreText();
  updateStatus();

  if (currentTurn === COMPUTER) {
    lockHumanInput(true);
    window.setTimeout(playComputerTurn, THINK_DELAY);
  }
}

function getMarkFor(player) {
  return player === firstPlayer ? "X" : "O";
}

function updateScoreText() {
  scoreText.textContent = `Bạn ${scores.human} - Máy ${scores.computer} | Bạn đi ${getMarkFor(HUMAN)} - Máy đi ${getMarkFor(COMPUTER)}`;
}

function updateStatus(message) {
  if (message) {
    statusText.textContent = message;
    return;
  }

  statusText.textContent = currentTurn === HUMAN ? "Lượt của bạn" : "Máy đang nghĩ...";
}

function handleCellClick(event) {
  if (gameOver || currentTurn !== HUMAN) {
    return;
  }

  const row = Number(event.currentTarget.dataset.row);
  const col = Number(event.currentTarget.dataset.col);

  if (!isEmpty(row, col)) {
    return;
  }

  placeMove(row, col, HUMAN);
}

function placeMove(row, col, player) {
  const mark = getMarkFor(player);
  board[row][col] = mark;
  moveCount += 1;
  renderMove(row, col, mark);

  const result = findWin(row, col, mark);
  if (result) {
    finishGame(player, result);
    return;
  }

  if (moveCount === BOARD_SIZE * BOARD_SIZE) {
    finishDraw();
    return;
  }

  currentTurn = player === HUMAN ? COMPUTER : HUMAN;
  updateStatus();

  if (currentTurn === COMPUTER) {
    lockHumanInput(true);
    window.setTimeout(playComputerTurn, THINK_DELAY);
  } else {
    lockHumanInput(false);
  }
}

function renderMove(row, col, mark) {
  if (lastMove) {
    cells[lastMove.row][lastMove.col].classList.remove("last-move");
  }

  const cell = cells[row][col];
  cell.textContent = mark;
  cell.disabled = true;
  cell.classList.add(mark === "X" ? "mark-x" : "mark-o", "last-move");
  cell.setAttribute("aria-label", `Hàng ${row + 1}, cột ${col + 1}, ${mark}`);
  lastMove = { row, col };
}

function playComputerTurn() {
  if (gameOver || currentTurn !== COMPUTER) {
    return;
  }

  const move = chooseComputerMove();
  placeMove(move.row, move.col, COMPUTER);
}

function chooseComputerMove() {
  if (moveCount === 0) {
    const center = Math.floor(BOARD_SIZE / 2);
    return { row: center, col: center };
  }

  const computerMark = getMarkFor(COMPUTER);
  const humanMark = getMarkFor(HUMAN);
  const candidates = getCandidateMoves();
  let bestScore = -Infinity;
  let bestMoves = [];

  for (const move of candidates) {
    const attack = scoreMove(move.row, move.col, computerMark);
    const defense = scoreMove(move.row, move.col, humanMark);
    const centerBias = getCenterBias(move.row, move.col);
    const score = attack * 1.12 + defense + centerBias;

    if (score > bestScore) {
      bestScore = score;
      bestMoves = [move];
    } else if (score === bestScore) {
      bestMoves.push(move);
    }
  }

  return bestMoves[Math.floor(Math.random() * bestMoves.length)];
}

function getCandidateMoves() {
  const candidates = new Map();

  for (let row = 0; row < BOARD_SIZE; row += 1) {
    for (let col = 0; col < BOARD_SIZE; col += 1) {
      if (!board[row][col]) {
        continue;
      }

      for (let dr = -2; dr <= 2; dr += 1) {
        for (let dc = -2; dc <= 2; dc += 1) {
          if (dr === 0 && dc === 0) {
            continue;
          }

          const nextRow = row + dr;
          const nextCol = col + dc;

          if (isInside(nextRow, nextCol) && isEmpty(nextRow, nextCol)) {
            candidates.set(`${nextRow},${nextCol}`, { row: nextRow, col: nextCol });
          }
        }
      }
    }
  }

  return Array.from(candidates.values());
}

function scoreMove(row, col, mark) {
  let total = 0;

  for (const [dr, dc] of directions) {
    const forward = countLine(row, col, dr, dc, mark);
    const backward = countLine(row, col, -dr, -dc, mark);
    const count = forward.count + backward.count + 1;
    const openEnds = Number(forward.open) + Number(backward.open);
    total += scorePattern(count, openEnds);
  }

  return total;
}

function countLine(row, col, dr, dc, mark) {
  let count = 0;
  let nextRow = row + dr;
  let nextCol = col + dc;

  while (isInside(nextRow, nextCol) && board[nextRow][nextCol] === mark) {
    count += 1;
    nextRow += dr;
    nextCol += dc;
  }

  return {
    count,
    open: isInside(nextRow, nextCol) && board[nextRow][nextCol] === "",
  };
}

function scorePattern(count, openEnds) {
  if (count >= 5) return 1_000_000;
  if (count === 4 && openEnds === 2) return 120_000;
  if (count === 4 && openEnds === 1) return 20_000;
  if (count === 3 && openEnds === 2) return 6_000;
  if (count === 3 && openEnds === 1) return 900;
  if (count === 2 && openEnds === 2) return 260;
  if (count === 2 && openEnds === 1) return 70;
  if (count === 1 && openEnds === 2) return 18;
  return 2;
}

function getCenterBias(row, col) {
  const center = (BOARD_SIZE - 1) / 2;
  const distance = Math.abs(row - center) + Math.abs(col - center);
  return Math.max(0, 18 - distance);
}

function findWin(row, col, mark) {
  for (const [dr, dc] of directions) {
    const line = [{ row, col }];

    collectLine(line, row, col, dr, dc, mark);
    collectLine(line, row, col, -dr, -dc, mark);

    if (line.length >= WIN_LENGTH) {
      return line;
    }
  }

  return null;
}

function collectLine(line, row, col, dr, dc, mark) {
  let nextRow = row + dr;
  let nextCol = col + dc;

  while (isInside(nextRow, nextCol) && board[nextRow][nextCol] === mark) {
    line.push({ row: nextRow, col: nextCol });
    nextRow += dr;
    nextCol += dc;
  }
}

function finishGame(winner, winningLine) {
  gameOver = true;
  scores[winner] += 1;
  nextFirstPlayer = winner === HUMAN ? COMPUTER : HUMAN;
  boardElement.classList.add("locked");
  lockHumanInput(true);

  for (const position of winningLine) {
    cells[position.row][position.col].classList.add("winning-cell");
  }

  updateScoreText();
  updateStatus(winner === HUMAN ? "Bạn thắng! Ván sau máy đi trước." : "Bạn thua! Ván sau bạn đi trước.");
}

function finishDraw() {
  gameOver = true;
  nextFirstPlayer = firstPlayer;
  boardElement.classList.add("locked");
  lockHumanInput(true);
  updateStatus("Hòa!");
}

function lockHumanInput(locked) {
  for (let row = 0; row < BOARD_SIZE; row += 1) {
    for (let col = 0; col < BOARD_SIZE; col += 1) {
      if (board[row][col]) {
        cells[row][col].disabled = true;
      } else {
        cells[row][col].disabled = locked || gameOver;
      }
    }
  }
}

function isInside(row, col) {
  return row >= 0 && row < BOARD_SIZE && col >= 0 && col < BOARD_SIZE;
}

function isEmpty(row, col) {
  return board[row][col] === "";
}

restartButton.addEventListener("click", startGame);

createBoard();
startGame();
