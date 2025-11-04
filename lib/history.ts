import { db } from "./firebase";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { getTodayStr } from "./user";

type MinimalRecipe = { id?: string; title?: string | null; calories?: number | null };

export async function saveTodayMenu(
  uid: string,
  breakfast: MinimalRecipe | null,
  dinner: MinimalRecipe | null
) {
  const date = getTodayStr();
  const ref = doc(db, "users", uid, "history", date);

  await setDoc(
    ref,
    {
      date,
      breakfast_id: breakfast?.id ?? null,
      breakfast_title: breakfast?.title ?? null,
      breakfast_calories: breakfast?.calories ?? null,   // ⬅️ eklendi
      dinner_id: dinner?.id ?? null,
      dinner_title: dinner?.title ?? null,
      dinner_calories: dinner?.calories ?? null,         // ⬅️ eklendi
      createdAt: serverTimestamp(),
    },
    { merge: true }
  );
}
