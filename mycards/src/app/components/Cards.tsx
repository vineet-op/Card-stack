"use client";
import { motion, AnimatePresence, useMotionValue } from "framer-motion";
import React, {
  useState,
  useEffect,
  useRef,
  useMemo,
  useCallback,
} from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
// ─── Types ────────────────────────────────────────────────────────────────────

interface CardConfig {
  y: number;
  x: number;
  zIndex: number;
  rotate: number;
}

interface Card {
  id: string;
  title: string;
  description: string;
  role: string;
  skeleton: React.ReactNode;
  className: string;
  darkBackground?: boolean;
  config: CardConfig;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const SCATTERED_X_FACTOR = 0.2;
const STACKED_X_FACTOR = 0.03;

const SPRING_POSITION = {
  type: "spring",
  stiffness: 120,
  damping: 20,
  mass: 1.2,
} as const;
const SPRING_SCALE = {
  type: "spring",
  stiffness: 260,
  damping: 24,
  mass: 0.8,
} as const;
const SPRING_ROTATE = {
  type: "spring",
  stiffness: 80,
  damping: 14,
  mass: 1.5,
} as const;
const TWEEN_OPACITY = { type: "tween", duration: 0.2 } as const;

// Pre-compute random bar heights once — never inside render
const BAR_HEIGHTS = Array.from({ length: 128 }, () =>
  Math.round(Math.random() * 100),
);

// ─── Card data (outside component — stable reference) ─────────────────────────

const CARDS: Card[] = [
  {
    id: "hinata",
    title: "Hinata Shoyo",
    description:
      "The Greatest Decoy - A small but mighty spiker who never gives up.",
    role: "Middle Blocker #10",
    skeleton: (
      <div className="w-full h-48 rounded-lg overflow-hidden bg-black/10">
        <img
          src="/hinata.jpg"
          alt="Hinata Shoyo"
          className="w-full h-full object-cover"
        />
      </div>
    ),
    className: "bg-orange-500",
    config: { y: -60, x: -2000, zIndex: 1, rotate: 0 },
  },
  {
    id: "kuroo",
    title: "Kuroo Tetsurou",
    description:
      "Scheming Captain - The provocation expert who leads Nekoma with cunning tactics.",
    role: "Captain, Middle Blocker",
    skeleton: (
      <div className="w-full h-48 rounded-lg overflow-hidden bg-black/10">
        <img
          src="/kuroo.jpg"
          alt="Kuroo Tetsurou"
          className="w-full h-full object-cover"
        />
      </div>
    ),
    className: "bg-red-600",
    config: { y: 60, x: -1000, zIndex: 2, rotate: 0 },
  },
  {
    id: "oikawa",
    title: "Oikawa Tooru",
    description:
      "The Grand King - A genius setter with unwavering confidence and charm.",
    role: "Captain, Setter #13",
    skeleton: (
      <div className="w-full h-48 rounded-lg overflow-hidden bg-black/10">
        <img
          src="/oikawa.jpg"
          alt="Oikawa Tooru"
          className="w-full h-full object-cover"
        />
      </div>
    ),
    className: "bg-teal-400",
    config: { y: -100, x: 0, zIndex: 3, rotate: 0 },
  },
  {
    id: "bokuto",
    title: "Bokuto Koutarou",
    description:
      "Ace of Aces - An explosive wing spiker with unmatched energy and passion.",
    role: "Captain, Wing Spiker #4",
    skeleton: (
      <div className="w-full h-48 rounded-lg overflow-hidden ">
        <img
          src="/bokuto.jpg"
          alt="Bokuto Koutarou"
          className="w-full h-full object-cover"
        />
      </div>
    ),
    className: "bg-amber-500",
    darkBackground: true,
    config: { y: 20, x: 1000, zIndex: 4, rotate: 0 },
  },
  {
    id: "ushijima",
    title: "Ushijima Wakatoshi",
    description:
      "Super Ace - Japan's top left-handed cannon with overwhelming power.",
    role: "Captain, Wing Spiker #1",
    skeleton: (
      <div className="w-full h-48 rounded-lg overflow-hidden bg-black/10">
        <img
          src="/ushijima.jpg"
          alt="Ushijima Wakatoshi"
          className="w-full h-full object-cover"
        />
      </div>
    ),
    className: "bg-purple-600",
    config: { y: -80, x: 2000, zIndex: 5, rotate: 2 },
  },
];

// ─── Individual card ───────────────────────────────────────────────────────────

interface CardItemProps {
  card: Card;
  index: number;
  isActive: boolean;
  anyActive: boolean;
  onClick: (card: Card) => void;
}

const CardItem = ({
  card,
  index,
  isActive,
  anyActive,
  onClick,
}: CardItemProps) => {
  // zIndex cannot be spring-animated — we flip it instantly on animation boundaries
  const zIndex = useMotionValue(card.config.zIndex);

  const handleAnimationStart = useCallback(() => {
    if (isActive) zIndex.set(99);
  }, [isActive, zIndex]);

  const handleAnimationComplete = useCallback(() => {
    if (!isActive) zIndex.set(card.config.zIndex);
  }, [isActive, card.config.zIndex, zIndex]);

  const targetX = isActive
    ? 0
    : anyActive
      ? card.config.x * STACKED_X_FACTOR
      : card.config.x * SCATTERED_X_FACTOR;

  const targetY = isActive ? -160 : anyActive ? 180 : card.config.y;
  const targetScale = isActive ? 1 : anyActive ? 0.6 : 1;
  const targetRotate = isActive ? 0 : card.config.rotate;

  return (
    <motion.div key={card.id} className="absolute left-1/2 top-1/2">
      <motion.button
        onClick={() => onClick(card)}
        aria-label={`View ${card.title}'s profile — ${card.role}`}
        initial={{ y: 400, x: 0, scale: 0, opacity: 0 }}
        animate={{
          y: targetY,
          x: targetX,
          scale: targetScale,
          rotate: targetRotate,
          opacity: 1,
        }}
        transition={{
          x: SPRING_POSITION,
          y: SPRING_POSITION,
          scale: SPRING_SCALE,
          rotate: SPRING_ROTATE,
          opacity: TWEEN_OPACITY,
        }}
        style={{ zIndex }}
        onAnimationStart={handleAnimationStart}
        onAnimationComplete={handleAnimationComplete}
        className={cn(
          "w-80 h-96 p-8 rounded-2xl shadow-2xl flex cursor-pointer flex-col justify-between items-start overflow-hidden -translate-x-1/2 -translate-y-1/2",
          card.className,
          "text-white",
        )}
      >
        {card.skeleton}
        <div className="flex-1" />

        <motion.div layout className="space-y-2">
          <motion.h2
            layout
            className="text-3xl pt-4 font-sans font-bold text-start text-white drop-shadow-lg"
          >
            {card.title}
          </motion.h2>

          {/* mode="wait" — exit finishes before enter begins, prevents text overlap */}
          <AnimatePresence mode="wait">
            {isActive && (
              <motion.div
                key="details"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden space-y-2"
              >
                <p className="text-sm text-start font-bold font-sans text-white/90 drop-shadow">
                  {card.description}
                </p>
                <p className="text-xs  text-start text-white drop-shadow">
                  <Badge className="bg-white text-xs font-sans text-black">
                    {card.role}
                  </Badge>
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.button>
    </motion.div>
  );
};

// ─── Main component ───────────────────────────────────────────────────────────

const Cards = () => {
  const [activeCard, setActiveCard] = useState<Card | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close on outside click or touch
  useEffect(() => {
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setActiveCard(null);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
    };
  }, []);

  // Close on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveCard(null);
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleCardClick = useCallback((card: Card) => {
    setActiveCard((prev) => (prev?.id === card.id ? null : card));
  }, []);

  const anyActive = activeCard !== null;

  return (
    <div className="relative w-full h-full flex items-center justify-center">
      <div ref={containerRef} className="h-[800px]">
        {CARDS.map((card, index) => (
          <CardItem
            key={card.id}
            card={card}
            index={index}
            isActive={activeCard?.id === card.id}
            anyActive={anyActive}
            onClick={handleCardClick}
          />
        ))}
      </div>
    </div>
  );
};

export default Cards;
