import { RecommendationEngine } from "@/components/features/Engine/RecommendationEngine";

export default function Home() {
  return (
    <main className="min-h-screen relative overflow-hidden selection:bg-accent-gold/20 selection:text-text-primary">
      {/* 
        The noise overlay is handled in globals.css.
        The navigation or brand header could go here.
      */}
      <header className="absolute top-0 left-0 w-full p-6 md:p-8 z-40 flex flex-col md:flex-row justify-between items-center pointer-events-none gap-2">
        <div className="font-serif text-xl md:text-2xl tracking-widest text-text-primary pointer-events-auto">
          TASTER
        </div>
        <div className="text-[10px] md:text-xs tracking-[0.3em] uppercase text-text-secondary pointer-events-auto">
          Culinary Concierge
        </div>
      </header>
      
      <RecommendationEngine />
    </main>
  );
}
