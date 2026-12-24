"use client";

import {
  ShieldCheck,
  Award,
  Users,
  Flame,
  Zap,
  Shield,
  Brain,
  Heart,
  Trophy,
  Clock,
  Star,
  Target,
  Dumbbell,
  CheckCircle2,
} from "lucide-react";

const ICON_MAP = {
  ShieldCheck,
  Award,
  Users,
  Flame,
  Zap,
  Shield,
  Brain,
  Heart,
  Trophy,
  Clock,
  Star,
  Target,
  Dumbbell,
  CheckCircle2,
};

export function DynamicIcon({ name, className = "w-6 h-6" }) {
  const Icon = ICON_MAP[name] || Award;
  return <Icon className={className} />;
}
