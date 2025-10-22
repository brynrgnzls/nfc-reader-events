import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * cn() merges class names safely and intelligently.
 * - Handles conditional classNames
 * - Merges Tailwind classes correctly (e.g., 'p-2' overrides 'p-1')
 *
 * Usage:
 *   cn("p-2", condition && "bg-red-500")
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
