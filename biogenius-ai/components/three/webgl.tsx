"use client";
import { Component, useEffect, useState, type ReactNode } from "react";

export function hasWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
  } catch {
    return false;
  }
}

class Boundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/** WebGL жоқ немесе қате болса — 2D нұсқаны көрсетеді */
export function With3D({ children, fallback }: { children: ReactNode; fallback: ReactNode }) {
  const [ok, setOk] = useState<boolean | null>(null);
  useEffect(() => { setOk(hasWebGL()); }, []);
  if (ok === null) return <div className="h-full w-full animate-pulse rounded-2xl bg-white/5" />;
  if (!ok) return <>{fallback}</>;
  return <Boundary fallback={fallback}>{children}</Boundary>;
}
