"use client";
import { useEffect, useState } from "react";
import { Moon, Sun, Monitor } from "lucide-react";
type Mode = "light" | "dark" | "system";
const KEY = "infiniti-theme";
function preference(): Mode {
  try { const value=localStorage.getItem(KEY); return value==="light"||value==="dark"?value:"system"; } catch {return "system";}
}
export default function ThemeControl(){
  const [mode,setMode]=useState<Mode>("system");
  const [hydrated,setHydrated]=useState(false);
  useEffect(()=>{
    const media=window.matchMedia("(prefers-color-scheme: dark)");
    function sync(){const next=preference();setMode(next);document.documentElement.dataset.infinitiTheme=next==="system"?(media.matches?"dark":"light"):next;}
    sync();
    setHydrated(true);
    media.addEventListener("change",sync);
    window.addEventListener("storage",sync);
    window.addEventListener("infiniti-theme-change",sync);
    return ()=>{media.removeEventListener("change",sync);window.removeEventListener("storage",sync);window.removeEventListener("infiniti-theme-change",sync);};
  },[]);
  function cycle(){
    const next:Mode=mode==="system"?"light":mode==="light"?"dark":"system";
    try {localStorage.setItem(KEY,next);} catch {}
    setMode(next);
    document.documentElement.dataset.infinitiTheme=next==="system"?(window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):next;
    window.dispatchEvent(new Event("infiniti-theme-change"));
  }
  const label=mode==="system"?"Theo hệ thống":mode==="light"?"Sáng":"Tối";
  const Icon=mode==="system"?Monitor:mode==="light"?Sun:Moon;
  return <button type="button" disabled={!hydrated} className="theme-switch" title={"Giao diện: "+label} aria-label={"Giao diện: "+label+". Nhấn để đổi chế độ"} onClick={cycle}><Icon size={19} aria-hidden="true"/></button>;
}
