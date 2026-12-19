"use client";
import React, { useEffect, useMemo, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import {
  Search,
  MapPin,
  Heart,
  ShieldCheck,
  CarFront,
  Plus,
  Bike,
  Truck,
  Caravan,
  Tractor,
  Grid2X2,
  Globe2,
  Building2,
} from "lucide-react";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
);
const h = React.createElement;

function InlineAuthModal({
  onClose,
  onSuccess,
}: {
  onClose: () => void;
  onSuccess: (u: any) => void;
}) {
  const [isReg, setIsReg] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    if (isReg) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName, phone } },
      });
      if (error) setMsg(error.message);
      else if (data.user) {
        onSuccess(data.user);
        onClose();
      } else setMsg("Doğrulama bağlantısı e-posta adresinize gönderildi.");
    } else {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) setMsg("Giriş hatası: " + error.message);
      else if (data.user) {
        onSuccess(data.user);
        onClose();
      }
    }
    setBusy(false);
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.8)",
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "#0f172a",
          border: "1px solid #1e293b",
          borderRadius: "16px",
          padding: "24px",
          width: "100%",
          maxWidth: "400px",
          color: "#fff",
        }}
      >
        <h3 style={{ fontSize: "20px", fontWeight: 800, marginBottom: "12px" }}>
          {isReg ? "Ücretsiz Üye Ol" : "Motomototo Giriş"}
        </h3>
        {msg && (
          <p
            style={{
              background: "#450a0a",
              color: "#fca5a5",
              padding: "8px 12px",
              borderRadius: "8px",
              fontSize: "12px",
              marginBottom: "12px",
            }}
          >
            {msg}
          </p>
        )}
        <form
          onSubmit={submit}
          style={{ display: "flex", flexDirection: "column", gap: "10px" }}
        >
          {isReg && (
            <>
   
 

    

