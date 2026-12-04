import { FlaskConical, House, ScanFace, type LucideIcon } from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

export const NAV_ITEMS: NavItem[] = [
  { href: "/skin-space", label: "Skin Space", icon: House },
  { href: "/initial-analysis", label: "Analysis", icon: ScanFace },
  { href: "/ingredients", label: "Ingredients", icon: FlaskConical },
];

export function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}
