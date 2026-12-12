"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "motion/react";
import { ThemeProvider } from "next-themes";
import { useState, type ReactNode } from "react";
import { Provider as ReduxProvider } from "react-redux";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { makeStore, type AppStore } from "@/store";

/**
 * Root client provider tree that wraps the entire application with:
 * - Redux Toolkit (ephemeral UI & vault lock state)
 * - TanStack Query (Express API caching & mutations)
 * - next-themes (Light / Dark / System theme)
 * - shadcn TooltipProvider & Sonner toast notifications
 * - Motion.dev reduced-motion accessibility settings
 */
export function AppProviders({ children }: { children: ReactNode }) {
  // Create one Redux store and one TanStack QueryClient per browser session.
  const [store] = useState<AppStore>(() => makeStore());
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000, // Cache API responses as fresh for 30 seconds.
            retry: 1, // Retry failed network queries once by default.
          },
        },
      })
  );

  return (
    <ReduxProvider store={store}>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <TooltipProvider>
            <MotionConfig reducedMotion="user">
              <Toaster />
              {children}
            </MotionConfig>
          </TooltipProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </ReduxProvider>
  );
}
