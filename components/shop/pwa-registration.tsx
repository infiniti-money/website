"use client";
import { useEffect } from "react";
export default function PwaRegistration() {
  useEffect(() => {
    const path = window.location.pathname;
    if (!("serviceWorker" in navigator) || !window.isSecureContext || path.startsWith("/admin") || path.startsWith("/api")) return;
    navigator.serviceWorker.register("/service-worker.js", {scope:"/"}).catch(() => {
      // PWA is optional; registration failures must not block shopping.
    });
  }, []);
  return null;
}
