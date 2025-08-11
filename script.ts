// TIC TAC TO GAME

// module that takes care about games logic

// ----------------- Players interface-----------------
interface Player {
  name: string;
  marker: string;
  getScore(): number;
}

// ----------------- Players factory-----------------
const Players = function (name: string, marker: string): Player {
  let score = 0;
  return {
    name,
    marker,
    getScore: function () {
      return score;
    },
  };
};

// ----------------- Game logic module IIFE -----------------
const gameLogic = (function () {
  // init two players
  const player1 = Players("player1", "X");
  const player2 = Players("player2", "O");
  let gameContinue = false;
  // define actual player
  let actualPlayer: Player;

  // init plain board array
  let board = [
    ["", "", ""],
    ["", "", ""],
    ["", "", ""],
  ];
  function resetBoard() {
    board = [
      ["", "", ""],
      ["", "", ""],
      ["", "", ""],
    ];
  }
  function pickFirstPlayer() {
    const firstPlayer = Math.random() < 0.5 ? player1 : player2;
    actualPlayer = firstPlayer;
  }
  function getActualPlayer() {
    return actualPlayer;
  }
  function changePlayer() {
    if (actualPlayer == player1) {
      actualPlayer = player2;
    } else {
      actualPlayer = player1;
    }
  }
  function getindex(a, b) {
    return board[a][b];
  }
  function checkWin() {
    for (let i = 0; i < 3; i++) {
      // check rows
      if (board[i].every((element) => element == actualPlayer.marker)) {
        return { win: true, type: "row", index: i, actualPlayer };
      }
      // check collums
      if ([board[0][i], board[1][i], board[2][i]].every((element) => element == actualPlayer.marker)) {
        console.log(board[0][i] && board[1][i] && board[2][i]);
        return { win: true, type: "coll", index: i, actualPlayer };
      }
    }
    // check diagonal
    if ([board[0][0], board[1][1], board[2][2]].every((element) => element == actualPlayer.marker)) {
      return { win: true, type: "diagonal", index: 0, actualPlayer };
    }
    // check antidiagonal
    if ([board[2][0], board[1][1], board[0][2]].every((element) => element == actualPlayer.marker)) {
      return { win: true, type: "antidiagonal", index: 0, actualPlayer };
    }
    // check for tie
    if (board.flat().every((cell) => cell !== "")) {
      return { win: true, type: "tie", index: 0, actualPlayer };
    }
    // if no win found
    return { win: false, type: "", index: 0, actualPlayer: null };
  }
  // check if field is filled
  function checkField(row: number, coll: number) {
    if (board[row][coll] !== "") {
      return false; // field is already filled
    } else {
      return true;
    }
  }

  function makeMove(row: number, col: number) {
    board[row][col] = actualPlayer.marker;
    const result = checkWin();
    changePlayer();
    return result;
  }

  function getBoard() {
    return makeBoardCopy();
  }
  function makeBoardCopy() {
    return board.map((row) => [...row]); // return a copy of the board
  }
  function showBoard() {
    console.log(makeBoardCopy());
  }

  return {
    makeMove,
    getBoard,
    showBoard,
    checkWin,
    checkField,
    getActualPlayer,
    makeActualPlayer: changePlayer,
    pickFirstPlayer,
    changePlayer,
    getindex,
    resetBoard,
    gameContinue,
  };
})();

// ----------------- Game UI module IIFE -----------------
const gameUI = (function (game) {
  const player1 = document.querySelector("#player1") as HTMLElement;
  const player2 = document.querySelector("#player2") as HTMLElement;

  function updatePlayers() {
    const actualPlayer = game.getActualPlayer();
    if (actualPlayer.name === "player1") {
      player1.classList.add("active");
      player2.classList.remove("active");
    } else {
      player2.classList.add("active");
      player1.classList.remove("active");
    }
  }

  function initUI() {
    game.gameContinue = true;
    const resetGame = document.querySelector("#resetGame") as HTMLButtonElement;
    resetGame.addEventListener("click", () => {
      gameLogic.resetBoard();
      gameLogic.pickFirstPlayer();
      gameUI.updatePlayers();
      game.gameContinue = true;
      document.querySelectorAll<HTMLButtonElement>(".board-cell").forEach((cell) => {
        cell.textContent = "";
        cell.classList.remove("win");
      });
    });

    const boardContainer = document.querySelector(".board-container") as HTMLElement;
    boardContainer.addEventListener("click", (event) => {
      const target = event.target as Element;

      if (target && target.classList.contains("board-cell")) {
        const row = Number(target.getAttribute("data-row"));
        const col = Number(target.getAttribute("data-coll"));
        console.log(`Cell clicked: (${row}, ${col})`);

        // check if filed is already fill with marker
        if (game.checkField(row, col) === true && game.gameContinue) {
          target.textContent = game.getActualPlayer().marker;
          const result = game.makeMove(row, col);
          updatePlayers();
          // console.log(game.getActualPlayer().name);
          if (result.win) {
            game.gameContinue = false;
            if (result.type === "tie") {
              console.log("It's a tie!");
            } else if (result.type === "row") {
              for (let i = 0; i < 3; i++) {
                const cell = document.querySelector(
                  `.board-cell[data-row="${result.index}"][data-coll="${i}"]`
                ) as HTMLElement;
                cell.classList.add("win");
              }
            } else if (result.type === "coll") {
              for (let i = 0; i < 3; i++) {
                const cell = document.querySelector(
                  `.board-cell[data-row="${i}"][data-coll="${result.index}"]`
                ) as HTMLElement;
                cell.classList.add("win");
              }
            } else if (result.type === "diagonal") {
              for (let i = 0; i < 3; i++) {
                const cell = document.querySelector(`.board-cell[data-row="${i}"][data-coll="${i}"]`) as HTMLElement;
                cell.classList.add("win");
              }
            } else if (result.type === "antidiagonal") {
              for (let i = 0; i < 3; i++) {
                const cell = document.querySelector(`.board-cell[data-row="${i}"][data-coll="${2 - i}"]`) as HTMLElement;
                cell.classList.add("win");
              }
            }
          }
        }
      }
    });
  }
  return {
    initUI,
    updatePlayers,
  };
})(gameLogic);

gameLogic.pickFirstPlayer();
gameUI.initUI();
gameUI.updatePlayers();
