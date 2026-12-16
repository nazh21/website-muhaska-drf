"use client";

import { AlertCircle, Loader2, Lock, LogIn } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";

import {
  clearAuthSession,
  getStoredAccessToken,
  saveAuthSession,
} from "@/lib/auth";
import { getPublicApiBaseUrl } from "@/lib/config";
import type { StaffUser, TokenPair } from "@/lib/types";

export default function MasukClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isExpired = searchParams.get("expired") === "1";

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(
    isExpired ? "Sesi login telah berakhir. Silakan masuk kembali." : null
  );
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const token = getStoredAccessToken();
    if (!token) return;
    const baseUrl = getPublicApiBaseUrl();
    fetch(`${baseUrl}/api/auth/me/`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (res.ok) router.replace("/kelola");
        else clearAuthSession();
      })
      .catch(() => {});
  }, [router]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!username.trim() || !password) {
      setErrorMsg("Username dan kata sandi wajib diisi.");
      return;
    }

    setSubmitting(true);
    try {
      const baseUrl = getPublicApiBaseUrl();
      const res = await fetch(`${baseUrl}/api/auth/token/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ username: username.trim(), password }),
      });

      const data = (await res.json().catch(() => ({}))) as Partial<TokenPair> & {
        detail?: string;
      };

      if (!res.ok || !data.access || !data.refresh) {
        setErrorMsg(
          data.detail ||
            "Username atau kata sandi salah. Periksa kembali kredensial Anda."
        );
        return;
      }

      // Pastikan akun memiliki hak is_staff=True
      const meRes = await fetch(`${baseUrl}/api/auth/me/`, {
        headers: { Authorization: `Bearer ${data.access}` },
      });

      if (!meRes.ok) {
        setErrorMsg(
          "Akun Anda tidak memiliki akses staf pengurus (/kelola)."
        );
        return;
      }

      const me = (await meRes.json()) as StaffUser;
      saveAuthSession(
        { access: data.access, refresh: data.refresh },
        me.username
      );
      router.replace("/kelola");
    } catch {
      setErrorMsg(
        "Tidak dapat menghubungi server autentikasi. Pastikan backend berjalan."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
      <div className="rounded-3xl border border-[#dde5de] bg-white p-6 shadow-xs sm:p-8">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#ebf5ee] text-[#074d29]">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="font-display mt-4 text-2xl font-bold text-[#14221b]">
            Masuk Portal Pengurus
          </h1>
          <p className="mt-1.5 text-sm text-[#46594f]">
            Kelola berita, unggah dokumentasi kegiatan, dan tinjau pesan masuk
            SMA Muhammadiyah 2 Surakarta.
          </p>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-300 bg-red-50 p-3.5 text-sm text-red-900"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="login-username"
              className="mb-1.5 block text-sm font-semibold text-[#14221b]"
            >
              Username Pengurus
            </label>
            <input
              id="login-username"
              name="username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Masukkan username staf"
              className="w-full rounded-xl border border-[#dde5de] bg-[#faf8f2]/50 px-4 py-2.5 text-sm text-[#14221b] focus:border-[#0b6b3a] focus:bg-white focus:ring-2 focus:ring-[#0b6b3a]/15 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="mb-1.5 block text-sm font-semibold text-[#14221b]"
            >
              Kata Sandi
            </label>
            <input
              id="login-password"
              name="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan kata sandi"
              className="w-full rounded-xl border border-[#dde5de] bg-[#faf8f2]/50 px-4 py-2.5 text-sm text-[#14221b] focus:border-[#0b6b3a] focus:bg-white focus:ring-2 focus:ring-[#0b6b3a]/15 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#074d29] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0b6b3a] disabled:cursor-not-allowed disabled:opacity-65"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Memverifikasi Akun...
              </>
            ) : (
              <>
                <LogIn className="h-4 w-4" />
                Masuk ke Dashboard
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
