// TIC TAC TO GAME
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
// ----------------- Players factory-----------------
var Players = function (name, marker) {
    var score = 0;
    return {
        name: name,
        marker: marker,
        getScore: function () {
            return score;
        },
    };
};
// ----------------- Game logic module IIFE -----------------
var gameLogic = (function () {
    // init two players
    var player1 = Players("player1", "X");
    var player2 = Players("player2", "O");
    var gameContinue = false;
    // define actual player
    var actualPlayer;
    // init plain board array
    var board = [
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
        var firstPlayer = Math.random() < 0.5 ? player1 : player2;
        actualPlayer = firstPlayer;
    }
    function getActualPlayer() {
        return actualPlayer;
    }
    function changePlayer() {
        if (actualPlayer == player1) {
            actualPlayer = player2;
        }
        else {
            actualPlayer = player1;
        }
    }
    function getindex(a, b) {
        return board[a][b];
    }
    function checkWin() {
        for (var i = 0; i < 3; i++) {
            // check rows
            if (board[i].every(function (element) { return element == actualPlayer.marker; })) {
                return { win: true, type: "row", index: i, actualPlayer: actualPlayer };
            }
            // check collums
            if ([board[0][i], board[1][i], board[2][i]].every(function (element) { return element == actualPlayer.marker; })) {
                console.log(board[0][i] && board[1][i] && board[2][i]);
                return { win: true, type: "coll", index: i, actualPlayer: actualPlayer };
            }
        }
        // check diagonal
        if ([board[0][0], board[1][1], board[2][2]].every(function (element) { return element == actualPlayer.marker; })) {
            return { win: true, type: "diagonal", index: 0, actualPlayer: actualPlayer };
        }
        // check antidiagonal
        if ([board[2][0], board[1][1], board[0][2]].every(function (element) { return element == actualPlayer.marker; })) {
            return { win: true, type: "antidiagonal", index: 0, actualPlayer: actualPlayer };
        }
        // check for tie
        if (board.flat().every(function (cell) { return cell !== ""; })) {
            return { win: true, type: "tie", index: 0, actualPlayer: actualPlayer };
        }
        // if no win found
        return { win: false, type: "", index: 0, actualPlayer: null };
    }
    // check if field is filled
    function checkField(row, coll) {
        if (board[row][coll] !== "") {
            return false; // field is already filled
        }
        else {
            return true;
        }
    }
    function makeMove(row, col) {
        board[row][col] = actualPlayer.marker;
        var result = checkWin();
        changePlayer();
        return result;
    }
    function getBoard() {
        return makeBoardCopy();
    }
    function makeBoardCopy() {
        return board.map(function (row) { return __spreadArray([], row, true); }); // return a copy of the board
    }
    function showBoard() {
        console.log(makeBoardCopy());
    }
    return {
        makeMove: makeMove,
        getBoard: getBoard,
        showBoard: showBoard,
        checkWin: checkWin,
        checkField: checkField,
        getActualPlayer: getActualPlayer,
        makeActualPlayer: changePlayer,
        pickFirstPlayer: pickFirstPlayer,
        changePlayer: changePlayer,
        getindex: getindex,
        resetBoard: resetBoard,
        gameContinue: gameContinue,
    };
})();
// ----------------- Game UI module IIFE -----------------
var gameUI = (function (game) {
    var player1 = document.querySelector("#player1");
    var player2 = document.querySelector("#player2");
    function updatePlayers() {
        var actualPlayer = game.getActualPlayer();
        if (actualPlayer.name === "player1") {
            player1.classList.add("active");
            player2.classList.remove("active");
        }
        else {
            player2.classList.add("active");
            player1.classList.remove("active");
        }
    }
    function initUI() {
        game.gameContinue = true;
        var resetGame = document.querySelector("#resetGame");
        resetGame.addEventListener("click", function () {
            gameLogic.resetBoard();
            gameLogic.pickFirstPlayer();
            gameUI.updatePlayers();
            game.gameContinue = true;
            document.querySelectorAll(".board-cell").forEach(function (cell) {
                cell.textContent = "";
                cell.classList.remove("win");
            });
        });
        var boardContainer = document.querySelector(".board-container");
        boardContainer.addEventListener("click", function (event) {
            var target = event.target;
            if (target && target.classList.contains("board-cell")) {
                var row = Number(target.getAttribute("data-row"));
                var col = Number(target.getAttribute("data-coll"));
                console.log("Cell clicked: (".concat(row, ", ").concat(col, ")"));
                // check if filed is already fill with marker
                if (game.checkField(row, col) === true && game.gameContinue) {
                    target.textContent = game.getActualPlayer().marker;
                    var result = game.makeMove(row, col);
                    updatePlayers();
                    // console.log(game.getActualPlayer().name);
                    if (result.win) {
                        game.gameContinue = false;
                        if (result.type === "tie") {
                            console.log("It's a tie!");
                        }
                        else if (result.type === "row") {
                            for (var i = 0; i < 3; i++) {
                                var cell = document.querySelector(".board-cell[data-row=\"".concat(result.index, "\"][data-coll=\"").concat(i, "\"]"));
                                cell.classList.add("win");
                            }
                        }
                        else if (result.type === "coll") {
                            for (var i = 0; i < 3; i++) {
                                var cell = document.querySelector(".board-cell[data-row=\"".concat(i, "\"][data-coll=\"").concat(result.index, "\"]"));
                                cell.classList.add("win");
                            }
                        }
                        else if (result.type === "diagonal") {
                            for (var i = 0; i < 3; i++) {
                                var cell = document.querySelector(".board-cell[data-row=\"".concat(i, "\"][data-coll=\"").concat(i, "\"]"));
                                cell.classList.add("win");
                            }
                        }
                        else if (result.type === "antidiagonal") {
                            for (var i = 0; i < 3; i++) {
                                var cell = document.querySelector(".board-cell[data-row=\"".concat(i, "\"][data-coll=\"").concat(2 - i, "\"]"));
                                cell.classList.add("win");
                            }
                        }
                    }
                }
            }
        });
    }
    return {
        initUI: initUI,
        updatePlayers: updatePlayers,
    };
})(gameLogic);
gameLogic.pickFirstPlayer();
gameUI.initUI();
gameUI.updatePlayers();
