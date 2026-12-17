import { Car, Gamepad2, LayoutGrid, Package, Shirt, Smartphone, Sofa, type LucideIcon } from "lucide-react";

export const CATEGORIES: { id: string; label: string; icon: LucideIcon }[] = [
  { id: "electronics", label: "Electronics", icon: Smartphone },
  { id: "vehicles", label: "Vehicles", icon: Car },
  { id: "home", label: "Home & Garden", icon: Sofa },
  { id: "clothing", label: "Clothing", icon: Shirt },
  { id: "hobbies", label: "Hobbies", icon: Gamepad2 },
  { id: "other", label: "Other", icon: Package },
];

export const ALL_ICON = LayoutGrid;

export function categoryLabel(id: string) {
  return CATEGORIES.find((c) => c.id === id)?.label ?? "Other";
}

export function formatPrice(value: number) {
  if (Number(value) === 0) return "Free";
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(value);
}

export const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

