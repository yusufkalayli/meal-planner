"use client";

import { useState } from "react";
import { db } from "../lib/firebase";
import { collection, doc, setDoc, serverTimestamp } from "firebase/firestore";

export default function RecipeAdder() {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("kahvalti");
  const [ingredients, setIngredients] = useState("");
  const [calories, setCalories] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  const save = async () => {
    const t = title.trim();
    if (!t) return;
    setSaving(true);
    try {
      const col = collection(db, "recipes");
      const newRef = doc(col);

      await setDoc(newRef, {
        title: t,
        category,
        ingredients: ingredients
          .split(",")
          .map((i) => i.trim().toLowerCase())
          .filter((i) => i),
        calories: Number(calories) || 0,
        approved: true,
        imageUrl: imageUrl.trim() || null,
        createdAt: serverTimestamp(),
      });
      setTitle("");
      setIngredients("");
      setCalories("");
      setImageUrl("");
      setMessage("Tarif eklendi 👍");
    } finally {
      setSaving(false);
      setTimeout(() => setMessage(""), 2000);
    }
  };

  return (
    <div style={{ border: "1px solid #e5e7eb", borderRadius: 12, padding: 16 }}>
      <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>Yeni Tarif Ekle</h2>
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Tarif adı"
        style={{ width: "100%", padding: 8, marginBottom: 8 }}
      />
      <select
        value={category}
        onChange={(e) => setCategory(e.target.value)}
        style={{ width: "100%", padding: 8, marginBottom: 8 }}
      >
        <option value="kahvalti">Kahvaltı</option>
        <option value="aksam">Akşam</option>
      </select>
      <input
        value={ingredients}
        onChange={(e) => setIngredients(e.target.value)}
        placeholder="Malzemeler (virgülle ayır)"
        style={{ width: "100%", padding: 8, marginBottom: 8 }}
      />
      <input
        value={calories}
        onChange={(e) => setCalories(e.target.value)}
        placeholder="Kalori (ör. 350)"
        style={{ width: "100%", padding: 8, marginBottom: 8 }}
      />
      <div style={{ display: "grid", gap: 8, marginBottom: 8 }}>
        <input
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          placeholder="Resim URL'si (isteğe bağlı)"
          style={{ width: "100%", padding: 8 }}
        />
        <small className="muted">Sadece URL girin; dosya yükleme yok.</small>
      </div>
      <button
        onClick={save}
        disabled={saving}
        style={{
          width: "100%",
          padding: 10,
          borderRadius: 8,
          background: "#111827",
          color: "#fff",
          opacity: saving ? 0.7 : 1,
        }}
      >
        {saving ? "Kaydediliyor..." : "Kaydet"}
      </button>
      {message && <p style={{ color: "#16a34a", marginTop: 8 }}>{message}</p>}
    </div>
  );
}
