"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Home, RotateCcw } from "lucide-react";

export interface ErrorPageProps {
  code?: string;
  title?: string;
  description?: string;
  onRetry?: () => void;
  retryLabel?: string;
  homeHref?: string;
  useNativeNavigation?: boolean;
}

// Default 404 Page component
export default function NotFoundPage() {
  return <StatusPage />;
}

// Reusable animated status page (404 Not Found, 500 Server Error, 403 Forbidden, etc.)
export function StatusPage({
  code = "404",
  title = "Page Not Found",
  description = "The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.",
  onRetry,
  retryLabel = "Try Again",
  homeHref = "/",
  useNativeNavigation = false,
}: ErrorPageProps) {
  return (
    <div className="w-full h-screen bg-black overflow-hidden flex justify-center items-center relative">
      <MessageDisplay
        code={code}
        title={title}
        description={description}
        onRetry={onRetry}
        retryLabel={retryLabel}
        homeHref={homeHref}
        useNativeNavigation={useNativeNavigation}
      />
      <CharactersAnimation />
      <CircleAnimation />
    </div>
  );
}

function RouterActionButtons({
  onRetry,
  retryLabel,
  homeHref,
}: {
  onRetry?: () => void;
  retryLabel: string;
  homeHref: string;
}) {
  const router = useRouter();
  return (
    <ActionButtonsUi
      onBack={() => (onRetry ? onRetry() : router.back())}
      onHome={() => router.push(homeHref)}
      hasRetry={Boolean(onRetry)}
      retryLabel={retryLabel}
    />
  );
}

function NativeActionButtons({
  onRetry,
  retryLabel,
  homeHref,
}: {
  onRetry?: () => void;
  retryLabel: string;
  homeHref: string;
}) {
  return (
    <ActionButtonsUi
      onBack={() => (onRetry ? onRetry() : window.history.back())}
      onHome={() => {
        window.location.href = homeHref;
      }}
      hasRetry={Boolean(onRetry)}
      retryLabel={retryLabel}
    />
  );
}

function ActionButtonsUi({
  onBack,
  onHome,
  hasRetry,
  retryLabel,
}: {
  onBack: () => void;
  onHome: () => void;
  hasRetry: boolean;
  retryLabel: string;
}) {
  return (
    <div className="flex flex-wrap justify-center gap-4 sm:gap-6 mt-8">
      <button
        type="button"
        onClick={onBack}
        className="group text-black border-2 border-black hover:bg-black hover:text-white transition-all duration-300 ease-in-out px-6 py-2.5 h-auto text-sm sm:text-base font-medium flex items-center gap-2 hover:scale-105 cursor-pointer"
      >
        {hasRetry ? (
          <RotateCcw className="h-5 w-5 transition-transform group-hover:-rotate-45" />
        ) : (
          <ArrowLeft className="h-5 w-5 transition-transform group-hover:-translate-x-1" />
        )}
        {hasRetry ? retryLabel : "Go Back"}
      </button>
      <button
        type="button"
        onClick={onHome}
        className="group bg-black text-white border-2 border-black hover:bg-gray-900 transition-all duration-300 ease-in-out px-6 py-2.5 h-auto text-sm sm:text-base font-medium flex items-center gap-2 hover:scale-105 cursor-pointer"
      >
        <Home className="h-5 w-5 transition-transform group-hover:scale-105" />
        Go Home
      </button>
    </div>
  );
}

// 1. Message Display Component
function MessageDisplay({
  code,
  title,
  description,
  onRetry,
  retryLabel,
  homeHref,
  useNativeNavigation,
}: Required<
  Pick<
    ErrorPageProps,
    "code" | "title" | "description" | "retryLabel" | "homeHref" | "useNativeNavigation"
  >
> &
  Pick<ErrorPageProps, "onRetry">) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setIsVisible(true);
    }, 1200);

    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="absolute flex flex-col justify-center items-center w-[90%] h-[90%] z-[100] px-4">
      <div
        className={`flex flex-col items-center transition-opacity duration-500 ${
          isVisible ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      >
        <h1 className="text-2xl sm:text-[35px] font-semibold text-black text-center m-[1%]">
          {title}
        </h1>
        <div className="text-6xl sm:text-[80px] font-bold text-black m-[1%] leading-none">
          {code}
        </div>
        <p className="text-sm sm:text-[15px] max-w-lg text-center text-black/85 m-[1%] leading-relaxed">
          {description}
        </p>
        {useNativeNavigation ? (
          <NativeActionButtons
            onRetry={onRetry}
            retryLabel={retryLabel}
            homeHref={homeHref}
          />
        ) : (
          <RouterActionButtons
            onRetry={onRetry}
            retryLabel={retryLabel}
            homeHref={homeHref}
          />
        )}
      </div>
    </div>
  );
}

// 2. Characters Animation Component
type StickFigure = {
  top?: string;
  bottom?: string;
  src: string;
  transform?: string;
  speedX: number;
  speedRotation?: number;
};

function CharactersAnimation() {
  const charactersRef = useRef<HTMLDivElement>(null);
  const [resizeTick, setResizeTick] = useState(0);

  useEffect(() => {
    const handleResize = () => {
      setResizeTick((t) => t + 1);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const stickFigures: StickFigure[] = [
      {
        top: "0%",
        src: "https://cdn.21st.dev/assets/mirror/54/54f366bdbf75b7a2d3b9f2264c3ada12aefcaf6e6a467bcecc856ffcd686e52e.svg",
        transform: "rotateZ(-90deg)",
        speedX: 1500,
      },
      {
        top: "10%",
        src: "https://cdn.21st.dev/assets/mirror/7e/7e48603d6fd3fac9720b25b4b6a06d107feea2d21ef8fa0720921808b9808514.svg",
        speedX: 3000,
        speedRotation: 2000,
      },
      {
        top: "20%",
        src: "https://cdn.21st.dev/assets/mirror/4f/4fd3a604a36cc8811c341ef3221010ed11e2563d4add29901922d7464c28c186.svg",
        speedX: 5000,
        speedRotation: 1000,
      },
      {
        top: "25%",
        src: "https://cdn.21st.dev/assets/mirror/54/54f366bdbf75b7a2d3b9f2264c3ada12aefcaf6e6a467bcecc856ffcd686e52e.svg",
        speedX: 2500,
        speedRotation: 1500,
      },
      {
        top: "35%",
        src: "https://cdn.21st.dev/assets/mirror/54/54f366bdbf75b7a2d3b9f2264c3ada12aefcaf6e6a467bcecc856ffcd686e52e.svg",
        speedX: 2000,
        speedRotation: 300,
      },
      {
        bottom: "5%",
        src: "https://cdn.21st.dev/assets/mirror/66/668d66f4c4d1dbc5c421692b4e5ad644c0f11f0327da214bcae21f78816c6b2f.svg",
        speedX: 0,
      },
    ];

    const container = charactersRef.current;
    if (!container) return;
    container.innerHTML = "";

    stickFigures.forEach((figure, index) => {
      const stick = document.createElement("img");
      stick.alt = "";
      stick.setAttribute("aria-hidden", "true");
      stick.classList.add("characters");
      stick.style.position = "absolute";
      stick.style.width = "18%";
      stick.style.height = "18%";

      if (figure.top) stick.style.top = figure.top;
      if (figure.bottom) stick.style.bottom = figure.bottom;
      stick.src = figure.src;
      if (figure.transform) stick.style.transform = figure.transform;

      container.appendChild(stick);

      if (index === 5) return;

      stick.animate([{ left: "100%" }, { left: "-20%" }], {
        duration: figure.speedX,
        easing: "linear",
        fill: "forwards",
      });

      if (index === 0) return;

      if (figure.speedRotation) {
        stick.animate(
          [{ transform: "rotate(0deg)" }, { transform: "rotate(-360deg)" }],
          {
            duration: figure.speedRotation,
            iterations: Infinity,
            easing: "linear",
          }
        );
      }
    });

    return () => {
      container.innerHTML = "";
    };
  }, [resizeTick]);

  return (
    <div
      ref={charactersRef}
      aria-hidden="true"
      className="absolute w-[99%] h-[95%] pointer-events-none"
    />
  );
}

// 3. Circle Animation Component
interface Circulo {
  x: number;
  y: number;
  size: number;
}

function CircleAnimation() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestIdRef = useRef<number | undefined>(undefined);
  const timerRef = useRef(0);
  const circulosRef = useRef<Circulo[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const initArr = () => {
      circulosRef.current = [];
      for (let index = 0; index < 300; index++) {
        const randomX =
          Math.floor(
            Math.random() * (canvas.width * 3 - canvas.width * 1.2 + 1)
          ) +
          canvas.width * 1.2;

        const randomY =
          Math.floor(
            Math.random() * (canvas.height - canvas.height * -0.2 + 1)
          ) +
          canvas.height * -0.2;

        const size = canvas.width / 1000;
        circulosRef.current.push({ x: randomX, y: randomY, size });
      }
    };

    const draw = () => {
      const context = canvas.getContext("2d");
      if (!context) return;

      timerRef.current++;
      context.setTransform(1, 0, 0, 1, 0, 0);

      const distanceX = canvas.width / 80;
      const growthRate = canvas.width / 1000;

      context.fillStyle = "white";
      context.clearRect(0, 0, canvas.width, canvas.height);

      circulosRef.current.forEach((circulo) => {
        context.beginPath();

        if (timerRef.current < 65) {
          circulo.x = circulo.x - distanceX;
          circulo.size = circulo.size + growthRate;
        }

        if (timerRef.current > 65 && timerRef.current < 500) {
          circulo.x = circulo.x - distanceX * 0.02;
          circulo.size = circulo.size + growthRate * 0.2;
        }

        context.arc(circulo.x, circulo.y, circulo.size, 0, Math.PI * 2);
        context.fill();
      });

      if (timerRef.current > 500) {
        if (requestIdRef.current !== undefined) {
          cancelAnimationFrame(requestIdRef.current);
        }
        return;
      }

      requestIdRef.current = requestAnimationFrame(draw);
    };

    const start = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      timerRef.current = 0;
      if (requestIdRef.current !== undefined) {
        cancelAnimationFrame(requestIdRef.current);
      }
      initArr();
      draw();
    };

    start();

    window.addEventListener("resize", start);
    return () => {
      window.removeEventListener("resize", start);
      if (requestIdRef.current !== undefined) {
        cancelAnimationFrame(requestIdRef.current);
      }
    };
  }, []);

  return <canvas ref={canvasRef} className="w-full h-full pointer-events-none" />;
}
