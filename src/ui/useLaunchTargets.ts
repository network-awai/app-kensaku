// Targets handed over while the app is already running: Android delivers them
// with onNewIntent, the shell plugin keeps one validated copy, and the web
// layer takes it (once) whenever the app comes back to the foreground.
import { useEffect, useRef } from "react";
import type { LaunchTarget } from "../osdk/shell.js";
import { useAwai } from "./AwaiContext.js";

export function useLaunchTargets(onTarget: (target: LaunchTarget) => void): void {
  const { shell } = useAwai();
  const latest = useRef(onTarget);
  latest.current = onTarget;
  useEffect(() => {
    const check = () => {
      if (document.visibilityState !== "visible") return;
      void shell.launchTarget().then((t) => {
        if (t) latest.current(t);
      });
    };
    document.addEventListener("visibilitychange", check);
    window.addEventListener("focus", check);
    return () => {
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("focus", check);
    };
  }, [shell]);
}
