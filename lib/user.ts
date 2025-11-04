import { db } from "./firebase";
import { doc, getDoc, setDoc, updateDoc, arrayUnion, serverTimestamp } from "firebase/firestore";

export function getTodayStr() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
export async function loadAndEnsureSkipToday(uid: string) {
  const ref = doc(db, "users", uid);
  const snap = await getDoc(ref);
  const today = getTodayStr();

  const data = snap.exists() ? (snap.data() as any) : {};
  const st = data.skip_today || null;

  // skip_today yoksa veya tarihi bugünden farklıysa sıfırla
  if (!st || st.date !== today || !Array.isArray(st.ids)) {
    await setDoc(
      ref,
      {
        skip_today: { date: today, ids: [] },
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    return { date: today, ids: [] as string[] };
  }

  return { date: today, ids: st.ids as string[] };
}

/** Bugünlük atla listesine bir tarif ID'si ekler (tekrar eklemeye karşı güvenli) */
export async function addSkipTodayId(uid: string, recipeId: string) {
  const ref = doc(db, "users", uid);
  // arrayUnion ile tekrar eklenmez, güvenli
  await updateDoc(ref, {
    "skip_today.ids": arrayUnion(recipeId),
    updatedAt: serverTimestamp(),
  });

  // çağıran yerin state güncellemesi yapabilmesi için yeni listeyi döndürmek istersen:
  const st = await loadAndEnsureSkipToday(uid);
  return st.ids;
}

export async function ensureUserDoc(uid: string, email: string | null) {
  const ref = doc(db, "users", uid);
  const snap = await getDoc(ref);

  if (!snap.exists()) {
    await setDoc(ref, {
      email: email ?? null,
      inventory: [],            // envanter (malzeme isimleri)
      preferences: {},          // diyet tercihleri için yer
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
}
