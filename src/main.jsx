
import React, { useState, useRef, useEffect } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";

function App() {
  const [hits, setHits] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [sound, setSound] = useState(true);
  const [mode, setMode] = useState("classic");
  const [combo, setCombo] = useState(0);
  const [best, setBest] = useState(0);
  const [reaction, setReaction] = useState("READY FOR ACTION 😎");
  const [effects, setEffects] = useState([]);
  const [history, setHistory] = useState([]);
  const [flash, setFlash] = useState(false);

  const audio = useRef(null);
  const timers = useRef([]);
  const playingRef = useRef(false);
  const lastHit = useRef(0);
  const comboRef = useRef(0);
  const modeRef = useRef(mode);
  const soundRef = useRef(sound);
  const bonkRef = useRef(null);

  modeRef.current = mode;
  soundRef.current = sound;

  const modes = {
    classic: { label: "CLASSIC", duration: 1000, impact: 390 },
    turbo: { label: "TURBO", duration: 580, impact: 220 },
    chaos: { label: "CHAOS", duration: 800, impact: 310 },
  };

  const reactions = [
    "AREY BHAI! 😭",
    "YE KYA THA?! 😵",
    "BAMBOO ATTACK! 💥",
    "SYSTEM HANG! 🤯",
    "OOO TERI! 😂",
    "CRITICAL HIT! ⚡",
    "MISSION COMPLETE! 🎋",
  ];

  function schedule(callback, delay) {
    const id = setTimeout(callback, delay);
    timers.current.push(id);
  }

  function bonkSound() {
    try {
      const AudioContext =
        window.AudioContext || window.webkitAudioContext;

      if (!AudioContext) return;

      if (!audio.current) audio.current = new AudioContext();

      const ctx = audio.current;
      ctx.resume();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(320, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(
        65,
        ctx.currentTime + 0.22
      );

      gain.gain.setValueAtTime(0.32, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(
        0.001,
        ctx.currentTime + 0.25
      );

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.26);
    } catch (error) {
      console.log("Sound unavailable", error);
    }
  }

  function bonk() {
    if (playingRef.current) return;

    playingRef.current = true;
    setPlaying(true);
    setFlash(false);
    setEffects([]);

    const config = modes[modeRef.current];

    schedule(() => {
      const now = Date.now();
      const nextCombo =
        now - lastHit.current < 2200
          ? comboRef.current + 1
          : 1;

      lastHit.current = now;
      comboRef.current = nextCombo;

      setCombo(nextCombo);
      setBest((previous) => Math.max(previous, nextCombo));
      setHits((previous) => previous + 1);

      const message =
        reactions[Math.floor(Math.random() * reactions.length)];

      setReaction(message);
      setFlash(true);

      const particles = Array.from({ length: 15 }, (_, i) => ({
        id: i,
        angle: (i * 360) / 15,
        distance: 45 + Math.random() * 95,
        emoji: ["⭐", "💥", "✨", "⚡", "🔥"][i % 5],
      }));

      setEffects(particles);

      setHistory((previous) =>
        [
          {
            id: now,
            text: message,
            mode: modeRef.current.toUpperCase(),
          },
          ...previous,
        ].slice(0, 4)
      );

      if (soundRef.current) bonkSound();

      schedule(() => setFlash(false), 170);
    }, config.impact);

    schedule(() => {
      playingRef.current = false;
      setPlaying(false);
      setEffects([]);
    }, config.duration);
  }

  bonkRef.current = bonk;

  useEffect(() => {
    function handleKey(event) {
      if (
        event.code === "Space" &&
        !event.repeat &&
        !["INPUT", "TEXTAREA", "BUTTON"].includes(
          document.activeElement?.tagName
        )
      ) {
        event.preventDefault();
        bonkRef.current?.();
      }
    }

    window.addEventListener("keydown", handleKey);

    return () => {
      window.removeEventListener("keydown", handleKey);
      timers.current.forEach(clearTimeout);
      audio.current?.close();
    };
  }, []);

  function resetGame() {
    if (playingRef.current) return;

    setHits(0);
    setCombo(0);
    setBest(0);
    setHistory([]);
    setReaction("READY FOR ACTION 😎");
    comboRef.current = 0;
    lastHit.current = 0;
  }

  const rank =
    hits >= 100
      ? "BAMBOO GOD 👑"
      : hits >= 50
      ? "BONK MASTER 🔥"
      : hits >= 20
      ? "PRO BONKER ⚡"
      : hits >= 5
      ? "RISING STAR 🌟"
      : "ROOKIE 🌱";

  return (
    <main className={`page mode-${mode}`}>
      <div className="grid-bg" />
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />

      <div className="shell">
        <header className="topbar">
          <div className="brand">
            <div className="brand-icon">🎋</div>
            <div>
              <strong>BAMBOO LABS</strong>
              <small>INTERACTIVE MEME EXPERIENCE</small>
            </div>
          </div>

          <div className="top-status">
            <span className="status-dot" />
            SYSTEM ONLINE
          </div>
        </header>

        <div className="hero">
          <div className="eyebrow">
            ⚡ THE INTERNET'S MOST RIDICULOUS ARCADE
          </div>

          <h1>
            BAMBOO <span>BONK!</span>
          </h1>

          <p>
            One button. One bamboo. Infinite cartoon chaos.
            <br />
            Press the button and let the madness begin.
          </p>
        </div>

        <div className="dashboard">
          <div className="game-column">
            <div className="arena-heading">
              <div>
                <span className="section-kicker">THE PLAYGROUND</span>
                <h2>LIVE BONK ARENA</h2>
              </div>
              <span className="arena-badge">
                <i /> LIVE
              </span>
            </div>

            <section
              className={`stage ${playing ? "playing" : ""} ${
                flash ? "impact-flash" : ""
              }`}
            >
              <div className="stage-overlay" />

              <div className="stage-top">
                <span>🎮 ARCADE MODE</span>
                <span>ROUND #{hits + 1}</span>
              </div>

              <div className="sun" />
              <div className="cloud cloud-one" />
              <div className="cloud cloud-two" />

              <div className="mountain mountain-one" />
              <div className="mountain mountain-two" />

              <div className="ground" />

              <div className="action">
                <div className="person">
                <div className="name-tag">Viiishaaal kutta 😂</div>

                  <div className="person-body">
                    <div className="hair" />

                    <div className="head">
                      <div className="eyes">
                        <span />
                        <span />
                      </div>
                      <div className="mouth" />
                    </div>

                    <div className="neck" />

                    <div className="torso">
                      <span className="shirtmark">
                        {playing ? "😵" : "😎"}
                      </span>
                    </div>

                    <div className="arm left" />
                    <div className="arm right" />

                    <div className="leg left" />
                    <div className="leg right" />

                    <div className="shoe left" />
                    <div className="shoe right" />
                  </div>
                </div>

                <div className="bamboo">
                  <div className="stick">
                    <i />
                    <i />
                    <i />
                    <i />
                    <i />
                  </div>
                </div>

                <div className="impact">
                  <div className="impact-burst">💥</div>
                  <strong>BONK!</strong>
                </div>

                {effects.map((particle) => (
                  <div
                    key={particle.id}
                    className="particle"
                    style={{
                      "--angle": `${particle.angle}deg`,
                      "--distance": `${particle.distance}px`,
                    }}
                  >
                    {particle.emoji}
                  </div>
                ))}

                <div className="reaction-bubble">{reaction}</div>
              </div>

              <div className="stage-bottom">
                <span>🟢 PHYSICS ENGINE ACTIVE</span>
                <span>100% CARTOON · 0% INJURIES</span>
              </div>
            </section>

            <div className="mode-section">
              <div className="mode-title">
                <span>SELECT GAME MODE</span>
                <span>3 MODES AVAILABLE</span>
              </div>

              <div className="mode-options">
                {[
                  ["classic", "🎋", "CLASSIC", "Original bonk"],
                  ["turbo", "⚡", "TURBO", "Faster action"],
                  ["chaos", "🔥", "CHAOS", "Wild effects"],
                ].map(([value, emoji, label, description]) => (
                  <button
                    key={value}
                    className={`mode-card ${
                      mode === value ? "active" : ""
                    }`}
                    onClick={() => setMode(value)}
                    disabled={playing}
                  >
                    <span className="mode-emoji">{emoji}</span>
                    <span>
                      <strong>{label}</strong>
                      <small>{description}</small>
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="controls">
              <button
                className="bonk-btn"
                onClick={bonk}
                disabled={playing}
              >
                <span className="btn-icon">
                  {playing ? "💥" : "🎋"}
                </span>
                <span>
                  {playing ? "BONKING..." : "BAMBOO MAARO!"}
                </span>
                <span className="btn-arrow">→</span>
              </button>

              <button
                className="sound-btn"
                onClick={() => setSound((s) => !s)}
                title="Toggle sound"
              >
                {sound ? "🔊" : "🔇"}
              </button>
            </div>

            <div className="keyboard-hint">
              <span>⌨️ PRESS SPACE TO BONK</span>
              <span>•</span>
              <span>KEEP CLICKING TO BUILD YOUR COMBO</span>
            </div>
          </div>

          <aside className="sidebar">
            <div className="sidebar-header">
              <span>PLAYER DASHBOARD</span>
              <span className="sidebar-live">● LIVE</span>
            </div>

            <div className="score-card">
              <span>TOTAL BONKS</span>
              <div className="score-number">{hits}</div>
              <small>Lifetime bamboo deliveries</small>
              <div className="score-decoration">🎋</div>
            </div>

            <div className="mini-stats">
              <div>
                <span>COMBO</span>
                <strong>×{combo}</strong>
              </div>

              <div>
                <span>BEST STREAK</span>
                <strong>{best}</strong>
              </div>
            </div>

            <div className="rank-card">
              <div className="rank-heading">
                <span>CURRENT RANK</span>
                <span>🏆</span>
              </div>
              <strong>{rank}</strong>
              <div className="rank-progress">
                <div
                  style={{
                    width: `${
                      hits >= 100
                        ? 100
                        : hits >= 50
                        ? ((hits - 50) / 50) * 100
                        : hits >= 20
                        ? ((hits - 20) / 30) * 100
                        : hits >= 5
                        ? ((hits - 5) / 15) * 100
                        : (hits / 5) * 100
                    }%`,
                  }}
                />
              </div>
              <small>Keep bonking to level up!</small>
            </div>

            <div className="activity-card">
              <div className="activity-heading">
                <span>RECENT ACTIVITY</span>
                <span>📡</span>
              </div>

              {history.length === 0 ? (
                <div className="empty-activity">
                  <div>🎯</div>
                  <p>No bonks yet</p>
                  <small>Your legendary journey starts here.</small>
                </div>
              ) : (
                <div className="activity-list">
                  {history.map((item) => (
                    <div className="activity-item" key={item.id}>
                      <span>💥</span>
                      <div>
                        <strong>{item.text}</strong>
                        <small>{item.mode} HIT</small>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              className="reset-btn"
              onClick={resetGame}
              disabled={playing}
            >
              ↻ RESET GAME
            </button>
          </aside>
        </div>

        <footer className="footer">
          <span>© BAMBOO LABS · BUILT FOR LAUGHS 😂</span>
          <span>POWERED BY REACT + CARTOON PHYSICS</span>
        </footer>
      </div>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
