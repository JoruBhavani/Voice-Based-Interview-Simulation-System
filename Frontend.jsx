import React, { useState, useRef, useEffect, useMemo } from "react";
import {
  Home, Upload, FileText, BarChart2, User, LogOut, Mic, MicOff, Volume2,
  Moon, Sun, CheckCircle2, XCircle, ChevronRight, ChevronLeft, Play, SkipForward,
  Shield, Trash2, ArrowLeft, Clock, Sparkles, TrendingUp, Award, AlertTriangle,
  BookOpen, Download, Mail, RotateCcw, Eye, EyeOff, Users, GraduationCap
} from "lucide-react";
import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, Legend
} from "recharts";

/* ============================= DESIGN TOKENS =============================
   Palette (brief specifies blue / white / purple):
   --ink        #10122B  deep indigo-black text
   --ink-soft   #565B7A  muted body text
   --blue       #3654F4  primary — action, links, focus
   --blue-deep  #2036B8  pressed / dark blue
   --violet     #8B5CF6  accent — AI presence, scores, highlights
   --violet-soft#EFE9FE  accent surface
   --paper      #FFFFFF  base
   --mist       #F5F6FC  surface / cards
   --line       #E3E6F5  hairline borders
   --good       #16A34A  --warn #D97706  --bad #DC2626
   Type: display "Space Grotesk" (the AI interviewer's "voice" — used for
   questions, scores, section titles), body "Inter", data "JetBrains Mono"
   for scores/timers.
   Signature element: the "Interview Stage" — a breathing orb that visualizes
   the AI interviewer listening/speaking via a live waveform, standing in for
   an avatar (avoids the cliché robot-face icon).
=========================================================================== */

const FONTS_LINK_ID = "isim-fonts";
function useFonts() {
  useEffect(() => {
    if (document.getElementById(FONTS_LINK_ID)) return;
    const link = document.createElement("link");
    link.id = FONTS_LINK_ID;
    link.rel = "stylesheet";
    link.href =
      "https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600&display=swap";
    document.head.appendChild(link);
  }, []);
}

/* ============================= MOCK DATA ============================= */

const SKILL_POOL = [
  "Python", "JavaScript", "React", "Machine Learning", "SQL", "Data Structures",
  "Object-Oriented Programming", "DBMS", "Operating Systems", "Java", "Flask",
  "Deep Learning", "Computer Networks",
];

const MOCK_RESUME = {
  fileName: "Bhavani_Joru_Resume.pdf",
  skills: ["Python", "JavaScript", "React", "Machine Learning", "SQL", "Flask"],
  languages: ["Python", "Java", "JavaScript", "C++"],
  projects: [
    "Multiple Disease Predictor — ML-based diagnostic web app",
    "Student Attendance Manager — full-stack attendance tracking system",
    "AI Phishing Detection — NLP-based email classifier",
  ],
  certifications: ["AWS Cloud Practitioner (in progress)", "NPTEL: Machine Learning"],
  subjects: ["Data Structures", "DBMS", "Operating Systems", "Computer Networks", "OOP"],
  interests: ["AI/ML", "Web Development", "Social Impact Tech"],
};

const QUESTION_BANK = [
  // Technical — easy
  { id: "t1", type: "technical", difficulty: "easy", topic: "OOP", q: "What is polymorphism, and can you give an example from one of your projects?", ideal: "Polymorphism lets objects of different classes be treated through a common interface; the same method call behaves differently depending on the object, e.g. overriding a `predict()` method across model classes.", keywords: ["poly", "override", "interface", "same method", "different behavior", "class"] },
  { id: "t2", type: "technical", difficulty: "easy", topic: "Data Structures", q: "What is the difference between an array and a linked list?", ideal: "Arrays store elements in contiguous memory with O(1) indexed access but costly insertion; linked lists store nodes with pointers, giving O(1) insertion/deletion but O(n) access.", keywords: ["contiguous", "pointer", "insertion", "access", "memory", "node"] },
  { id: "t3", type: "technical", difficulty: "easy", topic: "Databases", q: "What is the difference between SQL and NoSQL databases?", ideal: "SQL databases are relational, schema-based, and use structured tables with joins; NoSQL databases are schema-less, store JSON/document/key-value data, and scale horizontally for unstructured data.", keywords: ["relational", "schema", "table", "join", "unstructured", "scale", "document"] },
  { id: "t4", type: "technical", difficulty: "easy", topic: "Web Dev", q: "Explain what a JavaScript closure is.", ideal: "A closure is a function that retains access to variables from its enclosing scope even after that outer function has returned, enabling data privacy and state persistence.", keywords: ["scope", "enclosing", "retain", "outer function", "state", "private"] },
  { id: "t5", type: "technical", difficulty: "easy", topic: "ML", q: "What is Machine Learning, in your own words?", ideal: "Machine learning is a field where systems learn patterns from data to make predictions or decisions without being explicitly programmed for every rule.", keywords: ["pattern", "data", "predict", "learn", "without explicit"] },
  // Technical — medium
  { id: "t6", type: "technical", difficulty: "medium", topic: "ML", q: "In your Multiple Disease Predictor project, how did you handle overfitting?", ideal: "Techniques include cross-validation, regularization (L1/L2), reducing model complexity, gathering more data, and using dropout or early stopping for neural approaches.", keywords: ["cross-validation", "regularization", "overfit", "dropout", "more data", "complexity"] },
  { id: "t7", type: "technical", difficulty: "medium", topic: "DBMS", q: "Explain normalization and why it matters in database design.", ideal: "Normalization organizes tables to reduce redundancy and dependency by splitting data into related tables using normal forms (1NF, 2NF, 3NF), improving consistency at some cost to read performance.", keywords: ["redundancy", "normal form", "dependency", "consistency", "1nf", "2nf", "3nf"] },
  { id: "t8", type: "technical", difficulty: "medium", topic: "OS", q: "What is a deadlock, and what are the conditions required for it to occur?", ideal: "A deadlock occurs when processes wait on each other indefinitely for resources. It requires mutual exclusion, hold-and-wait, no preemption, and circular wait.", keywords: ["mutual exclusion", "hold and wait", "circular wait", "preemption", "resource"] },
  { id: "t9", type: "technical", difficulty: "medium", topic: "Networks", q: "What is the difference between TCP and UDP?", ideal: "TCP is connection-oriented, reliable, and ordered with error checking and retransmission; UDP is connectionless, faster, and used where speed matters more than guaranteed delivery.", keywords: ["connection-oriented", "reliable", "connectionless", "retransmission", "speed", "order"] },
  { id: "t10", type: "technical", difficulty: "medium", topic: "Web Dev", q: "How does React's virtual DOM improve performance?", ideal: "React keeps an in-memory virtual DOM, diffs it against the previous version, and batches only the minimal real DOM updates needed, avoiding costly full re-renders.", keywords: ["virtual dom", "diff", "batch", "re-render", "minimal update"] },
  // Technical — hard
  { id: "t11", type: "technical", difficulty: "hard", topic: "ML", q: "Walk me through how you would design a phishing detection system end-to-end, as in your AI Phishing Detection project.", ideal: "Cover data collection of phishing/legit emails, preprocessing and feature extraction (URLs, headers, text embeddings), model choice (e.g. logistic regression/transformer classifier), evaluation via precision/recall given class imbalance, and deployment with periodic retraining.", keywords: ["feature extraction", "preprocessing", "precision", "recall", "imbalance", "deployment", "retrain"] },
  { id: "t12", type: "technical", difficulty: "hard", topic: "System Design", q: "How would you scale a web application that suddenly goes from 100 to 100,000 daily users?", ideal: "Discuss horizontal scaling, load balancers, caching layers (Redis), database read replicas or sharding, async job queues, CDN for static assets, and monitoring/auto-scaling.", keywords: ["load balancer", "cache", "replica", "shard", "queue", "cdn", "scaling"] },
  { id: "t13", type: "technical", difficulty: "hard", topic: "Data Structures", q: "Explain how a hash map achieves average O(1) lookup, and when performance can degrade.", ideal: "A hash function maps keys to bucket indices for direct access; collisions (via chaining or open addressing) and a poor load factor can degrade lookup toward O(n).", keywords: ["hash function", "bucket", "collision", "load factor", "chaining"] },
  { id: "t14", type: "technical", difficulty: "hard", topic: "ML", q: "How would you evaluate whether your disease prediction model is fair across different patient demographics?", ideal: "Break down metrics like precision/recall/F1 by demographic subgroup, check for disparate false-negative rates, audit training data representation, and consider fairness-aware retraining.", keywords: ["subgroup", "false negative", "representation", "fairness", "bias", "audit"] },
  // HR — easy/medium
  { id: "h1", type: "hr", difficulty: "easy", topic: "Intro", q: "Tell me about yourself.", ideal: "A concise summary covering academic background, key technical strengths, 1-2 standout projects, and what you're looking for next — tied to the role.", keywords: ["background", "project", "strength", "looking for", "goal"] },
  { id: "h2", type: "hr", difficulty: "easy", topic: "Motivation", q: "Why do you want to work in this field?", ideal: "A genuine, specific reason connected to real experience — a project, internship, or problem that drew you in — rather than a generic statement.", keywords: ["because", "project", "internship", "experience", "passion"] },
  { id: "h3", type: "hr", difficulty: "medium", topic: "Teamwork", q: "Describe a time you disagreed with a teammate. How did you handle it?", ideal: "A structured (situation-task-action-result) example showing you listened, communicated respectfully, and reached a resolution that served the project.", keywords: ["situation", "listened", "resolved", "compromise", "result"] },
  { id: "h4", type: "hr", difficulty: "medium", topic: "Weakness", q: "What is your biggest weakness, and what are you doing about it?", ideal: "A real, specific weakness paired with a concrete, ongoing action being taken to improve it — not a disguised strength.", keywords: ["working on", "improve", "practice", "specific", "action"] },
  { id: "h5", type: "hr", difficulty: "medium", topic: "Pressure", q: "How do you handle tight deadlines or pressure?", ideal: "A concrete example of prioritizing tasks, breaking work down, communicating early about blockers, and staying composed under a real deadline.", keywords: ["prioritize", "plan", "communicate", "deadline", "break down"] },
  { id: "h6", type: "hr", difficulty: "hard", topic: "Failure", q: "Tell me about a project that failed or didn't go as planned. What did you learn?", ideal: "Honest ownership of what went wrong, the specific lesson learned, and how it changed your approach in a later project.", keywords: ["failed", "learned", "changed", "approach", "ownership"] },
];

function seedPastSessions() {
  const now = Date.now();
  const mk = (daysAgo, overall, type, diff) => ({
    id: "s-" + daysAgo,
    date: new Date(now - daysAgo * 86400000).toISOString(),
    type, difficulty: diff,
    overall,
    percentage: Math.round(overall * 10),
    correct: Math.round((overall / 10) * 6),
    incorrect: 6 - Math.round((overall / 10) * 6),
    communication: Math.min(10, Math.round(overall + (Math.random() * 2 - 1))),
    technical: Math.min(10, Math.round(overall + (Math.random() * 2 - 1))),
    confidence: Math.min(10, Math.round(overall - 0.5 + Math.random())),
    strong: ["Databases", "OOP"],
    weak: ["System Design", "Networks"],
  });
  return [mk(21, 5.8, "Mixed", "Medium"), mk(10, 6.9, "Technical", "Medium"), mk(3, 7.4, "Mixed", "Hard")];
}

/* ============================= HELPERS ============================= */

function pick(arr, n) {
  const copy = [...arr];
  const out = [];
  while (out.length < n && copy.length) {
    out.push(copy.splice(Math.floor(Math.random() * copy.length), 1)[0]);
  }
  return out;
}

function generateQuestions({ type, difficulty, count }) {
  let pool = QUESTION_BANK.filter((q) => (type === "Mixed" ? true : q.type === type.toLowerCase()));
  const diffOrder = ["Easy", "Medium", "Hard"];
  const targetDiffs =
    difficulty === "Easy" ? ["easy", "easy", "medium"]
    : difficulty === "Hard" ? ["hard", "medium", "hard"]
    : ["easy", "medium", "hard"];
  pool = pool.sort((a, b) => {
    const ai = targetDiffs.indexOf(a.difficulty) === -1 ? 3 : targetDiffs.indexOf(a.difficulty);
    const bi = targetDiffs.indexOf(b.difficulty) === -1 ? 3 : targetDiffs.indexOf(b.difficulty);
    return ai - bi;
  });
  const selected = pick(pool.length >= count ? pool : QUESTION_BANK, count);
  return selected;
}

function evaluateAnswer(question, transcript) {
  const text = (transcript || "").toLowerCase();
  const words = text.trim().split(/\s+/).filter(Boolean);
  let kwHits = 0;
  question.keywords.forEach((k) => { if (text.includes(k)) kwHits += 1; });
  const kwRatio = kwHits / question.keywords.length;

  let base = 3.5 + kwRatio * 5.5;
  if (words.length > 25) base += 0.6;
  if (words.length < 6) base -= 2;
  base += (Math.random() * 0.8 - 0.4);
  const score = Math.max(0, Math.min(10, Math.round(base * 10) / 10));

  const communication = Math.max(0, Math.min(10, Math.round((score + (words.length > 15 ? 0.5 : -0.5) + (Math.random() * 0.6 - 0.3)) * 10) / 10));
  const confidence = Math.max(0, Math.min(10, Math.round((score - 0.3 + Math.random() * 0.8) * 10) / 10));

  const missingKeywords = question.keywords.filter((k) => !text.includes(k));
  const missing = missingKeywords.slice(0, 3).map((k) => `Didn't mention: ${k}`);
  const mistakes = words.length < 6
    ? ["Answer was too brief to demonstrate understanding."]
    : kwRatio < 0.34
    ? ["Answer drifted from the core concept the question was asking about."]
    : [];

  const suggestions = [];
  if (kwRatio < 0.5) suggestions.push("Anchor your answer around the core technical terms the question is testing.");
  if (words.length < 20) suggestions.push("Expand your answer with a concrete example, ideally from one of your own projects.");
  if (suggestions.length === 0) suggestions.push("Good depth — try tightening the answer to be a bit more concise.");

  return {
    score, communication, confidence,
    correctness: kwRatio >= 0.5 ? "Correct" : kwRatio >= 0.25 ? "Partially correct" : "Incorrect",
    ideal: question.ideal,
    mistakes, missing, suggestions,
  };
}

function buildReport(session) {
  const { questions, answers } = session;
  const scores = answers.map((a) => a.evaluation.score);
  const overall = scores.reduce((s, v) => s + v, 0) / (scores.length || 1);
  const correct = answers.filter((a) => a.evaluation.score >= 6).length;
  const incorrect = answers.length - correct;
  const communication = answers.reduce((s, a) => s + a.evaluation.communication, 0) / (answers.length || 1);
  const confidence = answers.reduce((s, a) => s + a.evaluation.confidence, 0) / (answers.length || 1);

  const byTopic = {};
  answers.forEach((a, i) => {
    const topic = questions[i].topic;
    if (!byTopic[topic]) byTopic[topic] = [];
    byTopic[topic].push(a.evaluation.score);
  });
  const topicAvg = Object.entries(byTopic).map(([topic, arr]) => ({
    topic, avg: arr.reduce((s, v) => s + v, 0) / arr.length,
  }));
  const strong = topicAvg.filter((t) => t.avg >= 7).map((t) => t.topic);
  const weak = topicAvg.filter((t) => t.avg < 6).map((t) => t.topic);

  let recommendation;
  if (overall >= 8) recommendation = "You're interview-ready for this track — focus on polishing delivery and timing.";
  else if (overall >= 6) recommendation = "Solid foundation. Tighten up the weaker topics below and re-attempt in a week.";
  else recommendation = "Treat this as a diagnostic — revisit the weak topics with focused study before your next mock interview.";

  return {
    overall: Math.round(overall * 10) / 10,
    percentage: Math.round(overall * 10),
    correct, incorrect,
    communication: Math.round(communication * 10) / 10,
    confidence: Math.round(confidence * 10) / 10,
    technical: Math.round(overall * 10) / 10,
    strong: strong.length ? strong : ["—"],
    weak: weak.length ? weak : ["—"],
    suggestedTopics: weak.length ? weak : ["Keep practicing across all topics"],
    recommendation,
    topicAvg,
  };
}

const MOTIVATIONAL_TIPS = [
  "Every mock interview is a rep — the confidence compounds faster than the score does.",
  "Interviewers remember clear thinking more than perfect answers. Structure beats speed.",
  "You already shipped three real projects. Lead with that story, not just definitions.",
  "The gap between this score and your best score is just repetition, not talent.",
];

/* ============================= UI PRIMITIVES ============================= */

function Style({ dark }) {
  return (
    <style>{`
      .isim-root {
        --ink: ${dark ? "#EEF0FF" : "#10122B"};
        --ink-soft: ${dark ? "#A7ACD1" : "#565B7A"};
        --blue: #3654F4;
        --blue-deep: #2036B8;
        --violet: #8B5CF6;
        --violet-soft: ${dark ? "#241F45" : "#EFE9FE"};
        --paper: ${dark ? "#0E0F22" : "#FFFFFF"};
        --mist: ${dark ? "#161832" : "#F5F6FC"};
        --line: ${dark ? "#272A4E" : "#E3E6F5"};
        --good: #16A34A; --warn: #D97706; --bad: #DC2626;
        font-family: 'Inter', system-ui, sans-serif;
        color: var(--ink);
        background: var(--paper);
        min-height: 100%;
        transition: background .25s ease, color .25s ease;
      }
      .isim-root * { box-sizing: border-box; }
      .f-display { font-family: 'Space Grotesk', sans-serif; }
      .f-mono { font-family: 'JetBrains Mono', monospace; }
      .isim-scroll::-webkit-scrollbar { width: 8px; }
      .isim-scroll::-webkit-scrollbar-thumb { background: var(--line); border-radius: 8px; }
      .card {
        background: var(--mist);
        border: 1px solid var(--line);
        border-radius: 16px;
      }
      .btn {
        font-family: 'Inter', sans-serif; font-weight: 600; border-radius: 10px;
        border: none; cursor: pointer; transition: transform .12s ease, opacity .12s ease, background .15s ease;
        display: inline-flex; align-items: center; gap: 8px; justify-content: center;
      }
      .btn:active { transform: scale(0.97); }
      .btn:focus-visible { outline: 2px solid var(--violet); outline-offset: 2px; }
      .btn-primary { background: linear-gradient(135deg, var(--blue), var(--violet)); color: white; padding: 12px 20px; }
      .btn-primary:hover { opacity: .92; }
      .btn-secondary { background: var(--paper); color: var(--ink); border: 1px solid var(--line); padding: 11px 18px; }
      .btn-secondary:hover { border-color: var(--blue); }
      .btn-ghost { background: transparent; color: var(--ink-soft); padding: 8px 12px; }
      .btn-ghost:hover { color: var(--blue); }
      .btn-danger { background: transparent; color: var(--bad); border: 1px solid var(--bad); padding: 8px 14px; }
      .input {
        font-family: 'Inter', sans-serif; border: 1.5px solid var(--line); border-radius: 10px;
        padding: 11px 14px; font-size: 14px; background: var(--paper); color: var(--ink); width: 100%;
        transition: border-color .15s ease;
      }
      .input:focus { outline: none; border-color: var(--blue); }
      .input::placeholder { color: var(--ink-soft); opacity: .6; }
      .label { font-size: 12.5px; font-weight: 600; color: var(--ink-soft); margin-bottom: 6px; display: block; }
      .pill {
        display: inline-flex; align-items: center; gap: 6px; padding: 4px 12px; border-radius: 999px;
        font-size: 12.5px; font-weight: 600; background: var(--violet-soft); color: var(--violet);
      }
      .nav-item {
        display: flex; align-items: center; gap: 12px; padding: 11px 14px; border-radius: 10px;
        color: var(--ink-soft); font-weight: 600; font-size: 14px; cursor: pointer; transition: all .15s ease;
      }
      .nav-item:hover { background: var(--violet-soft); color: var(--violet); }
      .nav-item.active { background: linear-gradient(135deg, var(--blue), var(--violet)); color: white; }
      .progress-track { height: 8px; border-radius: 999px; background: var(--line); overflow: hidden; }
      .progress-fill { height: 100%; border-radius: 999px; background: linear-gradient(90deg, var(--blue), var(--violet)); transition: width .4s ease; }
      @keyframes breathe { 0%,100% { transform: scale(1); opacity: .85; } 50% { transform: scale(1.06); opacity: 1; } }
      @keyframes bar { 0%,100% { transform: scaleY(.3); } 50% { transform: scaleY(1); } }
      .orb { animation: breathe 3.2s ease-in-out infinite; }
      .wave-bar { transform-origin: bottom; animation: bar 1s ease-in-out infinite; }
      @media (prefers-reduced-motion: reduce) {
        .orb, .wave-bar { animation: none !important; }
      }
    `}</style>
  );
}

function Waveform({ active }) {
  const heights = [10, 22, 14, 28, 16, 24, 12];
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 4, height: 30 }}>
      {heights.map((h, i) => (
        <div key={i} className={active ? "wave-bar" : ""}
          style={{ width: 4, height: h, background: "var(--violet)", borderRadius: 2,
            animationDelay: `${i * 0.09}s`, opacity: active ? 1 : 0.35 }} />
      ))}
    </div>
  );
}

function ScoreRing({ value, size = 88, label }) {
  const pct = Math.max(0, Math.min(100, value * 10));
  const r = (size - 10) / 2;
  const c = 2 * Math.PI * r;
  const color = value >= 7 ? "var(--good)" : value >= 5 ? "var(--warn)" : "var(--bad)";
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size/2} cy={size/2} r={r} stroke="var(--line)" strokeWidth="8" fill="none" />
        <circle cx={size/2} cy={size/2} r={r} stroke={color} strokeWidth="8" fill="none"
          strokeDasharray={c} strokeDashoffset={c - (c * pct) / 100} strokeLinecap="round" />
      </svg>
      <div style={{ marginTop: -size/2 - 10, textAlign: "center" }}>
        <div className="f-mono" style={{ fontSize: 20, fontWeight: 700 }}>{value.toFixed(1)}</div>
      </div>
      {label && <div style={{ fontSize: 12, color: "var(--ink-soft)", fontWeight: 600, marginTop: size/2 - 6 }}>{label}</div>}
    </div>
  );
}

/* ============================= SIDEBAR ============================= */

function Sidebar({ screen, setScreen, dark, setDark, user, isAdmin }) {
  const items = isAdmin
    ? [{ id: "admin", label: "Admin Console", icon: Shield }]
    : [
        { id: "dashboard", label: "Dashboard", icon: Home },
        { id: "resume", label: "Upload Resume", icon: Upload },
        { id: "setup", label: "Start Mock Interview", icon: Play },
        { id: "history", label: "Previous Reports", icon: FileText },
        { id: "analytics", label: "Performance Analytics", icon: BarChart2 },
        { id: "profile", label: "Profile", icon: User },
      ];
  return (
    <div style={{ width: 240, minWidth: 240, borderRight: "1px solid var(--line)", padding: "20px 14px",
      display: "flex", flexDirection: "column", gap: 4, background: "var(--paper)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 10px 22px" }}>
        <div className="orb" style={{ width: 30, height: 30, borderRadius: "50%",
          background: "linear-gradient(135deg, var(--blue), var(--violet))" }} />
        <div className="f-display" style={{ fontWeight: 700, fontSize: 15, lineHeight: 1.15 }}>
          Interview<span style={{ color: "var(--violet)" }}>Stage</span> AI
        </div>
      </div>
      {items.map((it) => (
        <div key={it.id} className={`nav-item ${screen === it.id ? "active" : ""}`}
          onClick={() => setScreen(it.id)}>
          <it.icon size={17} /> {it.label}
        </div>
      ))}
      <div style={{ flex: 1 }} />
      <div className="nav-item" onClick={() => setDark(!dark)}>
        {dark ? <Sun size={17} /> : <Moon size={17} />} {dark ? "Light mode" : "Dark mode"}
      </div>
      <div className="nav-item" onClick={() => setScreen("auth")}>
        <LogOut size={17} /> Logout
      </div>
      {user && (
        <div style={{ marginTop: 10, padding: "10px 12px", borderTop: "1px solid var(--line)", fontSize: 12.5, color: "var(--ink-soft)" }}>
          Signed in as<br /><strong style={{ color: "var(--ink)" }}>{user.name}</strong>
        </div>
      )}
    </div>
  );
}

/* ============================= AUTH ============================= */

function AuthScreen({ onLogin, onAdminLogin }) {
  const [mode, setMode] = useState("login");
  const [showPw, setShowPw] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", college: "", branch: "", year: "" });

  const submit = (e) => {
    e.preventDefault();
    if (form.email.trim().toLowerCase() === "admin@interviewstage.ai") {
      onAdminLogin();
      return;
    }
    onLogin({ name: form.name || "Joru Bhavani", email: form.email || "joru@example.com" });
  };

  return (
    <div style={{ minHeight: "100%", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <div style={{ display: "flex", width: "100%", maxWidth: 900, borderRadius: 20, overflow: "hidden",
        border: "1px solid var(--line)", boxShadow: "0 20px 60px rgba(54,84,244,0.08)" }}>
        <div style={{ flex: 1, padding: "40px 34px", background: "linear-gradient(160deg, var(--blue), var(--violet))",
          color: "white", display: "flex", flexDirection: "column", justifyContent: "space-between", minHeight: 480 }}>
          <div>
            <div className="orb" style={{ width: 46, height: 46, borderRadius: "50%", background: "rgba(255,255,255,0.2)",
              display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 26 }}>
              <Mic size={22} />
            </div>
            <div className="f-display" style={{ fontSize: 27, fontWeight: 700, lineHeight: 1.25 }}>
              Practice the interview<br />before it counts.
            </div>
            <p style={{ marginTop: 14, fontSize: 14.5, opacity: 0.92, lineHeight: 1.6, maxWidth: 300 }}>
              Speak your answers out loud to an AI interviewer built from your own resume — get scored on
              correctness, communication, and confidence, question by question.
            </p>
          </div>
          <div style={{ display: "flex", gap: 14 }}>
            <Waveform active />
            <div style={{ fontSize: 12.5, opacity: 0.85, alignSelf: "center" }}>Live voice scoring</div>
          </div>
        </div>

        <div style={{ flex: 1.1, padding: "36px 34px", background: "var(--paper)" }}>
          <div style={{ display: "flex", gap: 6, marginBottom: 22 }}>
            <button className="btn" onClick={() => setMode("login")}
              style={{ flex: 1, padding: "9px 0", background: mode === "login" ? "var(--violet-soft)" : "transparent",
                color: mode === "login" ? "var(--violet)" : "var(--ink-soft)" }}>Log in</button>
            <button className="btn" onClick={() => setMode("register")}
              style={{ flex: 1, padding: "9px 0", background: mode === "register" ? "var(--violet-soft)" : "transparent",
                color: mode === "register" ? "var(--violet)" : "var(--ink-soft)" }}>Register</button>
          </div>

          <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 13 }}>
            {mode === "register" && (
              <div>
                <label className="label">Full name</label>
                <input className="input" placeholder="Joru Bhavani" value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
            )}
            <div>
              <label className="label">Email</label>
              <input className="input" type="email" placeholder="you@college.edu" value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <label className="label">Password</label>
              <div style={{ position: "relative" }}>
                <input className="input" type={showPw ? "text" : "password"} placeholder="••••••••" value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })} style={{ paddingRight: 40 }} />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  style={{ position: "absolute", right: 10, top: 9, background: "none", border: "none", color: "var(--ink-soft)", cursor: "pointer" }}>
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            {mode === "register" && (
              <>
                <div>
                  <label className="label">College name</label>
                  <input className="input" placeholder="Sumathi Reddy Institute of Technology for Women" value={form.college}
                    onChange={(e) => setForm({ ...form, college: e.target.value })} />
                </div>
                <div style={{ display: "flex", gap: 10 }}>
                  <div style={{ flex: 1 }}>
                    <label className="label">Branch</label>
                    <input className="input" placeholder="CSE (AI & ML)" value={form.branch}
                      onChange={(e) => setForm({ ...form, branch: e.target.value })} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <label className="label">Graduation year</label>
                    <input className="input" placeholder="2026" value={form.year}
                      onChange={(e) => setForm({ ...form, year: e.target.value })} />
                  </div>
                </div>
              </>
            )}
            <button type="submit" className="btn btn-primary" style={{ marginTop: 8, width: "100%" }}>
              {mode === "login" ? "Log in" : "Create account"} <ChevronRight size={16} />
            </button>
            <div style={{ fontSize: 11.5, color: "var(--ink-soft)", textAlign: "center", marginTop: 2 }}>
              Prototype only — no data leaves this session. Try admin@interviewstage.ai to preview the admin console.
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

/* ============================= DASHBOARD ============================= */

function StatCard({ icon: Icon, label, value, accent }) {
  return (
    <div className="card" style={{ padding: 18, flex: 1, minWidth: 150 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
        <div style={{ width: 34, height: 34, borderRadius: 9, background: accent, display: "flex",
          alignItems: "center", justifyContent: "center", color: "white" }}><Icon size={17} /></div>
        <span style={{ fontSize: 12.5, color: "var(--ink-soft)", fontWeight: 600 }}>{label}</span>
      </div>
      <div className="f-mono" style={{ fontSize: 24, fontWeight: 700 }}>{value}</div>
    </div>
  );
}

function DashboardScreen({ user, sessions, setScreen, resumeUploaded }) {
  const avg = sessions.length ? (sessions.reduce((s, x) => s + x.overall, 0) / sessions.length).toFixed(1) : "—";
  const tip = MOTIVATIONAL_TIPS[sessions.length % MOTIVATIONAL_TIPS.length];
  return (
    <div style={{ padding: 32, maxWidth: 1040 }}>
      <div className="f-display" style={{ fontSize: 26, fontWeight: 700 }}>Welcome back, {user.name.split(" ")[0]} 👋</div>
      <p style={{ color: "var(--ink-soft)", marginTop: 6, fontSize: 14.5 }}>
        {resumeUploaded ? "Your resume is loaded — ready when you are." : "Upload your resume to get personalized interview questions."}
      </p>

      <div style={{ display: "flex", gap: 14, marginTop: 24, flexWrap: "wrap" }}>
        <StatCard icon={Award} label="Average score" value={avg + "/10"} accent="linear-gradient(135deg, var(--blue), var(--violet))" />
        <StatCard icon={FileText} label="Interviews taken" value={sessions.length} accent="var(--blue)" />
        <StatCard icon={TrendingUp} label="Trend" value={sessions.length >= 2 && sessions[sessions.length-1].overall > sessions[0].overall ? "Improving" : "Stable"} accent="var(--violet)" />
      </div>

      <div className="card" style={{ marginTop: 22, padding: 18, display: "flex", gap: 12, alignItems: "center",
        background: "var(--violet-soft)", border: "1px solid var(--violet)" }}>
        <Sparkles size={20} color="var(--violet)" />
        <div style={{ fontSize: 13.5, color: "var(--ink)" }}>{tip}</div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 16, marginTop: 26 }}>
        {[
          { id: "setup", icon: Play, title: "Start Mock Interview", desc: "AI-generated questions from your resume", cta: "Begin" },
          { id: "resume", icon: Upload, title: "Upload Resume", desc: "PDF or DOCX — auto-extract your skills", cta: resumeUploaded ? "Update" : "Upload" },
          { id: "history", icon: FileText, title: "View Previous Reports", desc: `${sessions.length} saved report${sessions.length===1?"":"s"}`, cta: "View" },
          { id: "analytics", icon: BarChart2, title: "Performance Analytics", desc: "Compare scores across attempts", cta: "Open" },
          { id: "profile", icon: User, title: "Profile", desc: "Your account and college details", cta: "View" },
        ].map((c) => (
          <div key={c.id} className="card" style={{ padding: 20, display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ width: 38, height: 38, borderRadius: 10, background: "var(--violet-soft)", color: "var(--violet)",
              display: "flex", alignItems: "center", justifyContent: "center" }}><c.icon size={19} /></div>
            <div style={{ fontWeight: 700, fontSize: 15 }}>{c.title}</div>
            <div style={{ fontSize: 12.5, color: "var(--ink-soft)", flex: 1 }}>{c.desc}</div>
            <button className="btn btn-secondary" onClick={() => setScreen(c.id)} style={{ alignSelf: "flex-start" }}>
              {c.cta} <ChevronRight size={14} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============================= RESUME UPLOAD ============================= */

function ResumeUploadScreen({ setScreen, onConfirm, resumeData }) {
  const [stage, setStage] = useState(resumeData ? "confirm" : "idle");
  const [fileName, setFileName] = useState(resumeData?.fileName || "");
  const [data, setData] = useState(resumeData || MOCK_RESUME);

  const simulateUpload = (name) => {
    setFileName(name);
    setStage("analyzing");
    setTimeout(() => { setData(MOCK_RESUME); setStage("confirm"); }, 1400);
  };

  return (
    <div style={{ padding: 32, maxWidth: 760 }}>
      <div className="f-display" style={{ fontSize: 22, fontWeight: 700 }}>Upload resume</div>
      <p style={{ color: "var(--ink-soft)", fontSize: 13.5, marginTop: 4 }}>PDF or DOCX. The AI extracts your skills, projects, and subjects to personalize your interview.</p>

      {stage === "idle" && (
        <div className="card" style={{ marginTop: 20, padding: 40, textAlign: "center", borderStyle: "dashed" }}>
          <Upload size={30} color="var(--violet)" style={{ marginBottom: 10 }} />
          <div style={{ fontWeight: 600, marginBottom: 4 }}>Drop your resume here</div>
          <div style={{ fontSize: 12.5, color: "var(--ink-soft)", marginBottom: 16 }}>or choose a file to simulate upload</div>
          <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
            <button className="btn btn-primary" onClick={() => simulateUpload("Bhavani_Joru_Resume.pdf")}>Use sample resume.pdf</button>
            <button className="btn btn-secondary" onClick={() => simulateUpload("Bhavani_Joru_Resume.docx")}>Use sample resume.docx</button>
          </div>
        </div>
      )}

      {stage === "analyzing" && (
        <div className="card" style={{ marginTop: 20, padding: 40, textAlign: "center" }}>
          <div className="orb" style={{ width: 40, height: 40, borderRadius: "50%",
            background: "linear-gradient(135deg, var(--blue), var(--violet))", margin: "0 auto 14px" }} />
          <div style={{ fontWeight: 600 }}>Analyzing {fileName}…</div>
          <div style={{ fontSize: 12.5, color: "var(--ink-soft)", marginTop: 4 }}>Extracting skills, projects, and subjects</div>
        </div>
      )}

      {stage === "confirm" && (
        <div style={{ marginTop: 20 }}>
          <div className="card" style={{ padding: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16, color: "var(--good)" }}>
              <CheckCircle2 size={17} /> <strong style={{ fontSize: 13.5 }}>Extracted from {fileName}</strong>
            </div>
            {[
              ["Skills", data.skills], ["Programming languages", data.languages],
              ["Projects", data.projects], ["Certifications", data.certifications],
              ["Technical subjects", data.subjects], ["Areas of interest", data.interests],
            ].map(([label, arr]) => (
              <div key={label} style={{ marginBottom: 14 }}>
                <div className="label">{label}</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {arr.map((item) => <span key={item} className="pill">{item}</span>)}
                </div>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
            <button className="btn btn-primary" onClick={() => { onConfirm(data); setScreen("setup"); }}>
              Looks right — continue <ChevronRight size={15} />
            </button>
            <button className="btn btn-secondary" onClick={() => setStage("idle")}>Re-upload</button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================= INTERVIEW SETUP ============================= */

function InterviewSetupScreen({ onStart, resumeUploaded, setScreen }) {
  const [type, setType] = useState("Mixed");
  const [difficulty, setDifficulty] = useState("Medium");
  const [count, setCount] = useState(5);

  if (!resumeUploaded) {
    return (
      <div style={{ padding: 32, maxWidth: 600 }}>
        <div className="card" style={{ padding: 24, display: "flex", gap: 12, alignItems: "flex-start" }}>
          <AlertTriangle color="var(--warn)" size={20} />
          <div>
            <div style={{ fontWeight: 700 }}>Upload your resume first</div>
            <div style={{ fontSize: 13, color: "var(--ink-soft)", marginTop: 4 }}>
              Questions are personalized from your extracted skills and projects.
            </div>
            <button className="btn btn-primary" style={{ marginTop: 12 }} onClick={() => setScreen("resume")}>Go to upload</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: 32, maxWidth: 640 }}>
      <div className="f-display" style={{ fontSize: 22, fontWeight: 700 }}>Set up your mock interview</div>
      <p style={{ color: "var(--ink-soft)", fontSize: 13.5, marginTop: 4 }}>Questions will be generated fresh from your resume every attempt.</p>

      <div style={{ marginTop: 22 }}>
        <div className="label">Interview type</div>
        <div style={{ display: "flex", gap: 10 }}>
          {["Technical", "HR", "Mixed"].map((t) => (
            <button key={t} className="btn" onClick={() => setType(t)}
              style={{ flex: 1, padding: "12px 0", background: type === t ? "var(--violet-soft)" : "var(--paper)",
                color: type === t ? "var(--violet)" : "var(--ink-soft)", border: `1.5px solid ${type === t ? "var(--violet)" : "var(--line)"}` }}>
              {t}
            </button>
          ))}
        </div>
      </div>

      <div style={{ marginTop: 20 }}>
        <div className="label">Difficulty level</div>
        <div style={{ display: "flex", gap: 10 }}>
          {["Easy", "Medium", "Hard"].map((d) => (
            <button key={d} className="btn" onClick={() => setDifficulty(d)}
              style={{ flex: 1, padding: "12px 0", background: difficulty === d ? "var(--violet-soft)" : "var(--paper)",
                color: difficulty === d ? "var(--violet)" : "var(--ink-soft)", border: `1.5px solid ${difficulty === d ? "var(--violet)" : "var(--line)"}` }}>
              {d}
            </button>
          ))}
        </div>
      </div>

      <div style={{ marginTop: 20 }}>
        <div className="label">Number of questions</div>
        <div style={{ display: "flex", gap: 10 }}>
          {[5, 10, 15].map((c) => (
            <button key={c} className="btn" onClick={() => setCount(c)}
              style={{ flex: 1, padding: "12px 0", background: count === c ? "var(--violet-soft)" : "var(--paper)",
                color: count === c ? "var(--violet)" : "var(--ink-soft)", border: `1.5px solid ${count === c ? "var(--violet)" : "var(--line)"}` }}>
              {c}
            </button>
          ))}
        </div>
      </div>

      <button className="btn btn-primary" style={{ marginTop: 26 }} onClick={() => onStart({ type, difficulty, count })}>
        Generate interview <Sparkles size={15} />
      </button>
    </div>
  );
}

/* ============================= VOICE INTERVIEW ============================= */

function useSpeechRecognition() {
  const [supported, setSupported] = useState(false);
  const recRef = useRef(null);
  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SR) {
      setSupported(true);
      const rec = new SR();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = "en-US";
      recRef.current = rec;
    }
  }, []);
  return { supported, recRef };
}

function InterviewScreen({ config, questions, onFinish, setScreen }) {
  const [idx, setIdx] = useState(0);
  const [transcript, setTranscript] = useState("");
  const [listening, setListening] = useState(false);
  const [answers, setAnswers] = useState([]);
  const [phase, setPhase] = useState("question"); // question -> feedback
  const [lastEval, setLastEval] = useState(null);
  const [secondsLeft, setSecondsLeft] = useState(90);
  const [speakEnabled, setSpeakEnabled] = useState(true);
  const { supported, recRef } = useSpeechRecognition();

  const q = questions[idx];

  useEffect(() => {
    setSecondsLeft(90);
    setTranscript("");
    if (speakEnabled && "speechSynthesis" in window && q) {
      const utter = new SpeechSynthesisUtterance(q.q);
      utter.rate = 0.98;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utter);
    }
    // eslint-disable-next-line
  }, [idx]);

  useEffect(() => {
    if (phase !== "question") return;
    if (secondsLeft <= 0) { submitAnswer(); return; }
    const t = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
    // eslint-disable-next-line
  }, [secondsLeft, phase]);

  const toggleMic = () => {
    if (!supported) {
      // fallback: simulate a plausible answer
      setTranscript((prev) => (prev ? prev + " " : "") +
        "Based on my project experience, I approached this by breaking the problem into smaller steps, applying the core concept, and validating the result against edge cases.");
      return;
    }
    const rec = recRef.current;
    if (!listening) {
      setListening(true);
      rec.onresult = (e) => {
        let text = "";
        for (let i = 0; i < e.results.length; i++) text += e.results[i][0].transcript + " ";
        setTranscript(text.trim());
      };
      rec.onend = () => setListening(false);
      try { rec.start(); } catch (err) {}
    } else {
      rec.stop();
      setListening(false);
    }
  };

  const submitAnswer = () => {
    const evaluation = evaluateAnswer(q, transcript);
    setLastEval(evaluation);
    setAnswers((a) => [...a, { question: q, transcript, evaluation }]);
    setPhase("feedback");
    if (listening && recRef.current) { recRef.current.stop(); setListening(false); }
  };

  const next = () => {
    if (idx + 1 >= questions.length) {
      onFinish({ questions, answers });
    } else {
      setIdx(idx + 1);
      setPhase("question");
      setLastEval(null);
    }
  };

  const skip = () => {
    const evaluation = evaluateAnswer(q, "");
    setAnswers((a) => [...a, { question: q, transcript: "(skipped)", evaluation }]);
    if (idx + 1 >= questions.length) onFinish({ questions, answers: [...answers, { question: q, transcript: "(skipped)", evaluation }] });
    else { setIdx(idx + 1); setPhase("question"); setLastEval(null); }
  };

  return (
    <div style={{ padding: 32, maxWidth: 760 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
        <div style={{ fontSize: 12.5, color: "var(--ink-soft)", fontWeight: 600 }}>
          Question {idx + 1} of {questions.length} · {config.type} · {config.difficulty}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, color: secondsLeft < 15 ? "var(--bad)" : "var(--ink-soft)" }}>
          <Clock size={14} /> <span className="f-mono">{secondsLeft}s</span>
        </div>
      </div>
      <div className="progress-track" style={{ marginBottom: 22 }}>
        <div className="progress-fill" style={{ width: `${((idx + (phase === "feedback" ? 1 : 0)) / questions.length) * 100}%` }} />
      </div>

      {phase === "question" && (
        <div className="card" style={{ padding: 28, textAlign: "center" }}>
          <div className="orb" style={{ width: 64, height: 64, borderRadius: "50%", margin: "0 auto 18px",
            background: "linear-gradient(135deg, var(--blue), var(--violet))" }} />
          <div className="pill" style={{ marginBottom: 12 }}>{q.topic}</div>
          <div className="f-display" style={{ fontSize: 19, fontWeight: 600, lineHeight: 1.5, marginBottom: 8 }}>{q.q}</div>
          <button className="btn btn-ghost" onClick={() => {
            if ("speechSynthesis" in window) { window.speechSynthesis.cancel(); window.speechSynthesis.speak(new SpeechSynthesisUtterance(q.q)); }
          }}><Volume2 size={14} /> Hear question again</button>

          <div style={{ margin: "22px 0", display: "flex", justifyContent: "center" }}>
            <Waveform active={listening} />
          </div>

          <button className="btn" onClick={toggleMic}
            style={{ width: 64, height: 64, borderRadius: "50%", margin: "0 auto", padding: 0,
              background: listening ? "var(--bad)" : "linear-gradient(135deg, var(--blue), var(--violet))", color: "white" }}>
            {listening ? <MicOff size={24} /> : <Mic size={24} />}
          </button>
          <div style={{ fontSize: 12, color: "var(--ink-soft)", marginTop: 10 }}>
            {supported ? (listening ? "Listening — tap to stop" : "Tap to answer by voice") : "Voice recognition unavailable in this browser — tap to simulate an answer"}
          </div>

          <div style={{ marginTop: 20, textAlign: "left" }}>
            <label className="label">Recognized answer (editable)</label>
            <textarea className="input" rows={4} value={transcript} placeholder="Your spoken answer will appear here — you can edit it before submitting."
              onChange={(e) => setTranscript(e.target.value)} style={{ resize: "vertical", fontFamily: "Inter" }} />
          </div>

          <div style={{ display: "flex", gap: 10, marginTop: 16, justifyContent: "center" }}>
            <button className="btn btn-primary" disabled={!transcript.trim()} onClick={submitAnswer}
              style={{ opacity: transcript.trim() ? 1 : 0.5 }}>Submit answer <ChevronRight size={15} /></button>
            <button className="btn btn-secondary" onClick={skip}><SkipForward size={15} /> Skip</button>
          </div>
        </div>
      )}

      {phase === "feedback" && lastEval && (
        <div className="card" style={{ padding: 24 }}>
          <div style={{ display: "flex", gap: 20, alignItems: "center", marginBottom: 18, flexWrap: "wrap" }}>
            <ScoreRing value={lastEval.score} />
            <div style={{ flex: 1, minWidth: 160 }}>
              <div style={{ fontWeight: 700, fontSize: 15, color: lastEval.correctness === "Correct" ? "var(--good)" : lastEval.correctness === "Partially correct" ? "var(--warn)" : "var(--bad)" }}>
                {lastEval.correctness}
              </div>
              <div style={{ fontSize: 12.5, color: "var(--ink-soft)", marginTop: 4 }}>
                Communication {lastEval.communication}/10 · Confidence {lastEval.confidence}/10
              </div>
            </div>
          </div>

          <div style={{ marginBottom: 14 }}>
            <div className="label">Your answer</div>
            <div style={{ fontSize: 13.5, color: "var(--ink-soft)" }}>{transcript || "(skipped)"}</div>
          </div>
          <div style={{ marginBottom: 14 }}>
            <div className="label">Ideal answer</div>
            <div style={{ fontSize: 13.5 }}>{lastEval.ideal}</div>
          </div>
          {lastEval.mistakes.length > 0 && (
            <div style={{ marginBottom: 14 }}>
              <div className="label">Mistakes</div>
              {lastEval.mistakes.map((m, i) => <div key={i} style={{ fontSize: 13, color: "var(--bad)", display: "flex", gap: 6 }}><XCircle size={14} style={{ flexShrink: 0, marginTop: 2 }} />{m}</div>)}
            </div>
          )}
          {lastEval.missing.length > 0 && (
            <div style={{ marginBottom: 14 }}>
              <div className="label">Missing points</div>
              {lastEval.missing.map((m, i) => <div key={i} style={{ fontSize: 13, color: "var(--ink-soft)" }}>• {m}</div>)}
            </div>
          )}
          <div style={{ marginBottom: 18 }}>
            <div className="label">Suggestions</div>
            {lastEval.suggestions.map((s, i) => <div key={i} style={{ fontSize: 13, display: "flex", gap: 6 }}><CheckCircle2 size={14} color="var(--violet)" style={{ flexShrink: 0, marginTop: 2 }} />{s}</div>)}
          </div>
          <button className="btn btn-primary" onClick={next}>
            {idx + 1 >= questions.length ? "See final report" : "Next question"} <ChevronRight size={15} />
          </button>
        </div>
      )}
    </div>
  );
}

/* ============================= REPORT ============================= */

function ReportScreen({ session, setScreen }) {
  if (!session) return (
    <div style={{ padding: 32 }}>
      <div className="card" style={{ padding: 24 }}>No report yet — complete a mock interview first.
        <div><button className="btn btn-primary" style={{ marginTop: 12 }} onClick={() => setScreen("setup")}>Start one now</button></div>
      </div>
    </div>
  );
  const report = session.report || buildReport(session);
  const tip = MOTIVATIONAL_TIPS[Math.floor(Math.random() * MOTIVATIONAL_TIPS.length)];

  return (
    <div style={{ padding: 32, maxWidth: 820 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 10 }}>
        <div>
          <div className="f-display" style={{ fontSize: 24, fontWeight: 700 }}>Interview report</div>
          <div style={{ fontSize: 13, color: "var(--ink-soft)" }}>{session.config?.type || "Mixed"} · {session.config?.difficulty || "Medium"} · {session.questions.length} questions</div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button className="btn btn-secondary"><Download size={14} /> Download PDF</button>
          <button className="btn btn-secondary"><Mail size={14} /> Email report</button>
        </div>
      </div>

      <div className="card" style={{ padding: 24, marginTop: 20, display: "flex", gap: 26, flexWrap: "wrap", alignItems: "center" }}>
        <ScoreRing value={report.overall} size={110} label="Overall score" />
        <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
          <div><div className="f-mono" style={{ fontSize: 22, fontWeight: 700 }}>{report.percentage}%</div><div style={{ fontSize: 12, color: "var(--ink-soft)" }}>Percentage</div></div>
          <div><div className="f-mono" style={{ fontSize: 22, fontWeight: 700, color: "var(--good)" }}>{report.correct}</div><div style={{ fontSize: 12, color: "var(--ink-soft)" }}>Correct</div></div>
          <div><div className="f-mono" style={{ fontSize: 22, fontWeight: 700, color: "var(--bad)" }}>{report.incorrect}</div><div style={{ fontSize: 12, color: "var(--ink-soft)" }}>Incorrect</div></div>
          <div><div className="f-mono" style={{ fontSize: 22, fontWeight: 700 }}>{report.communication}</div><div style={{ fontSize: 12, color: "var(--ink-soft)" }}>Communication</div></div>
          <div><div className="f-mono" style={{ fontSize: 22, fontWeight: 700 }}>{report.confidence}</div><div style={{ fontSize: 12, color: "var(--ink-soft)" }}>Confidence</div></div>
        </div>
      </div>

      <div style={{ display: "flex", gap: 16, marginTop: 20, flexWrap: "wrap" }}>
        <div className="card" style={{ padding: 20, flex: 1, minWidth: 260 }}>
          <div style={{ fontWeight: 700, marginBottom: 10 }}>Topic breakdown</div>
          <ResponsiveContainer width="100%" height={220}>
            <RadarChart data={report.topicAvg}>
              <PolarGrid stroke="var(--line)" />
              <PolarAngleAxis dataKey="topic" tick={{ fontSize: 10, fill: "var(--ink-soft)" }} />
              <PolarRadiusAxis domain={[0, 10]} tick={false} axisLine={false} />
              <Radar dataKey="avg" stroke="var(--violet)" fill="var(--violet)" fillOpacity={0.35} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
        <div className="card" style={{ padding: 20, flex: 1, minWidth: 220 }}>
          <div style={{ fontWeight: 700, marginBottom: 10 }}>Strong areas</div>
          {report.strong.map((s) => <div key={s} style={{ fontSize: 13, display: "flex", gap: 6, marginBottom: 6 }}><CheckCircle2 size={14} color="var(--good)" />{s}</div>)}
          <div style={{ fontWeight: 700, margin: "14px 0 10px" }}>Weak areas</div>
          {report.weak.map((s) => <div key={s} style={{ fontSize: 13, display: "flex", gap: 6, marginBottom: 6 }}><XCircle size={14} color="var(--bad)" />{s}</div>)}
        </div>
      </div>

      <div className="card" style={{ padding: 20, marginTop: 16 }}>
        <div style={{ fontWeight: 700, marginBottom: 8, display: "flex", alignItems: "center", gap: 8 }}><BookOpen size={16} color="var(--violet)" /> Suggested topics to study</div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>{report.suggestedTopics.map((t) => <span key={t} className="pill">{t}</span>)}</div>
        <div style={{ fontWeight: 700, margin: "16px 0 6px" }}>Final AI recommendation</div>
        <div style={{ fontSize: 13.5 }}>{report.recommendation}</div>
      </div>

      <div className="card" style={{ padding: 16, marginTop: 16, background: "var(--violet-soft)", border: "1px solid var(--violet)", display: "flex", gap: 10, alignItems: "center" }}>
        <Sparkles size={18} color="var(--violet)" /> <div style={{ fontSize: 13 }}>{tip}</div>
      </div>

      <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
        <button className="btn btn-primary" onClick={() => setScreen("setup")}><RotateCcw size={15} /> Take another mock interview</button>
        <button className="btn btn-secondary" onClick={() => setScreen("history")}>View all reports</button>
      </div>
    </div>
  );
}

/* ============================= HISTORY / ANALYTICS ============================= */

function HistoryScreen({ sessions, setScreen, viewReport }) {
  return (
    <div style={{ padding: 32, maxWidth: 820 }}>
      <div className="f-display" style={{ fontSize: 22, fontWeight: 700 }}>Previous reports</div>
      <p style={{ color: "var(--ink-soft)", fontSize: 13.5, marginTop: 4 }}>{sessions.length} interview{sessions.length===1?"":"s"} recorded.</p>
      <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 18 }}>
        {sessions.slice().reverse().map((s) => (
          <div key={s.id} className="card" style={{ padding: 16, display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: 14 }}>{s.type} · {s.difficulty}</div>
              <div style={{ fontSize: 12, color: "var(--ink-soft)" }}>{new Date(s.date).toLocaleDateString()}</div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
              <div style={{ textAlign: "center" }}><div className="f-mono" style={{ fontWeight: 700 }}>{s.overall.toFixed(1)}</div><div style={{ fontSize: 11, color: "var(--ink-soft)" }}>score</div></div>
              <div style={{ textAlign: "center" }}><div className="f-mono" style={{ fontWeight: 700 }}>{s.percentage}%</div><div style={{ fontSize: 11, color: "var(--ink-soft)" }}>percentage</div></div>
              <button className="btn btn-secondary" onClick={() => viewReport(s)}>View report</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AnalyticsScreen({ sessions }) {
  const chartData = sessions.map((s, i) => ({ name: `#${i + 1}`, score: s.overall, communication: s.communication, confidence: s.confidence }));
  const avg = sessions.length ? sessions.reduce((s, x) => s + x.overall, 0) / sessions.length : 0;
  return (
    <div style={{ padding: 32, maxWidth: 820 }}>
      <div className="f-display" style={{ fontSize: 22, fontWeight: 700 }}>Performance analytics</div>
      <p style={{ color: "var(--ink-soft)", fontSize: 13.5, marginTop: 4 }}>Average overall score: <strong className="f-mono">{avg.toFixed(1)}/10</strong></p>

      <div className="card" style={{ padding: 20, marginTop: 18 }}>
        <div style={{ fontWeight: 700, marginBottom: 10 }}>Score trend across attempts</div>
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={chartData}>
            <CartesianGrid stroke="var(--line)" />
            <XAxis dataKey="name" tick={{ fontSize: 11 }} />
            <YAxis domain={[0, 10]} tick={{ fontSize: 11 }} />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="score" stroke="var(--blue)" strokeWidth={2.5} name="Overall" />
            <Line type="monotone" dataKey="communication" stroke="var(--violet)" strokeWidth={2} name="Communication" />
            <Line type="monotone" dataKey="confidence" stroke="var(--warn)" strokeWidth={2} name="Confidence" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="card" style={{ padding: 20, marginTop: 16 }}>
        <div style={{ fontWeight: 700, marginBottom: 10 }}>Score by attempt</div>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={chartData}>
            <CartesianGrid stroke="var(--line)" />
            <XAxis dataKey="name" tick={{ fontSize: 11 }} />
            <YAxis domain={[0, 10]} tick={{ fontSize: 11 }} />
            <Tooltip />
            <Bar dataKey="score" fill="var(--violet)" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

/* ============================= PROFILE ============================= */

function ProfileScreen({ user }) {
  return (
    <div style={{ padding: 32, maxWidth: 520 }}>
      <div className="f-display" style={{ fontSize: 22, fontWeight: 700 }}>Profile</div>
      <div className="card" style={{ padding: 24, marginTop: 18 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 18 }}>
          <div style={{ width: 54, height: 54, borderRadius: "50%", background: "linear-gradient(135deg, var(--blue), var(--violet))",
            display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontWeight: 700, fontSize: 20 }}>
            {user.name.split(" ").map(n=>n[0]).slice(0,2).join("")}
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 16 }}>{user.name}</div>
            <div style={{ fontSize: 13, color: "var(--ink-soft)" }}>{user.email}</div>
          </div>
        </div>
        {[["College", "Sumathi Reddy Institute of Technology for Women"], ["Branch", "CSE (AI & ML)"], ["Graduation year", "2026"]].map(([l, v]) => (
          <div key={l} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderTop: "1px solid var(--line)" }}>
            <span style={{ fontSize: 13, color: "var(--ink-soft)" }}>{l}</span><span style={{ fontSize: 13, fontWeight: 600 }}>{v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============================= ADMIN ============================= */

const MOCK_STUDENTS = [
  { id: 1, name: "Joru Bhavani", email: "joru@example.com", college: "SRITW", resumes: 1, sessions: 4, avg: 6.9 },
  { id: 2, name: "Ananya Rao", email: "ananya@example.com", college: "SRITW", resumes: 1, sessions: 2, avg: 5.4 },
  { id: 3, name: "Vikram Chowdary", email: "vikram@example.com", college: "KITSW", resumes: 0, sessions: 0, avg: 0 },
  { id: 4, name: "Sneha Patel", email: "sneha@example.com", college: "VNRVJIET", resumes: 1, sessions: 6, avg: 7.8 },
  { id: 5, name: "Rahul Menon", email: "rahul@example.com", college: "CBIT", resumes: 1, sessions: 3, avg: 6.1 },
];

function AdminScreen() {
  const [students, setStudents] = useState(MOCK_STUDENTS);
  const totalSessions = students.reduce((s, x) => s + x.sessions, 0);
  return (
    <div style={{ padding: 32, maxWidth: 900 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <Shield size={20} color="var(--violet)" />
        <div className="f-display" style={{ fontSize: 22, fontWeight: 700 }}>Admin console</div>
      </div>
      <div style={{ display: "flex", gap: 14, marginTop: 18, flexWrap: "wrap" }}>
        <StatCard icon={Users} label="Registered students" value={students.length} accent="var(--blue)" />
        <StatCard icon={FileText} label="Total interviews run" value={totalSessions} accent="var(--violet)" />
        <StatCard icon={GraduationCap} label="Colleges" value={new Set(students.map(s=>s.college)).size} accent="linear-gradient(135deg, var(--blue), var(--violet))" />
      </div>

      <div className="card" style={{ marginTop: 20, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ background: "var(--violet-soft)", textAlign: "left" }}>
              {["Name", "Email", "College", "Resumes", "Sessions", "Avg score", ""].map((h) => (
                <th key={h} style={{ padding: "10px 14px", fontWeight: 700, color: "var(--ink-soft)", fontSize: 11.5, textTransform: "uppercase" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {students.map((s) => (
              <tr key={s.id} style={{ borderTop: "1px solid var(--line)" }}>
                <td style={{ padding: "10px 14px", fontWeight: 600 }}>{s.name}</td>
                <td style={{ padding: "10px 14px", color: "var(--ink-soft)" }}>{s.email}</td>
                <td style={{ padding: "10px 14px" }}>{s.college}</td>
                <td style={{ padding: "10px 14px" }}>{s.resumes}</td>
                <td style={{ padding: "10px 14px" }}>{s.sessions}</td>
                <td style={{ padding: "10px 14px" }} className="f-mono">{s.avg > 0 ? s.avg.toFixed(1) : "—"}</td>
                <td style={{ padding: "10px 14px" }}>
                  <button className="btn btn-danger" onClick={() => setStudents(students.filter((x) => x.id !== s.id))}>
                    <Trash2 size={13} /> Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ============================= APP ROOT ============================= */

export default function App() {
  useFonts();
  const [dark, setDark] = useState(false);
  const [screen, setScreen] = useState("auth");
  const [isAdmin, setIsAdmin] = useState(false);
  const [user, setUser] = useState(null);
  const [resumeData, setResumeData] = useState(null);
  const [config, setConfig] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [sessions, setSessions] = useState(seedPastSessions());
  const [activeSession, setActiveSession] = useState(null);

  const handleLogin = (u) => { setUser(u); setIsAdmin(false); setScreen("dashboard"); };
  const handleAdminLogin = () => { setIsAdmin(true); setUser({ name: "Admin" }); setScreen("admin"); };

  const startInterview = (cfg) => {
    setConfig(cfg);
    setQuestions(generateQuestions(cfg));
    setScreen("interview");
  };

  const finishInterview = (session) => {
    const report = buildReport(session);
    const full = {
      id: "s-" + Date.now(), date: new Date().toISOString(), config,
      type: config.type, difficulty: config.difficulty,
      overall: report.overall, percentage: report.percentage, correct: report.correct, incorrect: report.incorrect,
      communication: report.communication, confidence: report.confidence,
      questions: session.questions, answers: session.answers, report,
    };
    setSessions((s) => [...s, full]);
    setActiveSession(full);
    setScreen("report");
  };

  if (screen === "auth") {
    return (
      <div className="isim-root">
        <Style dark={dark} />
        <AuthScreen onLogin={handleLogin} onAdminLogin={handleAdminLogin} />
      </div>
    );
  }

  return (
    <div className="isim-root" style={{ display: "flex", minHeight: 640 }}>
      <Style dark={dark} />
      <Sidebar screen={screen} setScreen={setScreen} dark={dark} setDark={setDark} user={user} isAdmin={isAdmin} />
      <div className="isim-scroll" style={{ flex: 1, overflowY: "auto", maxHeight: 720 }}>
        {isAdmin && screen === "admin" && <AdminScreen />}
        {!isAdmin && screen === "dashboard" && (
          <DashboardScreen user={user} sessions={sessions} setScreen={setScreen} resumeUploaded={!!resumeData} />
        )}
        {!isAdmin && screen === "resume" && (
          <ResumeUploadScreen setScreen={setScreen} resumeData={resumeData} onConfirm={setResumeData} />
        )}
        {!isAdmin && screen === "setup" && (
          <InterviewSetupScreen onStart={startInterview} resumeUploaded={!!resumeData} setScreen={setScreen} />
        )}
        {!isAdmin && screen === "interview" && (
          <InterviewScreen config={config} questions={questions} onFinish={finishInterview} setScreen={setScreen} />
        )}
        {!isAdmin && screen === "report" && <ReportScreen session={activeSession} setScreen={setScreen} />}
        {!isAdmin && screen === "history" && (
          <HistoryScreen sessions={sessions} setScreen={setScreen} viewReport={(s) => { setActiveSession(s); setScreen("report"); }} />
        )}
        {!isAdmin && screen === "analytics" && <AnalyticsScreen sessions={sessions} />}
        {!isAdmin && screen === "profile" && <ProfileScreen user={user} />}
      </div>
    </div>
  );
}
