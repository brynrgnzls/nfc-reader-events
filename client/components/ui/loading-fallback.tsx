"use client";

import * as React from "react";
import { motion } from "framer-motion";

type LoadingFallbackProps = {
  fullScreen?: boolean;
  message?: React.ReactNode;
};

export default function LoadingFallback({
  fullScreen = true,
  message = "Loading...",
}: LoadingFallbackProps) {
  const containerClass = fullScreen
    ? "fixed inset-0 z-50 flex items-center justify-center bg-white/60 backdrop-blur-sm"
    : "inline-flex items-center justify-center";

  return (
    <div className={containerClass} role="status" aria-live="polite">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        className="flex items-center gap-4 rounded-2xl bg-gradient-to-br from-slate-50 to-white p-4 shadow-lg border border-slate-200"
      >
        <motion.div
          className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white"
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1.2, ease: "linear" }}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-6 h-6"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="9" strokeOpacity={0.15} />
            <path d="M12 3v3" />
            <path d="M21 12h-3" />
          </svg>
        </motion.div>

        <div className="flex flex-col">
          <span className="text-sm font-semibold text-slate-900">
            {message}
          </span>
          <span className="text-xs text-slate-500">Please wait a moment</span>
        </div>
      </motion.div>
    </div>
  );
}
