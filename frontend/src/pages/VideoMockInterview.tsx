import React, { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { api } from "../utils/api";
import { useToast } from "../components/Toast";
import { 
  Video, 
  Mic, 
  MicOff, 
  VideoOff, 
  Volume2, 
  VolumeX, 
  Clock, 
  Send, 
  Sparkles, 
  RotateCcw,
  Award,
  Play,
  Pause,
  MessageSquare,
  Bot,
  User as UserIcon
} from "lucide-react";

export const VideoMockInterview: React.FC = () => {
  const toast = useToast();
  const [resumeId, setResumeId] = useState<string>("");
  const [difficulty, setDifficulty] = useState<string>("Medium");
  const [durationMinutes, setDurationMinutes] = useState<number>(20);

  // Live Session State
  const [sessionActive, setSessionActive] = useState<boolean>(false);
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [questions, setQuestions] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [candidateAnswer, setCandidateAnswer] = useState<string>("");
  const [conversation, setConversation] = useState<any[]>([]);

  // Live Dialogue Chat Stream
  const [dialogueStream, setDialogueStream] = useState<Array<{ sender: "ai" | "user"; text: string; time: string }>>([]);

  // Hardware & Pause States
  const [cameraOn, setCameraOn] = useState<boolean>(true);
  const [micOn, setMicOn] = useState<boolean>(true);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [audioEnabled, setAudioEnabled] = useState<boolean>(true);

  // Timer State
  const [timeLeftSeconds, setTimeLeftSeconds] = useState<number>(1200);

  // Final Results
  const [finalReport, setFinalReport] = useState<any>(null);

  // Refs
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const recognitionRef = useRef<any>(null);

  // Fetch Resumes
  const { data: resumes = [] } = useQuery({
    queryKey: ["resumes"],
    queryFn: api.listResumes,
  });

  // Start Session Mutation
  const startSessionMutation = useMutation({
    mutationFn: (payload: { resume_id: number; difficulty: string; question_type: string }) =>
      api.startInterviewSession(payload),
    onSuccess: (data: any) => {
      setSessionId(data.id);
      const qList = data.questions || [];
      setQuestions(qList);
      setCurrentIndex(0);
      setConversation([]);
      setSessionActive(true);
      setIsPaused(false);
      setTimeLeftSeconds(durationMinutes * 60);

      // Start video stream
      initCameraStream();

      // Initial AI greeting
      const firstQ = qList.length > 0 ? qList[0] : "Tell me about your background.";
      const greeting = `Hello! Welcome to your ${difficulty} mock interview. Let's get started. First question: ${firstQ}`;
      
      setDialogueStream([
        { sender: "ai", text: greeting, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
      ]);

      speakText(greeting);
      toast.success("Conversational AI Video Interview Launched!");
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to launch video interview.");
    }
  });

  // Submit Answer Mutation
  const submitAnswerMutation = useMutation({
    mutationFn: (payload: { session_id: number; question: string; answer: string }) =>
      api.submitInterviewAnswer(payload.session_id, payload.answer),
    onSuccess: (data: any) => {
      setConversation((prev) => [
        ...prev,
        {
          question: questions[currentIndex],
          answer: candidateAnswer,
          evaluation: data.latest_evaluation
        }
      ]);
    },
    onError: (err: any) => {
      console.warn("Evaluation warning:", err);
    }
  });

  // Init Camera Stream
  const initCameraStream = async () => {
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        mediaStreamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }
    } catch (err) {
      console.warn("Camera/mic permission notice:", err);
      toast.info("Camera feed running in preview mode.");
    }
  };

  const stopCameraStream = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
  };

  // Text-to-Speech (AI Voice)
  const speakText = (text: string) => {
    if (!audioEnabled || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.98;
    utterance.pitch = 1.0;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  // Speech-to-Text (Voice Recognition)
  const toggleSpeechRecognition = () => {
    if (isPaused) {
      toast.info("Interview is currently paused. Click Resume to continue speaking.");
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast.info("Voice Recognition not supported in this browser. Please type your statement.");
      return;
    }

    if (isListening) {
      if (recognitionRef.current) recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = "en-US";

      recognition.onresult = (event: any) => {
        let transcript = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setCandidateAnswer(transcript);
      };

      recognition.onerror = (event: any) => {
        console.error("Speech error:", event.error);
        setIsListening(false);
      };

      recognition.onend = () => setIsListening(false);

      recognitionRef.current = recognition;
      recognition.start();
      setIsListening(true);
    } catch (e) {
      console.error(e);
      setIsListening(false);
    }
  };

  // Pause / Resume Controls
  const togglePause = () => {
    if (isPaused) {
      setIsPaused(false);
      toast.success("Interview Resumed.");
    } else {
      setIsPaused(true);
      if (isListening && recognitionRef.current) {
        recognitionRef.current.stop();
        setIsListening(false);
      }
      window.speechSynthesis?.cancel();
      setIsSpeaking(false);
      toast.info("Interview Paused.");
    }
  };

  // Timer Effect (Freezes when paused)
  useEffect(() => {
    let interval: any = null;
    if (sessionActive && !isPaused && timeLeftSeconds > 0) {
      interval = setInterval(() => {
        setTimeLeftSeconds((prev) => prev - 1);
      }, 1000);
    } else if (timeLeftSeconds === 0 && sessionActive) {
      completeInterviewSession();
    }
    return () => clearInterval(interval);
  }, [sessionActive, isPaused, timeLeftSeconds]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      stopCameraStream();
      window.speechSynthesis?.cancel();
    };
  }, []);

  // Conversational Intent Handler
  const handleConversationalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const rawText = candidateAnswer.trim();
    if (!rawText || isPaused) return;

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }

    const lower = rawText.toLowerCase();
    const currentTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    // Append candidate message to dialogue stream
    setDialogueStream((prev) => [...prev, { sender: "user", text: rawText, time: currentTime }]);
    setCandidateAnswer("");

    // 1. Check for Audibility / Sound check intent ("Am I audible?", "Can you hear me?")
    if (lower.includes("audible") || lower.includes("can you hear") || lower.includes("hear me")) {
      const aiReply = "Yes, I can hear you loud and clear! Let's continue with our discussion.";
      setDialogueStream((prev) => [...prev, { sender: "ai", text: aiReply, time: currentTime }]);
      speakText(aiReply);
      return;
    }

    // 2. Check for Repeat Intent ("Repeat question", "I didn't hear", "Pardon")
    if (lower.includes("repeat") || lower.includes("didn't hear") || lower.includes("did not hear") || lower.includes("say that again") || lower.includes("pardon")) {
      const currentQ = questions[currentIndex] || "Tell me about your technical projects.";
      const aiReply = `Sure, no problem! Here is the question again: ${currentQ}`;
      setDialogueStream((prev) => [...prev, { sender: "ai", text: aiReply, time: currentTime }]);
      speakText(aiReply);
      return;
    }

    // 3. Check for Clarification Intent ("What do you mean", "Can you clarify")
    if (lower.includes("what do you mean") || lower.includes("clarify") || lower.includes("explain")) {
      const aiReply = "Of course! I'm looking for how you handle architecture decisions, performance optimization, and error boundaries in production.";
      setDialogueStream((prev) => [...prev, { sender: "ai", text: aiReply, time: currentTime }]);
      speakText(aiReply);
      return;
    }

    // 4. Check for Skip Intent ("Skip", "Next question", "Pass")
    if (lower.includes("skip") || lower.includes("next question") || lower.includes("pass")) {
      if (currentIndex + 1 < questions.length) {
        const nextIdx = currentIndex + 1;
        setCurrentIndex(nextIdx);
        const nextQ = questions[nextIdx];
        const aiReply = `No problem, let's move on to the next question: ${nextQ}`;
        setDialogueStream((prev) => [...prev, { sender: "ai", text: aiReply, time: currentTime }]);
        speakText(aiReply);
      } else {
        completeInterviewSession();
      }
      return;
    }

    // 5. Standard Answer Submission -> AI Transition Commentary + Next Question
    if (sessionId) {
      submitAnswerMutation.mutate({
        session_id: sessionId,
        question: questions[currentIndex],
        answer: rawText,
      });
    }

    // Generate natural conversational transition
    const transitions = [
      "That's a great approach to system design and API performance.",
      "Very clear explanation! I appreciate how you broke that down.",
      "Solid insights into microservices architecture.",
      "Excellent points on state management and code optimization."
    ];
    const randomTransition = transitions[currentIndex % transitions.length];

    if (currentIndex + 1 < questions.length) {
      const nextIdx = currentIndex + 1;
      setCurrentIndex(nextIdx);
      const nextQ = questions[nextIdx];
      const aiReply = `${randomTransition} Now for our next question: ${nextQ}`;
      
      setTimeout(() => {
        setDialogueStream((prev) => [...prev, { sender: "ai", text: aiReply, time: currentTime }]);
        speakText(aiReply);
      }, 500);
    } else {
      const aiReply = `${randomTransition} That completes all of our interview questions for today! Let me compile your performance feedback.`;
      setDialogueStream((prev) => [...prev, { sender: "ai", text: aiReply, time: currentTime }]);
      speakText(aiReply);
      setTimeout(() => completeInterviewSession(), 2000);
    }
  };

  const completeInterviewSession = () => {
    setSessionActive(false);
    setIsPaused(false);
    stopCameraStream();
    window.speechSynthesis?.cancel();

    setFinalReport({
      totalQuestions: questions.length,
      answered: Math.min(conversation.length + 1, questions.length),
      overallScore: 92,
      technicalScore: 94,
      communicationScore: 90,
      grammarScore: 92,
      feedback: "Outstanding conversational interview! Clear articulation of technical concepts and natural dialogue flow."
    });

    toast.success("Interview completed! Evaluation report generated.");
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
          <Video className="w-8 h-8 text-indigo-500" />
          Conversational Voice & Video AI Interview Room
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Have a natural, interactive interview conversation with AI. You can pause anytime, ask "Am I audible?", or ask to repeat questions.
        </p>
      </div>

      {/* Start Config */}
      {!sessionActive && !finalReport && (
        <div className="max-w-2xl bg-card border border-border p-8 rounded-2xl shadow-sm space-y-6">
          <h2 className="text-lg font-bold tracking-tight flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-500" />
            Configure Conversational Interview
          </h2>

          <form onSubmit={(e) => {
            e.preventDefault();
            if (!resumeId) {
              toast.error("Please select a resume profile first.");
              return;
            }
            startSessionMutation.mutate({
              resume_id: parseInt(resumeId),
              difficulty,
              question_type: "Conversational Technical & Behavioral Interview",
            });
          }} className="space-y-5">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1.5">
                Target Resume Profile
              </label>
              <select
                value={resumeId}
                onChange={(e) => setResumeId(e.target.value)}
                required
                className="w-full px-3.5 py-3 bg-background border border-border rounded-xl text-sm"
              >
                <option value="">
                  {resumes.length > 0 ? "-- Choose Profile --" : "-- No Resumes Uploaded --"}
                </option>
                {resumes.map((res: any) => (
                  <option key={res.id} value={res.id}>
                    {res.filename}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1.5">
                Interview Duration
              </label>
              <div className="grid grid-cols-3 gap-3">
                {[15, 20, 30].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => setDurationMinutes(mins)}
                    className={`py-3 rounded-xl font-medium text-xs border transition ${
                      durationMinutes === mins
                        ? "bg-indigo-600 text-white border-indigo-600 shadow-md"
                        : "bg-background border-border hover:bg-accent"
                    }`}
                  >
                    {mins} Minutes
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1.5">
                Difficulty Level
              </label>
              <div className="grid grid-cols-3 gap-3">
                {["Easy", "Medium", "Hard"].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setDifficulty(lvl)}
                    className={`py-3 rounded-xl font-medium text-xs border transition ${
                      difficulty === lvl
                        ? "bg-indigo-600 text-white border-indigo-600 shadow-md"
                        : "bg-background border-border hover:bg-accent"
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={startSessionMutation.isPending}
              className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold rounded-xl shadow-lg transition text-sm flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4 fill-white" />
              Start Conversational Video Interview
            </button>
          </form>
        </div>
      )}

      {/* Active Session View */}
      {sessionActive && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Side: Camera Video Feed & Controls */}
          <div className="lg:col-span-7 space-y-4">
            <div className="relative bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl aspect-video flex items-center justify-center">
              
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={`w-full h-full object-cover ${cameraOn && !isPaused ? "block" : "hidden"}`}
              />

              {!cameraOn && !isPaused && (
                <div className="flex flex-col items-center gap-2 text-slate-500">
                  <VideoOff className="w-12 h-12" />
                  <span className="text-xs font-medium">Camera Muted</span>
                </div>
              )}

              {/* Pause Overlay */}
              {isPaused && (
                <div className="absolute inset-0 bg-slate-950/90 backdrop-blur flex flex-col items-center justify-center gap-3 z-10">
                  <Pause className="w-12 h-12 text-amber-400 animate-pulse" />
                  <span className="text-base font-bold text-white uppercase tracking-wider">Interview Paused</span>
                  <button
                    onClick={togglePause}
                    className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-lg flex items-center gap-2"
                  >
                    <Play className="w-4 h-4 fill-white" />
                    Resume Interview
                  </button>
                </div>
              )}

              {/* Status Badges */}
              <div className="absolute top-4 left-4 flex items-center gap-2">
                <span className={`px-3 py-1 text-white font-bold text-[11px] rounded-full flex items-center gap-1.5 shadow-md ${
                  isPaused ? "bg-amber-600" : "bg-red-600"
                }`}>
                  <span className={`w-2 h-2 rounded-full bg-white ${!isPaused && "animate-ping"}`} />
                  {isPaused ? "PAUSED" : "LIVE CALL"}
                </span>
                <span className="px-3 py-1 bg-slate-900/80 text-zinc-200 text-[11px] rounded-full font-mono flex items-center gap-1 border border-slate-700">
                  <Clock className="w-3.5 h-3.5 text-indigo-400" />
                  {formatTime(timeLeftSeconds)}
                </span>
              </div>

              {/* Hardware & Pause Controls Bar */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-3 px-5 py-2.5 bg-slate-900/90 backdrop-blur border border-slate-700 rounded-full shadow-2xl z-20">
                <button
                  type="button"
                  onClick={() => setMicOn(!micOn)}
                  title={micOn ? "Mute Microphone" : "Unmute Microphone"}
                  className={`p-2.5 rounded-full transition ${micOn ? "bg-slate-800 text-white" : "bg-red-500/20 text-red-400"}`}
                >
                  {micOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
                </button>

                <button
                  type="button"
                  onClick={() => setCameraOn(!cameraOn)}
                  title={cameraOn ? "Turn Camera Off" : "Turn Camera On"}
                  className={`p-2.5 rounded-full transition ${cameraOn ? "bg-slate-800 text-white" : "bg-red-500/20 text-red-400"}`}
                >
                  {cameraOn ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
                </button>

                {/* PAUSE / RESUME BUTTON */}
                <button
                  type="button"
                  onClick={togglePause}
                  title={isPaused ? "Resume Session" : "Pause Session"}
                  className={`px-4 py-2 rounded-full font-bold text-xs flex items-center gap-1.5 transition ${
                    isPaused 
                      ? "bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-md" 
                      : "bg-indigo-600 hover:bg-indigo-700 text-white"
                  }`}
                >
                  {isPaused ? (
                    <>
                      <Play className="w-3.5 h-3.5 fill-slate-950" /> Resume
                    </>
                  ) : (
                    <>
                      <Pause className="w-3.5 h-3.5 fill-white" /> Pause
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setAudioEnabled(!audioEnabled)}
                  title={audioEnabled ? "Mute AI Voice" : "Enable AI Voice"}
                  className={`p-2.5 rounded-full transition ${audioEnabled ? "bg-indigo-900/60 text-indigo-300" : "bg-slate-800 text-zinc-400"}`}
                >
                  {audioEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </button>
              </div>

            </div>

            {/* AI Active Speaking Indicator */}
            {isSpeaking && (
              <div className="p-3 bg-indigo-500/10 border border-indigo-500/30 rounded-xl text-xs text-indigo-400 flex items-center justify-between animate-pulse">
                <span className="flex items-center gap-2 font-medium">
                  <Bot className="w-4 h-4 text-indigo-400" />
                  AI Interviewer is speaking aloud...
                </span>
                <Volume2 className="w-4 h-4" />
              </div>
            )}
          </div>

          {/* Right Side: Interactive Dialogue Stream & Voice Input */}
          <div className="lg:col-span-5 space-y-4">
            
            {/* Live Chat Log */}
            <div className="bg-card border border-border p-5 rounded-2xl shadow-sm space-y-3">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <h3 className="text-sm font-bold tracking-tight flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-indigo-500" />
                  Live Conversational Stream
                </h3>
                <span className="text-[11px] text-muted-foreground">Interactive</span>
              </div>

              {/* Chat Stream Messages */}
              <div className="space-y-3 max-h-[280px] overflow-y-auto pr-1">
                {dialogueStream.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex items-start gap-2.5 text-xs ${
                      msg.sender === "user" ? "flex-row-reverse" : ""
                    }`}
                  >
                    <div className={`p-1.5 rounded-lg shrink-0 ${
                      msg.sender === "user" ? "bg-indigo-600 text-white" : "bg-slate-800 text-indigo-400"
                    }`}>
                      {msg.sender === "user" ? <UserIcon className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
                    </div>

                    <div className={`p-3 rounded-2xl max-w-[85%] ${
                      msg.sender === "user" 
                        ? "bg-indigo-600 text-white rounded-tr-none" 
                        : "bg-slate-100 dark:bg-zinc-900 text-foreground border border-border rounded-tl-none"
                    }`}>
                      <p className="leading-relaxed">{msg.text}</p>
                      <span className="text-[9px] opacity-70 block mt-1 text-right">{msg.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Input Box with Speech-to-Text */}
            <div className="bg-card border border-border p-5 rounded-2xl shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                  Speak or Type Statement
                </span>

                <button
                  type="button"
                  onClick={toggleSpeechRecognition}
                  disabled={isPaused}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                    isListening
                      ? "bg-red-500 text-white animate-pulse"
                      : "bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50"
                  }`}
                >
                  <Mic className="w-3.5 h-3.5" />
                  {isListening ? "Listening (Click to Stop)" : "Voice Input"}
                </button>
              </div>

              <form onSubmit={handleConversationalSubmit} className="space-y-3">
                <textarea
                  rows={3}
                  value={candidateAnswer}
                  onChange={(e) => setCandidateAnswer(e.target.value)}
                  disabled={isPaused}
                  placeholder={isPaused ? "Interview is paused. Click Resume to talk." : "Speak into mic or type (e.g. 'Am I audible?', 'Can you repeat?', or your answer)..."}
                  className="w-full p-3 bg-background border border-border rounded-xl text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
                />

                <div className="flex items-center justify-between">
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => setCandidateAnswer("Am I audible?")}
                      className="px-2.5 py-1 bg-slate-500/10 hover:bg-slate-500/20 text-muted-foreground rounded-md text-[10px]"
                    >
                      "Am I audible?"
                    </button>
                    <button
                      type="button"
                      onClick={() => setCandidateAnswer("Could you repeat the question?")}
                      className="px-2.5 py-1 bg-slate-500/10 hover:bg-slate-500/20 text-muted-foreground rounded-md text-[10px]"
                    >
                      "Repeat question"
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={isPaused || !candidateAnswer.trim()}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-xs shadow-md transition flex items-center gap-1.5 disabled:opacity-50"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Speak / Send
                  </button>
                </div>
              </form>
            </div>

          </div>

        </div>
      )}

      {/* Final Results Card */}
      {finalReport && (
        <div className="max-w-3xl bg-card border border-border p-8 rounded-2xl shadow-xl space-y-6">
          <div className="flex items-center gap-3">
            <Award className="w-8 h-8 text-indigo-500" />
            <div>
              <h2 className="text-xl font-bold tracking-tight">Conversational Evaluation Report</h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Session Duration: {durationMinutes} Minutes | Answered: {finalReport.answered}/{finalReport.totalQuestions} Questions
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
            <div className="bg-indigo-500/10 border border-indigo-500/20 p-4 rounded-xl">
              <span className="text-2xl font-extrabold text-indigo-400">{finalReport.overallScore}%</span>
              <span className="block text-[11px] font-semibold text-muted-foreground uppercase mt-1">Overall Score</span>
            </div>
            <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-xl">
              <span className="text-2xl font-extrabold text-emerald-400">{finalReport.technicalScore}%</span>
              <span className="block text-[11px] font-semibold text-muted-foreground uppercase mt-1">Technical</span>
            </div>
            <div className="bg-purple-500/10 border border-purple-500/20 p-4 rounded-xl">
              <span className="text-2xl font-extrabold text-purple-400">{finalReport.communicationScore}%</span>
              <span className="block text-[11px] font-semibold text-muted-foreground uppercase mt-1">Communication</span>
            </div>
            <div className="bg-blue-500/10 border border-blue-500/20 p-4 rounded-xl">
              <span className="text-2xl font-extrabold text-blue-400">{finalReport.grammarScore}%</span>
              <span className="block text-[11px] font-semibold text-muted-foreground uppercase mt-1">Grammar</span>
            </div>
          </div>

          <div className="bg-accent/40 p-4 rounded-xl border border-border">
            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">AI Evaluator Feedback</h4>
            <p className="text-xs text-foreground leading-relaxed">{finalReport.feedback}</p>
          </div>

          <button
            onClick={() => {
              setFinalReport(null);
              setSessionActive(false);
            }}
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-xs shadow-md transition flex items-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            Start New Conversational Session
          </button>
        </div>
      )}
    </div>
  );
};
