"use client";

import { useEffect, useState } from "react";
import ThemeToggle from "./ThemeToggle";
import { auth } from "../lib/firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { useRouter } from "next/navigation";

export default function AppHeader() {
  const [loggedIn, setLoggedIn] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setLoggedIn(!!u));
    return () => unsub();
  }, []);

  return (
    <div style={{ position: "fixed", top: 12, right: 12, zIndex: 50 }}>
      <div className="hstack" style={{ gap: 8 }}>
        <ThemeToggle />
        {loggedIn && (
          <button
            className="btn"
            onClick={async () => {
              try {
                await signOut(auth);
              } finally {
                router.push("/");
              }
            }}
          >
            Çıkış yap
          </button>
        )}
      </div>
    </div>
  );
}
