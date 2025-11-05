"use client";

import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "../lib/firebase";
import { collection, getDocs, doc, getDoc } from "firebase/firestore";
import { weightedPick, type Recipe } from "../lib/recommender";
import { loadAndEnsureSkipToday, addSkipTodayId } from "../lib/user";
import { saveTodayMenu } from "../lib/history";
import dynamic from "next/dynamic";
const FoodBackdrop = dynamic(() => import("../components/FoodBackdrop"), { ssr: false });
import "@/styles/tunnelbear.css";
import TunnelBearLogin from "../components/TunnelBearLogin";

export default function HomePage() {
  const [email, setEmail] = useState<string | null>(null);
  const [uid, setUid] = useState<string | null>(null);
  const [inventory, setInventory] = useState<string[]>([]);
  const [skipTodayIds, setSkipTodayIds] = useState<string[]>([]);
  const [allRecipes, setAllRecipes] = useState<Recipe[]>([]);
  const [breakfast, setBreakfast] = useState<Recipe | null>(null);
  const [dinner, setDinner] = useState<Recipe | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [suggested, setSuggested] = useState(false);

  // Oturum kontrolü
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      if (u) {
        setEmail(u.email ?? null);
        setUid(u.uid);
      } else {
        setEmail(null);
        setUid(null);
        setInventory([]);
        setSkipTodayIds([]);
        setAllRecipes([]);
        setBreakfast(null);
        setDinner(null);
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  // Verileri yükle
  useEffect(() => {
    if (!uid) return;
    (async () => {
      setLoading(true);
      try {
        const uref = doc(db, "users", uid);
        const usnap = await getDoc(uref);
        const udata = usnap.exists() ? (usnap.data() as any) : {};
        const inv = Array.isArray(udata.inventory) ? (udata.inventory as string[]) : [];
        setInventory(inv);

        const st = await loadAndEnsureSkipToday(uid);
        setSkipTodayIds(st.ids);

        const snap = await getDocs(collection(db, "recipes"));
        const all = snap.docs.map((d) => {
          const data = d.data() as any;
          if (data.imageURL && !data.imageUrl) data.imageUrl = data.imageURL;
          return { id: d.id, ...data } as Recipe;
        });
        setAllRecipes(all);
        setSuggested(false);
        setBreakfast(null);
        setDinner(null);
      } finally {
        setLoading(false);
      }
    })();
  }, [uid]);

  function pickAndSet(all: Recipe[], inv: string[], skip: string[]) {
    const breakfasts = all.filter((r) => r.category === "kahvalti" && !skip.includes(r.id));
    const dinners = all.filter((r) => r.category === "aksam" && !skip.includes(r.id));
    setBreakfast(weightedPick(breakfasts, inv));
    setDinner(weightedPick(dinners, inv));
  }

  function suggestNow() {
    if (!allRecipes.length) return;
    pickAndSet(allRecipes, inventory, skipTodayIds);
    setSuggested(true);
  }

  async function skipToday(recipe: Recipe | null) {
    if (!uid || !recipe) return;
    const newIds = await addSkipTodayId(uid, recipe.id);
    setSkipTodayIds(newIds);
    pickAndSet(allRecipes, inventory, newIds);
  }

  if (!authReady) {
    return null; // auth durumunu beklerken flash'ı önle
  }

  if (!email) {
    return (
      <main className="container" style={{ minHeight: "100svh", display: "grid", placeItems: "center", position: "relative", zIndex: 1 }}>
        <div className="glass" style={{ width: "100%", maxWidth: 480, padding: 20 }}>
          <TunnelBearLogin />
          <p className="muted" style={{ textAlign: "center", marginTop: 8 }}>
            Sağlıklı bir gün için giriş yap
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="container">
      {/* Üst başlık */}
      <div className="hstack" style={{ justifyContent: "space-between" }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700 }}>Hoş geldin</h1>
          <p className="muted">Oturum: {email}</p>
        </div>
        <div className="hstack header-actions stack-sm">
          <a href="/inventory" className="btn">Envanter</a>
          <a href="/recipes" className="btn">Tarifler</a>
          <a href="/history" className="btn">Geçmiş</a>
        </div>
      </div>
      <div className="hstack" style={{ marginTop: 8 }}>
        <button className="btn btn-primary" onClick={suggestNow} disabled={loading}>
          {loading ? "Hazırlanıyor..." : "Bana Rastgele Menü Öner"}
        </button>
      </div>

      {/* Menü */}
      <div className="card" style={{ marginTop: 16 }}>
        <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>Bugünün Menüsü</h2>

        {loading ? (
          <p>Öneriler hazırlanıyor...</p>
        ) : (
          <>
            {/* Kahvaltı */}
            <div style={{ marginBottom: 12 }}>
              <h3 className="section-title">Kahvaltı</h3>
              {breakfast ? (
                <>
                  {breakfast.imageUrl ? (
                    <img
                      src={breakfast.imageUrl}
                      alt={breakfast.title}
                      style={{ width: "100%", maxWidth: 560, aspectRatio: "16 / 9", objectFit: "cover", borderRadius: 8, marginBottom: 8 }}
                    />
                  ) : null}
                  <p>
                    {breakfast.title} · {breakfast.calories ?? 0} kcal
                    <br />
                    <small className="muted">
                      Malzemeler: {breakfast.ingredients?.join(", ") || "-"}
                    </small>
                  </p>
                  <button onClick={() => skipToday(breakfast)} className="btn btn-muted" style={{ marginTop: 6 }}>
                    ➟ Bugünlük atla
                  </button>
                </>
              ) : (
                <p>Uygun kahvaltı tarifi bulunamadı.</p>
              )}
            </div>

            {/* Akşam */}
            <div>
              <h3 className="section-title">Akşam</h3>
              {dinner ? (
                <>
                  {dinner.imageUrl ? (
                    <img
                      src={dinner.imageUrl}
                      alt={dinner.title}
                      style={{ width: "100%", maxWidth: 560, aspectRatio: "16 / 9", objectFit: "cover", borderRadius: 8, marginBottom: 8 }}
                    />
                  ) : null}
                  <p>
                    {dinner.title} · {dinner.calories ?? 0} kcal
                    <br />
                    <small className="muted">
                      Malzemeler: {dinner.ingredients?.join(", ") || "-"}
                    </small>
                  </p>
                  <button onClick={() => skipToday(dinner)} className="btn btn-muted" style={{ marginTop: 6 }}>
                    ➟ Bugünlük atla
                  </button>
                </>
              ) : (
                <p>Uygun akşam tarifi bulunamadı.</p>
              )}
            </div>

            {/* Menüyü kaydet */}
            {(breakfast || dinner) && (
              <>
                <div className="muted" style={{ marginTop: 12 }}>
                  Günlük kalori: <strong>{((breakfast?.calories ?? 0) + (dinner?.calories ?? 0)) || 0} kcal</strong>
                </div>
              
              <div style={{ marginTop: 16 }}>
                <button
                  disabled={saving}
                  onClick={async () => {
                    if (!uid) return;
                    try {
                      setSaving(true);
                      await saveTodayMenu(uid, breakfast, dinner);
                      setSavedMsg("Bugünün menüsü kaydedildi ✔️");
                      setTimeout(() => setSavedMsg(null), 2500);
                    } finally {
                      setSaving(false);
                    }
                  }}
                  className="btn btn-primary"
                  style={{ marginTop: 6, opacity: saving ? 0.7 : 1 }}
                >
                  {saving ? "Kaydediliyor..." : "Menüyü kaydet"}
                </button>
                {savedMsg && <p style={{ marginTop: 8, color: "#16a34a", fontSize: 14 }}>{savedMsg}</p>}
              </div>
              </>
            )}
          </>
        )}
      </div>
    </main>
  );
}
