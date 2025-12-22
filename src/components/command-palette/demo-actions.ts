import {
  Home,
  FileText,
  Settings,
  User,
  Bell,
  Search,
  PlusCircle,
  HelpCircle,
  Book,
  MessageCircle,
  Mail,
  CreditCard,
  LayoutGrid,
  LogOut,
  UserPlus,
  Clock,
} from "lucide-react";
import { CommandAction } from "./types";

export function createDemoActions(callbacks?: {
  onNavigate?: (path: string) => void;
  onAction?: (action: string) => void;
}): CommandAction[] {
  const navigate =
    callbacks?.onNavigate || ((path) => console.log(`Navigate to: ${path}`));
  const action =
    callbacks?.onAction || ((name) => console.log(`Action: ${name}`));

  return [
    // Navigation
    {
      id: "nav-home",
      label: "Go to Home",
      icon: Home,
      category: "navigation",
      onSelect: () => navigate("/"),
    },
    {
      id: "nav-dashboard",
      label: "Go to Dashboard",
      icon: LayoutGrid,
      category: "navigation",
      onSelect: () => navigate("/dashboard"),
    },
    {
      id: "nav-settings",
      label: "Go to Settings",
      icon: Settings,
      category: "navigation",
      onSelect: () => navigate("/settings"),
    },
    {
      id: "nav-profile",
      label: "Go to Profile",
      icon: User,
      category: "navigation",
      onSelect: () => navigate("/profile"),
    },

    // Create
    {
      id: "create-project",
      label: "Create new project",
      icon: PlusCircle,
      category: "create",
      shortcut: ["⌘", "P"],
      onSelect: () => action("create-project"),
    },
    {
      id: "create-team",
      label: "Create new team",
      icon: UserPlus,
      category: "create",
      onSelect: () => action("create-team"),
    },
    {
      id: "create-doc",
      label: "Create new document",
      icon: FileText,
      category: "create",
      onSelect: () => action("create-doc"),
    },

    // Settings
    {
      id: "settings-theme",
      label: "Change theme",
      icon: Search,
      category: "settings",
      onSelect: () => action("change-theme"),
    },
    {
      id: "settings-billing",
      label: "Billing settings",
      icon: CreditCard,
      category: "settings",
      onSelect: () => navigate("/settings/billing"),
    },
    {
      id: "settings-notifications",
      label: "Notification preferences",
      icon: Bell,
      category: "settings",
      onSelect: () => navigate("/settings/notifications"),
    },

    // Help
    {
      id: "help-docs",
      label: "Documentation",
      icon: Book,
      category: "help",
      onSelect: () => window.open("https://docs.example.com", "_blank"),
    },
    {
      id: "help-support",
      label: "Contact support",
      icon: MessageCircle,
      category: "help",
      onSelect: () => action("contact-support"),
    },
  ];
}
