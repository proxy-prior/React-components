import React, { useState, useCallback, useEffect } from "react";
import { CommandPalette } from "./command-palette";
import { createDemoActions } from "./demo-actions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Command as CommandIcon,
  Keyboard,
  Search,
  Zap,
  Clock,
  Layers,
  Moon,
  Sun,
} from "lucide-react";
import { cn } from "@/lib/utils";

export function CommandPaletteDemo() {
  const [isOpen, setIsOpen] = useState(false);
  const [lastAction, setLastAction] = useState<string | null>(null);
  const [isDark, setIsDark] = useState(false);
  const isMac =
    typeof navigator !== "undefined" &&
    (navigator.platform.toUpperCase().indexOf("MAC") >= 0 ||
      navigator.userAgent.toUpperCase().indexOf("MAC") >= 0);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    if (lastAction) {
      const timer = setTimeout(() => {
        setLastAction(null);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [lastAction]);

  const handleNavigate = useCallback((path: string) => {
    setLastAction(`Navigated to: ${path}`);
  }, []);

  const handleAction = useCallback((action: string) => {
    if (
      action === "toggle-theme" ||
      action === "theme-dark" ||
      action === "theme-light"
    ) {
      setIsDark((prev) => !prev);
    }
    setLastAction(`Executed: ${action}`);
  }, []);

  const actions = createDemoActions({
    onNavigate: handleNavigate,
    onAction: handleAction,
  });

  return (
    <div
      className={cn(
        "min-h-screen transition-colors duration-300 relative overflow-hidden flex flex-col",
        isDark ? "dark bg-slate-950" : "bg-slate-50",
      )}
    >
      {/* Background Gradients */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] rounded-full bg-primary/5 blur-3xl opacity-50" />
        <div className="absolute bottom-[-10%] left-[-5%] w-[500px] h-[500px] rounded-full bg-blue-500/5 blur-3xl opacity-50" />
      </div>
      <div className="relative z-10 flex-1 flex flex-col justify-center items-center px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
        <div className="container max-w-6xl mx-auto px-4 md:px-6">
          <div className="lg:grid-cols-2 gap-12 lg:gap-24 flex items-start justify-start h-[500px]">
            {/* Left Column: Content */}
            <div className="flex flex-col gap-8 text-center lg:text-left items-center lg:items-start">
              <div className="space-y-6">
                <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-white dark:bg-slate-900 shadow-sm border border-slate-200 dark:border-slate-800 mb-2">
                  <div className="p-2 rounded-xl">
                    <CommandIcon className="w-8 h-8 text-primary" />
                  </div>
                </div>

                <div className="space-y-4">
                  <h1
                    className={cn(
                      "text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 dark:text-white",
                    )}
                  >
                    Command <span className="text-primary">Menu</span>
                  </h1>
                  <p className="text-lg md:text-xl text-slate-600 dark:text-slate-400 max-w-[500px] leading-relaxed">
                    A fast, keyboard-first control center that lets you
                    discover, search, and trigger actions without leaving your
                    current context.
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 w-full lg:justify-start justify-start items-start">
                <div className="flex items-center justify-center gap-2 px-6 h-12 rounded-md border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm">
                  <span className="text-sm text-muted-foreground">Press</span>
                  <kbd className="px-2.5 py-1.5 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-mono font-medium text-slate-600 dark:text-slate-300 shadow-sm">
                    {isMac ? "⌘" : "Ctrl"}
                  </kbd>
                  <span className="text-muted-foreground">+</span>
                  <kbd className="px-2.5 py-1.5 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-mono font-medium text-slate-600 dark:text-slate-300 shadow-sm">
                    K
                  </kbd>
                </div>
              </div>

              {/* Last action indicator */}
              {lastAction && (
                <div className="w-full animate-in fade-in slide-in-from-bottom-4 duration-300">
                  <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 rounded-xl p-4 flex items-center gap-3 shadow-sm">
                    <div className="relative flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                    </div>
                    <span className="text-sm font-medium text-emerald-700 dark:text-emerald-400">
                      {lastAction}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Right Column: Interactive Preview */}
            <div className="relative group perspective-1000 w-[500px]">
              <div className="absolute -inset-1 bg-gradient-to-r from-purple-500 to-purple-600 rounded-2xl blur opacity-[0.02] group-hover:opacity-[0.06] transition duration-1000 group-hover:duration-200" />
              <Card className="relative bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden min-h-[400px] flex flex-col">
                {/* Window Controls (Decorative) */}
                <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between justify-center absolute top-0 right-[0] border-0">
                  <div className="flex bg-slate-200 dark:bg-slate-800 rounded-full p-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setIsDark(false)}
                      className={cn(
                        "w-6 h-6 rounded-full transition-all",
                        !isDark
                          ? "bg-white dark:bg-slate-700 text-yellow-500 shadow-sm"
                          : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-300",
                      )}
                    >
                      <Sun className="w-3 h-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setIsDark(true)}
                      className={cn(
                        "w-6 h-6 rounded-full transition-all",
                        isDark
                          ? "bg-slate-700 text-blue-400 shadow-sm"
                          : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-300",
                      )}
                    >
                      <Moon className="w-3 h-3" />
                    </Button>
                  </div>
                </div>

                {/* Card Content */}
                <CardContent className="flex-1 flex flex-col items-center justify-center p-8 bg-dot-pattern">
                  <div className="w-full max-w-sm space-y-4">
                    <div className="flex justify-center pt-[0]">
                      <Button
                        variant="outline"
                        onClick={() => setIsOpen(true)}
                        className="group border-dashed border-2 hover:border-primary hover:bg-primary/5 hover:text-primary transition-all duration-300"
                      >
                        Click to open menu
                        <Keyboard className="ml-2 w-4 h-4 transition-transform" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
      {/* Command Palette */}
      <CommandPalette
        open={isOpen}
        onOpenChange={setIsOpen}
        actions={actions}
        placeholder="Search commands, pages, settings..."
        isDark={isDark}
      />
    </div>
  );
}

function FeatureCard({
  icon: Icon,
  title,
  description,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
}) {
  return <></>;
}

function ShortcutItem({
  keys,
  description,
}: {
  keys: string[];
  description: string;
}) {
  return (
    <div className="flex items-center justify-between py-2 px-3 rounded-lg bg-muted/50">
      <span className="text-sm text-muted-foreground">{description}</span>
      <div className="flex gap-1">
        {keys.map((key, index) => (
          <kbd
            key={index}
            className="px-2 py-1 rounded bg-background border text-xs font-mono min-w-[24px] text-center"
          >
            {key}
          </kbd>
        ))}
      </div>
    </div>
  );
}

export default CommandPaletteDemo;
