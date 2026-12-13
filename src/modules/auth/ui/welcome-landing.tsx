"use client";

import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Cpu,
  Database,
  EyeOff,
  FileText,
  Flame,
  FolderLock,
  Globe,
  KeyRound,
  Lock,
  LogIn,
  MessageSquareLock,
  Shield,
  ShieldCheck,
  Sparkles,
  UserPlus,
  Video,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { ModeToggle } from "@/components/Theming/ModeToggle";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const visibilityModes = [
  {
    icon: Lock,
    name: "PRIVATE",
    tag: "Default Tier",
    accent: "text-emerald-500 border-emerald-500/30 bg-emerald-500/10",
    description:
      "Encrypted on your device with your 256-bit Master Key. Zero public URL exists—accessible strictly when unlocked in your RAM.",
    bullets: [
      "Zero-knowledge at rest",
      "Per-item wrapped DEK",
      "Optional thread PIN lock",
    ],
  },
  {
    icon: Globe,
    name: "PUBLIC",
    tag: "Shareable Link",
    accent: "text-sky-500 border-sky-500/30 bg-sky-500/10",
    description:
      "Share documents, media, or notes via a unique link where the decryption key stays inside the URL #fragment—never sent to the server.",
    bullets: [
      "Optional link passcode",
      "View-only / disable download",
      "Instant manual revocation",
    ],
  },
  {
    icon: Flame,
    name: "TEMP PUBLIC",
    tag: "Expiring & Burn",
    accent: "text-amber-500 border-amber-500/30 bg-amber-500/10",
    description:
      "Grant temporary access that automatically reverts to Private after a countdown timer or N views (burn-after-reading).",
    bullets: [
      "5m to 7d custom expiry",
      "1-view burn-after-reading",
      "One-click Kill Link anytime",
    ],
  },
];

const securityLayers = [
  {
    step: "01",
    icon: ShieldCheck,
    title: "Clerk Identity + Live Session Guard",
    detail:
      "Every API and Socket.IO request checks your signed Clerk JWT and Neon DeviceSession status—revoking a device signs it out instantaneously.",
  },
  {
    step: "02",
    icon: KeyRound,
    title: "PBKDF2 + RAM-Only Master Key",
    detail:
      "Your passphrase runs 210,000 PBKDF2-SHA256 rounds locally to unwrap a 256-bit Master Vault Key kept strictly in browser RAM.",
  },
  {
    step: "03",
    icon: Cpu,
    title: "Client-Side AES-256-GCM",
    detail:
      "Folder names, thread titles, secret cards, images, videos, and files are encrypted with unique IVs on your device before leaving your browser.",
  },
  {
    step: "04",
    icon: Database,
    title: "Neon PostgreSQL Ciphertext Store",
    detail:
      "Cloud persistence stores only encrypted blobs and wrapped keys—even inspecting the database directly reveals zero plaintext.",
  },
];

const contentTypes = [
  {
    icon: EyeOff,
    label: "Masked Secret Cards",
    sub: "Tap-to-reveal + auto-clear copy",
  },
  {
    icon: Video,
    label: "Images, Videos & Audio",
    sub: "Encrypted media & EXIF privacy",
  },
  {
    icon: FileText,
    label: "Documents & Binaries",
    sub: "PDFs, configs, keys & archives",
  },
  {
    icon: FolderLock,
    label: "Expandable Custom Groups",
    sub: "Teams-style folders + WhatsApp UX",
  },
];

const floatingParticles = [
  { left: "12%", top: "22%", delay: 0, duration: 7 },
  { left: "82%", top: "18%", delay: 1.2, duration: 8.5 },
  { left: "24%", top: "68%", delay: 0.7, duration: 9 },
  { left: "74%", top: "74%", delay: 1.8, duration: 7.8 },
  { left: "48%", top: "44%", delay: 2.3, duration: 10 },
];

/**
 * Rich, responsive Motion.dev landing dashboard with a viewport-locked
 * animated background and an official multi-column footer.
 */
export function WelcomeLanding() {
  return (
    <div className="relative min-h-screen overflow-x-clip bg-background text-foreground flex flex-col">
      {/* Viewport-Locked (Sticky/Fixed) Responsive Animated Motion Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 h-dvh w-screen z-0 overflow-hidden"
      >
        {/* Subtle architectural dot grid fading smoothly outward */}
        <div
          className="absolute inset-0 opacity-[0.22] dark:opacity-[0.18]"
          style={{
            backgroundImage:
              "radial-gradient(circle, currentColor 1px, transparent 1px)",
            backgroundSize: "28px 28px",
            maskImage:
              "radial-gradient(ellipse 85% 75% at 50% 40%, black 30%, transparent 100%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 85% 75% at 50% 40%, black 30%, transparent 100%)",
          }}
        />

        {/* Responsive Floating Orb 1: Emerald Vault Glow */}
        <motion.div
          animate={{
            x: ["-6%", "10%", "-4%"],
            y: ["-4%", "8%", "-4%"],
            scale: [1, 1.15, 0.96],
          }}
          transition={{
            duration: 16,
            repeat: Infinity,
            repeatType: "mirror",
            ease: "easeInOut",
          }}
          className="absolute -top-20 -left-16 h-[62vw] w-[62vw] max-h-[480px] max-w-[480px] rounded-full bg-emerald-500/20 dark:bg-emerald-500/15 blur-[95px] sm:blur-[120px]"
        />

        {/* Responsive Floating Orb 2: Indigo/Sky Crypto Glow */}
        <motion.div
          animate={{
            x: ["6%", "-10%", "4%"],
            y: ["4%", "-8%", "6%"],
            scale: [1.04, 0.92, 1.14],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            repeatType: "mirror",
            ease: "easeInOut",
          }}
          className="absolute top-[22%] -right-20 h-[68vw] w-[68vw] max-h-[540px] max-w-[540px] rounded-full bg-indigo-500/20 dark:bg-indigo-500/16 blur-[105px] sm:blur-[130px]"
        />

        {/* Responsive Floating Orb 3: Warm Amber Temp-Link Glow */}
        <motion.div
          animate={{
            x: ["-5%", "8%", "-5%"],
            y: ["5%", "-6%", "4%"],
            scale: [0.95, 1.12, 1],
          }}
          transition={{
            duration: 18,
            repeat: Infinity,
            repeatType: "mirror",
            ease: "easeInOut",
          }}
          className="absolute -bottom-24 left-[28%] h-[56vw] w-[56vw] max-h-[420px] max-w-[420px] rounded-full bg-amber-500/14 dark:bg-amber-500/12 blur-[95px] sm:blur-[120px]"
        />

        {/* Subtle Pulsing Concentric Ring */}
        <motion.div
          animate={{ scale: [0.92, 1.08, 0.92], opacity: [0.16, 0.34, 0.16] }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[75vw] w-[75vw] max-h-[640px] max-w-[640px] rounded-full border border-primary/15"
        />

        {/* Floating Encrypted Node Particles */}
        {floatingParticles.map((p, i) => (
          <motion.span
            key={i}
            style={{ left: p.left, top: p.top }}
            animate={{
              y: [-14, 14, -14],
              opacity: [0.25, 0.75, 0.25],
              scale: [0.9, 1.25, 0.9],
            }}
            transition={{
              duration: p.duration,
              delay: p.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute size-2 rounded-full bg-primary/40 shadow-[0_0_12px_currentColor]"
          />
        ))}

        {/* Scanning Light Beam */}
        <motion.div
          animate={{ y: ["-10vh", "110vh"] }}
          transition={{ duration: 11, repeat: Infinity, ease: "linear" }}
          className="absolute inset-x-0 h-px bg-gradient-to-r from-transparent via-primary/25 to-transparent"
        />
      </div>

      {/* Sticky Glass Header */}
      <motion.header
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="sticky top-0 z-20 border-b border-border/60 bg-background/70 backdrop-blur-xl"
      >
        <div className="h-16 px-4 sm:px-6 flex items-center justify-between max-w-6xl w-full mx-auto">
          <div className="flex items-center gap-2.5">
            <div className="size-9 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shadow-sm">
              <ShieldCheck className="size-5" />
            </div>
            <div>
              <div className="font-bold text-base tracking-tight leading-none">
                BotChat
              </div>
              <div className="text-[10px] text-muted-foreground">
                Encrypted Vault &amp; Chat
              </div>
            </div>
            <Badge
              variant="outline"
              className="hidden sm:inline-flex ml-2 gap-1 text-[10px] border-emerald-500/30 text-emerald-500 bg-emerald-500/5"
            >
              <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Zero-Knowledge E2EE
            </Badge>
          </div>

          <div className="flex items-center gap-2">
            <ModeToggle />
            <Link
              href="/sign-in"
              className={buttonVariants({ variant: "ghost", size: "sm" })}
            >
              Sign In
            </Link>
            <Link
              href="/sign-up"
              className={buttonVariants({ size: "sm", className: "gap-1.5" })}
            >
              Get Started
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>
      </motion.header>

      {/* Main Content */}
      <main className="relative z-10 flex-1">
        {/* Hero Split Section */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-14 md:pt-16 md:pb-20 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Hero Copy & CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-6 space-y-6"
          >
            <Badge variant="secondary" className="gap-1.5 px-3 py-1 text-xs">
              <Sparkles className="size-3.5 text-primary" />
              WhatsApp Speed · Teams Folders · Bank-Grade Crypto
            </Badge>

            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight leading-[1.12]">
              Your Private Encrypted Vault,{" "}
              <span className="bg-gradient-to-r from-emerald-500 via-sky-500 to-indigo-500 bg-clip-text text-transparent">
                Built Like Chat.
              </span>
            </h1>

            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-xl">
              Store sensitive passwords, personal documents, videos, and quick
              notes inside expandable encrypted folders. Keep everything strictly{" "}
              <strong className="text-foreground">Private</strong> by default, or
              generate <strong className="text-foreground">Public</strong> and{" "}
              <strong className="text-foreground">Temporarily Public</strong>{" "}
              burn-after-reading links with one click.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/sign-in"
                className={buttonVariants({
                  size: "lg",
                  className: "gap-2 px-6 shadow-md w-full sm:w-auto",
                })}
              >
                <LogIn className="size-4" />
                Sign In to Workspace
              </Link>
              <Link
                href="/sign-up"
                className={buttonVariants({
                  variant: "outline",
                  size: "lg",
                  className:
                    "gap-2 px-6 bg-background/60 backdrop-blur-sm w-full sm:w-auto",
                })}
              >
                <UserPlus className="size-4" />
                Create Account
              </Link>
            </div>

            {/* Key Metrics Strip */}
            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-border/60 max-w-md">
              <div>
                <div className="text-base sm:text-lg font-bold">AES-256</div>
                <div className="text-[11px] text-muted-foreground">
                  Client-side GCM
                </div>
              </div>
              <div>
                <div className="text-base sm:text-lg font-bold">0 Bytes</div>
                <div className="text-[11px] text-muted-foreground">
                  Plaintext on server
                </div>
              </div>
              <div>
                <div className="text-base sm:text-lg font-bold">Instant</div>
                <div className="text-[11px] text-muted-foreground">
                  Link kill &amp; revoke
                </div>
              </div>
            </div>
          </motion.div>

          {/* Animated Live Workspace Preview Mockup */}
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.12 }}
            className="lg:col-span-6"
          >
            <div className="relative rounded-2xl border border-border/70 bg-card/75 backdrop-blur-xl shadow-2xl overflow-hidden">
              {/* Mock Window Header */}
              <div className="h-10 border-b border-border/60 px-4 flex items-center justify-between bg-muted/30">
                <div className="flex items-center gap-1.5">
                  <span className="size-2.5 rounded-full bg-rose-500/70" />
                  <span className="size-2.5 rounded-full bg-amber-500/70" />
                  <span className="size-2.5 rounded-full bg-emerald-500/70" />
                </div>
                <span className="text-[11px] font-mono text-muted-foreground flex items-center gap-1.5">
                  <Lock className="size-3 text-emerald-500" />
                  botchat.app · RAM Unlocked
                </span>
                <span className="text-[10px] text-emerald-500 font-medium">
                  E2EE Live
                </span>
              </div>

              {/* Mini 3-Zone Preview (stacks cleanly on tiny screens) */}
              <div className="grid grid-cols-1 sm:grid-cols-12 min-h-[330px]">
                {/* Mini Left Folders */}
                <div className="sm:col-span-5 border-b sm:border-b-0 sm:border-r border-border/60 p-3 space-y-3 bg-background/40">
                  <div className="text-[11px] font-semibold text-muted-foreground flex items-center justify-between">
                    <span>▾ Storage Vaults</span>
                    <span className="text-[10px]">+</span>
                  </div>
                  <div className="space-y-1.5 pl-1">
                    <div className="rounded-lg bg-accent px-2.5 py-2 text-xs font-medium flex items-center justify-between">
                      <span className="truncate">Passwords &amp; Keys</span>
                      <Lock className="size-3 text-emerald-500 shrink-0" />
                    </div>
                    <div className="rounded-lg px-2.5 py-2 text-xs text-muted-foreground flex items-center justify-between">
                      <span className="truncate">Media Archive</span>
                      <span className="text-[10px]">112</span>
                    </div>
                  </div>

                  <div className="text-[11px] font-semibold text-muted-foreground flex items-center justify-between pt-1">
                    <span>▾ Direct Chats</span>
                    <span className="text-[10px]">+</span>
                  </div>
                  <div className="space-y-1.5 pl-1">
                    <div className="rounded-lg px-2.5 py-2 text-xs text-muted-foreground flex items-center justify-between">
                      <span>Sarah M.</span>
                      <span className="px-1.5 rounded-full bg-primary text-primary-foreground text-[10px]">
                        2
                      </span>
                    </div>
                  </div>
                </div>

                {/* Mini Right Animated Stream */}
                <div className="sm:col-span-7 p-3.5 space-y-3 flex flex-col justify-between bg-muted/10">
                  <div className="space-y-2.5">
                    {/* Animated Secret Card */}
                    <motion.div
                      animate={{ y: [0, -3, 0] }}
                      transition={{
                        duration: 4.5,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                      className="rounded-xl border bg-card p-3 space-y-1.5 shadow-sm"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold flex items-center gap-1.5">
                          <KeyRound className="size-3.5 text-emerald-500" />
                          Production DB Key
                        </span>
                        <Badge variant="secondary" className="text-[9px] h-4">
                          PRIVATE
                        </Badge>
                      </div>
                      <div className="rounded bg-muted/60 px-2 py-1 font-mono text-[11px] text-muted-foreground flex items-center justify-between">
                        <span>pg_live_••••••••9f2a</span>
                        <span className="text-primary text-[10px]">Reveal</span>
                      </div>
                    </motion.div>

                    {/* Animated Temp-Public Video Share Card */}
                    <motion.div
                      animate={{ y: [0, 3, 0] }}
                      transition={{
                        duration: 5.2,
                        repeat: Infinity,
                        ease: "easeInOut",
                        delay: 0.4,
                      }}
                      className="rounded-xl border border-amber-500/40 bg-card p-3 space-y-1.5 shadow-sm"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold flex items-center gap-1.5">
                          <Video className="size-3.5 text-amber-500" />
                          Demo_Final.mp4
                        </span>
                        <Badge
                          variant="outline"
                          className="text-[9px] h-4 border-amber-500/40 text-amber-500 gap-0.5"
                        >
                          <Clock className="size-2.5" />
                          1/3 views
                        </Badge>
                      </div>
                      <div className="text-[10px] text-muted-foreground flex items-center justify-between">
                        <span className="font-mono truncate">
                          /s/x9k2#k=localOnly
                        </span>
                        <span className="text-rose-500 font-medium shrink-0">
                          Kill Link
                        </span>
                      </div>
                    </motion.div>

                    {/* Animated Chat Bubble */}
                    <motion.div
                      initial={{ opacity: 0.85 }}
                      animate={{ opacity: [0.85, 1, 0.85] }}
                      transition={{ duration: 3.5, repeat: Infinity }}
                      className="ml-auto max-w-[85%] rounded-xl rounded-tr-xs bg-primary/15 border border-primary/30 px-3 py-2 text-[11px]"
                    >
                      Sent temp link — expires automatically in 1 hour.
                    </motion.div>
                  </div>

                  <div className="rounded-lg border bg-background/80 px-3 py-1.5 text-[11px] text-muted-foreground flex items-center justify-between">
                    <span>Encrypt note, file, or secret...</span>
                    <Zap className="size-3.5 text-primary" />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        {/* Visibility Modes Section */}
        <section
          id="visibility"
          className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-6"
        >
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.4 }}
            className="text-center max-w-2xl mx-auto space-y-2"
          >
            <Badge variant="outline">Granular Visibility Control</Badge>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Three Ways to Control Every Stored Item
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Switch any note, file, or video between Private, Public, and
              Temporarily Public at any moment.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {visibilityModes.map((mode, idx) => (
              <motion.div
                key={mode.name}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                whileHover={{ y: -4 }}
              >
                <Card className="h-full border-border/70 bg-card/65 backdrop-blur-md">
                  <CardHeader className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className={`p-2 rounded-lg border ${mode.accent}`}>
                        <mode.icon className="size-4" />
                      </div>
                      <Badge variant="secondary" className="text-[10px]">
                        {mode.tag}
                      </Badge>
                    </div>
                    <CardTitle className="text-base">{mode.name}</CardTitle>
                    <CardDescription className="text-xs leading-relaxed">
                      {mode.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-1.5 pt-0">
                    {mode.bullets.map((b) => (
                      <div
                        key={b}
                        className="flex items-center gap-2 text-xs text-muted-foreground"
                      >
                        <CheckCircle2 className="size-3.5 text-emerald-500 shrink-0" />
                        <span>{b}</span>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </section>

        {/* 4-Layer Security Pipeline + Supported Content */}
        <section
          id="security"
          className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-10"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 space-y-4">
              <div className="space-y-1.5">
                <Badge variant="outline" className="gap-1">
                  <Shield className="size-3" />
                  Multi-Layer Architecture
                </Badge>
                <h2 className="text-2xl font-bold tracking-tight">
                  Security Built Into Every Layer
                </h2>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  From Clerk authentication to browser RAM key derivation and
                  Neon ciphertext persistence.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {securityLayers.map((layer, idx) => (
                  <motion.div
                    key={layer.step}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.35, delay: idx * 0.06 }}
                  >
                    <Card className="h-full border-border/70 bg-card/65 backdrop-blur-md">
                      <CardHeader className="p-4 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <layer.icon className="size-4 text-primary" />
                          <span className="font-mono text-[11px] text-muted-foreground">
                            LAYER {layer.step}
                          </span>
                        </div>
                        <CardTitle className="text-sm">{layer.title}</CardTitle>
                        <CardDescription className="text-xs leading-relaxed">
                          {layer.detail}
                        </CardDescription>
                      </CardHeader>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </div>

            <div id="storage" className="lg:col-span-5 space-y-4">
              <div className="space-y-1.5">
                <Badge variant="outline">All Media &amp; Secrets</Badge>
                <h2 className="text-2xl font-bold tracking-tight">
                  What You Can Store
                </h2>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Fast chat-style capture for both sensitive and everyday items.
                </p>
              </div>

              <div className="space-y-2.5">
                {contentTypes.map((item, idx) => (
                  <motion.div
                    key={item.label}
                    initial={{ opacity: 0, x: 12 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.35, delay: idx * 0.06 }}
                    className="rounded-xl border border-border/70 bg-card/65 backdrop-blur-md p-3.5 flex items-center gap-3"
                  >
                    <div className="size-9 rounded-lg bg-muted flex items-center justify-center shrink-0">
                      <item.icon className="size-4 text-primary" />
                    </div>
                    <div>
                      <div className="text-sm font-medium">{item.label}</div>
                      <div className="text-xs text-muted-foreground">
                        {item.sub}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Bottom CTA Banner */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-16 pt-4">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.45 }}
            className="rounded-2xl border border-border/70 bg-card/75 backdrop-blur-xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
          >
            <div className="space-y-1.5 max-w-xl">
              <h3 className="text-xl font-bold">
                Ready to Lock Down Your Notes, Media &amp; Chats?
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Sign in or create an account in seconds, set your Vault Master
                Passphrase, and start organizing encrypted folders.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0 w-full md:w-auto">
              <Link
                href="/sign-in"
                className={buttonVariants({
                  variant: "outline",
                  className: "gap-1.5 flex-1 md:flex-none",
                })}
              >
                <LogIn className="size-4" />
                Sign In
              </Link>
              <Link
                href="/sign-up"
                className={buttonVariants({
                  className: "gap-1.5 flex-1 md:flex-none",
                })}
              >
                <MessageSquareLock className="size-4" />
                Create Account
              </Link>
            </div>
          </motion.div>
        </section>
      </main>

      {/* Official Multi-Column Responsive Footer */}
      <footer className="relative z-10 border-t border-border/60 bg-background/80 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8">
            {/* Brand & Security Summary */}
            <div className="lg:col-span-4 space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="size-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center">
                  <ShieldCheck className="size-4" />
                </div>
                <span className="font-bold text-base tracking-tight">
                  BotChat
                </span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed max-w-xs">
                A zero-knowledge encrypted storage vault and real-time chat
                application built for sensitive notes, media, and controlled
                link sharing.
              </p>
              <Badge
                variant="outline"
                className="gap-1.5 text-[10px] border-emerald-500/30 text-emerald-500"
              >
                <Lock className="size-3" />
                AES-256-GCM · Client-Side Keys
              </Badge>
            </div>

            {/* Product Links */}
            <div className="lg:col-span-3 space-y-2.5">
              <div className="text-xs font-semibold uppercase tracking-wider text-foreground">
                Product
              </div>
              <ul className="space-y-2 text-xs text-muted-foreground">
                <li>
                  <a href="#storage" className="hover:text-foreground transition-colors">
                    Encrypted Vault Folders
                  </a>
                </li>
                <li>
                  <a href="#visibility" className="hover:text-foreground transition-colors">
                    Private &amp; Public Links
                  </a>
                </li>
                <li>
                  <a href="#visibility" className="hover:text-foreground transition-colors">
                    Temp-Public &amp; Burn Links
                  </a>
                </li>
                <li>
                  <Link href="/sign-in" className="hover:text-foreground transition-colors">
                    WhatsApp-Style E2EE Chat
                  </Link>
                </li>
              </ul>
            </div>

            {/* Security Links */}
            <div className="lg:col-span-3 space-y-2.5">
              <div className="text-xs font-semibold uppercase tracking-wider text-foreground">
                Security &amp; Architecture
              </div>
              <ul className="space-y-2 text-xs text-muted-foreground">
                <li>
                  <a href="#security" className="hover:text-foreground transition-colors">
                    Clerk Session Guard
                  </a>
                </li>
                <li>
                  <a href="#security" className="hover:text-foreground transition-colors">
                    PBKDF2 RAM Key Derivation
                  </a>
                </li>
                <li>
                  <a href="#security" className="hover:text-foreground transition-colors">
                    Neon Ciphertext Persistence
                  </a>
                </li>
                <li>
                  <a href="#security" className="hover:text-foreground transition-colors">
                    Instant Remote Revocation
                  </a>
                </li>
              </ul>
            </div>

            {/* Account Access */}
            <div className="lg:col-span-2 space-y-2.5">
              <div className="text-xs font-semibold uppercase tracking-wider text-foreground">
                Get Started
              </div>
              <ul className="space-y-2 text-xs text-muted-foreground">
                <li>
                  <Link href="/sign-in" className="hover:text-foreground transition-colors">
                    Sign In
                  </Link>
                </li>
                <li>
                  <Link href="/sign-up" className="hover:text-foreground transition-colors">
                    Create Account
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Copyright Row */}
          <div className="pt-6 border-t border-border/60 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
            <div>
              &copy; {new Date().getFullYear()} BotChat. All rights reserved.
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <span>Zero-Knowledge Storage</span>
              <span>&middot;</span>
              <span>End-to-End Encrypted</span>
              <span>&middot;</span>
              <span>Neon PostgreSQL</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
