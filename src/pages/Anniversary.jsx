import { useEffect, useMemo, useRef, useState } from "react";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import {
  Heart, Music, Volume2, VolumeX, Sparkles, Star, Gift, Lock, Wand2
} from "lucide-react";
import { defaultConfig } from "../data/defaultConfig";
import useTypewriter from "../hooks/useTypewriter";
import useAudio from "../hooks/useAudio";

// ── Wild scroll-triggered variants ──────────────────────────────────────────
const spinBurstIn = {
  hidden: { opacity: 0, scale: 0, rotate: -360 },
  visible: { opacity: 1, scale: 1, rotate: 0, transition: { type: "spring", damping: 9, stiffness: 70 } }
};
const crashDownIn = {
  hidden: { opacity: 0, y: -220, scale: 1.6, rotate: -12 },
  visible: { opacity: 1, y: 0, scale: 1, rotate: 0, transition: { type: "spring", damping: 10, stiffness: 110 } }
};
const rocketUpIn = {
  hidden: { opacity: 0, y: 320, rotate: 22 },
  visible: { opacity: 1, y: 0, rotate: 0, transition: { type: "spring", damping: 8, stiffness: 85 } }
};
const warpIn = {
  hidden: { opacity: 0, scale: 2.8, filter: "blur(28px)" },
  visible: { opacity: 1, scale: 1, filter: "blur(0px)", transition: { duration: 0.95, ease: [0.16, 1, 0.3, 1] } }
};
const bounceIn = {
  hidden: { opacity: 0, scale: 0.05 },
  visible: { opacity: 1, scale: 1, transition: { type: "spring", damping: 6, stiffness: 75 } }
};
const slamLeft = {
  hidden: { opacity: 0, x: -320, rotate: -16 },
  visible: { opacity: 1, x: 0, rotate: 0, transition: { type: "spring", damping: 10, stiffness: 95 } }
};
const slamRight = {
  hidden: { opacity: 0, x: 320, rotate: 16 },
  visible: { opacity: 1, x: 0, rotate: 0, transition: { type: "spring", damping: 10, stiffness: 95 } }
};

const staggerWild = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.14, delayChildren: 0.05 } }
};
const itemSlamLeft = {
  hidden: { opacity: 0, x: -220, rotate: -14, scale: 0.75 },
  visible: { opacity: 1, x: 0, rotate: 0, scale: 1, transition: { type: "spring", damping: 10, stiffness: 100 } }
};
const itemSlamRight = {
  hidden: { opacity: 0, x: 220, rotate: 14, scale: 0.75 },
  visible: { opacity: 1, x: 0, rotate: 0, scale: 1, transition: { type: "spring", damping: 10, stiffness: 100 } }
};
const itemDropBounce = {
  hidden: { opacity: 0, y: -180, scale: 0.65, rotate: 10 },
  visible: { opacity: 1, y: 0, scale: 1, rotate: 0, transition: { type: "spring", damping: 8, stiffness: 90 } }
};
const itemSpinBounce = {
  hidden: { opacity: 0, scale: 0.1, rotate: -200 },
  visible: { opacity: 1, scale: 1, rotate: 0, transition: { type: "spring", damping: 7, stiffness: 75 } }
};

// ── Pre-computed particle data ───────────────────────────────────────────────
const HEARTS = ["❤️","💕","💖","💗","💓","🌸","✨","💘","🌺","💝"];

const floatingHearts = Array.from({ length: 26 }).map((_, i) => ({
  id: i,
  emoji: HEARTS[i % HEARTS.length],
  left: `${(i * 11 + 3) % 96}%`,
  dur: `${5 + (i % 5)}s`,
  dly: `${((i * 1.1) % 8).toFixed(1)}s`,
  size: `${16 + (i % 5) * 10}px`,
  r0: `${-12 + (i % 5) * 6}deg`,
  r1: `${20 + (i % 7) * 10}deg`,
}));

const CONFETTI_COLORS = ["#f43f5e","#ec4899","#fb7185","#f9a8d4","#fda4af","#be185d","#ff6b9d","#fce7f3"];
const confettiPieces = Array.from({ length: 38 }).map((_, i) => ({
  id: i,
  left: `${(i * 17 + 1) % 99}%`,
  color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
  dur: `${4 + (i % 6)}s`,
  dly: `${((i * 0.85) % 7).toFixed(1)}s`,
  w: `${5 + (i % 4) * 3}px`,
  h: `${7 + (i % 5) * 4}px`,
  radius: i % 3 === 0 ? "50%" : i % 3 === 1 ? "3px" : "1px",
  rot: `${200 + (i % 5) * 90}deg`,
}));

// ── Wave divider component ───────────────────────────────────────────────────
function WaveDivider({ fill = "rgba(255,228,240,0.6)", flipped = false }) {
  return (
    <div style={{ lineHeight: 0, transform: flipped ? "scaleY(-1)" : "none" }}>
      <svg viewBox="0 0 1440 72" xmlns="http://www.w3.org/2000/svg" style={{ display: "block", width: "100%" }}>
        <path d="M0,36 C240,72 480,0 720,36 C960,72 1200,0 1440,36 L1440,72 L0,72 Z" fill={fill} />
      </svg>
    </div>
  );
}

// ── Timer hook ───────────────────────────────────────────────────────────────
function useTimeTogether(startDate) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  const start = new Date(startDate);
  const diff = Math.max(0, now - start);
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

// ── Main component ───────────────────────────────────────────────────────────
export default function Anniversary() {
  const config = defaultConfig;
  const [started, setStarted] = useState(false);
  const [showMessage, setShowMessage] = useState(false);
  const [surpriseUnlocked, setSurpriseUnlocked] = useState(false);
  const [activePromise, setActivePromise] = useState(null);
  const surpriseRef = useRef(null);
  const hasMusic = Boolean(config.music.source);

  const nightMode = useMemo(() => {
    const hour = new Date().getHours();
    return hour >= 0 && hour <= 4;
  }, []);

  // Parallax scroll transforms
  const { scrollY } = useScroll();
  const headerY = useTransform(scrollY, [0, 500], [0, -100]);
  const headerOpacity = useTransform(scrollY, [0, 400], [1, 0.25]);
  const headerScale = useTransform(scrollY, [0, 400], [1, 0.9]);
  const bgRingY = useTransform(scrollY, [0, 3000], [0, -400]);

  const promises = config.promises.length ? config.promises : defaultConfig.promises;
  const promiseStars = useMemo(() => promises.map((promise, index) => ({
    id: index, promise,
    left: `${10 + (index * 17) % 80}%`,
    top: `${12 + (index * 23) % 70}%`,
    size: 18 + (index % 3) * 6,
    delay: `${(index * 0.6) % 3}s`
  })), [promises]);

  const skyStars = useMemo(() => Array.from({ length: 18 }).map((_, i) => ({
    id: `bg-${i}`,
    left: `${(i * 13) % 100}%`,
    top: `${(i * 19) % 100}%`,
    size: 4 + (i % 4) * 3,
    opacity: 0.3 + (i % 3) * 0.2,
    delay: `${(i * 0.4) % 3}s`
  })), []);

  const typedLetter = useTypewriter(config.longLetter, 28, started);
  const { days, hours, minutes, seconds } = useTimeTogether(config.anniversaryDate);
  const { isPlaying, play, pause, volume, updateVolume } = useAudio(config.music.source, config.music.volume);

  const paletteClass = useMemo(() => {
    switch (config.theme.palette) {
      case "lavender": return "from-lavender via-rosewater to-aurora";
      case "peach": return "from-peach via-rosewater to-lavender";
      default: return "from-rosewater via-pearl to-aurora";
    }
  }, [config.theme.palette]);

  useEffect(() => {
    if (config.surprise.unlock === "time" && started) {
      const id = setTimeout(() => setSurpriseUnlocked(true), Math.max(1, config.surprise.delaySeconds) * 1000);
      return () => clearTimeout(id);
    }
  }, [config.surprise, started]);

  useEffect(() => {
    if (config.surprise.unlock !== "scroll" || !surpriseRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setSurpriseUnlocked(true); },
      { threshold: 0.4 }
    );
    observer.observe(surpriseRef.current);
    return () => observer.disconnect();
  }, [config.surprise.unlock]);

  const handleOpenGift = async () => {
    setStarted(true);
    setShowMessage(true);
    setTimeout(() => setShowMessage(false), 1500);
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (hasMusic) await play();
  };

  return (
    <div className={`relative min-h-screen overflow-x-hidden ${nightMode ? "bg-moon-haze" : ""}`}>

      {/* ── Base gradient (fixed) ── */}
      <div className={`fixed inset-0 -z-20 bg-gradient-to-br ${paletteClass}`} />
      <div className="fixed inset-0 -z-20 bg-aurora-soft opacity-90" />

      {/* ── Spinning conic-gradient ring ── */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <motion.div className="absolute inset-0" style={{ y: bgRingY }}>
          <div
            className="conic-spin absolute rounded-full"
            style={{
              top: "50%",
              left: "50%",
              width: "200vmax",
              height: "200vmax",
              marginLeft: "-100vmax",
              marginTop: "-100vmax",
              opacity: 0.55,
              background:
                "conic-gradient(from 0deg, rgba(244,63,94,0.22), rgba(236,72,153,0.16), rgba(251,113,133,0.1), rgba(255,182,193,0.18), rgba(252,228,236,0.12), rgba(255,105,180,0.2), rgba(244,63,94,0.22))",
            }}
          />
        </motion.div>
      </div>

      {/* ── Drifting colour blobs ── */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="blob-a absolute -top-40 -left-40 h-[620px] w-[620px] rounded-full bg-pink-400/30 blur-[100px]" />
        <div className="blob-b absolute -top-20 right-[-160px] h-[680px] w-[680px] rounded-full bg-rose-500/22 blur-[120px]" />
        <div className="blob-c absolute bottom-[-130px] left-[18%] h-[540px] w-[540px] rounded-full bg-pink-300/38 blur-[90px]" />
        <div className="blob-d absolute top-[38%] right-[8%] h-[400px] w-[400px] rounded-full bg-fuchsia-400/28 blur-[80px]" />
        <div className="blob-a absolute top-[68%] left-[-70px] h-[340px] w-[340px] rounded-full bg-rose-400/26 blur-[70px]" />
      </div>

      {/* ── Confetti rain ── */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" style={{ zIndex: 1 }}>
        {confettiPieces.map(c => (
          <div
            key={c.id}
            className="confetti-piece"
            style={{
              left: c.left,
              background: c.color,
              width: c.w,
              height: c.h,
              borderRadius: c.radius,
              "--cf-dur": c.dur,
              "--cf-dly": c.dly,
              "--cf-rot": c.rot,
            }}
          />
        ))}
      </div>


      {/* ── HAPPY 4 MONTHS popup ── */}
      <AnimatePresence>
        {showMessage && (
          <motion.div
            className="fixed inset-0 z-[60] flex items-center justify-center pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="pointer-events-auto rounded-[32px] p-10 text-center text-white mx-6 max-w-md"
              style={{
                background: "linear-gradient(135deg, #f43f5e 0%, #ec4899 50%, #f43f5e 100%)",
                boxShadow: "0 30px 80px rgba(244,63,94,0.55)"
              }}
              initial={{ scale: 0.4, y: 100, rotate: -8, opacity: 0 }}
              animate={{ scale: 1, y: 0, rotate: 0, opacity: 1 }}
              exit={{ scale: 0.4, y: 100, rotate: 8, opacity: 0 }}
              transition={{ type: "spring", damping: 12, stiffness: 160 }}
            >
              <div className="text-5xl mb-4">💕</div>
              <h2 className="font-display text-4xl font-bold mb-3 leading-tight">HAPPY 4 MONTHS JAANA</h2>
              <p className="text-xl font-semibold opacity-90">I LOVE YOU SO MUCH!</p>
              <div className="flex justify-center gap-3 mt-5 text-3xl">
                <span className="heart-pop">❤️</span>
                <span className="heart-pop" style={{ animationDelay: "0.3s" }}>💕</span>
                <span className="heart-pop" style={{ animationDelay: "0.6s" }}>❤️</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Opener modal ── */}
      <AnimatePresence>
        {!started && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-white/80 backdrop-blur-2xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="glass-shimmer max-w-lg rounded-[32px] p-10 text-center"
              initial={{ scale: 0.6, opacity: 0, rotate: -6 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              transition={{ type: "spring", damping: 11, stiffness: 130 }}
            >
              <div className="relative mx-auto mb-5 flex h-20 w-20 items-center justify-center">
                <span className="pulse-ring absolute inset-0 rounded-full bg-rose-400/40" />
                <span className="pulse-ring absolute inset-0 rounded-full bg-rose-300/30" style={{ animationDelay: "0.6s" }} />
                <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-rose-400 to-pink-500">
                  <Gift className="h-9 w-9 text-white" />
                </div>
              </div>
              <h1 className="font-display text-3xl">Open Your Anniversary Gift</h1>
              <p className="mt-3 text-lg font-bold gradient-text-animate">
                HAPPY 4 MONTHS JAANA I LOVE YOU SO MUCH!
              </p>
              <motion.button
                className="mt-6 rounded-full px-10 py-3 text-white font-semibold"
                style={{
                  background: "linear-gradient(135deg, #f43f5e, #ec4899, #f43f5e)",
                  boxShadow: "0 8px 30px rgba(244,63,94,0.45)"
                }}
                whileHover={{ scale: 1.1, boxShadow: "0 14px 45px rgba(244,63,94,0.7)" }}
                whileTap={{ scale: 0.94 }}
                onClick={handleOpenGift}
              >
                Open Gift 💕
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Header (parallax) ── */}
      <motion.header
        className="relative overflow-hidden px-6 py-24 sm:px-10"
        style={{ y: headerY, opacity: headerOpacity, scale: headerScale }}
      >
        <div className="mx-auto max-w-5xl">
          <motion.div
            className="text-center"
            initial={{ opacity: 0, y: 80, scale: 0.75 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: "spring", damping: 10, stiffness: 75, delay: 0.15 }}
          >
            <motion.p
              className="text-sm uppercase tracking-[0.4em] text-rose-500"
              animate={{ letterSpacing: ["0.4em", "0.65em", "0.4em"] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
              vrindaloverboy presents
            </motion.p>
            <h1 className="mt-4 font-display text-4xl sm:text-6xl gradient-text-animate">
              {config.creatorName} & {config.partnerName}
            </h1>
            <motion.p
              className="mx-auto mt-4 max-w-2xl text-xl font-bold gradient-text-animate"
              animate={{ scale: [1, 1.06, 1] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
            >
              HAPPY 4 MONTHS JAANA I LOVE YOU SO MUCH! 💕
            </motion.p>
          </motion.div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            {[
              { val: days, label: "days" },
              { val: hours, label: "hours" },
              { val: minutes, label: "minutes" },
              { val: seconds, label: "seconds" }
            ].map(({ val, label }, i) => (
              <motion.div
                key={label}
                className="glass-shimmer relative rounded-2xl px-6 py-4 text-center min-w-[90px]"
                initial={{ opacity: 0, y: 50, scale: 0.4 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: "spring", damping: 9, stiffness: 90, delay: 0.4 + i * 0.12 }}
                whileHover={{ scale: 1.14, rotate: i % 2 === 0 ? 4 : -4, y: -8 }}
              >
                <motion.div
                  className="gradient-text-animate text-3xl font-bold"
                  animate={label === "seconds" ? { scale: [1, 1.1, 1] } : {}}
                  transition={{ duration: 1, repeat: Infinity }}
                >
                  {val}
                </motion.div>
                <div className="text-xs uppercase tracking-widest text-rose-500 mt-1">{label}</div>
              </motion.div>
            ))}
          </div>
          <p className="mt-4 text-center text-sm uppercase tracking-[0.3em] text-rose-500">
            of you being the best gurlfriend in the whole wide world
          </p>
        </div>

        {/* Floating header emojis */}
        <div className="pointer-events-none absolute inset-0">
          {[...Array(14)].map((_, i) => (
            <motion.span
              key={`petal-${i}`}
              className="absolute select-none"
              style={{ left: `${(i * 7) % 100}%`, top: `${(i * 11) % 100}%`, fontSize: `${18 + (i % 4) * 6}px` }}
              animate={{
                y: [0, -24, 0],
                rotate: [0, i % 2 === 0 ? 22 : -22, 0],
                scale: [1, 1.25, 1],
                opacity: [0.45, 1, 0.45],
              }}
              transition={{ duration: 3 + (i % 4), repeat: Infinity, ease: "easeInOut", delay: i * 0.28 }}
            >
              {["💕","✨","🌸","💖"][i % 4]}
            </motion.span>
          ))}
        </div>
      </motion.header>

      <WaveDivider fill="rgba(255,218,230,0.65)" />

      {/* ── Love Timeline ── */}
      <section className="relative mx-auto grid max-w-6xl gap-6 px-6 py-16 sm:px-10">
        <motion.div
          variants={spinBurstIn}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          className="flex items-center gap-3 text-rose-500"
        >
          <Sparkles className="h-6 w-6" />
          <h2 className="font-display text-4xl">Love Timeline</h2>
        </motion.div>
        <motion.div variants={staggerWild} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.1 }}>
          <div className="grid gap-6 md:grid-cols-2">
            {config.timeline.map((item, index) => (
              <motion.div
                key={`${item.title}-${index}`}
                variants={index % 2 === 0 ? itemSlamLeft : itemSlamRight}
                className="glass-shimmer rounded-3xl p-6 hover:shadow-glow"
                whileHover={{ y: -12, scale: 1.05, rotate: index % 2 === 0 ? 2.5 : -2.5 }}
              >
                <div className="flex items-center gap-3 text-2xl">
                  <motion.span
                    animate={{ rotate: [0, 18, -18, 0], scale: [1, 1.25, 1] }}
                    transition={{ duration: 3, repeat: Infinity, delay: index * 0.5 }}
                  >
                    {item.emoji}
                  </motion.span>
                  <div>
                    <h3 className="font-display text-2xl">{item.title}</h3>
                    <p className="text-xs uppercase tracking-[0.3em] text-rose-400">{item.date}</p>
                  </div>
                </div>
                <p className="mt-4 text-slate-600">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      <WaveDivider fill="rgba(255,240,248,0.7)" flipped />

      {/* ── Love Letter ── */}
      <section className="relative mx-auto max-w-5xl px-6 py-16 sm:px-10">
        <motion.div
          variants={crashDownIn}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="flex items-center gap-3 text-rose-500 mb-6"
        >
          <Heart className="h-6 w-6" />
          <h2 className="font-display text-4xl">Love Letter</h2>
        </motion.div>
        <motion.div
          variants={bounceIn}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          className="rounded-[28px] bg-paper p-8 shadow-glass"
          whileHover={{ scale: 1.015 }}
        >
          <p className="typewriter font-script text-xl leading-relaxed text-slate-700">
            {typedLetter}
          </p>
        </motion.div>
      </section>

      <WaveDivider fill="rgba(255,218,230,0.65)" />

      {/* ── Memory Gallery ── */}
      <section className="relative mx-auto max-w-6xl px-6 py-16 sm:px-10">
        <motion.div
          variants={slamLeft}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="flex items-center gap-3 text-rose-500"
        >
          <Sparkles className="h-6 w-6" />
          <h2 className="font-display text-4xl">Memory Gallery</h2>
        </motion.div>
        <motion.p
          variants={slamRight}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="mt-3 text-slate-600"
        >
          Our moments, on repeat.
        </motion.p>
        <motion.div
          variants={staggerWild}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          className="mt-8 grid gap-6 md:grid-cols-3"
        >
          {config.videos.map((video, index) => (
            <motion.div
              key={`video-${index}`}
              variants={itemDropBounce}
              className="relative rounded-3xl bg-white/80 p-4 shadow-glass overflow-hidden"
              whileHover={{ y: -10, scale: 1.05, rotate: index % 2 === 0 ? 2 : -2 }}
            >
              <div className="aspect-[4/5] overflow-hidden rounded-2xl bg-gradient-to-br from-rose-100 via-white to-pink-100">
                {video.src ? (
                  <video
                    src={video.src}
                    className="h-full w-full bg-black object-contain"
                    autoPlay loop muted playsInline
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-slate-400">
                    Add a video
                  </div>
                )}
              </div>
              <p className="mt-3 text-center text-sm text-slate-600">{video.caption || "A soft memory"}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ── Night Sky Promise ── */}
      <section className="relative overflow-hidden bg-moon-haze px-6 py-20 text-white sm:px-10">
        <motion.div
          variants={warpIn}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="mx-auto max-w-6xl"
        >
          <div className="flex items-center gap-3 text-rose-200">
            <Star className="h-5 w-5" />
            <h2 className="font-display text-3xl">Night Sky Promise</h2>
          </div>
          <p className="mt-3 text-slate-200">Each star holds a promise. Tap to reveal.</p>
          <div className="relative mt-10 h-[320px] rounded-[32px] bg-stardust/60 p-6">
            {skyStars.map((star) => (
              <span
                key={star.id}
                className="absolute rounded-full bg-white/70 blur-[1px] animate-twinkle"
                style={{
                  left: star.left, top: star.top,
                  width: `${star.size}px`, height: `${star.size}px`,
                  opacity: star.opacity, animationDelay: star.delay
                }}
              />
            ))}
            {promiseStars.map((star) => (
              <button
                key={star.id}
                className="absolute text-rose-200 transition hover:scale-110"
                style={{ left: star.left, top: star.top }}
                onClick={() => setActivePromise(star.promise)}
              >
                <Star
                  className="animate-twinkle drop-shadow-[0_0_12px_rgba(255,224,244,0.6)]"
                  style={{ width: star.size, height: star.size, animationDelay: star.delay }}
                  fill="currentColor" stroke="white" strokeWidth="1"
                />
              </button>
            ))}
            {activePromise && (
              <motion.div
                className="absolute bottom-6 left-6 rounded-2xl bg-white/10 px-4 py-3 text-sm"
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              >
                {activePromise}
              </motion.div>
            )}
          </div>
        </motion.div>
      </section>

      <section ref={surpriseRef} className="hidden">
        <div className="flex items-center gap-3 text-rose-500">
          <Wand2 className="h-5 w-5" />
          <h2 className="font-display text-3xl">Surprise</h2>
        </div>
        <div className="mt-6 rounded-[32px] bg-white/80 p-8 shadow-glass">
          {!surpriseUnlocked ? (
            <div className="flex flex-col items-center gap-4 text-center text-slate-600">
              <Lock className="h-6 w-6 text-rose-400" />
              <p>Keep going... the surprise unlocks with {config.surprise.unlock}.</p>
            </div>
          ) : (
            <div className="text-center">
              <p className="text-xl font-semibold text-rose-500">You are my always and my forever.</p>
              <p className="mt-3 text-slate-600">Thank you for making love feel this gentle.</p>
              <div className="mt-4 flex justify-center gap-2 text-2xl">
                <span className="heart-pop">❤️</span>
                <span className="heart-pop">❤️</span>
                <span className="heart-pop">❤️</span>
              </div>
            </div>
          )}
        </div>
      </section>

      <WaveDivider fill="rgba(255,240,248,0.7)" flipped />

      {/* ── Our Future ── */}
      <section className="relative mx-auto max-w-6xl px-6 py-16 sm:px-10">
        <motion.div
          variants={rocketUpIn}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="flex items-center gap-3 text-rose-500"
        >
          <Sparkles className="h-6 w-6" />
          <h2 className="font-display text-4xl">Our Future</h2>
        </motion.div>
        <motion.div
          variants={staggerWild}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          className="mt-6 grid gap-6 md:grid-cols-3"
        >
          {config.futureCards.map((card, index) => (
            <motion.div
              key={`${card.title}-${index}`}
              variants={itemSpinBounce}
              className="glass-shimmer rounded-3xl p-6"
              whileHover={{ y: -14, scale: 1.07, rotate: index % 2 === 0 ? 3.5 : -3.5 }}
            >
              <motion.div
                className="text-4xl"
                animate={{ rotate: [0, 12, -12, 0], scale: [1, 1.18, 1] }}
                transition={{ duration: 3.5, repeat: Infinity, delay: index * 0.6 }}
              >
                {card.icon}
              </motion.div>
              <h3 className="mt-3 font-display text-2xl">{card.title}</h3>
              <p className="mt-2 text-slate-600">{card.description}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      <WaveDivider fill="rgba(255,218,230,0.5)" />

      {/* ── Footer ── */}
      <footer className="relative px-6 py-12 text-center sm:px-10">
        <motion.p
          className="text-sm gradient-text-animate font-semibold"
          animate={{ opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        >
          Forever yours, Achi. ❤️
        </motion.p>
      </footer>

      {/* ── Music controls ── */}
      <div className="fixed bottom-6 right-6 z-40 flex flex-col gap-3">
        <button
          className={`glass flex items-center gap-2 rounded-full px-4 py-2 text-sm ${hasMusic ? "" : "opacity-60"}`}
          onClick={() => (isPlaying ? pause() : play())}
          disabled={!hasMusic}
        >
          {isPlaying ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          {hasMusic ? (isPlaying ? "Mute" : "Play") : "No music"}
        </button>
        <div className="glass flex items-center gap-2 rounded-full px-4 py-2 text-xs">
          <Music className="h-4 w-4" />
          <input
            type="range" min="0" max="1" step="0.05" value={volume}
            disabled={!hasMusic}
            onChange={(e) => updateVolume(Number(e.target.value))}
          />
        </div>
      </div>
    </div>
  );
}
