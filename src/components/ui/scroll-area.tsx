"use client"

import * as React from "react"
import { ScrollArea as ScrollAreaPrimitive } from "@base-ui/react/scroll-area"
import { cn } from "cn"

const SCROLLBAR_INACTIVITY_MS = 3500

function ScrollArea({
  className,
  children,
  ...props
}: ScrollAreaPrimitive.Root.Props) {
  const [isScrollbarVisible, setIsScrollbarVisible] = React.useState(false)
  const hideTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  const clearHideTimer = React.useCallback(() => {
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current)
      hideTimerRef.current = null
    }
  }, [])

  // Show the scrollbar on hover/scroll activity, then fade it out after 3.5s of inactivity.
  const revealScrollbar = React.useCallback(() => {
    setIsScrollbarVisible(true)
    clearHideTimer()
    hideTimerRef.current = setTimeout(() => {
      setIsScrollbarVisible(false)
    }, SCROLLBAR_INACTIVITY_MS)
  }, [clearHideTimer])

  React.useEffect(() => clearHideTimer, [clearHideTimer])

  return (
    <ScrollAreaPrimitive.Root
      data-slot="scroll-area"
      data-scrollbar-visible={isScrollbarVisible}
      onMouseEnter={revealScrollbar}
      onMouseMove={revealScrollbar}
      onMouseLeave={() => {
        clearHideTimer()
        setIsScrollbarVisible(false)
      }}
      className={cn("group/scroll-area relative overflow-hidden", className)}
      {...props}
    >
      <ScrollAreaPrimitive.Viewport
        data-slot="scroll-area-viewport"
        onScroll={revealScrollbar}
        className="size-full rounded-[inherit] transition-[color,box-shadow] outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1"
      >
        {/* Wrap children in ScrollAreaContent so ResizeObserver recomputes overflow when items filter or collapse */}
        <ScrollAreaPrimitive.Content>{children}</ScrollAreaPrimitive.Content>
      </ScrollAreaPrimitive.Viewport>
      {/* Top & bottom scroll shadows indicating hidden content above or below (Light + Dark themes) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-6 bg-gradient-to-b from-background/90 via-background/45 to-transparent shadow-[inset_0_10px_12px_-10px_rgba(0,0,0,0.28)] dark:shadow-[inset_0_12px_14px_-10px_rgba(0,0,0,0.85)] opacity-0 transition-opacity duration-200 group-data-[overflow-y-start]/scroll-area:opacity-100"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-6 bg-gradient-to-t from-background/90 via-background/45 to-transparent shadow-[inset_0_-10px_12px_-10px_rgba(0,0,0,0.28)] dark:shadow-[inset_0_-12px_14px_-10px_rgba(0,0,0,0.85)] opacity-0 transition-opacity duration-200 group-data-[overflow-y-end]/scroll-area:opacity-100"
      />
      <ScrollBar />
      <ScrollAreaPrimitive.Corner />
    </ScrollAreaPrimitive.Root>
  )
}

function ScrollBar({
  className,
  orientation = "vertical",
  ...props
}: ScrollAreaPrimitive.Scrollbar.Props) {
  return (
    <ScrollAreaPrimitive.Scrollbar
      data-slot="scroll-area-scrollbar"
      data-orientation={orientation}
      orientation={orientation}
      className={cn(
        "flex touch-none p-px opacity-0 pointer-events-none transition-opacity duration-300 select-none data-scrolling:opacity-100 data-hovering:opacity-100 data-has-overflow-y:group-data-[scrollbar-visible=true]/scroll-area:opacity-100 data-has-overflow-y:group-data-[scrollbar-visible=true]/scroll-area:pointer-events-auto data-has-overflow-x:group-data-[scrollbar-visible=true]/scroll-area:opacity-100 data-has-overflow-x:group-data-[scrollbar-visible=true]/scroll-area:pointer-events-auto data-horizontal:h-2 data-horizontal:flex-col data-horizontal:border-t data-horizontal:border-t-transparent data-vertical:h-full data-vertical:w-2 data-vertical:py-1 data-vertical:border-l data-vertical:border-l-transparent",
        className
      )}
      {...props}
    >
      <ScrollAreaPrimitive.Thumb
        data-slot="scroll-area-thumb"
        className="relative flex-1 rounded-full bg-border"
      />
    </ScrollAreaPrimitive.Scrollbar>
  )
}

export { ScrollArea, ScrollBar }
