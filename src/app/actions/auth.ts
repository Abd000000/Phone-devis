"use server";

import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createSessionToken, SESSION_COOKIE, SESSION_MAX_AGE } from "@/lib/auth";

export type LoginState = { error?: string };

export async function login(_prevState: LoginState, formData: FormData): Promise<LoginState> {
  const username = String(formData.get("username") ?? "");
  const password = String(formData.get("password") ?? "");

  const expectedUsername = process.env.APP_USERNAME;
  const expectedPasswordHash = process.env.APP_PASSWORD_HASH;

  if (!expectedUsername || !expectedPasswordHash) {
    return { error: "Configuration serveur manquante (APP_USERNAME / APP_PASSWORD_HASH)." };
  }

  const usernameMatches = username === expectedUsername;
  const passwordMatches = await bcrypt.compare(password, expectedPasswordHash);

  if (!usernameMatches || !passwordMatches) {
    return { error: "Identifiants incorrects." };
  }

  const token = await createSessionToken(username);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });

  redirect("/");
}

export async function logout(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
  redirect("/login");
}
