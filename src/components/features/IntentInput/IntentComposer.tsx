"use client";

import React, { useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

interface IntentComposerProps {
  onSubmit: (intentText: string) => void;
  disabled?: boolean;
}

export function IntentComposer({ onSubmit, disabled }: IntentComposerProps) {
  const textAreaRef = useRef<HTMLTextAreaElement>(null);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (textAreaRef.current?.value && !disabled) {
        onSubmit(textAreaRef.current.value);
      }
    }
  };

  const handleInput = (e: React.FormEvent<HTMLTextAreaElement>) => {
    if (textAreaRef.current) {
      textAreaRef.current.style.height = "auto";
      textAreaRef.current.style.height = `${textAreaRef.current.scrollHeight}px`;
    }
  };

  useEffect(() => {
    if (textAreaRef.current) {
      textAreaRef.current.focus();
    }
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
      className="w-full max-w-4xl mx-auto flex flex-col items-center justify-center min-h-[60vh] px-6"
    >
      <div className="w-full text-center space-y-8 md:space-y-12">
        <h1 className="text-3xl md:text-6xl text-text-primary tracking-wide opacity-90 transition-cinematic font-normal">
          Where are we eating today?
        </h1>
        
        <div className="relative w-full max-w-3xl mx-auto group">
            <textarea
              suppressHydrationWarning
              ref={textAreaRef}
              disabled={disabled}
              onKeyDown={handleKeyDown}
              onInput={handleInput}
              placeholder="e.g. A cozy Italian place nearby..."
              className="w-full bg-transparent border-b border-text-secondary/30 text-xl md:text-4xl text-center text-accent focus:outline-none focus:border-accent-gold transition-colors duration-700 resize-none overflow-hidden placeholder:text-text-secondary/40 py-4 leading-tight disabled:opacity-50 font-serif"
              rows={1}
              style={{ minHeight: "80px" }}
            />
          <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-2 text-text-secondary text-sm tracking-widest uppercase opacity-0 group-focus-within:opacity-100 transition-opacity duration-1000">
            <Sparkles size={14} className="text-accent-gold" />
            <span>Press Enter to weave</span>
            <Sparkles size={14} className="text-accent-gold" />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
