"use client";

import { useEffect, useRef, useState } from "react";
import { auth } from "../lib/firebase";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
} from "firebase/auth";
import "@/styles/tunnelbear.css";

const ASSET = "/tunnelbear/img";
const WATCH = Array.from({ length: 21 }, (_, i) => `${ASSET}/watch_bear_${i}.png`);
const PEAK  = Array.from({ length: 4  }, (_, i) => `${ASSET}/peak_bear_${i}.png`);

export default function TunnelBearLogin() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [pwd, setPwd] = useState("");
  const [pwd2, setPwd2] = useState("");          // 🔹 ikinci şifre
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const [focus, setFocus] = useState<"email" | "password" | null>(null);
  const [caretPos, setCaretPos] = useState<number>(0);
  const emailRef = useRef<HTMLInputElement | null>(null);
  const pwdRef   = useRef<HTMLInputElement | null>(null);

  const [showPwd, setShowPwd] = useState(false);
  const [peakIdx, setPeakIdx] = useState(0);
  const [closingFromPeek, setClosingFromPeek] = useState(false);

  function updateCaretFrom(el: HTMLInputElement | null) {
    if (!el) return;
    const pos = el.selectionStart ?? el.value.length ?? 0;
    setCaretPos(pos);
  }

  const watchIndex = Math.min(caretPos, WATCH.length - 1);

  useEffect(() => {
    if (!closingFromPeek) return;
    let frames = [2, 1, 0];
    let k = 0;
    const tick = () => {
      setPeakIdx(frames[k]);
      k += 1;
      if (k < frames.length) {
        setTimeout(tick, 90);
      } else {
        setClosingFromPeek(false);
      }
    };
    const t = setTimeout(tick, 90);
    return () => clearTimeout(t);
  }, [closingFromPeek]);

  const bearSrc =
    focus === "password"
      ? (showPwd
          ? PEAK[3]
          : (closingFromPeek ? PEAK[peakIdx] : PEAK[0]))
      : (focus === "email" ? WATCH[watchIndex] : WATCH[0]); // 🔹 başlangıç 0

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setMsg(null);

    // 🔹 Kayıt olurken şifreler uyuşuyor mu kontrol et
    if (mode === "signup" && pwd !== pwd2) {
      setMsg("Şifreler eşleşmiyor. Lütfen tekrar kontrol edin.");
      setLoading(false);
      return;
    }

    try {
      if (mode === "login") {
        await signInWithEmailAndPassword(auth, email.trim(), pwd);
      } else {
        await createUserWithEmailAndPassword(auth, email.trim(), pwd);
      }
    } catch (err: any) {
      setMsg(err?.message || "Bir hata oluştu.");
    } finally {
      setLoading(false);
    }
  }

  async function resetPwd() {
    if (!email) { setMsg("Şifre sıfırlamak için e-posta gir."); return; }
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setMsg("Sıfırlama e-postası gönderildi.");
    } catch (err: any) {
      setMsg(err?.message || "Gönderilemedi.");
    }
  }

  return (
    <div className="tb-auth">
      <div className="tb-stage tb-card">
        <img
          src={bearSrc}
          alt=""
          className="tb-bear-img"
          style={{
            transform:
              focus === "email"
                ? `translateY(-6px) rotate(${Math.min(watchIndex, 20) * 0.5 }deg)`
                : "translateY(-6px)",
            transition: "transform .18s ease",
          }}
        />
      </div>

      <form onSubmit={handleSubmit} className="tb-form tb-card">
        <h2 className="tb-title">{mode === "login" ? "Giriş Yap" : "Hesap Oluştur"}</h2>

        <label className="tb-label">E-posta</label>
        <input
          ref={emailRef}
          type="email"
          className="tb-input"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            updateCaretFrom(emailRef.current);
          }}
          onKeyUp={() => updateCaretFrom(emailRef.current)}
          onClick={() => updateCaretFrom(emailRef.current)}
          onFocus={() => {
            setFocus("email");
            requestAnimationFrame(() => updateCaretFrom(emailRef.current));
          }}
          onBlur={() => setFocus(null)}
          placeholder="ornek@eposta.com"
          autoComplete="username"
        />

        <label className="tb-label">Şifre</label>
        <div className="tb-input-wrap">
          <input
            ref={pwdRef}
            type={showPwd ? "text" : "password"}
            className="tb-input"
            value={pwd}
            onChange={(e) => setPwd(e.target.value)}
            onFocus={() => setFocus("password")}
            onBlur={() => setFocus(null)}
            placeholder="••••••••"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
          />
          <button
            type="button"
            className="tb-eye-toggle"
            aria-label={showPwd ? "Şifreyi gizle" : "Şifreyi göster"}
            onMouseDown={(e) => e.preventDefault()}
            onPointerDown={(e) => e.preventDefault()}
            onClick={() => {
              const next = !showPwd;
              if (!next && focus === "password") {
                setPeakIdx(3);
                setClosingFromPeek(true);
              }
              setShowPwd(next);
              pwdRef.current?.focus();
            }}
            title={showPwd ? "Gizle" : "Göster"}
          >
            {showPwd ? "🙈" : "👁️"}
          </button>
        </div>

        {/* 🔹 Kayıt ol modundaysa ikinci şifre */}
        {mode === "signup" && (
          <>
            <label className="tb-label">Şifre (tekrar)</label>
            <input
              type="password"
              className="tb-input"
              value={pwd2}
              onChange={(e) => setPwd2(e.target.value)}
              placeholder="••••••••"
              autoComplete="new-password"
            />
          </>
        )}

        <button className="btn btn-primary tb-full" disabled={loading} style={{ marginTop: 6 }}>
          {loading ? "..." : mode === "login" ? "Giriş" : "Kaydol"}
        </button>

        <div className="tb-actions">
          <button
            type="button"
            className="btn"
            onClick={() => {
              setMode(mode === "login" ? "signup" : "login");
              setMsg(null);
              setPwd("");
              setPwd2("");
            }}
          >
            {mode === "login" ? "Hesap oluştur" : "Zaten hesabım var"}
          </button>
          <button type="button" className="btn btn-muted" onClick={resetPwd}>Şifreyi sıfırla</button>
        </div>

        {msg && <p className="muted" style={{ marginTop: 8, textAlign: "center" }}>{msg}</p>}
      </form>
    </div>
  );
}
