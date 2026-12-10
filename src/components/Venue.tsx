"use client";

import { motion } from "framer-motion";
import { MapPin, ExternalLink, Navigation } from "lucide-react";
import { fadeInUp, fadeInScale } from "@/src/utils/constants";
import { WeddingData, getEventVenue } from "../utils/weddingStore";
import SectionWrapper from "./SectionWrapper";
import SectionTitle from "./SectionTitle";

interface VenueProps {
  data: WeddingData;
}

const ALL_EVENTS = [
  { key: "nikah" as const, label: "Nikah" },
  { key: "walima" as const, label: "Walima" },
] as const;

export default function Venue({ data }: VenueProps) {
  const enabledMaps = data["enabled.event.config"]?.enabledMaps ?? ["walima"];
  const events = ALL_EVENTS.filter((e) => enabledMaps.includes(e.key));

  if (events.length === 0) return null;

  return (
    <SectionWrapper id="venue" dark decorative>
      <SectionTitle label="The Celebration Venues" title="Venue & Locations" dark />

      <div className="flex flex-col gap-16 lg:gap-20">
        {events.map(({ key, label }, index) => {
          const venue = getEventVenue(data, key);

          return (
            <div key={key} className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-5 flex flex-col items-center lg:items-start text-center lg:text-left">
                {index === 0 ? (
                  <motion.div
                    animate={{ y: [0, -8, 0] }}
                    transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                    className="w-48 h-36 text-champagne fill-current mb-8 flex items-center justify-center"
                    aria-hidden="true"
                  >
                    <svg viewBox="0 0 160 120">
                      <path d="M 10 110 L 10 70 L 30 50 L 50 70 L 50 110" fill="none" stroke="currentColor" strokeWidth="1.5" />
                      <path d="M 150 110 L 150 70 L 130 50 L 110 70 L 110 110" fill="none" stroke="currentColor" strokeWidth="1.5" />
                      <path d="M 50 110 L 50 60 C 50 35, 65 30, 80 15 C 95 30, 110 35, 110 60 L 110 110" fill="none" stroke="currentColor" strokeWidth="2" />
                      <path d="M 70 110 L 70 80 C 70 72, 75 66, 80 66 C 85 66, 90 72, 90 80 L 90 110" fill="none" stroke="currentColor" strokeWidth="1.5" />
                      <line x1="30" y1="50" x2="30" y2="10" stroke="currentColor" strokeWidth="1.5" />
                      <path d="M 30 10 C 30 10, 27 15, 30 20 C 33 15, 30 10, 30 10 Z" fill="currentColor" />
                      <line x1="130" y1="50" x2="130" y2="10" stroke="currentColor" strokeWidth="1.5" />
                      <path d="M 130 10 C 130 10, 127 15, 130 20 C 133 15, 130 10, 130 10 Z" fill="currentColor" />
                      <circle cx="80" cy="45" r="4" fill="none" stroke="currentColor" strokeWidth="1" />
                      <line x1="10" y1="110" x2="150" y2="110" stroke="currentColor" strokeWidth="2" />
                    </svg>
                  </motion.div>
                ) : (
                  // matches the illustration's footprint so both blocks align identically
                  <div className="w-48 h-36 mb-8" aria-hidden="true" />
                )}

                <motion.span
                  variants={fadeInUp}
                  className="font-cormorant text-xs uppercase tracking-[0.3em] text-champagne/70"
                >
                  {label}
                </motion.span>

                <motion.h3
                  variants={fadeInUp}
                  className="font-cormorant text-2xl sm:text-3xl font-bold text-gold mt-2"
                >
                  {venue.name}
                </motion.h3>

                <motion.div
                  variants={fadeInUp}
                  className="flex items-start gap-2.5 mt-4 mb-8 text-champagne/80 max-w-sm"
                >
                  <MapPin className="h-5 w-5 text-gold shrink-0 mt-0.5" />
                  <p className="font-inter text-base sm:text-lg leading-relaxed">
                    {venue.address}
                  </p>
                </motion.div>

                <motion.div
                  variants={fadeInUp}
                  className="flex flex-wrap gap-4 items-center justify-center lg:justify-start"
                >
                  <a
                    href={venue.mapLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-5 py-3 rounded-full bg-gold-gradient text-elegant font-cormorant font-semibold text-xs tracking-wider uppercase hover:shadow-gold transition-all focus-visible:outline-2 focus-visible:outline-gold"
                  >
                    <ExternalLink className="h-4 w-4" />
                    Open In Maps
                  </a>
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(venue.address)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-5 py-3 rounded-full border border-champagne/40 hover:bg-champagne/10 text-champagne font-cormorant font-semibold text-xs tracking-wider uppercase transition-all focus-visible:outline-2 focus-visible:outline-gold"
                  >
                    <Navigation className="h-4 w-4" />
                    Get Directions
                  </a>
                </motion.div>
              </div>

              <motion.div
                variants={fadeInScale}
                className="lg:col-span-7 w-full aspect-video min-h-[320px] max-h-[450px] rounded-3xl overflow-hidden border border-champagne/30 shadow-elevated relative"
              >
                <div className="absolute top-2 left-2 w-4 h-4 border-t border-l border-champagne z-10 pointer-events-none" />
                <div className="absolute top-2 right-2 w-4 h-4 border-t border-r border-champagne z-10 pointer-events-none" />
                <div className="absolute bottom-2 left-2 w-4 h-4 border-b border-l border-champagne z-10 pointer-events-none" />
                <div className="absolute bottom-2 right-2 w-4 h-4 border-b border-r border-champagne z-10 pointer-events-none" />

                <iframe
                  src={venue.mapEmbed}
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title={`${label} venue location map`}
                  className="opacity-90 hover:opacity-100 transition-opacity duration-300"
                />
              </motion.div>
            </div>
          );
        })}
      </div>
    </SectionWrapper>
  );
}
