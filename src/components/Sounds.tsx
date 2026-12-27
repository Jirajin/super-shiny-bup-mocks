"use client";
import { useEffect } from "react";
import { listen } from "@/lib/sound";

export function Sounds() { useEffect(listen, []); return null; }
