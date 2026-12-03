import {
  Activity, Apple, AudioWaveform, BatteryCharging, Bean, Biohazard, Bird, BookOpen, Bot, Bug, Cat, Circle, CircleDot,
  ClipboardCheck, Dna, Dot, Droplet, Droplets, Factory, FlaskConical, Flower2, Globe, HeartPulse, KeyRound, Layers, Leaf,
  Library, Lightbulb, Microscope, Network, Rabbit, Shapes, Sparkles, Sprout, Star, Sun, Target, TestTubes, Trees, Trophy,
  Waves, Wheat, Wind, Zap, type LucideIcon,
} from "lucide-react";

const MAP: Record<string, LucideIcon> = {
  Activity, Apple, AudioWaveform, BatteryCharging, Bean, Biohazard, Bird, BookOpen, Bot, Bug, Cat, Circle, CircleDot,
  ClipboardCheck, Dna, Dot, Droplet, Droplets, Factory, FlaskConical, Flower2, Globe, HeartPulse, KeyRound, Layers, Leaf,
  Library, Lightbulb, Microscope, Network, Rabbit, Shapes, Sparkles, Sprout, Star, Sun, Target, TestTubes, Trees, Trophy,
  Waves, Wheat, Wind, Zap,
};

export function Icon({ name, className, style }: { name: string; className?: string; style?: React.CSSProperties }) {
  const C = MAP[name] ?? Sparkles;
  return <C className={className} style={style} aria-hidden />;
}
