"use client";

import { useEffect, useMemo, useState } from "react";
import { db } from "../lib/firebase";
import { doc, getDoc, setDoc, updateDoc, arrayUnion, arrayRemove, serverTimestamp } from "firebase/firestore";

type Props = { uid: string };

export default function InventoryPanel({ uid }: Props) {
  const [items, setItems] = useState<string[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<null | "add" | "remove">(null);
  const userRef = useMemo(() => doc(db, "users", uid), [uid]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      const snap = await getDoc(userRef);
      if (!snap.exists()) {
        await setDoc(
          userRef,
          {
            inventory: [],
            preferences: {},
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
      }
      if (mounted) {
        const data = (await getDoc(userRef)).data() || {};
        setItems(Array.isArray((data as any).inventory) ? ((data as any).inventory as string[]) : []);
        setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [userRef]);

  const ensureDoc = async () => {
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      await setDoc(
        userRef,
        {
          inventory: [],
          preferences: {},
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    }
  };

  const addItem = async () => {
    const name = input.trim().toLowerCase();
    if (!name) return;
    if (items.includes(name)) {
      setInput("");
      return;
    }
    setSaving("add");
    await ensureDoc();
    await updateDoc(userRef, { inventory: arrayUnion(name), updatedAt: serverTimestamp() });
    setItems((prev) => [...prev, name]);
    setInput("");
    setSaving(null);
  };

  const removeItem = async (name: string) => {
    setSaving("remove");
    await ensureDoc();
    await updateDoc(userRef, { inventory: arrayRemove(name), updatedAt: serverTimestamp() });
    setItems((prev) => prev.filter((i) => i !== name));
    setSaving(null);
  };

  if (loading) return <p>Envanter yükleniyor...</p>;

  return (
    <div className="card" style={{ display: "grid", gridTemplateColumns: "260px 1fr", gap: 16 }}>
      <div style={{ borderRight: "1px solid var(--border)", paddingRight: 12, minHeight: 280 }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, marginTop: 0 }}>Malzemeler</h2>
        {items.length === 0 ? (
          <p className="muted">Henüz malzeme yok.</p>
        ) : (
          <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 8, maxHeight: 360, overflowY: "auto" }}>
            {items.map((name) => (
              <li key={name} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6, padding: "6px 10px", border: "1px solid var(--border)", borderRadius: 10 }}>
                <span>{name}</span>
                <button
                  onClick={() => removeItem(name)}
                  disabled={saving === "remove"}
                  title="Kaldır"
                  className="btn btn-muted"
                  style={{ padding: "6px 8px", lineHeight: 1, opacity: saving === "remove" ? 0.6 : 1 }}
                >
                  Sil
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div>
        <h2 style={{ fontSize: 16, fontWeight: 700, marginTop: 0 }}>Yeni Malzeme Ekle</h2>
        <div style={{ display: "flex", gap: 8 }}>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") addItem();
            }}
            placeholder="Örn. tavuk, domates, yulaf..."
            style={{ flex: 1, padding: "10px 12px", border: "1px solid var(--border)", borderRadius: 8 }}
          />
          <button onClick={addItem} disabled={saving === "add"} className="btn btn-primary" style={{ opacity: saving === "add" ? 0.7 : 1 }}>
            Ekle
          </button>
        </div>
        <p className="muted" style={{ marginTop: 8 }}>Malzemeler sol sütunda listelenir.</p>
      </div>
    </div>
  );
}

