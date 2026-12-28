"use client";

import { useSyncExternalStore } from "react";
import { Smartphone } from "lucide-react";
import { socials } from "@/data/portfolio";

// Useless on Apple phones, and inside the app itself ("; wv" marks an Android
// app showing a web page). iPads say they are Macs, but Macs have no touch.
function canInstall() {
  const ua = navigator.userAgent;
  return !/iPhone|iPad|iPod|; wv\)/.test(ua) && !(/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
}

const noopSubscribe = () => () => {};

export default function AndroidApp() {
  if (!useSyncExternalStore(noopSubscribe, canInstall, () => true)) return null;
  return (
    <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-3">
      <a href={socials.androidApp} download="AmarKumar-Portfolio.apk" className="btn btn-secondary">
        <Smartphone size={18} aria-hidden="true" />
        Download Android app
      </a>
      <span className="text-base text-fg-2">APK file for Android 8 or newer</span>
    </div>
  );
}
