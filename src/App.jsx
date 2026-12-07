import React, { useMemo, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import {
  ArrowRight, BookOpen, Check, ChevronDown, Copy, GraduationCap,
  Lightbulb, LoaderCircle, Menu, RotateCcw, Shapes, Sparkles, Target
} from "lucide-react";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = supabaseUrl && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

const topics = ["Perimeter", "Area", "Angles", "Triangles", "Quadrilaterals", "Mixed geometry"];

const demoResult = {
  concept: "Perimeter of a rectangle",
  likely_misconception: "The answer 40 suggests the student may have calculated the area (8 × 5) instead of the perimeter. Area measures the space inside a shape; perimeter measures the distance around its outside.",
  diagnosis_confidence: "Possible explanation",
  diagnosis_basis: "The student's working was not provided, so this is a hypothesis based on the final answer only.",
  teaching_tip: "Ask the student to trace the outside edge of the rectangle with a finger. Then have them add all four side lengths: 8 + 5 + 8 + 5.",
  questions: [
    {
      question: "A rectangle is 7 cm long and 3 cm wide. What is its perimeter?",
      answer: "20 cm",
      step_by_step_explanation: "1. Perimeter means the distance around the shape. 2. Add all four sides: 7 + 3 + 7 + 3. 3. The total is 20 cm."
    },
    {
      question: "A rectangular garden is 9 m long and 4 m wide. How many metres of edging are needed to go all the way around it?",
      answer: "26 m",
      step_by_step_explanation: "1. Edging goes around the garden, so find the perimeter. 2. Add the opposite sides: 9 + 4 + 9 + 4. 3. The total is 26 m."
    },
    {
      question: "A rectangle has a perimeter of 30 cm. Its length is 9 cm. What is its width?",
      answer: "6 cm",
      step_by_step_explanation: "1. Two lengths total 9 + 9 = 18 cm. 2. The two widths together are 30 − 18 = 12 cm. 3. One width is 12 ÷ 2 = 6 cm."
    }
  ]
};

function Header({ onStart }) {
  return <header className="topbar">
    <a className="brand" href="#home" aria-label="MathPilot AI home">
      <span className="brand-mark"><Shapes size={21}/></span>
      <span>MathPilot <b>AI</b></span>
    </a>
    <nav><a href="#how">How it works</a><a href="#about">About</a></nav>
    <button className="nav-cta" onClick={onStart}>Open workspace <ArrowRight size={16}/></button>
  </header>;
}

function ResultPanel({ result, onReset }) {
  const [copied, setCopied] = useState(false);
  const copyText = useMemo(() => {
    if (!result) return "";
    return [
      `Concept: ${result.concept}`,
      `Likely misconception: ${result.likely_misconception}`,
      `Diagnosis: ${result.diagnosis_confidence}. ${result.diagnosis_basis}`,
      `Teaching tip: ${result.teaching_tip}`,
      ...result.questions.map((q, i) => `Practice ${i + 1}: ${q.question}\nAnswer: ${q.answer}\n${q.step_by_step_explanation}`)
    ].join("\n\n");
  }, [result]);

  async function copyResults() {
    try {
      await navigator.clipboard.writeText(copyText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt("Copy your results:", copyText);
    }
  }

  return <section className="results" aria-live="polite">
    <div className="result-heading">
      <div><span className="eyebrow">YOUR LEARNING PLAN</span><h2>Let’s turn this into progress.</h2></div>
      <div className="result-actions">
        <button className="button button-quiet" onClick={copyResults}><Copy size={15}/>{copied ? "Copied" : "Copy results"}</button>
        <button className="button button-quiet" onClick={onReset}><RotateCcw size={15}/> Try another</button>
      </div>
    </div>
    {result.demo && <div className="demo-banner"><Sparkles size={16}/> DEMO MODE — sample output only. Connect the secure AI backend for a real analysis.</div>}
    <div className="result-card diagnosis-card">
      <div className="card-kicker"><Target size={17}/> CONCEPT & MISCONCEPTION</div>
      <h3>{result.concept}</h3>
      <p>{result.likely_misconception}</p>
      <div className="diagnosis-note"><b>{result.diagnosis_confidence}</b><span>{result.diagnosis_basis}</span></div>
    </div>
    <div className="tip-card"><Lightbulb size={20}/><div><b>A tip for the adult helping</b><p>{result.teaching_tip}</p></div></div>
    <div className="practice-title"><div><span className="eyebrow">TARGETED PRACTICE</span><h3>Three ways to practise</h3></div><span className="practice-count">3 QUESTIONS</span></div>
    <div className="question-list">
      {result.questions.map((q, i) => <article className="question-card" key={i}>
        <div className="question-top"><span className="question-number">0{i + 1}</span><span className="level">{["Build confidence", "Apply the idea", "Stretch your thinking"][i]}</span></div>
        <h4>{q.question}</h4>
        <details><summary>Reveal answer & explanation <ChevronDown size={16}/></summary>
          <div className="answer-box"><div className="answer-line"><Check size={16}/><b>Answer: {q.answer}</b></div><p>{q.step_by_step_explanation}</p></div>
        </details>
      </article>)}
    </div>
  </section>;
}

export default function App() {
  const [grade, setGrade] = useState("Grade 4");
  const [topic, setTopic] = useState("Perimeter");
  const [question, setQuestion] = useState("");
  const [studentAnswer, setStudentAnswer] = useState("");
  const [working, setWorking] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [mobileMenu, setMobileMenu] = useState(false);

  function goToWorkspace() {
    document.getElementById("workspace")?.scrollIntoView({ behavior: "smooth" });
  }

  function loadExample() {
    setGrade("Grade 4");
    setTopic("Perimeter");
    setQuestion("A rectangle is 8 cm long and 5 cm wide. What is its perimeter?");
    setStudentAnswer("40 cm");
    setWorking("");
    setError("");
    setResult(null);
    goToWorkspace();
  }

  async function analyze(e) {
    e.preventDefault();
    setError("");
    setResult(null);
    if (!question.trim() || !studentAnswer.trim()) {
      setError("Please enter the original question and the student's answer.");
      return;
    }
    setLoading(true);
    try {
      if (supabase) {
        const { data, error: fnError } = await supabase.functions.invoke("analyze-geometry", {
          body: { grade, topic, question: question.trim(), studentAnswer: studentAnswer.trim(), working: working.trim() }
        });
        if (fnError) throw fnError;
        if (!data || !Array.isArray(data.questions) || data.questions.length !== 3) {
          throw new Error("The analysis response was incomplete. Please try again.");
        }
        setResult({ ...data, demo: false });
      } else {
        await new Promise(resolve => setTimeout(resolve, 650));
        const isDemoExample = /8\s*cm/i.test(question) && /5\s*cm/i.test(question) && /40/.test(studentAnswer);
        if (isDemoExample) {
          setResult({ ...demoResult, demo: true });
        } else {
          setResult({
            ...demoResult,
            concept: `${topic} — sample demonstration`,
            likely_misconception: "This is a demonstration placeholder, not an analysis of the submitted answer. Connect the secure AI backend to receive a question-specific diagnosis and new practice questions.",
            diagnosis_confidence: "Not diagnosed",
            diagnosis_basis: "The live AI service is not configured in this copy of the app.",
            teaching_tip: "Use the worked example to explore the layout. Once the backend is connected, this tip will be generated from the student's actual work.",
            demo: true
          });
        }
      }
    } catch (err) {
      setError(err?.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setQuestion("");
    setStudentAnswer("");
    setWorking("");
    setResult(null);
    setError("");
  }

  return <div id="home">
    <Header onStart={goToWorkspace}/>
    <main>
      <section className="hero">
        <div className="hero-copy">
          <div className="hero-pill"><span className="pulse-dot"/> FOR GRADES 4–5 · GEOMETRY</div>
          <h1>Turn math mistakes<br/><span>into aha moments.</span></h1>
          <p className="hero-sub">Understand the thinking behind a wrong answer. Give every learner three fresh ways to master the idea.</p>
          <div className="hero-buttons"><button className="button button-primary" onClick={goToWorkspace}>Start analysing <ArrowRight size={17}/></button><button className="button button-secondary" onClick={loadExample}>Try the sample <BookOpen size={16}/></button></div>
          <div className="trust-line"><span><Check size={14}/> Teacher & parent friendly</span><span><Check size={14}/> No student account needed</span></div>
        </div>
        <div className="hero-visual" aria-label="Illustration of geometry shapes and a learning insight card">
          <div className="floating-shape shape-square"></div><div className="floating-shape shape-triangle"></div><div className="floating-shape shape-circle"></div>
          <div className="insight-card">
            <div className="insight-top"><span className="mini-icon"><Sparkles size={16}/></span><span>LEARNING INSIGHT</span><span className="insight-live">SAMPLE</span></div>
            <div className="mini-question">A rectangle is 8 cm × 5 cm. Find its perimeter.</div>
            <div className="wrong-answer"><span>Student answer</span><b>40 cm</b></div>
            <div className="insight-divider"></div>
            <div className="insight-found"><span className="check-circle"><Check size={13}/></span><div><b>Let's look at the idea</b><p>40 is the area. Perimeter measures the distance around.</p></div></div>
            <div className="mini-tags"><span>Understand</span><span>Practise</span><span>Grow</span></div>
          </div>
          <div className="visual-caption">Every mistake is a clue.</div>
        </div>
      </section>

      <section className="steps-section" id="how">
        <div className="section-intro"><span className="eyebrow">A BETTER WAY TO PRACTISE</span><h2>From “I got it wrong”<br/>to “I understand now.”</h2></div>
        <div className="steps-grid">
          <div className="step-card"><span className="step-icon"><BookOpen/></span><span className="step-no">01</span><h3>Enter the mistake</h3><p>Add the original question, the student's answer and, if available, their working.</p></div>
          <div className="step-card"><span className="step-icon"><Lightbulb/></span><span className="step-no">02</span><h3>Understand the thinking</h3><p>Explore a likely misconception, with uncertainty made clear when working is missing.</p></div>
          <div className="step-card"><span className="step-icon"><GraduationCap/></span><span className="step-no">03</span><h3>Practise with purpose</h3><p>Build understanding through three varied questions and clear explanations.</p></div>
        </div>
      </section>

      <section className="workspace-section" id="workspace">
        <div className="workspace-heading"><div><span className="eyebrow">THE MATHPILOT WORKSPACE</span><h2>Let’s work through a mistake.</h2><p>A small detail can reveal a big learning opportunity.</p></div><div className="workspace-badge"><Shapes size={17}/> Geometry coach</div></div>
        <div className="workspace-layout">
          <form className="input-card" onSubmit={analyze}>
            <div className="form-top"><div><span className="form-step">STEP 1</span><h3>Tell us about the question</h3></div><span className="optional-label">About 1 minute</span></div>
            <div className="field-row">
              <label>Grade<select value={grade} onChange={e => setGrade(e.target.value)}><option>Grade 4</option><option>Grade 5</option></select></label>
              <label>Geometry topic<select value={topic} onChange={e => setTopic(e.target.value)}>{topics.map(t => <option key={t}>{t}</option>)}</select></label>
            </div>
            <label className="field-label" htmlFor="question">Original math question <span className="required">*</span></label>
            <textarea id="question" rows="3" placeholder="e.g. A rectangle is 8 cm long and 5 cm wide. What is its perimeter?" value={question} onChange={e => setQuestion(e.target.value)} />
            <label className="field-label" htmlFor="answer">Student's answer <span className="required">*</span></label>
            <input id="answer" placeholder="e.g. 40 cm" value={studentAnswer} onChange={e => setStudentAnswer(e.target.value)} />
            <label className="field-label" htmlFor="working">Student's working or explanation <span className="optional-label">Optional</span></label>
            <textarea id="working" rows="3" placeholder="e.g. I multiplied 8 by 5 because that is how I find the answer." value={working} onChange={e => setWorking(e.target.value)} />
            <div className="privacy-note"><span className="lock-dot"/> Please don't enter a child's name or personal details.</div>
            {error && <div className="error-message" role="alert">{error}</div>}
            <button className="button button-primary analyze-button" type="submit" disabled={loading}>{loading ? <><LoaderCircle className="spin" size={17}/> Analysing…</> : <>Analyse my mistake <Sparkles size={17}/></>}</button>
            <p className="form-footnote">Your input is not saved by this demo website.</p>
          </form>
          <aside className="preview-card">
            <div className="preview-header"><span className="preview-icon"><Target size={18}/></span><div><b>What you’ll get</b><span>A clearer next step</span></div></div>
            <div className="preview-item"><span className="preview-number">01</span><div><b>Likely misconception</b><p>A child-friendly explanation of what may have gone wrong.</p></div></div>
            <div className="preview-item"><span className="preview-number">02</span><div><b>Three fresh questions</b><p>Same core idea, with variety and a gentle increase in challenge.</p></div></div>
            <div className="preview-item"><span className="preview-number">03</span><div><b>Answers that teach</b><p>Step-by-step solutions and a practical teaching tip.</p></div></div>
            <div className="preview-bottom"><Sparkles size={17}/><span>Built to encourage understanding, not just memorising.</span></div>
          </aside>
        </div>
        {result && <ResultPanel result={result} onReset={reset}/>}
        {!result && <div className="empty-hint"><span className="empty-icon"><Shapes size={19}/></span><div><b>Your learning plan will appear here</b><p>Fill in the question and answer, then choose “Analyse my mistake”.</p></div></div>}
      </section>

      <section className="about-section" id="about">
        <div className="about-mark"><Shapes size={24}/></div><div><span className="eyebrow">A NOTE FROM MATHPILOT</span><h2>Curiosity grows when mistakes feel safe.</h2><p>MathPilot AI is designed to help adults respond to a wrong answer with a better question. It focuses on understanding, encouragement and purposeful practice for elementary geometry learners.</p></div>
      </section>
    </main>
    <footer><a className="brand footer-brand" href="#home"><span className="brand-mark"><Shapes size={18}/></span><span>MathPilot <b>AI</b></span></a><span>Made for curious minds. © {new Date().getFullYear()} MathPilot AI</span><a href="#how">How it works</a></footer>
  </div>;
}