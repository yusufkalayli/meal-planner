"use client";

import RecipeAdder from "../../components/RecipeAdder";
import RecipeList from "../../components/RecipeList";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../../lib/firebase";
import { useEffect, useState } from "react";

export default function RecipesPage() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setLoggedIn(!!u);
      setReady(true);
    });
    return () => unsub();
  }, []);
  if (!ready) return null;

  if (!loggedIn)
    return <main style={{ padding: 24 }}>Devam etmek için giriş yapın.</main>;

  return (
    <main style={{ padding: 24, maxWidth: 960, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <h1 style={{ fontSize: 24, fontWeight: 700 }}>Tarifler</h1>
        <a href="/" style={{ border: "1px solid #d1d5db", borderRadius: 8, padding: "8px 12px" }}>
          Ana sayfa
        </a>
      </div>
      <RecipeAdder />
      <RecipeList />
    </main>
  );
}
