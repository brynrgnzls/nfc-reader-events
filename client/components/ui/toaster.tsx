"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/hooks/use-toast";

function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export interface ToastProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  title?: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  variant?: "default" | "destructive";
}

function Toast({
  title,
  description,
  className,
  action,
  variant = "default",
  ...props
}: ToastProps) {
  return (
    <div
      className={cn(
        "relative flex flex-col gap-1 w-72 overflow-hidden",
        "backdrop-blur-md rounded-xl p-4 shadow-2xl",
        "border border-white/10 transition-all duration-300",
        variant === "destructive"
          ? "bg-gradient-to-br from-red-600/80 to-red-800/80 text-white"
          : "bg-gradient-to-br from-gray-800/80 to-gray-900/90 text-white",
        className
      )}
      {...props}
    >
      {title && <div className="font-semibold text-base">{title}</div>}
      {description && (
        <div className="text-sm text-gray-200 opacity-90">{description}</div>
      )}
      {action && <div className="mt-2">{action}</div>}

      {/* Progress Bar */}
      <div className="absolute bottom-0 left-0 h-1 bg-white/30 w-full">
        <motion.div
          className="h-full bg-white/80"
          initial={{ width: "100%" }}
          animate={{ width: 0 }}
          transition={{ duration: 4, ease: "linear" }}
        />
      </div>
    </div>
  );
}

export function ToasterContainer() {
  const { toasts, dismiss } = useToast();

  React.useEffect(() => {
    // Automatically dismiss each *open* toast after 4 seconds
    const openToasts = toasts.filter((t) => t.open !== false);
    if (openToasts.length === 0) return;

    const timers = openToasts.map((t) =>
      setTimeout(() => {
        dismiss(t.id);
      }, 4000)
    );
    return () => timers.forEach(clearTimeout);
  }, [toasts, dismiss]);

  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-3">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{
              opacity: 0,
              y: 20,
              scale: 0.95,
              transition: { duration: 0.25 },
            }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
            className="pointer-events-auto flex items-start"
          >
            <Toast
              title={t.title}
              description={t.description}
              action={t.action}
              variant={(t as any).variant}
            />
            <button
              aria-label="Dismiss toast"
              onClick={() => dismiss(t.id)}
              className="ml-2 text-sm text-white/70 hover:text-white transition-opacity duration-200"
            >
              ✕
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
