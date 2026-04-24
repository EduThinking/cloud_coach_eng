/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Cloud as CloudIcon, 
  ChevronRight, 
  ChevronLeft, 
  CheckCircle2, 
  MessageCircle, 
  RefreshCcw,
  ArrowRight,
  Sparkles,
  Download,
  PartyPopper,
  FileDown,
  FileImage
} from 'lucide-react';
import confetti from 'canvas-confetti';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { GoogleGenAI } from "@google/genai";
import { TOCCloudData, Step } from './types';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const INITIAL_DATA: TOCCloudData = {
  parties: '',
  wantD: '',
  wantDPrime: '',
  needB: '',
  needC: '',
  objectiveA: '',
  assumptionsBD: [],
  assumptionsCDPrime: [],
  solutionsDPrimeB: [],
  solutionsDC: [],
};

const STEPS: { id: Step; label: string }[] = [
  { id: 'intro', label: 'Start' },
  { id: 'step0', label: 'Identify Parties' },
  { id: 'step1', label: 'Input Wants' },
  { id: 'step2', label: 'Analyze Needs' },
  { id: 'step3', label: 'Common Objective' },
  { id: 'review', label: 'Logic Check' },
  { id: 'step4', label: 'Hidden Assumptions' },
  { id: 'step5', label: 'Win-Win Solutions' },
  { id: 'final', label: 'Complete' },
];

export default function App() {
  const [step, setStep] = useState<Step>('intro');
  const [data, setData] = useState<TOCCloudData>(INITIAL_DATA);
  const [tempAssumption, setTempAssumption] = useState('');

  const currentStepIndex = STEPS.findIndex(s => s.id === step);
  const [isChecking, setIsChecking] = useState(false);
  const [coachingMessage, setCoachingMessage] = useState<string | null>(null);
  const [showCoaching, setShowCoaching] = useState(false);

  const handleStep1Validation = async () => {
    if (!data.wantD || !data.wantDPrime) return;
    
    setIsChecking(true);
    try {
      const prompt = `As a TOC(Theory of Constraints) Cloud Coach, please review the user's input.
The two conflicting Wants (D and D') must be opposite or mutually exclusive expressions.

Input Content:
D: "${data.wantD}"
D': "${data.wantDPrime}"

1. Are these two expressions sufficiently conflicting?
2. If yes, respond with ONLY "OK".
3. If they are not conflicting or the relationship is ambiguous, provide a gentle and friendly coaching comment in English.
   - Explain why they are not seen as a conflict.
   - Propose an example question to help the user refine it.
   - Keep the message short and clear (within 3-4 sentences).`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      });

      const result = response.text?.trim() || "";
      if (result.toUpperCase().includes("OK") && result.length < 10) {
        setStep('step2');
      } else {
        setCoachingMessage(result);
        setShowCoaching(true);
      }
    } catch (err) {
      console.error("Coaching Error:", err);
      setStep('step2');
    } finally {
      setIsChecking(false);
    }
  };

  const handleStep2Validation = async () => {
    if (!data.needB || !data.needC || !data.wantD || !data.wantDPrime) return;
    
    setIsChecking(true);
    try {
      const prompt = `As a TOC(Theory of Constraints) Cloud Coach, please review the user's input.
Validate the logical relationship between Need and Want.

Verification Items:
1. Is it absolutely necessary to do "${data.wantD}" (Want D) to satisfy "${data.needB}" (Need B)?
2. Is it absolutely necessary to do "${data.wantDPrime}" (Want D') to satisfy "${data.needC}" (Need C)?
3. Does doing "${data.wantD}" (Want D) make it difficult to achieve "${data.needC}" (Need C)? (Cross-conflict)
4. Does doing "${data.wantDPrime}" (Want D') make it difficult to achieve "${data.needB}" (Need B)? (Cross-conflict)

Input Content:
Need B: "${data.needB}"
Need C: "${data.needC}"
Want D: "${data.wantD}"
Want D': "${data.wantDPrime}"

Coaching Guidelines:
- If the logic is sound, respond with ONLY "OK".
- If the logic is awkward or causality is weak, write a friendly coaching comment in English.
- Focus on whether the "In order to... we must..." relationship and the "Cross-conflict" relationship hold.
- Keep the message short and clear (within 3-4 sentences).`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      });

      const result = response.text?.trim() || "";
      if (result.toUpperCase().includes("OK") && result.length < 10) {
        setStep('step3');
      } else {
        setCoachingMessage(result);
        setShowCoaching(true);
      }
    } catch (err) {
      console.error("Coaching Error:", err);
      setStep('step3');
    } finally {
      setIsChecking(false);
    }
  };

  const handleStep3Validation = async () => {
    if (!data.objectiveA || !data.needB || !data.needC) return;
    
    setIsChecking(true);
    try {
      const prompt = `As a TOC(Theory of Constraints) Cloud Coach, please review the user's input.
Verify the appropriateness of the Common Objective (A).

Verification Items:
1. Does the "Common Objective" encompass both needs (B and C) and represent a higher state where both are satisfied?
2. Logical Reading: Does it sound natural as "In order to [A], we must [B]" and "In order to [A], we must [C]"?
3. Is the "Common Objective" not just a physical combination of the two need sentences?
4. Is the common objective not too biased toward one side (B or C)?

Input Content:
Common Objective (A): "${data.objectiveA}"
Need B: "${data.needB}"
Need C: "${data.needC}"

Coaching Guidelines:
- If appropriate, respond with ONLY "OK".
- If there is an issue, provide a gentle and friendly coaching comment in English.
- Specifically, encourage the user to check "Why B/C is essential for A".
- Keep the message short and clear (within 3-4 sentences).`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      });

      const result = response.text?.trim() || "";
      if (result.toUpperCase().includes("OK") && result.length < 10) {
        setStep('review');
      } else {
        setCoachingMessage(result);
        setShowCoaching(true);
      }
    } catch (err) {
      console.error("Coaching Error:", err);
      setStep('review');
    } finally {
      setIsChecking(false);
    }
  };

  const handleStep4Validation = async () => {
    if (data.assumptionsBD.length === 0 && data.assumptionsCDPrime.length === 0) {
      setStep('step5');
      return;
    }
    
    setIsChecking(true);
    try {
      const prompt = `As a TOC(Theory of Constraints) Cloud Coach, please review the 'Assumptions' entered by the user.
Assumptions are the basis and reasons for "Why must we do that Want for the Need?".

Verification Items:
1. B-D Assumption: Is it a valid reason why we must do "${data.wantD}" for "${data.needB}"?
   (Input B-D Assumptions: ${data.assumptionsBD.join(', ')})
2. C-D' Assumption: Is it a valid reason why we must do "${data.wantDPrime}" for "${data.needC}"?
   (Input C-D' Assumptions: ${data.assumptionsCDPrime.join(', ')})

Coaching Guidelines:
- If the assumptions explain the logical connection well, respond with ONLY "OK".
- If an assumption is too abstract or irrelevant to causality, write a gentle coaching comment in English.
- Draw out specific thoughts so that the assumption can serve as a 'clue for a solution'.
- Keep the message short and clear (within 3-4 sentences).`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      });

      const result = response.text?.trim() || "";
      if (result.toUpperCase().includes("OK") && result.length < 10) {
        setStep('step5');
      } else {
        setCoachingMessage(result);
        setShowCoaching(true);
      }
    } catch (err) {
      console.error("Coaching Error:", err);
      setStep('step5');
    } finally {
      setIsChecking(false);
    }
  };

  const nextStep = () => {
    if (step === 'step1') {
      handleStep1Validation();
      return;
    }
    if (step === 'step2') {
      handleStep2Validation();
      return;
    }
    if (step === 'step3') {
      handleStep3Validation();
      return;
    }
    if (step === 'step4') {
      handleStep4Validation();
      return;
    }
    if (currentStepIndex < STEPS.length - 1) {
      setStep(STEPS[currentStepIndex + 1].id);
      window.scrollTo(0, 0);
    }
  };

  const prevStep = () => {
    if (currentStepIndex > 0) {
      setStep(STEPS[currentStepIndex - 1].id);
      window.scrollTo(0, 0);
    }
  };

  const resetData = () => {
    setData({
      parties: '',
      wantD: '',
      wantDPrime: '',
      needB: '',
      needC: '',
      objectiveA: '',
      assumptionsBD: [],
      assumptionsCDPrime: [],
      solutionsDPrimeB: [],
      solutionsDC: [],
    });
    setStep('intro');
    setCoachingMessage(null);
    setShowCoaching(false);
    setTempAssumption('');
    window.scrollTo(0, 0);
  };

  const updateData = (fields: Partial<TOCCloudData>) => {
    setData(prev => ({ ...prev, ...fields }));
  };

  const infographicRef = useRef<HTMLDivElement>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  const handleFinish = () => {
    if (data.solutionsDPrimeB.length === 0 && data.solutionsDC.length === 0) {
      alert('Please enter at least one solution.');
      return;
    }
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 }
    });
    setStep('final');
  };

  const downloadImage = async () => {
    if (!infographicRef.current) return;
    setIsDownloading(true);
    
    try {
      await document.fonts.ready;
      const originalScrollY = window.scrollY;
      window.scrollTo(0, 0);
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const element = infographicRef.current;
      const canvas = await html2canvas(element, {
        scale: 3,
        useCORS: true,
        allowTaint: false,
        backgroundColor: '#ffffff',
        logging: false,
        onclone: (clonedDoc) => {
          const el = clonedDoc.querySelector('.final-cloud-grid') as HTMLElement;
          if (el) {
            el.style.transform = 'none';
            el.style.margin = '0 auto';
          }
          const container = clonedDoc.getElementById('infographic-container') as HTMLElement;
          if (container) {
            container.style.backgroundColor = '#ffffff';
            container.style.borderRadius = '0';
          }

          const styleTags = clonedDoc.getElementsByTagName('style');
          for (let i = 0; i < styleTags.length; i++) {
            let css = styleTags[i].innerHTML;
            if (css.includes('oklab') || css.includes('oklch') || css.includes('color-mix')) {
              css = css.replace(/oklab\([^)]+\)/g, '#2563eb'); 
              css = css.replace(/oklch\([^)]+\)/g, '#2563eb');
              css = css.replace(/color-mix\([^)]+\)/g, '#2563eb');
              styleTags[i].innerHTML = css;
            }
          }

          const allElements = clonedDoc.getElementsByTagName('*');
          for (let i = 0; i < allElements.length; i++) {
            const node = allElements[i] as HTMLElement;
            if (node.style) {
              node.style.fontFamily = '"Pretendard", -apple-system, sans-serif';
              node.style.letterSpacing = 'normal';
              node.style.fontVariantLigatures = 'none';
              (node.style as any).fontKerning = 'none';
              (node.style as any).webkitFontSmoothing = 'antialiased';
              
              if (node.classList.contains('node-content')) {
                 node.style.overflow = 'visible';
                 node.style.wordBreak = 'keep-all';
                 node.style.whiteSpace = 'normal';
                 node.style.textOverflow = 'clip';
              }

              if (node.tagName === 'SPAN' || node.tagName === 'P' || node.tagName === 'LI' || node.tagName === 'DIV') {
                node.style.opacity = '1';
              }

              if (node.style.backgroundColor?.includes('oklab') || node.style.backgroundColor?.includes('color-mix')) {
                node.style.backgroundColor = '#ffffff';
              }
              if (node.style.color?.includes('oklab') || node.style.color?.includes('color-mix')) {
                node.style.color = '#1e293b';
              }
              if (node.style.borderColor?.includes('oklab') || node.style.borderColor?.includes('color-mix')) {
                node.style.borderColor = '#e2e8f0';
              }
              
              if (node.classList.contains('assumption-display-box')) {
                node.style.backgroundColor = '#2563eb';
                node.querySelectorAll('li').forEach(li => (li as HTMLElement).style.color = '#ffffff');
              }
              if (node.classList.contains('solution-display-box')) {
                node.style.backgroundColor = '#f59e0b';
                node.querySelectorAll('li').forEach(li => (li as HTMLElement).style.color = '#ffffff');
              }
            }
          }
        }
      });

      await new Promise(resolve => setTimeout(resolve, 500));
      const imgData = canvas.toDataURL('image/png', 1.0);
      window.scrollTo(0, originalScrollY);
      const link = document.createElement('a');
      link.href = imgData;
      link.download = `Cloud_Thinking_Tool_${data.parties || 'Result'}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Image generation error:', error);
      alert('An error occurred during image generation. Please use the browser capture function.');
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-bg-base overflow-hidden">
      {/* Coaching Modal */}
      <AnimatePresence>
        {showCoaching && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-text-main/40 backdrop-blur-md"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              className="bg-white rounded-[2rem] shadow-2xl max-w-lg w-full overflow-hidden border border-border-base"
            >
              <div className="p-10 space-y-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-primary-light rounded-2xl flex items-center justify-center text-primary text-2xl shadow-inner">
                    ✨
                  </div>
                  <h3 className="text-2xl font-black text-text-main tracking-tight">TOC Coach's Advice</h3>
                </div>
                <div className="bg-bg-base/50 p-6 rounded-2xl border border-border-base min-h-[120px] flex items-center">
                  <p className="text-text-main leading-relaxed font-medium text-lg whitespace-pre-wrap">
                    {coachingMessage}
                  </p>
                </div>
              </div>
              <div className="flex gap-4 pt-4">
                <button 
                  onClick={() => setShowCoaching(false)}
                  className="flex-1 py-4 px-6 rounded-2xl border border-border-base text-text-muted font-bold hover:bg-bg-base transition-all"
                >
                  Edit Input
                </button>
                <button 
                  onClick={() => {
                    const nextStepMap = {
                      'step1': 'step2',
                      'step2': 'step3',
                      'step3': 'review',
                      'review': 'step4',
                      'step4': 'step5'
                    };
                    setShowCoaching(false);
                    setStep((nextStepMap as any)[step] || step);
                  }}
                  className="flex-1 py-4 px-6 rounded-2xl bg-primary text-white font-bold shadow-lg shadow-primary/20 hover:scale-[1.02] transition-all"
                >
                  Proceed Anyway
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <header className="h-16 px-6 bg-white border-b border-border-base flex items-center justify-between shrink-0 overflow-x-auto custom-scrollbar">
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 bg-primary-light rounded-full flex items-center justify-center text-primary text-xl">
            ☁️
          </div>
          <span className="font-extrabold text-sm text-primary tracking-tight whitespace-nowrap">Cloud Thinking Tool Coach</span>
        </div>
        
        <nav className="flex gap-1.5 items-center ml-4">
          {STEPS.filter(s => s.id !== 'intro' && s.id !== 'final').map((s, idx) => {
            const stepIdx = STEPS.findIndex(st => st.id === s.id);
            const isCompleted = stepIdx < currentStepIndex;
            const isActive = step === s.id;
            
            return (
              <div 
                key={s.id}
                className={`px-3 py-1.5 rounded-full text-[0.65rem] font-bold transition-all whitespace-nowrap ${
                  isActive ? 'bg-primary text-white shadow-lg shadow-primary/20 scale-105' : 
                  isCompleted ? 'bg-primary-light text-primary' : 'bg-border-base text-text-muted'
                }`}
              >
                Step {idx}. {s.label}
              </div>
            );
          })}
        </nav>
      </header>

      {step === 'intro' ? (
        <main className="flex-1 overflow-auto flex items-center justify-center p-6">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center space-y-10 max-w-2xl px-12 py-16 bg-white rounded-3xl border border-border-base shadow-2xl relative overflow-hidden"
          >
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-primary/5 rounded-full blur-3xl" />
            <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-accent/5 rounded-full blur-3xl" />
            
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-primary-light text-primary mb-2 shadow-inner">
               <Sparkles size={32} />
            </div>
            
            <div className="space-y-4">
              <h2 className="text-4xl font-black tracking-tight text-text-main leading-tight">
                Resolve Conflicts Logically<br />
                <span className="text-primary">Cloud Thinking Coaching</span>
              </h2>
              <p className="text-lg text-text-muted font-medium">
                Discover the hidden needs behind conflicting wants<br />
                and create a 'win-win' solution for everyone.
              </p>
            </div>

            <div className="flex flex-col gap-4 items-center">
              <button 
                onClick={nextStep}
                className="group relative bg-primary text-white px-12 py-5 rounded-2xl text-xl font-bold hover:scale-105 transition-all shadow-[0_10px_30px_-10px_rgba(37,99,235,0.4)] flex items-center gap-2"
              >
                Start Coaching <ChevronRight size={24} className="group-hover:translate-x-1 transition-transform" />
              </button>
              {data.parties && (
                <button onClick={resetData} className="text-text-muted hover:text-primary text-sm font-semibold underline underline-offset-4">
                  Reset info and start fresh
                </button>
              )}
            </div>
          </motion.div>
        </main>
      ) : (
        <main className="flex-1 flex overflow-hidden">
          {/* Sidebar / Coach Panel */}
          <aside className="w-[380px] bg-white border-r border-border-base flex flex-col shrink-0 overflow-hidden shadow-xl z-20">
            <div className="p-8 space-y-8 flex-1 overflow-y-auto custom-scrollbar">
              <div className="flex items-center gap-3 font-extrabold text-text-main text-sm">
                <div className="w-8 h-8 bg-primary-light rounded-full flex items-center justify-center text-primary">💬</div>
                TOC Coach
              </div>

              <AnimatePresence mode="wait">
                <motion.div 
                  key={step}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-8"
                >
                  <div className="bg-bg-base p-6 rounded-2xl text-[0.95rem] leading-relaxed relative border border-border-base shadow-inner">
                    <div className="absolute left-6 -top-2 w-4 h-4 bg-bg-base border-t border-l border-border-base rotate-45" />
                    <p className="font-bold text-text-main mb-2">Step {currentStepIndex}. {STEPS[currentStepIndex].label}</p>
                    <p className="text-text-muted">{COACH_TIPS[step] || "Please enter the following."}</p>
                  </div>

                  <div className="space-y-6">
                    {step === 'step0' && (
                       <InputField 
                        label="Who is the conflict between?"
                        placeholder="e.g., Parent and Child"
                        value={data.parties}
                        onChange={(val) => updateData({ parties: val })}
                      />
                    )}
                    {step === 'step1' && (
                      <div className="space-y-4">
                        <InputField label="Want D" placeholder="e.g., I want to play more games" value={data.wantD} onChange={(val) => updateData({ wantD: val })} />
                        <InputField label="Want D'" placeholder="e.g., I must sleep now" value={data.wantDPrime} onChange={(val) => updateData({ wantDPrime: val })} />
                      </div>
                    )}
                    {step === 'step2' && (
                      <div className="space-y-4">
                        <InputField label="Need B (Reason for wanting D)" placeholder="e.g., Have fun and relieve stress" value={data.needB} onChange={(val) => updateData({ needB: val })} />
                        <InputField label="Need C (Reason for wanting D')" placeholder="e.g., Manage health and condition" value={data.needC} onChange={(val) => updateData({ needC: val })} />
                      </div>
                    )}
                    {step === 'step3' && (
                      <InputField label="Common Objective A" placeholder="e.g., Live healthy and happy" value={data.objectiveA} onChange={(val) => updateData({ objectiveA: val })} />
                    )}
                    {step === 'review' && (
                      <div className="p-4 bg-primary/5 rounded-xl border border-primary/20 space-y-4 text-[0.95rem] leading-relaxed text-text-main shadow-inner">
                        <p className="font-black text-primary mb-3 flex items-center gap-2">
                          <CheckCircle2 size={16} /> Reading Logic
                        </p>
                        
                        <div className="space-y-5">
                          <div className="space-y-1">
                            <p className="text-xs text-text-muted font-bold mb-1">Upper Logic (A-B-D):</p>
                            <p className="bg-white/50 p-3 rounded-lg border border-primary/10">
                              "In order to <b>{data.objectiveA || 'A'}</b>, we must <b>{data.needB || 'B'}</b>, and to do that, we must <b>{data.wantD || 'D'}</b>."
                            </p>
                          </div>
                          
                          <div className="space-y-1">
                            <p className="text-xs text-text-muted font-bold mb-1">Lower Logic (A-C-D'):</p>
                            <p className="bg-white/50 p-3 rounded-lg border border-primary/10">
                              "Also, in order to <b>{data.objectiveA || 'A'}</b>, we must <b>{data.needC || 'C'}</b>, and to do that, we must <b>{data.wantDPrime || "D'"}</b>."
                            </p>
                          </div>
                          
                          <div className="pt-3 border-t border-accent/10">
                            <p className="text-xs text-accent/60 font-bold mb-2">Conflict Check (D vs D'):</p>
                            <p className="text-accent font-black bg-accent/5 p-3 rounded-lg border border-accent/10">
                              However, <b>{data.wantD || 'D'}</b> and <b>{data.wantDPrime || "D'"}</b> are in conflict because they cannot happen at the same time.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                    {step === 'step4' && (
                      <div className="space-y-6">
                        <AssumptionInput 
                          label="Assumptions B-D" 
                          items={data.assumptionsBD} 
                          onAdd={(val) => updateData({ assumptionsBD: [...data.assumptionsBD, val] })} 
                          onRemove={(i) => updateData({ assumptionsBD: data.assumptionsBD.filter((_, idx) => idx !== i) })}
                        />
                        <AssumptionInput 
                          label="Assumptions C-D'" 
                          items={data.assumptionsCDPrime} 
                          onAdd={(val) => updateData({ assumptionsCDPrime: [...data.assumptionsCDPrime, val] })} 
                          onRemove={(i) => updateData({ assumptionsCDPrime: data.assumptionsCDPrime.filter((_, idx) => idx !== i) })}
                        />
                      </div>
                    )}
                    {step === 'step5' && (
                      <div className="space-y-6">
                        <SolutionInput 
                          label="Win-Win Solution (Satisfy B while D')" 
                          placeholder="e.g., Play more on weekends instead of weekdays" 
                          items={data.solutionsDPrimeB} 
                          onAdd={(val) => updateData({ solutionsDPrimeB: [...data.solutionsDPrimeB, val] })} 
                          onRemove={(i) => updateData({ solutionsDPrimeB: data.solutionsDPrimeB.filter((_, idx) => idx !== i) })}
                        />
                        <SolutionInput 
                          label="Win-Win Solution (Satisfy C while D)" 
                          placeholder="e.g., Use a reading light to not disturb others" 
                          items={data.solutionsDC} 
                          onAdd={(val) => updateData({ solutionsDC: [...data.solutionsDC, val] })} 
                          onRemove={(i) => updateData({ solutionsDC: data.solutionsDC.filter((_, idx) => idx !== i) })}
                        />
                      </div>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="p-8 border-t border-border-base bg-bg-base/50 space-y-4">
              <div className="flex gap-2">
                <button onClick={prevStep} className="flex-1 py-4 rounded-xl border border-border-base font-bold text-text-muted hover:bg-white transition-all flex items-center justify-center gap-1">
                  <ChevronLeft size={18} /> Back
                </button>
                {step === 'final' ? (
                  <button 
                    onClick={downloadImage} 
                    disabled={isDownloading}
                    className="flex-[2] py-4 rounded-xl bg-accent text-white font-black shadow-lg shadow-accent/20 flex items-center justify-center gap-2 hover:scale-[1.02] transition-all disabled:opacity-50"
                  >
                    {isDownloading ? (
                      <RefreshCcw size={18} className="animate-spin" />
                    ) : (
                      <>Save as Image <FileImage size={18} /></>
                    )}
                  </button>
                ) : step === 'step5' ? (
                  <button onClick={handleFinish} className="flex-[2] py-4 rounded-xl bg-accent text-white font-black shadow-lg shadow-accent/20 flex items-center justify-center gap-2 hover:scale-[1.02] transition-all">
                    Complete Thinking Cloud <PartyPopper size={20} />
                  </button>
                ) : (
                  <button 
                    onClick={nextStep} 
                    className="flex-[2] py-4 rounded-xl bg-primary text-white font-black shadow-lg shadow-primary/20 flex items-center justify-center gap-2 hover:scale-[1.02] transition-all disabled:opacity-50 disabled:scale-100"
                    disabled={
                      (step === 'step0' && !data.parties) ||
                      (step === 'step1' && (!data.wantD || !data.wantDPrime)) ||
                      (step === 'step2' && (!data.needB || !data.needC)) ||
                      (step === 'step3' && !data.objectiveA) ||
                      isChecking
                    }
                  >
                    {isChecking ? (
                      <RefreshCcw size={18} className="animate-spin" />
                    ) : (
                      <>Next Step <ChevronRight size={18} /></>
                    )}
                  </button>
                )}
              </div>
              <button onClick={resetData} className="w-full text-[0.65rem] font-bold text-text-muted/50 uppercase tracking-widest hover:text-text-muted">
                Create New Cloud (Reset Data)
              </button>
            </div>
          </aside>

          {/* Visualization Canvas */}
          <section className="flex-1 bg-bg-base p-10 flex flex-col items-center justify-center overflow-auto custom-scrollbar">
            {step === 'final' ? (
               <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="max-w-5xl w-full"
              >
                <div ref={infographicRef} id="infographic-container" className="bg-white p-16 rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.1)] border border-border-base relative overflow-hidden">
                  <header className="mb-16 text-center">
                     <h2 className="text-3xl font-black text-text-main mb-2">Cloud Thinking Tool</h2>
                     <p className="text-text-muted font-medium">Conflict Resolution Map between {data.parties}</p>
                  </header>
                  
                  <div className="final-cloud-grid mx-auto">
                    {/* SVG Arrows Overlay for Final Infographic */}
                    <svg className="absolute inset-0 w-full h-full pointer-events-none z-0" style={{ overflow: 'visible' }}>
                      <defs>
                        <marker id="final-arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto-start-reverse">
                          <polygon points="0 0, 10 3.5, 0 7" fill="#94a3b8" />
                        </marker>
                      </defs>
                      {/* D -> B */}
                      <path d="M 560 280 L 485 280" stroke="#94a3b8" strokeWidth="2" markerEnd="url(#final-arrowhead)" />
                      {/* D' -> C */}
                      <path d="M 560 460 L 485 460" stroke="#94a3b8" strokeWidth="2" markerEnd="url(#final-arrowhead)" />
                      {/* B -> A */}
                      <path d="M 260 280 L 185 370" stroke="#94a3b8" strokeWidth="2" fill="none" markerEnd="url(#final-arrowhead)" />
                      {/* C -> A */}
                      <path d="M 260 460 L 185 370" stroke="#94a3b8" strokeWidth="2" fill="none" markerEnd="url(#final-arrowhead)" />
                      
                      {/* Double Headed Conflict Zigzag Z-Shape D <-> D' */}
                      <path 
                        d="M 655 350 L 655 390 L 685 350 L 685 390" 
                        stroke="#94a3b8" 
                        strokeWidth="2.5" 
                        fill="none"
                        markerStart="url(#final-arrowhead)"
                        markerEnd="url(#final-arrowhead)"
                        strokeLinecap="round" 
                        strokeLinejoin="round"
                      />
                    </svg>

                    {/* Parties Indicator */}
                    {data.parties && (() => {
                      const parties = data.parties.split(/(?:and|vs|와|과|[,&/])/i).map(p => p.trim()).filter(p => p);
                      const [p1, p2] = parties.length >= 2 ? [parties[0], parties[1]] : [data.parties, ''];
                      return (
                        <div className="absolute left-[520px] top-[370px] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1.5 z-20 bg-white px-4 py-2 rounded-xl border border-border-base shadow-sm">
                          <span className="text-[0.7rem] font-black text-text-main leading-tight whitespace-nowrap">{p1}</span>
                          <div className="w-12 h-px bg-text-muted/50" />
                          <span className="text-[0.7rem] font-black text-text-main leading-tight whitespace-nowrap text-center">{p2}</span>
                        </div>
                      );
                    })()}

                    {/* Assumptions Top (B-D) */}
                    <div className="col-start-2 row-start-1 flex flex-col gap-2">
                      <div className="text-[0.6rem] font-black text-primary/40 uppercase text-center">B-D Assumptions</div>
                      <div className="assumption-display-box custom-scrollbar">
                        <ul className="list-none space-y-1">
                          {data.assumptionsBD.map((a, i) => <li key={i} className="text-[0.7rem] font-bold text-primary">• {a}</li>)}
                        </ul>
                      </div>
                    </div>

                    {/* Solutions Top (D' while B) */}
                    <div className="col-start-3 row-start-1 flex flex-col gap-2">
                       <div className="text-[0.6rem] font-black text-accent/40 uppercase text-center">Solution: D' while B</div>
                       <div className="solution-display-box custom-scrollbar">
                        <ul className="list-none space-y-1">
                          {data.solutionsDPrimeB.map((s, i) => <li key={i} className="text-[0.7rem] font-black text-white italic">→ {s}</li>)}
                        </ul>
                      </div>
                    </div>

                    {/* Main Nodes */}
                    <div className="col-start-1 row-start-2 row-span-2 flex items-center justify-center">
                      <VisualNode id="A" label="Common Objective" content={data.objectiveA} />
                    </div>

                    <div className="col-start-2 row-start-2 flex items-center justify-center">
                      <VisualNode id="B" label="Need" content={data.needB} />
                    </div>
                    <div className="col-start-2 row-start-3 flex items-center justify-center">
                      <VisualNode id="C" label="Need" content={data.needC} />
                    </div>

                    <div className="col-start-3 row-start-2 flex items-center justify-center relative">
                      <VisualNode id="D" label="Want" content={data.wantD} />
                    </div>
                    <div className="col-start-3 row-start-3 flex items-center justify-center relative">
                      <VisualNode id="D'" label="Want" content={data.wantDPrime} />
                    </div>

                    {/* Assumptions Bottom (C-D') */}
                    <div className="col-start-2 row-start-4 flex flex-col gap-2 mt-2">
                      <div className="assumption-display-box custom-scrollbar">
                        <ul className="list-none space-y-1">
                          {data.assumptionsCDPrime.map((a, i) => <li key={i} className="text-[0.7rem] font-bold text-primary">• {a}</li>)}
                        </ul>
                      </div>
                      <div className="text-[0.6rem] font-black text-primary/40 uppercase text-center">C-D' Assumptions</div>
                    </div>

                    {/* Solutions Bottom (D while C) */}
                    <div className="col-start-3 row-start-4 flex flex-col gap-2 mt-2">
                      <div className="solution-display-box custom-scrollbar">
                        <ul className="list-none space-y-1">
                          {data.solutionsDC.map((s, i) => <li key={i} className="text-[0.7rem] font-black text-white italic">→ {s}</li>)}
                        </ul>
                      </div>
                      <div className="text-[0.6rem] font-black text-accent/40 uppercase text-center">Solution: D while C</div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-center gap-4 mt-10">
                    <button 
                      onClick={downloadImage} 
                      disabled={isDownloading}
                      className="bg-accent text-white px-8 py-3 rounded-full font-bold hover:scale-105 active:scale-95 transition-all flex items-center gap-2 shadow-lg shadow-accent/20 disabled:opacity-50"
                    >
                      {isDownloading ? (
                        <RefreshCcw size={16} className="animate-spin" />
                      ) : (
                        <FileImage size={16} />
                      )}
                      Save as Image
                    </button>
                   <button onClick={resetData} className="bg-white px-8 py-3 rounded-full border border-border-base text-text-muted font-bold hover:text-primary transition-all flex items-center gap-2">
                     <RefreshCcw size={16} /> Start Over
                   </button>
                </div>
              </motion.div>
            ) : (
              <div className="space-y-12">
                <CloudVisualization data={data} activeStep={step} />
                
                {step === 'review' && (
                  <div className="bg-white/50 backdrop-blur-sm p-8 rounded-3xl border border-border-base max-w-xl text-center space-y-4">
                    <p className="text-xs font-black text-primary uppercase tracking-widest">Logic Self Check</p>
                    <p className="text-lg font-medium leading-relaxed italic text-text-main">
                      "Confirm that wanting {data.wantD || 'D'} might threaten the relief of {data.needC || 'C'},<br/>
                      and wanting {data.wantDPrime || "D'"} might threaten the relief of {data.needB || 'B'}."
                    </p>
                  </div>
                )}
              </div>
            )}
          </section>
        </main>
      )}
    </div>
  );
}

function CloudVisualization({ data, activeStep }: { data: TOCCloudData; activeStep: Step }) {
  const parties = data.parties.split(/(?:and|vs|와|과|[,&/])/i).map(p => p.trim()).filter(p => p);
  const [p1, p2] = parties.length >= 2 ? [parties[0], parties[1]] : [data.parties, ''];

  return (
    <div className="cloud-container mx-auto">
      {/* SVG Arrows Overlay */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none z-0" style={{ overflow: 'visible' }}>
        <defs>
          <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto-start-reverse">
            <polygon points="0 0, 10 3.5, 0 7" fill="#94a3b8" />
          </marker>
        </defs>
        
        {/* D -> B */}
        <path d="M 520 60 L 465 60" stroke="#94a3b8" strokeWidth="2" markerEnd="url(#arrowhead)" />
        {/* D' -> C */}
        <path d="M 520 220 L 465 220" stroke="#94a3b8" strokeWidth="2" markerEnd="url(#arrowhead)" />
        
        {/* B -> A */}
        <path d="M 260 60 L 205 110" stroke="#94a3b8" strokeWidth="2" fill="none" markerEnd="url(#arrowhead)" />
        {/* C -> A */}
        <path d="M 260 220 L 205 170" stroke="#94a3b8" strokeWidth="2" fill="none" markerEnd="url(#arrowhead)" />

        {/* Double Headed Conflict Zigzag Z-Shape D <-> D' */}
        <path 
          d="M 610 115 L 610 165 L 635 115 L 635 165" 
          stroke="#94a3b8" 
          strokeWidth="2.5" 
          fill="none"
          markerStart="url(#arrowhead)"
          markerEnd="url(#arrowhead)"
          strokeLinecap="round" 
          strokeLinejoin="round"
        />
      </svg>

      {/* Parties Indicator */}
      {data.parties && (
        <div className="absolute left-[490px] top-[141px] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1.5 z-20 bg-bg-base/90 px-3 py-2 rounded-xl backdrop-blur-sm border border-border-base/50 shadow-sm">
          <span className="text-[0.65rem] font-black text-text-main leading-tight whitespace-nowrap">{p1}</span>
          <div className="w-10 h-px bg-text-muted/40" />
          <span className="text-[0.65rem] font-black text-text-main leading-tight whitespace-nowrap text-center">{p2}</span>
        </div>
      )}

      {/* Node A */}
      <div className="col-start-1 row-start-1 row-span-2 flex items-center justify-center">
        <VisualNode id="A" label="Common Objective" content={data.objectiveA} active={activeStep === 'step3'} />
      </div>

      {/* Node B & C */}
      <div className="col-start-2 row-start-1 flex flex-col items-center justify-center relative">
        {data.assumptionsBD.length > 0 && (
          <div className="absolute -top-24 w-full flex flex-col items-center gap-1.5 px-2 pointer-events-none">
            {data.assumptionsBD.map((asm, i) => (
              <motion.div 
                key={i} 
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-primary/10 border border-primary/20 px-3 py-1.5 rounded-lg text-[0.6rem] font-bold text-primary shadow-sm whitespace-normal line-clamp-3 text-center w-[200px] leading-tight"
              >
                💡 {asm}
              </motion.div>
            ))}
          </div>
        )}
        <VisualNode id="B" label="Need" content={data.needB} active={activeStep === 'step2'} />
      </div>
      <div className="col-start-2 row-start-2 flex flex-col items-center justify-center relative">
        <VisualNode id="C" label="Need" content={data.needC} active={activeStep === 'step2'} />
        {data.assumptionsCDPrime.length > 0 && (
          <div className="absolute -bottom-24 w-full flex flex-col items-center gap-1.5 px-2 pointer-events-none">
            {data.assumptionsCDPrime.map((asm, i) => (
              <motion.div 
                key={i} 
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-primary/10 border border-primary/20 px-3 py-1.5 rounded-lg text-[0.6rem] font-bold text-primary shadow-sm whitespace-normal line-clamp-3 text-center w-[200px] leading-tight"
              >
                💡 {asm}
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Node D & D' */}
      <div className="col-start-3 row-start-1 flex items-center justify-center">
        <VisualNode id="D" label="Want" content={data.wantD} active={activeStep === 'step1'} />
      </div>
      <div className="col-start-3 row-start-2 flex items-center justify-center">
        <VisualNode id="D'" label="Want" content={data.wantDPrime} active={activeStep === 'step1'} />
      </div>

      {/* Conflict UI Label REMOVED */}
    </div>
  );
}

function VisualNode({ id, label, content, active }: { id: string; label: string; content: string; active?: boolean }) {
  return (
    <div className={`node-box w-full max-w-[200px] ${active ? 'active' : ''}`}>
      <span className="node-label">{id} {label}</span>
      <div className={`node-content ${!content ? 'placeholder' : ''}`}>
        {content || 'Pending'}
      </div>
    </div>
  );
}

function InputField({ label, placeholder, value, onChange, rows = 3 }: { 
  label: string; 
  placeholder: string; 
  value: string; 
  onChange: (val: string) => void;
  rows?: number;
}) {
  return (
    <div className="space-y-2">
      <label className="text-[0.65rem] font-black text-text-muted uppercase tracking-[0.2em]">{label}</label>
      <textarea 
        placeholder={placeholder}
        className="w-full p-4 rounded-xl border border-border-base bg-bg-base/30 focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/5 outline-none transition-all resize-none text-[0.95rem] font-medium"
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

function AssumptionInput({ label, items, onAdd, onRemove }: { 
  label: string; 
  items: string[]; 
  onAdd: (val: string) => void; 
  onRemove: (idx: number) => void;
}) {
  const [val, setVal] = useState('');
  return (
    <div className="space-y-3">
      <label className="text-[0.65rem] font-black text-text-muted uppercase tracking-[0.2em]">{label}</label>
      
      {/* List first as requested */}
      <div className="flex flex-wrap gap-1 mb-2">
        {items.map((item, i) => (
          <span key={item + i} className="bg-primary/5 border border-primary/20 px-2.5 py-1 rounded-lg text-[0.7rem] font-bold text-primary flex items-center gap-1.5 animate-in fade-in slide-in-from-left-2 transition-all">
            {item}
            <button onClick={() => onRemove(i)} className="hover:text-red-500 font-bold ml-1">×</button>
          </span>
        ))}
      </div>

      <div className="flex gap-2">
        <input 
          type="text"
          className="flex-1 p-3 rounded-xl border border-border-base bg-bg-base/30 outline-none focus:bg-white focus:border-primary transition-all text-sm"
          placeholder="Enter assumptions..."
          value={val}
          onChange={(e) => setVal(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && val) {
              onAdd(val);
              setVal('');
            }
          }}
        />
        <button 
          onClick={() => { if(val) { onAdd(val); setVal(''); } }}
          className="w-10 h-10 bg-primary text-white rounded-xl flex items-center justify-center shrink-0"
        >+</button>
      </div>
    </div>
  );
}

function SolutionInput({ label, placeholder, items, onAdd, onRemove }: { 
  label: string; 
  placeholder: string;
  items: string[]; 
  onAdd: (val: string) => void; 
  onRemove: (idx: number) => void;
}) {
  const [val, setVal] = useState('');
  return (
    <div className="space-y-3">
      <label className="text-[0.65rem] font-black text-text-muted uppercase tracking-[0.2em]">{label}</label>
      
      {/* List first as requested */}
      <div className="space-y-2 mb-2">
        {items.map((item, i) => (
          <div key={item + i} className="bg-accent/5 border border-accent/20 p-2.5 rounded-lg text-xs font-bold text-accent flex items-start justify-between gap-2 animate-in fade-in slide-in-from-right-2">
            <span className="break-words line-clamp-2 flex-1 leading-tight">{item}</span>
            <button onClick={() => onRemove(i)} className="text-accent/50 hover:text-red-500 font-bold shrink-0">×</button>
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        <textarea 
          rows={2}
          className="flex-1 p-3 rounded-xl border border-border-base bg-bg-base/30 outline-none focus:bg-white focus:border-primary transition-all text-sm resize-none"
          placeholder={placeholder}
          value={val}
          onChange={(e) => setVal(e.target.value)}
        />
        <button 
          onClick={() => { if(val) { onAdd(val); setVal(''); } }}
          className="w-10 h-10 bg-accent text-white rounded-xl flex items-center justify-center shrink-0 self-center"
        >+</button>
      </div>
    </div>
  );
}

const COACH_TIPS: Record<string, string> = {
  step0: "Conflict is a phenomenon, not just an emotion. Write down who the conflict is between.",
  step1: "When stating wants, don't try to compromise yet. Express strongest conflicting positions clearly.",
  step2: "Steps B and C ask what each party hopes to gain through their wants. State core needs simply.",
  step3: "What state satisfies both needs? Set a common goal with a 'one team' mindset.",
  review: "Reading these sentences aloud reveals logic gaps. Rewrite if anything sounds awkward.",
  step4: "Assumptions are what we take for granted. Questioning them is the beginning of the solution.",
  step5: "Can you satisfy C while doing D, or satisfy B while doing D'? Creative solutions break assumptions.",
  final: "Save your completed Thinking Cloud as an image.",
};
