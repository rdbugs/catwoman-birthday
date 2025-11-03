// src/App.js
import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import "./App.css";

/*  
  Modern Catwoman Birthday interactive experience
  - Personalized with WhatsApp send feature (consent-based)
*/

const QUESTIONS = [
  {
    id: 1,
    text: "If today had a mood, would it be...",
    options: ["Sunrise Drive", "Moonlight Walk", "Surprise Me"]
  },
  {
    id: 2,
    text: "If I told you I planned something secret today, would you...",
    options: ["Say ‘Tell me!’", "Guess trouble (fun)", "Stay curious"]
  },
  {
    id: 3,
    text: "If I could give you one forever gift, would you choose...",
    options: ["Laughter always", "Peace in your heart", "My surprises"]
  },
  {
    id: 4,
    text: "What blue feels best to you?",
    options: ["Blue", "Sky Blue", "Midnight Blue"]
  }
];

/* motion variants */
const cardVariants = {
  hidden: { opacity: 0, scale: 0.98, filter: "blur(6px)" },
  visible: {
    opacity: 1,
    scale: 1,
    filter: "blur(0px)",
    transition: { duration: 0.6, ease: "easeOut" }
  },
  exit: { opacity: 0, scale: 0.98, transition: { duration: 0.4 } }
};

export default function App() {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [finished, setFinished] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [autoplayAllowed, setAutoplayAllowed] = useState(true);
  const audioRef = useRef(null);
  const audioCtxRef = useRef(null);

  useEffect(() => {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) {
      audioCtxRef.current = new AudioContext();
      const unlock = () => {
        if (audioCtxRef.current && audioCtxRef.current.state === "suspended") {
          audioCtxRef.current.resume();
        }
        window.removeEventListener("touchstart", unlock);
      };
      window.addEventListener("touchstart", unlock, { once: true });
    }
    attemptAutoplay();
    return () => {
      if (audioCtxRef.current) {
        try { audioCtxRef.current.close(); } catch (e) {}
      }
    };
  }, []);

  async function attemptAutoplay() {
    const el = audioRef.current;
    if (!el) {
      setAutoplayAllowed(false);
      return;
    }
    try {
      el.volume = 0.5;
      await el.play();
      setMusicPlaying(true);
      setAutoplayAllowed(true);
    } catch (err) {
      setAutoplayAllowed(false);
      setMusicPlaying(false);
    }
  }

  function playClickTone() {
    const ctx = audioCtxRef.current;
    if (!ctx) return;
    const now = ctx.currentTime;
    const g = ctx.createGain();
    g.gain.value = 0;
    g.connect(ctx.destination);

    const freqs = [880, 660, 1040];
    freqs.forEach((f, i) => {
      const o = ctx.createOscillator();
      o.type = "sine";
      o.frequency.setValueAtTime(f, now + i * 0.01);
      o.connect(g);
      o.start(now + i * 0.01);
      o.stop(now + 0.12 + i * 0.01);
    });
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.06, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
  }

  function handleOption(opt) {
    playClickTone();
    const next = [...answers, opt];
    setAnswers(next);
    setTimeout(() => {
      if (index < QUESTIONS.length - 1) setIndex(i => i + 1);
      else setFinished(true);
    }, 250);
  }

  function reset() {
    setIndex(0);
    setAnswers([]);
    setFinished(false);
    setMusicPlaying(false);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setTimeout(attemptAutoplay, 200);
  }

  function toggleMusic() {
    const el = audioRef.current;
    if (!el) return;
    if (musicPlaying) {
      el.pause();
      setMusicPlaying(false);
    } else {
      const p = el.play();
      if (p && p.catch) p.catch(() => setAutoplayAllowed(false));
      setMusicPlaying(true);
    }
  }

  return (
    <div style={styles.page}>
      <video
        autoPlay
        muted
        loop
        playsInline
        style={styles.bgVideo}
        src={process.env.PUBLIC_URL + "/bg-video.mp4"}
      />
      <div style={styles.overlay} />
      <audio ref={audioRef} src={process.env.PUBLIC_URL + "/bg-music.mp3"} loop preload="auto" />
      {!autoplayAllowed && !musicPlaying && (
        <div
          style={styles.autoplayPrompt}
          onClick={() => {
            audioRef.current && audioRef.current
              .play()
              .then(() => {
                setMusicPlaying(true);
                setAutoplayAllowed(true);
              })
              .catch(() => setAutoplayAllowed(false));
          }}
        >
          ▶ Play music
        </div>
      )}

      <div style={styles.container}>
        <motion.div className="glass-card" initial="hidden" animate="visible" exit="exit" variants={cardVariants} style={styles.card}>
          <div style={styles.header}>
            <div>
              <h1 style={styles.title}>For Catwoman 💙</h1>
              <p style={styles.subtitle}>A curious little journey — pick what feels right.</p>
            </div>

            <div style={styles.controls}>
              <button onClick={toggleMusic} style={styles.iconBtn}>{musicPlaying ? "⏸" : "▶"}</button>
              <button onClick={reset} style={styles.resetBtn}>Reset</button>
            </div>
          </div>

          <div style={{ marginTop: 20 }}>
            {!finished ? (
              <AnimatePresence exitBeforeEnter>
                <motion.div key={QUESTIONS[index].id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                  <h2 style={styles.question}>{QUESTIONS[index].text}</h2>
                  <div style={{ marginTop: 14 }}>
                    {QUESTIONS[index].options.map((o, i) => (
                      <motion.button key={i} onClick={() => handleOption(o)} whileTap={{ scale: 0.98 }} style={styles.option}>
                        <div style={styles.optionInner}>
                          <div style={styles.badge}>{String.fromCharCode(65 + i)}</div>
                          <div style={{ flex: 1 }}>
                            <div style={styles.optTitle}>{o}</div>
                            <div style={styles.optHint}>Tap to choose</div>
                          </div>
                          <div style={styles.chev}>›</div>
                        </div>
                      </motion.button>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
            ) : (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <FinalReveal answers={answers} />
              </motion.div>
            )}
          </div>
        </motion.div>

        <div style={{ marginTop: 18, color: "#9fd0ff", fontSize: 12 }}>
          Made with warmth — Open when you want to smile.
        </div>
      </div>
    </div>
  );
}

/* -------------------- FINAL REVEAL -------------------- */
function FinalReveal({ answers }) {
  const lines = [
    "A gentle trail of choices, leading to one truth:",
    "Sweetheart, today is yours.",
    "You are seen. You are celebrated. You are loved.",
    "Happy Birthday, Catwoman 💙"
  ];

  function sendViaWhatsApp() {
    const healNumber = "923247788098"; // <-- REPLACE with your number
    const message =
      `Hi Raheal — it’s Catwoman! 💙\n` +
      `Here are my choices from your birthday quiz:\n\n` +
      answers.map((a, i) => `${i + 1}. ${a}`).join("\n") +
      `\n\nI’m sending this because I want you to remember this moment. 🙂`;
    const url = `https://wa.me/${healNumber}?text=${encodeURIComponent(message)}`;
    if (window.confirm("Send your answers to Heal via WhatsApp?")) {
      window.open(url, "_blank");
    }
  }

  return (
    <div>
      <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }}>
        <div style={styles.finalBox}>
          <h3 style={{ margin: 0, color: "#eaf9ff" }}>{lines[0]}</h3>
          <div style={{ marginTop: 12, background: "rgba(3,18,40,0.45)", padding: 14, borderRadius: 10 }}>
            <p style={{ margin: 0, color: "#dff7ff", fontSize: 18 }}>{lines[1]}</p>
            <p style={{ marginTop: 8, color: "#cdeefc" }}>{lines[2]}</p>
          </div>

          <div style={{ marginTop: 18, textAlign: "center" }}>
            <div style={{ fontSize: 28, fontWeight: 700, color: "#bfe9ff" }}>{lines[3]}</div>
            <div style={{ marginTop: 8, color: "#9fd0ff" }}>P.S. Keep your phone close — little surprises later.</div>

            {/* WhatsApp Send Section */}
            <div style={{ marginTop: 18 }}>
              <p style={{ color: "#9fd0ff", fontSize: 13, marginBottom: 8 }}>
                Want me to remember this moment with answers?  💫
              </p>
              <button onClick={sendViaWhatsApp} style={styles.actionBtn}>
                Yes — Send to Raheal 💙
              </button>
              <p style={{ fontSize: 11, color: "#bfe9ff", marginTop: 8 }}>
                (remembering the moments)
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

/* --- Styles --- */
const styles = {
  page: { minHeight: "100vh", overflow: "hidden", position: "relative", fontFamily: "Inter, system-ui", background: "#031028" },
  bgVideo: { position: "fixed", inset: 0, width: "100%", height: "100%", objectFit: "cover", zIndex: 0, filter: "brightness(0.6) contrast(0.95)" },
  overlay: { position: "fixed", inset: 0, background: "linear-gradient(180deg, rgba(2,6,23,0.35), rgba(2,6,23,0.6))", zIndex: 1 },
  container: { position: "relative", zIndex: 2, display: "flex", justifyContent: "center", padding: "40px 20px" },
  card: { width: "100%", maxWidth: 720, borderRadius: 18, padding: 20, background: "rgba(255,255,255,0.03)", boxShadow: "0 10px 30px rgba(2,6,23,0.6)", backdropFilter: "blur(8px)", border: "1px solid rgba(255,255,255,0.04)" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  title: { margin: 0, fontSize: 22, color: "#e8f9ff" },
  subtitle: { margin: 0, color: "#a9d6ff", fontSize: 13 },
  controls: { display: "flex", gap: 10 },
  iconBtn: { background: "rgba(11,78,139,0.85)", color: "white", border: "none", padding: "8px 10px", borderRadius: 8 },
  resetBtn: { background: "transparent", border: "1px solid rgba(159,208,255,0.15)", color: "#9fd0ff", padding: "6px 8px", borderRadius: 8 },
  question: { color: "#dff4ff", fontSize: 18, margin: 0 },
  option: { width: "100%", marginTop: 10, padding: 12, background: "rgba(255,255,255,0.02)", borderRadius: 12, border: "1px solid rgba(255,255,255,0.04)", cursor: "pointer", textAlign: "left" },
  optionInner: { display: "flex", alignItems: "center", gap: 12 },
  badge: { width: 44, height: 44, borderRadius: 12, background: "linear-gradient(180deg,#1e3a8a,#16477b)", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontWeight: 700 },
  optTitle: { fontSize: 15, color: "#eaf6ff", fontWeight: 600 },
  optHint: { fontSize: 12, color: "#9fd0ff", marginTop: 4 },
  chev: { color: "#8fdbff", fontSize: 18 },
  autoplayPrompt: { position: "fixed", right: 16, bottom: 90, background: "#063a66", color: "white", padding: "10px 14px", borderRadius: 12, zIndex: 30, cursor: "pointer" },
  finalBox: { padding: 12, borderRadius: 12 },
  actionBtn: { background: "#1f6fb2", color: "white", border: "none", padding: "10px 14px", borderRadius: 10, cursor: "pointer" }
};
