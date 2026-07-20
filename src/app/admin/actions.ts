"use server";

import { redirect } from "next/navigation";
import { destruirSessao } from "@/lib/auth";

export async function logoutAction() {
  await destruirSessao();
  redirect("/login");
}
