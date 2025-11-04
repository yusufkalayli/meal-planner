"use client";

import { useEffect, useMemo, useState } from "react";
import { db } from "../lib/firebase";
import {
  doc,
  getDoc,
  setDoc,        // ⬅️ eklendi
  updateDoc,
  arrayUnion,
  arrayRemove,
  serverTimestamp // ⬅️ opsiyonel
} from "firebase/firestore";

type Props = { uid: string };

export default function InventoryEditor({ uid }: Props) {
  const [items, setItems] = useState<string[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<null | "add" | "remove">(null);
  const userRef = useMemo(() => doc(db, "users", uid), [uid]);

  // kullanıcı envanterini çek (yoksa oluştur)
  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      const snap = await getDoc(userRef);
      if (!snap.exists()) {
        await setDoc(userRef, {
          inventory: [],
          preferences: {},
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        }, { merge: true });
        // yeniden oku (opsiyonel)
      }
      if (mounted) {
        const data = (await getDoc(userRef)).data() || {};
        setItems(Array.isArray(data.inventory) ? data.inventory : []);
        setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [userRef]);

  const ensureDoc = async () => {
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      await setDoc(userRef, {
        inventory: [],
        preferences: {},
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      }, { merge: true });
    }
  };

  const addItem = async () => {
    const name = input.trim().toLowerCase();
    if (!name) return;
    if (items.includes(name)) { setInput(""); return; }
    setSaving("add");
    await ensureDoc(); // ⬅️ emniyet
    await updateDoc(userRef, { inventory: arrayUnion(name), updatedAt: serverTimestamp() });
    setItems(prev => [...prev, name]);
    setInput("");
    setSaving(null);
  };

  const removeItem = async (name: string) => {
    setSaving("remove");
    await ensureDoc(); // ⬅️ emniyet
    await updateDoc(userRef, { inventory: arrayRemove(name), updatedAt: serverTimestamp() });
    setItems(prev => prev.filter(i => i !== name));
    setSaving(null);
  };

  if (loading) return <p>Envanter yükleniyor...</p>;

  return (
    <div style={{maxWidth:720, margin:"0 auto"}}>
      <h2 style={{fontSize:20, fontWeight:700, marginBottom:12}}>Evdeki Malzemeler</h2>

      <div style={{display:"flex", gap:8, marginBottom:12}}>
        <input
          value={input}
          onChange={(e)=>setInput(e.target.value)}
          onKeyDown={(e)=>{ if(e.key==="Enter") addItem(); }}
          placeholder="ör. tavuk, domates, yulaf..."
          style={{flex:1, padding:"10px 12px", border:"1px solid #d1d5db", borderRadius:8}}
        />
        <button
          onClick={addItem}
          disabled={saving==="add"}
          style={{padding:"10px 14px", borderRadius:8, background:"#111827", color:"#fff", border:"1px solid #111827", opacity:saving==="add"?0.7:1}}
        >
          Ekle
        </button>
      </div>

      {items.length === 0 ? (
        <p style={{color:"#6b7280"}}>Henüz malzeme yok. Üstten ekleyebilirsin.</p>
      ) : (
        <ul style={{display:"flex", flexWrap:"wrap", gap:8, listStyle:"none", padding:0}}>
          {items.map((name) => (
            <li key={name} style={{display:"flex", alignItems:"center", gap:6, padding:"6px 10px", border:"1px solid #e5e7eb", borderRadius:999}}>
              <span>{name}</span>
              <button
                onClick={()=>removeItem(name)}
                disabled={saving==="remove"}
                title="Kaldır"
                style={{border:"none", background:"transparent", cursor:"pointer", opacity:saving==="remove"?0.6:1}}
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
