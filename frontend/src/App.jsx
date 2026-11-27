import { useState, useEffect } from "react";
import "./App.css";

const API = "http://127.0.0.1:8000/api";

export default function App() {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [winner, setWinner] = useState(null);
  const [line, setLine] = useState([]);
  const [busy, setBusy] = useState(false);
  const [scores, setScores] = useState({ X: 0, O: 0, draw: 0 });

  const loadScores = async () => {
    const res = await fetch(`${API}/scores`);
    setScores(await res.json());
  };

  useEffect(() => {
    loadScores();
  }, []);

  const finishGame = async (result, newLine) => {
    setWinner(result);
    setLine(newLine);
    await fetch(`${API}/scores/${result}`, { method: "POST" });
    loadScores();
  };

  const handleClick = async (i) => {
    if (board[i] || winner || busy) return;

    // 1. Player move (X)
    const next = [...board];
    next[i] = "X";
    setBoard(next);

    // 2. Check if the player won or drew
    const checkRes = await fetch(`${API}/check`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ board: next }),
    });
    const check = await checkRes.json();
    if (check.winner) {
      finishGame(check.winner, check.line);
      return;
    }

    // 3. Computer move (O)
    setBusy(true);
    const compRes = await fetch(`${API}/computer-move`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ board: next }),
    });
    const comp = await compRes.json();
    setBoard(comp.board);
    setBusy(false);
    if (comp.winner) finishGame(comp.winner, comp.line);
  };

  const restart = () => {
    setBoard(Array(9).fill(null));
    setWinner(null);
    setLine([]);
  };

  const resetScores = async () => {
    await fetch(`${API}/scores/reset/all`, { method: "POST" });
    loadScores();
  };

  const status = winner
    ? winner === "draw"
      ? "It's a draw!"
      : `${winner} wins!`
    : busy
    ? "Computer is thinking..."
    : "Your turn (X)";

  return (
    <div className="app">
      <h1>Tic-Tac-Toe</h1>
      <p className="status">{status}</p>

      <div className="board">
        {board.map((cell, i) => (
          <button
            key={i}
            className={`square ${line.includes(i) ? "win" : ""}`}
            onClick={() => handleClick(i)}
          >
                        {cell && <span className={`piece ${cell}`} />}
          </button>
        ))}
      </div>

      <div className="scores">
        <span>You (X): {scores.X}</span>
        <span>Draws: {scores.draw}</span>
        <span>Computer (O): {scores.O}</span>
      </div>

      <div className="buttons">
        <button onClick={restart}>New Game</button>
        <button onClick={resetScores}>Reset Scores</button>
      </div>
    </div>
  );
}