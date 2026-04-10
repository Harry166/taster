"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { IntentComposer } from "../IntentInput/IntentComposer";
import { RestaurantCard } from "../Output/RestaurantCard";
import { ConciergeState, Restaurant } from "@/types";

export function RecommendationEngine() {
  const [state, setState] = useState<ConciergeState>({
    step: "IDLE",
    intentText: "",
    location: null,
    results: [],
    error: null,
  });

  const handleIntentSubmit = (intentText: string) => {
    setState((prev) => ({ ...prev, step: "LOCATING", intentText, error: null }));
    
    // Attempt Geolocation
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          setState((prev) => ({ ...prev, location: { lat, lng } }));
          executeConciergeFlow(intentText, lat, lng);
        },
        (error) => {
          console.warn("Geolocation denied or unavailable.", error);
          // Proceed without exact GPS (rely on user's text for city)
          executeConciergeFlow(intentText, null, null);
        },
        { timeout: 8000 }
      );
    } else {
      executeConciergeFlow(intentText, null, null);
    }
  };

  const executeConciergeFlow = async (text: string, lat: number | null, lng: number | null) => {
    try {
      setState((prev) => ({ ...prev, step: "ANALYZING" }));
      
      const response = await fetch("/api/concierge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ intentText: text, lat, lng }),
      });

      setState((prev) => ({ ...prev, step: "SEARCHING" }));
      
      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Failed to find recommendations.");
      }

      setState((prev) => ({ ...prev, step: "CURATING" }));

      const data = await response.json();
      
      setState((prev) => ({ 
        ...prev, 
        step: "RESULTS", 
        results: data.results 
      }));

    } catch (error: any) {
      setState((prev) => ({
        ...prev,
        step: "IDLE",
        error: error.message || "Something went wrong."
      }));
    }
  };

  const currentStepMessage = () => {
    switch (state.step) {
      case "LOCATING": return "Pinpointing your coordinates...";
      case "ANALYZING": return "Parsing your desire...";
      case "SEARCHING": return "Scouring local guides...";
      case "CURATING": return "Curating the perfect selection...";
      default: return "";
    }
  };

  return (
    <div className="w-full min-h-screen relative flex flex-col items-center py-12 md:py-20">
      
      <AnimatePresence mode="wait">
        {state.step === "IDLE" && (
          <motion.div key="idle" className="w-full" exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.8 }}>
            <IntentComposer onSubmit={handleIntentSubmit} disabled={false} />
            {state.error && (
              <p className="text-center text-red-400 mt-4 font-sans tracking-wide text-sm">{state.error}</p>
            )}
          </motion.div>
        )}

        {(state.step === "LOCATING" || state.step === "ANALYZING" || state.step === "SEARCHING" || state.step === "CURATING") && (
          <motion.div 
            key="processing" 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
            className="flex-1 flex items-center justify-center min-h-[60vh] w-full"
          >
            <div className="text-center space-y-6">
              <div className="w-12 h-12 border-t-2 border-accent-gold rounded-full animate-spin mx-auto opacity-70" />
              <motion.p 
                key={state.step}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.5 }}
                className="text-2xl font-serif text-text-primary tracking-widest uppercase text-sm opacity-60"
              >
                {currentStepMessage()}
              </motion.p>
            </div>
          </motion.div>
        )}

        {state.step === "RESULTS" && (
          <motion.div 
            key="results"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.2 }}
            className="w-full max-w-7xl mx-auto px-6 md:px-12 flex flex-col gap-20 md:gap-32 pb-32"
          >
            <div className="text-center pt-8 pb-12 md:pb-16">
              <h2 className="text-text-secondary text-[10px] md:text-sm tracking-[0.3em] uppercase mb-4">Curated for you</h2>
              <p className="text-accent-gold text-lg md:text-xl italic font-serif opacity-80 max-w-2xl mx-auto">&quot;{state.intentText}&quot;</p>
              <button 
                onClick={() => setState({ step: "IDLE", intentText: "", location: null, results: [], error: null })}
                className="mt-8 text-xs uppercase tracking-widest text-text-secondary hover:text-text-primary transition-colors border-b border-transparent hover:border-text-primary pb-1 opacity-60 hover:opacity-100"
              >
                ← Cultivate another desire
              </button>
            </div>
            
            {state.results.map((restaurant: Restaurant, index: number) => (
              <RestaurantCard key={restaurant.id} restaurant={restaurant} index={index} />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
