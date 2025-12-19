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
    navigator.platform.toUpperCase().indexOf("MAC") >= 0;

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
        "min-h-screen transition-colors duration-300",
        isDark ? "dark bg-background" : "bg-gray-50",
      )}
    >
      <div className="mx-auto py-12 flex gap-x-[40px] my-[auto] items-center px-[0] justify-center h-screen w-fit">
        {/* Header */}
        <div className="flex items-start justify-start gap-x-[64px]">
          <div className="text-center flex flex-col justify-center items-start gap-y-[20px] w-[400px] mb-[0]">
            <div className="flex justify-start items-center gap-x-4 w-[400px]">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-0">
                <CommandIcon className="w-8 h-8 text-primary" />
              </div>
              <h1
                className={cn(
                  "text-4xl font-bold tracking-tight",
                  isDark && "text-white mb-0 w-fit h-fit",
                )}
              >
                Command Menu
              </h1>
            </div>
            <p className="text-lg text-muted-foreground mx-auto text-left">
              A fast, keyboard-first control center that lets you discover,
              search, and trigger actions without leaving your current context.
            </p>
            {/* Last action indicator */}
            {lastAction && (
              <Card className="mb-8 bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-900 w-full">
                <CardContent className="py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    <span className="text-sm font-medium text-green-700 dark:text-green-400">
                      {lastAction}
                    </span>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
          <Card className="bg-primary/5 min-w-[600px] mb-0 relative h-[360px]">
            <div className="absolute top-4 right-4 bg-background/80 backdrop-blur-sm border rounded-full p-1 flex items-center gap-1 shadow-sm">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsDark(false)}
                className={cn(
                  "w-8 h-8 rounded-full transition-all",
                  !isDark
                    ? "bg-accent text-accent-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Sun className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsDark(true)}
                className={cn(
                  "w-8 h-8 rounded-full transition-all",
                  isDark
                    ? "bg-accent text-accent-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Moon className="w-4 h-4" />
              </Button>
            </div>
            <CardContent className=" py-12">
              <div className="flex flex-col items-center gap-4">
                <Button
                  size="lg"
                  onClick={() => setIsOpen(true)}
                  className="gap-2"
                >
                  <Search className="w-4 h-4" />
                  Open Command Menu
                </Button>
                <p className="text-sm text-muted-foreground flex items-center gap-2">
                  or press
                  <kbd className="px-2 py-1 rounded bg-muted border text-xs font-mono">
                    {isMac ? "⌘K" : "Ctrl+K"}
                  </kbd>
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
        {/* Main CTA */}


        {/* Features Grid */}
        {/* Keyboard Shortcuts Reference */}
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
