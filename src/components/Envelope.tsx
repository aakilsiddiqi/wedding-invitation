"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronUp } from "lucide-react";
import { easeOutExpo } from "@/src/utils/constants";
import { WeddingData, getCoupleOrder } from "../utils/weddingStore";

interface EnvelopeProps {
  onOpen: () => void;
  guestName: string;
  data: WeddingData;
  eventLabel: string;
  invitationLineConfig: {
    enabled: boolean;
    text: string;
    style: "glitter" | "bold" | "elegant";
  };
}

function getInvitationLineClass(style: "glitter" | "bold" | "elegant"): string {
  switch (style) {
    case "glitter":
      return "font-cormorant text-base sm:text-lg font-semibold text-gold-gradient italic relative";
    case "bold":
      return "font-cormorant text-base sm:text-lg font-bold text-gold uppercase tracking-wide";
    case "elegant":
    default:
      return "font-cormorant text-base sm:text-lg font-medium text-champagne/90 italic";
  }
}

function getInvitationLineInnerClass(style: "glitter" | "bold" | "elegant"): string {
  switch (style) {
    case "glitter":
      return "relative bg-gradient-to-r from-gold via-champagne to-gold bg-clip-text text-transparent animate-shimmer";
    case "bold":
      return "";
    case "elegant":
    default:
      return "";
  }
}

export default function Envelope({ onOpen, guestName, data, eventLabel, invitationLineConfig }: EnvelopeProps) {
  const couple = getCoupleOrder(data);
  const [isOpen, setIsOpen] = useState(false);
  const [isOpenedFully, setIsOpenedFully] = useState(false);
  const [bringCardToFront, setBringCardToFront] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationIdRef = useRef<number>(0);
  const isCleanedUp = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    const stars: Array<{ x: number; y: number; size: number; speed: number; alpha: number }> = [];
    for (let i = 0; i < 60; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: Math.random() * 1.5 + 0.5,
        speed: Math.random() * 0.15 + 0.05,
        alpha: Math.random(),
      });
    }

    interface Petal {
      x: number; y: number; size: number; speedX: number; speedY: number;
      opacity: number; rotation: number; rotationSpeed: number;
    }
    const petals: Petal[] = [];
    const createPetals = () => {
      for (let i = 0; i < 70; i++) {
        petals.push({
          x: Math.random() * width,
          y: -50 - Math.random() * height,
          size: Math.random() * 12 + 8,
          speedX: Math.random() * 2 - 1,
          speedY: Math.random() * 2 + 1.5,
          opacity: Math.random() * 0.6 + 0.4,
          rotation: Math.random() * 360,
          rotationSpeed: Math.random() * 2 - 1,
        });
      }
    };

    let triggerPetals = false;
    let running = true;

    const handleEnvelopeOpen = () => {
      triggerPetals = true;
      createPetals();
    };

    window.addEventListener("start-rose-rain", handleEnvelopeOpen);

    const render = () => {
      if (!running) return;
      ctx.clearRect(0, 0, width, height);

      ctx.fillStyle = "#D4AF37";
      stars.forEach((star) => {
        star.y += star.speed;
        if (star.y > height) star.y = 0;
        star.alpha += Math.random() * 0.04 - 0.02;
        if (star.alpha < 0) star.alpha = 0;
        if (star.alpha > 1) star.alpha = 1;
        ctx.globalAlpha = star.alpha;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();
      });

      if (triggerPetals) {
        petals.forEach((petal) => {
          petal.y += petal.speedY;
          petal.x += petal.speedX + Math.sin(petal.y / 30) * 0.5;
          petal.rotation += petal.rotationSpeed;

          if (petal.y > height + 20) {
            petal.y = -20;
            petal.x = Math.random() * width;
          }

          ctx.save();
          ctx.translate(petal.x, petal.y);
          ctx.rotate((petal.rotation * Math.PI) / 180);
          ctx.globalAlpha = petal.opacity;

          ctx.beginPath();
          ctx.fillStyle = "rgba(224, 60, 96, 0.85)";
          ctx.bezierCurveTo(0, 0, -petal.size / 2, -petal.size / 2, -petal.size, 0);
          ctx.bezierCurveTo(-petal.size, 0, -petal.size / 2, petal.size, 0, petal.size);
          ctx.bezierCurveTo(0, petal.size, petal.size / 2, petal.size, petal.size, 0);
          ctx.bezierCurveTo(petal.size, 0, petal.size / 2, -petal.size / 2, 0, 0);
          ctx.fill();

          ctx.beginPath();
          ctx.strokeStyle = "rgba(180, 20, 50, 0.4)";
          ctx.lineWidth = 0.5;
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(0, petal.size / 2, 0, petal.size);
          ctx.stroke();

          ctx.restore();
        });
      }

      ctx.globalAlpha = 1.0;
      animationIdRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      running = false;
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("start-rose-rain", handleEnvelopeOpen);
      cancelAnimationFrame(animationIdRef.current);
    };
  }, []);

  const handleOpenEnvelope = useCallback(() => {
    if (isOpen) return;
    setIsOpen(true);
    window.dispatchEvent(new Event("start-rose-rain"));

    setTimeout(() => setBringCardToFront(true), 800);
    setTimeout(() => {
      setIsOpenedFully(true);
      setTimeout(() => onOpen(), 800);
    }, 1800);
  }, [isOpen, onOpen]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleOpenEnvelope();
    }
  }, [handleOpenEnvelope]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-elegant text-warm-white overflow-hidden">
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" />

      <div className="absolute inset-4 border border-champagne/15 pointer-events-none rounded-lg islamic-pattern opacity-30" />
      <div className="absolute inset-6 border border-champagne/30 pointer-events-none rounded-lg" />

      <div className="absolute top-8 left-8 w-12 h-12 text-champagne opacity-40 pointer-events-none">
        <svg viewBox="0 0 100 100" fill="currentColor">
          <path d="M0 0 h 60 v 4 H 4 v 56 H 0 Z" />
          <path d="M10 10 h 40 v 2 H 12 v 38 H 10 Z" />
        </svg>
      </div>
      <div className="absolute top-8 right-8 w-12 h-12 text-champagne opacity-40 pointer-events-none rotate-90">
        <svg viewBox="0 0 100 100" fill="currentColor">
          <path d="M0 0 h 60 v 4 H 4 v 56 H 0 Z" />
          <path d="M10 10 h 40 v 2 H 12 v 38 H 10 Z" />
        </svg>
      </div>

      <AnimatePresence>
        {!isOpenedFully && (
          <motion.div
            className="flex flex-col items-center z-10 w-full px-4 text-center max-w-xl"
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.8, ease: easeOutExpo }}
          >
            <motion.p
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 1, ease: easeOutExpo }}
              className="font-cormorant text-lg sm:text-xl tracking-[0.2em] text-gold uppercase mb-2"
            >
              بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
            </motion.p>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7, duration: 1, ease: easeOutExpo }}
              className="text-xs sm:text-sm tracking-[0.3em] font-inter text-champagne/60 uppercase mb-8"
            >
              Bismillahir Rahmanir Rahim
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.9, duration: 1.2, ease: easeOutExpo }}
              className="font-cormorant text-[clamp(1.75rem,5vw,3rem)] sm:text-5xl font-semibold tracking-[0.1em] text-gold-gradient uppercase mb-4"
            >
              You Are Invited
            </motion.h1>

            {invitationLineConfig.enabled && eventLabel && (
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.1, duration: 0.8, ease: easeOutExpo }}
              className={`${getInvitationLineClass(invitationLineConfig.style)} mb-12 px-4 leading-relaxed max-w-lg`}
            >
              <span className={getInvitationLineInnerClass(invitationLineConfig.style)}>
                {eventLabel}
              </span>
            </motion.p>
          )}

            <div className="relative w-[clamp(280px,70vw,460px)] h-[clamp(180px,45vw,300px)] mt-2 mb-12 perspective-[1000px]">
              <div className="absolute inset-0 bg-gold-dark rounded-lg shadow-2xl overflow-hidden border border-champagne/30">
                <div className="absolute inset-0 bg-elegant opacity-95 flex items-center justify-center">
                  <div className="w-full h-full islamic-pattern opacity-25" />
                </div>
              </div>

              <motion.div
                className="absolute inset-x-4 top-2 bottom-2 bg-ivory rounded-md p-4 text-elegant flex flex-col justify-center items-center shadow-elevated border border-champagne/30"
                style={{ zIndex: bringCardToFront ? 20 : 0 }}
                initial={{ y: 0, opacity: 0.8, scale: 0.95 }}
                animate={isOpen ? { y: -180, opacity: 1, scale: 1.08 } : { y: 0, opacity: 0.8, scale: 0.95 }}
                transition={{
                  y: { delay: 0.8, duration: 1.2, ease: easeOutExpo },
                  opacity: { delay: 0.8, duration: 1.2, ease: easeOutExpo },
                  scale: { delay: 0.8, duration: 1.2, ease: easeOutExpo },
                }}
              >
                <div className="border border-champagne/20 w-full h-full rounded p-3 flex flex-col justify-between items-center text-center">
                  <span className="text-[10px] tracking-[0.3em] uppercase text-gold font-inter">Wedding Invitation</span>
                  <div className="my-2">
                    <p className="font-cormorant text-sm italic text-elegant/80">Save the Date for</p>
                    <p className="font-cormorant text-xl sm:text-2xl font-bold tracking-wide text-gold-gradient mt-1">{couple.first} &amp; {couple.second}</p>
                  </div>
                  <div className="h-px w-12 bg-champagne/30" />
                  <p className="text-[11px] font-inter tracking-widest text-elegant/60 uppercase">Honor of Your Presence Is Requested</p>
                </div>
              </motion.div>

              <div className="absolute inset-0 pointer-events-none z-10">
                <div
                  className="absolute left-0 bottom-0 top-0 w-1/2 bg-elegant border-l border-champagne/20 shadow-md"
                  style={{
                    clipPath: "polygon(0% 0%, 100% 50%, 0% 100%)",
                    background: "linear-gradient(to right, #1A1A2E, #2D2D44)",
                  }}
                />
                <div
                  className="absolute right-0 bottom-0 top-0 w-1/2 bg-elegant border-r border-champagne/20 shadow-md"
                  style={{
                    clipPath: "polygon(100% 0%, 0% 50%, 100% 100%)",
                    background: "linear-gradient(to left, #1A1A2E, #2D2D44)",
                  }}
                />
                <div
                  className="absolute left-0 right-0 bottom-0 h-1/2 bg-elegant border-b border-champagne/20 shadow-lg"
                  style={{
                    clipPath: "polygon(0% 100%, 50% 0%, 100% 100%)",
                    background: "linear-gradient(to top, #12121F, #1A1A2E)",
                  }}
                />
              </div>

              <motion.div
                className="absolute left-0 right-0 top-0 h-1/2 bg-elegant border-t border-champagne/20 z-30"
                style={{
                  clipPath: "polygon(0% 0%, 50% 100%, 100% 0%)",
                  background: "linear-gradient(to bottom, #1A1A2E, #2D2D44)",
                  originY: 0,
                }}
                animate={isOpen ? { rotateX: -180, zIndex: 5 } : { rotateX: 0 }}
                transition={{ duration: 0.8, ease: easeOutExpo }}
              />

              <motion.div
                className="absolute left-0 right-0 top-0 h-1/2 pointer-events-none z-30"
                style={{ originY: 0, perspective: "1000px" }}
                animate={isOpen ? { rotateX: -180, zIndex: 5 } : { rotateX: 0, zIndex: 35 }}
                transition={{ duration: 0.8, ease: easeOutExpo }}
              >
                {isOpen && (
                  <div
                    className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-16 h-16 sm:w-20 sm:h-20"
                    style={{ clipPath: "inset(0% 0% 50% 0%)" }}
                  >
                    <svg className="w-full h-full drop-shadow-lg text-gold-gradient fill-current" viewBox="0 0 100 100">
                      <defs>
                        <radialGradient id="wax-grad-top" cx="50%" cy="50%" r="50%">
                          <stop offset="0%" stopColor="#FFF8E7" />
                          <stop offset="35%" stopColor="#D4AF37" />
                          <stop offset="70%" stopColor="#AA7C11" />
                          <stop offset="100%" stopColor="#553D00" />
                        </radialGradient>
                      </defs>
                      <circle cx="50" cy="50" r="44" fill="url(#wax-grad-top)" opacity="0.9" />
                      <path d="M 45 8 C 55 9, 65 5, 75 12 C 85 20, 95 35, 92 48 C 89 61, 94 75, 83 85 C 72 95, 55 91, 45 92 C 35 93, 20 95, 12 84 C 4 73, 9 55, 7 45 C 5 35, 3 20, 14 12 C 25 4, 35 7, 45 8 Z" fill="url(#wax-grad-top)" />
                      <circle cx="50" cy="50" r="30" fill="none" stroke="#AA7C11" strokeWidth="1.5" strokeDasharray="3,3" />
                      <circle cx="50" cy="50" r="26" fill="none" stroke="#F3E5AB" strokeWidth="1" />
                      <path d="M 50 32 C 45 32, 42 38, 42 42 C 42 48, 58 45, 58 52 C 58 58, 50 64, 44 64 M 40 50 L 60 50 M 50 40 A 10 10 0 0 1 50 60" fill="none" stroke="#FFF8E7" strokeWidth="2.5" strokeLinecap="round" />
                    </svg>
                  </div>
                )}
              </motion.div>

              {isOpen && (
                <motion.div
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-16 h-16 sm:w-20 sm:h-20 pointer-events-none"
                  style={{ clipPath: "inset(50% 0% 0% 0%)" }}
                  initial={{ y: 0, opacity: 1, scale: 1, rotate: 0 }}
                  animate={{ y: 30, opacity: 0, scale: 0.9, rotate: 5 }}
                  transition={{ duration: 0.8, ease: easeOutExpo }}
                >
                  <svg className="w-full h-full drop-shadow-lg text-gold-gradient fill-current" viewBox="0 0 100 100">
                    <defs>
                      <radialGradient id="wax-grad-bottom" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="#FFF8E7" />
                        <stop offset="35%" stopColor="#D4AF37" />
                        <stop offset="70%" stopColor="#AA7C11" />
                        <stop offset="100%" stopColor="#553D00" />
                      </radialGradient>
                    </defs>
                    <circle cx="50" cy="50" r="44" fill="url(#wax-grad-bottom)" opacity="0.9" />
                    <path d="M 45 8 C 55 9, 65 5, 75 12 C 85 20, 95 35, 92 48 C 89 61, 94 75, 83 85 C 72 95, 55 91, 45 92 C 35 93, 20 95, 12 84 C 4 73, 9 55, 7 45 C 5 35, 3 20, 14 12 C 25 4, 35 7, 45 8 Z" fill="url(#wax-grad-bottom)" />
                    <circle cx="50" cy="50" r="30" fill="none" stroke="#AA7C11" strokeWidth="1.5" strokeDasharray="3,3" />
                    <circle cx="50" cy="50" r="26" fill="none" stroke="#F3E5AB" strokeWidth="1" />
                    <path d="M 50 32 C 45 32, 42 38, 42 42 C 42 48, 58 45, 58 52 C 58 58, 50 64, 44 64 M 40 50 L 60 50 M 50 40 A 10 10 0 0 1 50 60" fill="none" stroke="#FFF8E7" strokeWidth="2.5" strokeLinecap="round" />
                  </svg>
                </motion.div>
              )}

              <AnimatePresence>
                {!isOpen && (
                  <motion.button
                    onClick={handleOpenEnvelope}
                    onKeyDown={handleKeyDown}
                    tabIndex={0}
                    role="button"
                    aria-label="Open wedding invitation"
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-40 flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 focus-visible:outline-2 focus-visible:outline-gold cursor-pointer"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                  >
                    <span className="absolute inset-0 rounded-full bg-gold/20 animate-ping opacity-60" />

                    <svg className="w-full h-full drop-shadow-lg text-gold-gradient fill-current" viewBox="0 0 100 100">
                      <defs>
                        <radialGradient id="wax-grad" cx="50%" cy="50%" r="50%">
                          <stop offset="0%" stopColor="#FFF8E7" />
                          <stop offset="35%" stopColor="#D4AF37" />
                          <stop offset="70%" stopColor="#AA7C11" />
                          <stop offset="100%" stopColor="#553D00" />
                        </radialGradient>
                      </defs>
                      <circle cx="50" cy="50" r="44" fill="url(#wax-grad)" opacity="0.9" />
                      <path d="M 45 8 C 55 9, 65 5, 75 12 C 85 20, 95 35, 92 48 C 89 61, 94 75, 83 85 C 72 95, 55 91, 45 92 C 35 93, 20 95, 12 84 C 4 73, 9 55, 7 45 C 5 35, 3 20, 14 12 C 25 4, 35 7, 45 8 Z" fill="url(#wax-grad)" />
                      <circle cx="50" cy="50" r="30" fill="none" stroke="#AA7C11" strokeWidth="1.5" strokeDasharray="3,3" />
                      <circle cx="50" cy="50" r="26" fill="none" stroke="#F3E5AB" strokeWidth="1" />
                      <path d="M 50 32 C 45 32, 42 38, 42 42 C 42 48, 58 45, 58 52 C 58 58, 50 64, 44 64 M 40 50 L 60 50 M 50 40 A 10 10 0 0 1 50 60" fill="none" stroke="#FFF8E7" strokeWidth="2.5" strokeLinecap="round" />
                    </svg>
                  </motion.button>
                )}
              </AnimatePresence>
            </div>

            {/* Prompt sits directly under the envelope and points up at the seal, so the action is unmissable */}
            <AnimatePresence>
              {!isOpen && (
                <motion.div
                  aria-hidden="true"
                  className="pointer-events-none flex flex-col items-center gap-2 -mt-4 mb-10"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, transition: { duration: 0.25 } }}
                  transition={{ delay: 1.6, duration: 0.9, ease: easeOutExpo }}
                >
                  <motion.span
                    animate={{ y: [0, -5, 0], opacity: [0.65, 1, 0.65] }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                  >
                    <ChevronUp className="h-5 w-5 text-gold" />
                  </motion.span>
                  <span className="rounded-full border border-gold/40 bg-gold/5 px-4 py-1.5 font-inter text-[10px] sm:text-xs uppercase tracking-[0.3em] text-gold">
                    Tap the Seal
                  </span>
                </motion.div>
              )}
            </AnimatePresence>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.2, duration: 1, ease: easeOutExpo }}
              className="flex flex-col items-center"
            >
              <p className="font-inter text-base sm:text-lg tracking-widest text-champagne/70 uppercase">
                Welcome
              </p>
              <h2 className="font-cormorant text-xl sm:text-2xl font-semibold text-gold mt-1 mb-8">
                {guestName}
              </h2>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
