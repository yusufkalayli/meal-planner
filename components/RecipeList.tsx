"use client";

import { useEffect, useState } from "react";
import { db } from "../lib/firebase";
import { collection, getDocs, query, orderBy } from "firebase/firestore";

type Recipe = {
  id: string;
  title: string;
  category: string;
  ingredients: string[];
  calories: number;
  imageUrl?: string;
};

export default function RecipeList() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const q = query(collection(db, "recipes"), orderBy("createdAt", "desc"));
      const snap = await getDocs(q);
      const arr = snap.docs.map((d) => {
        const data = d.data() as any;
        if (data.imageURL && !data.imageUrl) data.imageUrl = data.imageURL; // normalize olası alan adı
        return { id: d.id, ...data } as Recipe;
      });
      setRecipes(arr);
      setLoading(false);
    })();
  }, []);

  if (loading) return <p>Tarifler yükleniyor...</p>;

  if (recipes.length === 0) return <p>Henüz tarif yok.</p>;

  return (
    <div style={{ marginTop: 16 }}>
      {recipes.map((r) => (
        <div
          key={r.id}
          style={{
            border: "1px solid #e5e7eb",
            borderRadius: 12,
            padding: 12,
            marginBottom: 10,
          }}
        >
          {r.imageUrl ? (
            <img
              src={r.imageUrl}
              alt={r.title}
              style={{
                width: "100%",
                aspectRatio: "16 / 9",
                objectFit: "cover",
                borderRadius: 8,
                marginBottom: 8,
              }}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }}
            />
          ) : null}
          <h3 style={{ fontSize: 18, fontWeight: 600 }}>{r.title}</h3>
          <p style={{ color: "#6b7280" }}>{r.category} · {r.calories} kcal</p>
          <p style={{ fontSize: 14, marginTop: 4 }}>
            Malzemeler: {r.ingredients.join(", ")}
          </p>
        </div>
      ))}
    </div>
  );
}
