"use client";

import { useEffect, useState } from "react";

export default function ThemeToggle() {
  const [theme, setTheme] = useState<"light" | "dark" | "">("");

  useEffect(() => {
    // İlk durum
    const stored = (typeof window !== "undefined" && localStorage.getItem("theme")) as "light" | "dark" | null;
    if (stored) setTheme(stored);
    else setTheme(""); // boş = sistem teması
  }, []);

  const next = () => {
    const current = theme || ""; // "" -> sistem
    const newTheme = current === "dark" ? "light" : "dark"; // toggle
    if (newTheme) {
      document.documentElement.setAttribute("data-theme", newTheme);
      localStorage.setItem("theme", newTheme);
      setTheme(newTheme);
    }
  };

  const label = theme === "dark" ? "☀️ Aydınlık" : "🌙 Koyu";

  return (
    <button onClick={next} className="btn" title="Temayı değiştir">
      {label}
    </button>
  );
}
