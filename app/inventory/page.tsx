"use client";

import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../../lib/firebase";
import InventoryEditor from "../../components/InventoryEditor";
import { ensureUserDoc } from "../../lib/user"; // ⬅️ ekle

export default function InventoryPage() {
  const [uid, setUid] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      if (u) {
        setUid(u.uid);
        setEmail(u.email ?? null);
        await ensureUserDoc(u.uid, u.email ?? null); // ⬅️ EKLENDİ: belgeyi oluştur
      } else {
        setUid(null);
        setEmail(null);
      }
      setReady(true);
    });
    return () => unsub();
  }, []);

  if (!ready) return <main style={{padding:24}}>Yükleniyor...</main>;
  if (!uid) return <main style={{padding:24}}>Devam etmek için giriş yapın.</main>;

  return (
    <main style={{padding:24, maxWidth:960, margin:"0 auto"}}>
      <div style={{display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12}}>
        <div>
          <h1 style={{fontSize:24, fontWeight:700}}>Envanter</h1>
          <p style={{color:"#6b7280", fontSize:14}}>Oturum: {email}</p>
        </div>
        <a href="/" style={{padding:"8px 12px", border:"1px solid #d1d5db", borderRadius:8}}>Ana sayfa</a>
      </div>

      <InventoryEditor uid={uid} />
    </main>
  );
}
