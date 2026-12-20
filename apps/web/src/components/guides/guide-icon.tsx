import {
  Rocket,
  Package,
  Camera,
  ClipboardList,
  Layers,
  ShoppingCart,
  NotebookPen,
  Wallet,
  CalendarClock,
  Handshake,
  Palette,
  Share2,
  Users,
  ShieldCheck,
  BookOpen,
  Store,
  Gem,
  ShoppingBag,
  PackageSearch,
  Undo2,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  "getting-started": Rocket,
  "add-products": Package,
  "photo-drop": Camera,
  "team-sheet": ClipboardList,
  collections: Layers,
  orders: ShoppingCart,
  "record-order": NotebookPen,
  payments: Wallet,
  preorders: CalendarClock,
  affiliates: Handshake,
  storefront: Palette,
  share: Share2,
  team: Users,
  trust: ShieldCheck,
  "create-store": Store,
  plans: Gem,
  "how-to-order": ShoppingBag,
  "track-and-pay": PackageSearch,
  "cancel-or-change": Undo2,
  "preorders-and-custom": Sparkles,
};

export function GuideIcon({ slug, className }: { slug: string; className?: string }) {
  const Icon = ICONS[slug] ?? BookOpen;
  return <Icon className={className} />;
}
