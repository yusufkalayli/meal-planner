"use client";

import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "../../lib/firebase";
import { collection, getDocs, orderBy, query } from "firebase/firestore";

type HistoryEntry = {
  date: string;
  breakfast_title?: string | null;
  breakfast_calories?: number | null;
  dinner_title?: string | null;
  dinner_calories?: number | null;
};

export default function HistoryPage() {
  const [uid, setUid] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      if (u) {
        setUid(u.uid);
        setEmail(u.email ?? null);
        await loadHistory(u.uid);
      } else {
        setUid(null);
        setEmail(null);
        setEntries([]);
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  if (loading) return null; // auth yüklenirken flash'ı önle

  async function loadHistory(uid: string) {
    const q = query(collection(db, "users", uid, "history"), orderBy("date", "desc"));
    const snap = await getDocs(q);
    const arr: HistoryEntry[] = [];
    snap.forEach((d) => arr.push(d.data() as HistoryEntry));
    setEntries(arr);
  }

  if (!uid) {
    return (
      <main className="container">
        <p>Geçmişi görmek için giriş yapmalısınız.</p>
      </main>
    );
  }

  const th: React.CSSProperties = { padding: 8, borderBottom: "1px solid #e5e7eb", textAlign: "left", whiteSpace: "nowrap" };
  const td: React.CSSProperties = { padding: 8, borderBottom: "1px solid #f3f4f6" };

  return (
    <main className="container">
      {/* Üst başlık ve butonlar */}
      <div className="hstack" style={{ justifyContent: "space-between", marginBottom: 12 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700 }}>Geçmiş Menüler</h1>
          <p className="muted">Oturum: {email}</p>
        </div>
        <div className="hstack header-actions stack-sm">
          <a href="/" className="btn">Ana sayfa</a>
        </div>
      </div>

      {/* İçerik */}
      {loading ? (
        <p>Yükleniyor...</p>
      ) : entries.length === 0 ? (
        <div className="card">Henüz kayıtlı menü yok.</div>
      ) : (
        <div className="card">
          {/* Mobilde yatay kaydırma */}
          <div className="table-wrap">
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "#f9fafb" }}>
                  <th style={th}>Tarih</th>
                  <th style={th}>Kahvaltı</th>
                  <th style={th}>Kahvaltı kcal</th>
                  <th style={th}>Akşam</th>
                  <th style={th}>Akşam kcal</th>
                  <th style={th}>Toplam kcal</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((e) => {
                  const bk = e.breakfast_calories ?? 0;
                  const dk = e.dinner_calories ?? 0;
                  const total = (bk || 0) + (dk || 0);
                  return (
                    <tr key={e.date}>
                      <td style={{ ...td, fontWeight: 600, color: "#111827", whiteSpace: "nowrap" }}>{e.date}</td>
                      <td style={td}>{e.breakfast_title || "-"}</td>
                      <td style={td}>{bk || "-"}</td>
                      <td style={td}>{e.dinner_title || "-"}</td>
                      <td style={td}>{dk || "-"}</td>
                      <td style={{ ...td, fontWeight: 600 }}>{total || "-"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="muted" style={{ marginTop: 8 }}>
            İpucu: Tablo taşarsa mobilde yana kaydırabilirsiniz.
          </p>
        </div>
      )}
    </main>
  );
}
