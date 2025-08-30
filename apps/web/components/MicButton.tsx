"use client";

import { useEffect, useRef, useState } from "react";

// Extend Window interface to include webkitSpeechRecognition
declare global {
  interface Window {
    webkitSpeechRecognition: any;
    SpeechRecognition: any;
  }
}

type MicButtonProps = {
  onTranscript: (text: string) => void;
  className?: string;
};

export default function MicButton({ onTranscript, className = "" }: MicButtonProps) {
  const [recording, setRecording] = useState(false);
  const [browserSupported, setBrowserSupported] = useState(true);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const finalTranscript = useRef("");

  useEffect(() => {
    // Check for browser support
    const SpeechRecognition = window.SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      console.warn("Speech Recognition API not supported in this browser");
      setBrowserSupported(false);
      return;
    }

    // Initialize speech recognition
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    // Event handlers
    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interimTranscript = "";
      
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        
        if (event.results[i].isFinal) {
          finalTranscript.current += transcript + " ";
        } else {
          interimTranscript += transcript;
        }
      }
      
      // Update UI with interim results if needed
      // You could add a callback for interim results if desired
    };

    recognition.onend = () => {
      if (recording) {
        // If we're still supposed to be recording, restart recognition
        recognition.start();
      } else if (finalTranscript.current.trim()) {
        // Only send non-empty transcripts
        onTranscript(finalTranscript.current.trim());
        finalTranscript.current = "";
      }
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      console.error("Speech recognition error:", event.error);
      setRecording(false);
      
      // Don't send partial transcripts on error
      finalTranscript.current = "";
      
      // Provide user feedback
      if (event.error === "not-allowed") {
        alert("Microphone access was denied. Please allow microphone access to use voice input.");
      } else {
        alert(`Speech recognition error: ${event.error}`);
      }
    };

    recognitionRef.current = recognition;

    // Cleanup
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [onTranscript]);

  const toggleRecording = () => {
    if (!browserSupported) {
      alert("Speech recognition is not supported in your browser. Please use Chrome, Edge, or Safari.");
      return;
    }

    if (recording) {
      // Stop recording
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setRecording(false);
    } else {
      // Start recording
      finalTranscript.current = "";
      try {
        if (recognitionRef.current) {
          recognitionRef.current.start();
          setRecording(true);
        }
      } catch (error) {
        console.error("Error starting speech recognition:", error);
        alert("Error accessing the microphone. Please ensure you've granted microphone permissions.");
      }
    }
  };

  return (
    <button
      type="button"
      onClick={toggleRecording}
      onMouseDown={(e) => e.preventDefault()} // Prevent focus on mouse down
      className={`${className} flex items-center justify-center rounded-full w-10 h-10 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors ${
        recording 
          ? "bg-red-500 hover:bg-red-600 text-white" 
          : "bg-gray-200 hover:bg-gray-300 text-gray-700"
      }`}
      aria-label={recording ? "Stop recording" : "Start recording"}
      title={recording ? "Stop recording" : "Start recording"}
    >
      {recording ? (
        <span className="w-3 h-3 bg-white rounded-full animate-pulse"></span>
      ) : (
        <svg 
          xmlns="http://www.w3.org/2000/svg" 
          className="h-5 w-5" 
          viewBox="0 0 20 20" 
          fill="currentColor"
        >
          <path 
            fillRule="evenodd" 
            d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" 
            clipRule="evenodd" 
          />
        </svg>
      )}
    </button>
  );
}
