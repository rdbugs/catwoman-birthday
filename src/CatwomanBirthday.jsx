/*
CatwomanBirthday.jsx
A single-file React component for a mobile-friendly interactive birthday experience.

How to use:
1. Create a React app: npx create-react-app catwoman-birthday
2. Replace src/App.js with this file's content (rename to App.js or import as component)
3. Ensure Tailwind is available if you want exact styling; the component uses Tailwind-style classes but also includes fallback inline styles.
4. Run: npm start
5. To deploy: push to GitHub and connect to Vercel / Netlify.

Notes:
- Uses simple WebAudio for chime feedback so you don't need external files.
- Includes a play/pause background music control (user must press play on mobile).
- Theme: blue, mysterious + playful.
- Personalized strings: 'Catwoman' and 'Sweetheart' already embedded.

*/

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

const QUESTIONS = [
  {
    id: 1,
    text: "If today had a mood, would it be:",
    options: ["Sunrise Drive", "Moonlight Walk", "Surprise Me"]
  },
  {
    id: 2,
    text: "If I told you I planned something secret today, would you:",
    options: ["Say ‘Tell me!’", "Guess trouble (fun)", "Stay curious"]
  },
  {
    id: 3,
    text: "If I could give you one forever gift, would you choose:",
    options: ["Laughter always", "Peace in your heart", "My surprises"]
  },
  {
    id: 4,
    text: "What color does happiness look like to you?",
    options: ["Blue", "Sky Blue", "Midnight Blue"]
  }
];

export default function App() {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [finished, setFinished] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const audioRef = useRef(null);
  const gain = useRef(null);

  useEffect(() => {
    // setup simple oscillator for chime
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    gain.current = ctx.createGain();
    gain.current.gain.value = 0.001;
    gain.current.connect(ctx.destination);
    // store context for chime use
    window._cat_audio_ctx = ctx;
    window._cat_gain = gain.current;
  }, []);

  function playChime() {
    const ctx = window._cat_audio_ctx;
    const g = window._cat_gain;
    if (!ctx || !g) return;
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(880, ctx.currentTime);
    o.connect(g);
    g.gain.cancelScheduledValues(ctx.currentTime);
    g.gain.setValueAtTime(0.004, ctx.currentTime);
    o.start();
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.35);
    o.stop(ctx.currentTime + 0.36);
  }

  function handleOption(opt) {
    playChime();
    const nextAnswers = [...answers, opt];
    setAnswers(nextAnswers);
    if (index < QUESTIONS.length - 1) {
      setIndex(index + 1);
    } else {
      // finish
      setFinished(true);
    }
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
  }

  function toggleMusic() {
    if (!audioRef.current) return;
    if (musicPlaying) {
      audioRef.current.pause();
      setMusicPlaying(false);
    } else {
      audioRef.current.play();
      setMusicPlaying(true);
    }
  }

  // subtle floating background effect
  const bgStyle = {
    background: "linear-gradient(180deg, #0f172a 0%, #03254c 100%)",
    minHeight: "100vh",
    color: "white"
  };

  return (
    <div style={bgStyle} className="p-4 flex flex-col items-center justify-start min-h-screen">
      <audio
        ref={audioRef}
        src="https://cdn.simple-music.com/ambient-lofi.mp3"
        loop
        preload="auto"
      />

      <div className="max-w-xl w-full mt-8">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="rounded-xl p-6"
          style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0.02))', boxShadow: '0 10px 30px rgba(2,6,23,0.6)'}}
        >
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold" style={{letterSpacing:'0.6px'}}>For Catwoman 💙</h1>
              <p className="text-sm text-blue-200 mt-1">A little curiosity game — tap your choices and see where it leads.</p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={toggleMusic} className="px-3 py-1 rounded bg-blue-600/60 text-white text-sm">
                {musicPlaying ? 'Pause' : 'Play'} music
              </button>
              <button onClick={reset} className="px-2 py-1 rounded bg-transparent border border-blue-700 text-blue-200 text-sm">Reset</button>
            </div>
          </div>

          <div className="mt-6">
            {!finished ? (
              <AnimatePresence exitBeforeEnter>
                <motion.div key={QUESTIONS[index].id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                  <h2 className="text-xl font-medium" style={{color:'#cfe8ff'}}>{QUESTIONS[index].text}</h2>

                  <div className="mt-4 grid gap-3">
                    {QUESTIONS[index].options.map((o, i) => (
                      <button
                        key={i}
                        onClick={() => handleOption(o)}
                        className="text-left px-4 py-3 rounded-lg border border-blue-700/30 bg-white/5 hover:bg-white/8"
                        style={{backdropFilter:'blur(4px)'}}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-blue-700 flex items-center justify-center text-white">{String.fromCharCode(65 + i)}</div>
                            <div>
                              <div className="text-sm font-semibold">{o}</div>
                              <div className="text-xs text-blue-200">Tap to choose</div>
                            </div>
                          </div>
                          <div className="text-sm text-blue-300">›</div>
                        </div>
                      </button>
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

        <div className="mt-6 text-center text-xs text-blue-300">Made with care for Catwoman — open when you want to smile.</div>
      </div>

      <Footer />
    </div>
  );
}

function FinalReveal({ answers }) {
  // build small personalized text from answers (subtle)
  const lines = [
    "A gentle trail of choices, leading to one truth:",
    "Sweetheart, today is yours.",
    "You are seen. You are celebrated. You are loved.",
    "Happy Birthday, Catwoman 💙"
  ];

  return (
    <div className="p-4 rounded-lg" style={{background:'linear-gradient(180deg, rgba(255,255,255,0.015), rgba(255,255,255,0.01))'}}>
      <div className="text-center">
        <h2 className="text-2xl font-semibold" style={{color:'#e6f6ff'}}>Surprise...</h2>
        <p className="mt-3 text-blue-100">{lines[0]}</p>

        <div className="mt-4 p-4 rounded-md" style={{background:'rgba(2,6,23,0.5)'}}>
          <p className="text-lg" style={{color:'#dff4ff'}}>{lines[1]}</p>
          <p className="mt-2 text-sm text-blue-100">{lines[2]}</p>
        </div>

        <div className="mt-5">
          <h3 className="text-3xl font-bold" style={{color:'#bfe9ff'}}>Happy Birthday, Sweetheart 💙</h3>
          <p className="mt-2 text-sm text-blue-200">P.S. Keep your phone nearby — I’ve more surprises coming later.</p>

          <div className="mt-5 flex gap-3 justify-center">
            <a href="#" onClick={(e)=>{e.preventDefault(); window.print();}} className="px-4 py-2 rounded bg-blue-600 text-white">Save this moment</a>
            <button onClick={()=>{navigator.share ? navigator.share({title:'Happy Birthday', text:'Happy Birthday, Catwoman 💙'}) : alert('Share not supported on this device')}} className="px-4 py-2 rounded bg-blue-500 text-white">Share</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Footer(){
  return (
    <div className="mt-8 w-full text-center text-blue-200 text-xs">Designed with warmth • Opened with care</div>
  );
}
