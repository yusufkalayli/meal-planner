"use client";

import dynamic from "next/dynamic";

// FoodBackdrop zaten sadece client'ta çalışmalı
const FoodBackdrop = dynamic(() => import("./FoodBackdrop"), { ssr: false });

export default function BackdropRoot() {
  return (
    <>
      {/* Sabit arka plan */}
      <FoodBackdrop />
      {/* İçerik z-index'i arka planın üstünde olsun diye bir sarmalayıcı */}
      <div id="site-content" style={{ position: "relative", zIndex: 1 }} />
    </>
  );
}
