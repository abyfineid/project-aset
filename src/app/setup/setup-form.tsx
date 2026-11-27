"use client";

import { useActionState } from "react";
import { setupInitialAdminAction, type ActionResult } from "./actions";

const initialState: ActionResult = {};

export function SetupForm() {
  const [state, formAction, pending] = useActionState(setupInitialAdminAction, initialState);

  return (
    <form action={formAction} className="mt-6 space-y-4">
      <div>
        <label htmlFor="name" className="block text-sm font-medium">
          Nama Lengkap Admin
        </label>
        <input
          id="name"
          name="name"
          type="text"
          required
          minLength={2}
          className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          placeholder="Admin Sistem UNUGHA"
        />
      </div>

      <div>
        <label htmlFor="email" className="block text-sm font-medium">
          Email Institusional
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          placeholder="admin.aset@unugha.ac.id"
        />
      </div>

      <div>
        <label htmlFor="password" className="block text-sm font-medium">
          Kata Sandi (min. 8 karakter)
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={8}
          className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
        />
      </div>

      {state.error && (
        <p
          role="alert"
          className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-700 dark:text-red-300"
        >
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:opacity-60"
      >
        {pending ? "Membuat Admin Awal..." : "Buat Akun Admin Pertama"}
      </button>
    </form>
  );
}
