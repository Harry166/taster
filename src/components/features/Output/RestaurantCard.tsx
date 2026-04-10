"use client";

import React from "react";
import { motion } from "framer-motion";
import { Star, MapPin, DollarSign, Quote } from "lucide-react";
import { Restaurant } from "@/types";

interface RestaurantCardProps {
  restaurant: Restaurant;
  index: number;
}

export function RestaurantCard({ restaurant, index }: RestaurantCardProps) {
  const isEven = index % 2 === 0;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1], delay: index * 0.2 }}
      className={`flex flex-col ${isEven ? "lg:flex-row" : "lg:flex-row-reverse"} gap-12 lg:gap-20 items-center w-full min-h-[70vh]`}
    >
      {/* Editorial Image Side */}
      <div className="w-full lg:w-1/2 h-[40vh] md:h-[50vh] lg:h-[80vh] relative group overflow-hidden">
        {/* Intentionally removing typical rounded corners for a more raw, magazine spread feel */}
        <div className="absolute inset-0 bg-bg-secondary mix-blend-multiply opacity-20 z-10 transition-opacity duration-1000 group-hover:opacity-0" />
        <img 
          src={restaurant.photoUrl} 
          alt={restaurant.name}
          className="w-full h-full object-cover transition-transform duration-[2s] group-hover:scale-105 ease-out"
        />
        <div className="absolute bottom-6 left-6 z-20 flex gap-3">
          {restaurant.keyDishes.map((dish, i) => (
            <span key={i} className="text-xs tracking-widest uppercase px-3 py-1 bg-bg-primary/80 backdrop-blur-sm text-text-primary border border-text-secondary/20">
              {dish}
            </span>
          ))}
        </div>
      </div>

      {/* Content Side */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center space-y-8 md:space-y-10 py-8 md:py-10 pr-0 lg:px-8">
        <div className="space-y-4">
          <div className="flex items-center gap-4 text-xs tracking-[0.2em] uppercase text-accent-gold">
            <span>{restaurant.cuisine}</span>
            <span className="w-1 h-1 rounded-full bg-accent-gold/50" />
            <span className="flex items-center"><MapPin size={12} className="mr-1" /> {restaurant.distance}</span>
          </div>
          
          <h2 className="text-4xl md:text-5xl lg:text-7xl font-serif text-text-primary leading-tight">
            {restaurant.name}
          </h2>
        </div>

        {/* Metadata Grid */}
        <div className="flex flex-wrap gap-8 md:gap-12 border-y border-text-secondary/20 py-6">
          <div className="flex flex-col gap-1">
            <span className="text-text-secondary text-xs uppercase tracking-widest">Rating</span>
            <div className="flex items-center gap-2 text-xl font-serif text-text-primary">
              {restaurant.rating}
              <Star size={18} className="fill-accent-gold text-accent-gold" />
              <span className="text-sm text-text-secondary font-sans">({restaurant.reviewCount})</span>
            </div>
          </div>
          
          <div className="flex flex-col gap-1">
            <span className="text-text-secondary text-xs uppercase tracking-widest">Price</span>
            <div className="flex items-center text-xl font-serif text-text-primary">
              <span className="text-accent-gold">{restaurant.priceLevel}</span>
              <span className="text-text-secondary opacity-30">{"$$$$".slice(restaurant.priceLevel.length)}</span>
            </div>
          </div>
        </div>

        <a 
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(restaurant.name)}&query_place_id=${restaurant.id}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-xs tracking-widest uppercase text-accent-gold hover:text-text-primary transition-colors border-b border-accent-gold/30 hover:border-text-primary pb-1 w-max"
        >
          View on Map
        </a>

        {/* AI Explanation / Reasoning */}
        <div className="relative pl-8 border-l border-accent-gold/30">
          <Quote className="absolute -top-2 -left-[14px] text-accent-gold/40 bg-bg-primary" size={28} />
          <p className="text-lg lg:text-xl font-serif text-text-secondary leading-relaxed italic">
            &quot;{restaurant.aiExplanation}&quot;
          </p>
        </div>
      </div>
    </motion.div>
  );
}
