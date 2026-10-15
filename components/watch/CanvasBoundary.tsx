"use client";

import { Component, type ReactNode } from "react";
import { setUi } from "@/lib/watch/uiStore";

/** Any render/load failure drops the page into the static (no-WebGL) experience. */
export class CanvasBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error("[watch] 3D scene failed, falling back to static content:", error);
    setUi({ mode: "static", staticReason: "error" });
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
