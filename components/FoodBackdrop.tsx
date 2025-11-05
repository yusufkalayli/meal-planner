"use client";

import { useEffect, useState } from "react";

const FOOD = ["🥗","🍳","🥙","🍝","🍲","🥑","🥖","🍅","🍅","🍅","🧀","🧀","🧀","🍗","🍗","🍗","🥕","🌮","🍚","🍣","🍤"];

type Item = {
  id: number;
  left: number;
  top: number;
  size: number;
  delay: number;
  durationX: number;
  durationY: number;
  emoji: string;
};

export default function FoodBackdrop() {
  const [items, setItems] = useState<Item[]>([]);
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    const arr: Item[] = [];
    for (let i = 0; i < 14; i++) {
      arr.push({
        id: i,
        left: Math.random() * 100,
        top: Math.random() * 100,
        size: 28 + Math.random() * 18,
        delay: Math.random() * 6,
        durationX: 5 + Math.random() * 10, // 12–18s
        durationY: 3 + Math.random() * 12,  // 9–13s
        emoji: FOOD[i % FOOD.length],
      });
    }
    setItems(arr);
  }, []);

  return (
    <div className="food-bg" aria-hidden>
      <div className="food-bg-gradient" />
      {items.map((it) => (
        <div
          key={it.id}
          className="food-floatX"
          style={{
            left: `${it.left}%`,
            top: `${it.top}%`,
            animationDelay: `${it.delay}s`,
            animationDuration: `${it.durationX}s`,
          }}
        >
          <div
            className="food-floatY"
            style={{
              animationDelay: `${it.delay * 0.7}s`,
              animationDuration: `${it.durationY}s`,
            }}
          >
            <span className="food-spin" style={{ fontSize: it.size }}>
              {it.emoji}
            </span>
          </div>
        </div>
      ))}
      <div className="food-noise" />
    </div>
  );
}
