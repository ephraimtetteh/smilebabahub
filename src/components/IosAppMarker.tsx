"use client";
// Remembers (for this browser tab) that the page was opened from the mobile app.
import { useEffect } from "react";
import { rememberIosAppFromUrl } from "@/src/lib/iosApp";

export default function IosAppMarker() {
  useEffect(() => {
    rememberIosAppFromUrl();
  }, []);
  return null;
}
