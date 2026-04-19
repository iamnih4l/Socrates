"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, Code2, Brain, Zap, MessageSquare, 
  Lightbulb, CheckCircle2, XCircle, Mic, Volume2, 
  Play, ArrowRight, Terminal, Layers, Target, Home 
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';

import { AICoreOrb } from '@/components/AICoreOrb';
import { useVoice } from '@/hooks/use-voice';
import { saveWorkspaceState, loadWorkspaceState, clearWorkspaceState } from '@/lib/persistence';

import Editor from 'react-simple-code-editor';
import Prism from 'prismjs';
import 'prismjs/components/prism-javascript';
import 'prismjs/themes/prism-tomorrow.css';

// --- Sub-components ---

const FloatingParticles = () => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const [particles, setParticles] = useState<any[]>([]);

  useEffect(() => {
    setParticles(Array.from({ length: 50 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 4 + 1,
      duration: Math.random() * 20 + 10,
      delay: Math.random() * 5,
    })));
  }, []);

  if (!mounted) return null;

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((particle) => (
        <motion.div
          key={particle.id}
          className="absolute rounded-full bg-blue-500/20"
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            width: particle.size,
            height: particle.size,
          }}
          animate={{
            y: [0, -30, 0],
            opacity: [0.2, 0.5, 0.2],
          }}
          transition={{
            duration: particle.duration,
            repeat: Infinity,
            delay: particle.delay,
          }}
        />
      ))}
    </div>
  );
};

// --- Main Page Component ---

export default function SocratesPage() {
  const [showWorkspace, setShowWorkspace] = useState(false);
  const [projectDescription, setProjectDescription] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  
  // Workspace State
  const [steps, setSteps] = useState<any[]>([]);
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [code, setCode] = useState("// Start typing your code here...\n");
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [feedback, setFeedback] = useState("");
  const [hint, setHint] = useState<string | null>(null);
  const [hintLevel, setHintLevel] = useState(1);
  const [explanation, setExplanation] = useState<string | null>(null);

  const { isListening, transcript, startListening, stopListening, speak, stopSpeaking } = useVoice();

  // Lifecycle
  useEffect(() => {
    const saved = loadWorkspaceState();
    if (saved) {
      setProjectDescription(saved.projectDescription);
      setSteps(saved.steps);
      setActiveStepIndex(saved.activeStepIndex);
      setCode(saved.code);
      setShowWorkspace(true);
    }
  }, []);

  useEffect(() => {
    if (showWorkspace) {
      saveWorkspaceState({ projectDescription, steps, activeStepIndex, code });
    }
  }, [projectDescription, steps, activeStepIndex, code, showWorkspace]);

  // Placeholder animation logic
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const placeholders = [
    "Build a login system",
    "Create a to-do app",
    "Design a REST API",
    "Implement authentication",
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setPlaceholderIndex((prev) => (prev + 1) % placeholders.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // --- Handlers ---

  const handleStartBuild = async () => {
    if (!projectDescription) return;
    setIsLoading(true);
    try {
      const res = await fetch('/api/generate-steps', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectDescription }),
      });
      if (!res.ok) throw new Error('Mentor is busy');
      const data = await res.json();
      if (Array.isArray(data)) {
        setSteps(data);
        setCode("// Start typing your code here...\n");
        setActiveStepIndex(0);
        setShowWorkspace(true);
      } else {
        throw new Error('Invalid roadmap format');
      }
    } catch (err) {
      console.error(err);
      setFeedback("The mentor is currently unavailable. Please check your configuration.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCheckCode = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/analyze-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          stepTitle: steps[activeStepIndex]?.title,
          userCode: code 
        }),
      });
      if (!res.ok) throw new Error('Analysis failed');
      const data = await res.json();
      setIsCorrect(data.isCorrect);
      setFeedback(data.feedback);
      setTimeout(() => setIsCorrect(null), 5000);
    } catch (err) {
      console.error(err);
      setFeedback("Failed to analyze code. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGetHint = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/get-hint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          stepTitle: steps[activeStepIndex]?.title,
          userCode: code,
          hintLevel
        }),
      });
      if (!res.ok) throw new Error('Hint failed');
      const data = await res.json();
      setHint(data.hint);
      setHintLevel(prev => Math.min(prev + 1, 4));
    } catch (err) {
      console.error(err);
      setHint("I'm having trouble thinking of a hint right now...");
    } finally {
      setIsLoading(false);
    }
  };

  const handleExplain = async () => {
    setIsLoading(true);
    let textToExplain = code;
    if (transcript && transcript.trim() !== '') {
       textToExplain = `User Question: ${transcript}\n\nRegarding the code:\n${code}`;
    }
    
    try {
      const res = await fetch('/api/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input: textToExplain }),
      });
      if (!res.ok) throw new Error('Explanation failed');
      const data = await res.json();
      setExplanation(data.explanation);
      speak(data.explanation); // AI reads it out loud
    } catch (err) {
      console.error(err);
      setExplanation("I couldn't explain that right now.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackToHome = () => {
    if (window.confirm("Are you sure you want to go back to home? This will clear your current project progress.")) {
      clearWorkspaceState();
      setProjectDescription("");
      setSteps([]);
      setActiveStepIndex(0);
      setCode("// Start typing your code here...\n");
      setIsCorrect(null);
      setFeedback("");
      setHint(null);
      setHintLevel(1);
      setExplanation(null);
      setShowWorkspace(false);
    }
  };

  // --- Views ---

  if (!showWorkspace) {
    return (
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
        <FloatingParticles />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-900/20 via-transparent to-transparent" />
        
        <div className="relative z-10 max-w-6xl mx-auto px-4 text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1 }}>
            <AICoreOrb isPulsing={true} />
          </motion.div>

          <motion.h1
            className="text-7xl font-bold mt-12 mb-6 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent"
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.2 }}
          >
            Socrates
          </motion.h1>

          <motion.p
            className="text-2xl text-slate-300 mb-12"
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.4 }}
          >
            Your Intelligent Coding Mentor
          </motion.p>

          <motion.div
            className="max-w-2xl mx-auto mb-8"
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.6 }}
          >
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-lg blur opacity-25 group-hover:opacity-50 transition duration-1000" />
              <div className="relative bg-slate-900/80 backdrop-blur-xl border border-slate-700 rounded-lg p-2 flex">
                <Input
                  value={projectDescription}
                  onChange={(e) => setProjectDescription(e.target.value)}
                  placeholder={placeholders[placeholderIndex]}
                  className="bg-transparent border-0 text-lg h-14 text-white placeholder:text-slate-500 focus-visible:ring-0"
                />
              </div>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.8 }}>
            <Button
              size="lg"
              disabled={isLoading}
              onClick={handleStartBuild}
              className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 hover:from-blue-600 hover:via-purple-600 hover:to-pink-600 text-white px-8 py-6 text-lg rounded-full shadow-2xl shadow-purple-500/50 group"
            >
              {isLoading ? "Consulting the mentor..." : "Start Guided Build"}
              <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
          </motion.div>

          <motion.div
            className="mt-20 grid grid-cols-3 gap-8 max-w-3xl mx-auto"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 1 }}
          >
            {[
              { icon: Brain, label: "AI-Powered", desc: "Intelligent guidance" },
              { icon: Zap, label: "Interactive", desc: "Learn by doing" },
              { icon: Target, label: "Goal-Oriented", desc: "Step-by-step" },
            ].map((feature, i) => (
              <motion.div key={i} className="relative group" whileHover={{ y: -5 }} transition={{ duration: 0.3 }}>
                <div className="absolute -inset-1 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-lg blur opacity-0 group-hover:opacity-100 transition duration-500" />
                <Card className="relative bg-slate-900/50 backdrop-blur-xl border-slate-700 p-6">
                  <feature.icon className="w-8 h-8 text-blue-400 mx-auto mb-3" />
                  <h3 className="text-white font-semibold mb-1">{feature.label}</h3>
                  <p className="text-slate-400 text-sm">{feature.desc}</p>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>
    );
  }

  return (
    <section className="relative min-h-screen py-20 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
      <FloatingParticles />
      <div className="relative z-10 max-w-7xl mx-auto px-4">
        <motion.div
          className="flex flex-col items-center mb-16"
          initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}
        >
          <Button
            variant="ghost"
            onClick={handleBackToHome}
            className="mb-8 text-slate-400 hover:text-white hover:bg-slate-800/50 transition-all"
          >
            <Home className="w-5 h-5 mr-2" />
            Back to Home
          </Button>
          <h2 className="text-5xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent text-center">
            Guided Coding Workspace
          </h2>
          <p className="text-xl text-slate-400 text-center">Restoring Your Project: {projectDescription}</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8 }}>
          <Card className="relative bg-slate-900/80 backdrop-blur-xl border-slate-700 overflow-hidden">
            <div className="grid grid-cols-12 gap-0 min-h-[600px]">
              {/* Left Panel - Step Navigator */}
              <div className="col-span-3 border-r border-slate-700 p-6 bg-slate-950/50">
                <div className="flex items-center gap-2 mb-6">
                  <Layers className="w-5 h-5 text-blue-400" />
                  <h3 className="text-white font-semibold">Progress</h3>
                </div>
                
                <div className="space-y-4">
                  {steps.map((step, index) => (
                    <motion.div
                      key={step.id || index}
                      className={`relative p-4 rounded-lg cursor-pointer transition-all ${
                        index === activeStepIndex
                          ? 'bg-blue-500/20 border border-blue-500/50 text-blue-50'
                          : index < activeStepIndex
                          ? 'bg-green-500/10 border border-green-500/30'
                          : 'bg-slate-800/50 border border-slate-700'
                      }`}
                      onClick={() => setActiveStepIndex(index)}
                    >
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            index <= activeStepIndex ? 'bg-blue-500' : 'bg-slate-700'
                          }`}>
                            {index < activeStepIndex ? <CheckCircle2 className="w-4 h-4 text-white" /> : <span className="text-white text-sm">{index + 1}</span>}
                          </div>
                          <span className="text-white text-sm font-medium">{step.title}</span>
                        </div>
                        {index === activeStepIndex && (
                          <p className="text-xs text-slate-400 mt-2 pl-11">{step.description}</p>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>

                <div className="mt-8">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-slate-400 text-sm">Overall Completion</span>
                    <span className="text-blue-400 text-sm font-semibold">{steps.length ? Math.round(((activeStepIndex) / steps.length) * 100) : 0}%</span>
                  </div>
                  <Progress value={steps.length ? ((activeStepIndex) / steps.length) * 100 : 0} className="h-2" />
                </div>
              </div>

              {/* Center - Code Editor */}
              <div className="col-span-6 p-6 bg-slate-950/30 flex flex-col">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Terminal className="w-5 h-5 text-green-400" />
                    <h3 className="text-white font-semibold">Code Editor</h3>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      disabled={isLoading}
                      variant="outline"
                      className="border-slate-700 text-slate-300 hover:bg-slate-800"
                      onClick={handleCheckCode}
                    >
                      <Play className="w-4 h-4 mr-1 text-green-400" />
                      Run & Check
                    </Button>
                  </div>
                </div>

                <div className="relative flex-1">
                  <div className={`absolute -inset-1 rounded-lg blur transition-opacity duration-500 ${
                    isCorrect === true ? 'bg-green-500/30 opacity-100' : isCorrect === false ? 'bg-red-500/30 opacity-100' : 'opacity-0'
                  }`} />
                  
                  <div className="relative h-full bg-[#1d1f21] border border-slate-700 rounded-lg overflow-hidden flex flex-col">
                    <div className="flex gap-2 p-4 bg-[#1d1f21] border-b border-slate-700/50">
                      <div className="w-3 h-3 rounded-full bg-red-500" />
                      <div className="w-3 h-3 rounded-full bg-yellow-500" />
                      <div className="w-3 h-3 rounded-full bg-green-500" />
                    </div>
                    
                    <div className="flex-1 overflow-y-auto">
                      <Editor
                        value={code}
                        onValueChange={code => setCode(code)}
                        highlight={code => Prism.highlight(code, Prism.languages.javascript, 'javascript')}
                        padding={16}
                        style={{
                          fontFamily: '"Fira Code", "JetBrains Mono", monospace',
                          fontSize: 14,
                          minHeight: '100%',
                          color: '#c5c8c6',
                          backgroundColor: 'transparent'
                        }}
                        className="focus:outline-none min-h-full"
                      />
                    </div>
                  </div>
                </div>

                <AnimatePresence>
                  {feedback && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                      className={`mt-4 p-4 rounded-lg border ${
                        isCorrect ? 'bg-green-500/10 border-green-500/50' : 'bg-red-500/10 border-red-500/50'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        {isCorrect ? <CheckCircle2 className="w-5 h-5 text-green-400" /> : <XCircle className="w-5 h-5 text-red-400" />}
                        <div>
                          <p className={`font-semibold ${isCorrect ? 'text-green-400' : 'text-red-400'}`}>
                            {isCorrect ? "Step Complete!" : "Keep Working!"}
                          </p>
                          <p className="text-slate-300 text-sm mt-1">{feedback}</p>
                          {isCorrect && (
                             <Button 
                              size="sm" 
                              className="mt-3 bg-green-600 hover:bg-green-500 text-white"
                              onClick={() => {
                                setActiveStepIndex(prev => Math.min(prev + 1, steps.length - 1));
                                setFeedback("");
                                setCode("// Start typing your code here...\n");
                              }}
                             >
                              Next Step <ArrowRight className="ml-2 w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Right Panel - AI Mentor */}
              <div className="col-span-3 border-l border-slate-700 p-6 bg-slate-950/50 flex flex-col">
                <div className="flex items-center gap-2 mb-6">
                  <Brain className="w-5 h-5 text-purple-400" />
                  <h3 className="text-white font-semibold">AI Mentor</h3>
                </div>

                <div className="mb-6">
                  <AICoreOrb isPulsing={isLoading || isListening} />
                </div>

                <div className="space-y-4 mb-4">
                  <AnimatePresence>
                    {hint && (
                      <motion.div
                        className="p-4 bg-slate-800/50 border border-slate-700 rounded-lg"
                        initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                      >
                        <div className="flex items-start gap-2 mb-2">
                          <Lightbulb className="w-4 h-4 text-yellow-400 mt-1" />
                          <span className="text-slate-300 text-xs font-semibold">Hint {hintLevel - 1}</span>
                        </div>
                        <p className="text-slate-400 text-sm whitespace-pre-wrap">{hint}</p>
                      </motion.div>
                    )}

                    {explanation && (
                      <motion.div
                        className="relative p-4 bg-blue-900/20 border border-blue-500/30 rounded-lg"
                        initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                      >
                         <button 
                           onClick={() => setExplanation(null)} 
                           className="absolute top-2 right-2 text-slate-500 hover:text-white"
                         >
                           <XCircle className="w-4 h-4" />
                         </button>
                        <div className="flex items-start gap-2 mb-2">
                          <Brain className="w-4 h-4 text-blue-400 mt-1" />
                          <span className="text-white text-xs font-semibold">Explanation</span>
                        </div>
                        <p className="text-slate-300 text-sm whitespace-pre-wrap">{explanation}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="mt-auto space-y-3">
                  {isListening && (
                    <div className="flex items-center gap-2 px-3 py-2 bg-red-500/10 border border-red-500/20 rounded-lg text-xs text-red-400 animate-pulse">
                      <Mic className="w-3 h-3" />
                      <span>Listening... {transcript}</span>
                    </div>
                  )}
                  <Button
                    variant="outline"
                    disabled={isLoading}
                    className="w-full border-slate-700 text-slate-300 hover:bg-slate-800"
                    onClick={handleGetHint}
                  >
                    <MessageSquare className="w-4 h-4 mr-2" />
                    Get a Hint
                  </Button>
                  
                  <Button
                    variant="outline"
                    className="w-full border-slate-700 text-slate-300 hover:bg-slate-800"
                    onClick={handleExplain}
                    disabled={isLoading}
                  >
                    <Code2 className="w-4 h-4 mr-2" />
                    Explain Concept
                  </Button>

                  <div className="flex gap-2">
                    <Button 
                      variant={isListening ? "default" : "outline"} 
                      size="icon" 
                      className={`flex-1 border-slate-700 transition-colors ${isListening ? 'bg-red-500 hover:bg-red-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}
                      onClick={isListening ? stopListening : startListening}
                    >
                      <Mic className="w-4 h-4" />
                    </Button>
                    <Button 
                      variant="outline" 
                      size="icon" 
                      className="flex-1 border-slate-700 text-slate-300 hover:bg-slate-800"
                      onClick={stopSpeaking}
                    >
                      <Volume2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                <div className="mt-6 p-4 bg-gradient-to-br from-blue-500/10 to-purple-500/10 border border-blue-500/30 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Zap className="w-4 h-4 text-blue-400" />
                    <span className="text-white text-sm font-semibold">Step Goal</span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {steps[activeStepIndex]?.goal || "Complete the tutorial to unlock your creative potential."}
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </motion.div>
      </div>
    </section>
  );
}
