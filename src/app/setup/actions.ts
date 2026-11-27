"use server";

import { redirect } from "next/navigation";
import { bootstrapInitialAdmin } from "@/modules/setup/service";

export interface ActionResult {
  error?: string;
}

export async function setupInitialAdminAction(
  _prevState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  try {
    await bootstrapInitialAdmin({
      name: formData.get("name"),
      email: formData.get("email"),
      password: formData.get("password"),
    });
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Gagal melakukan setup admin awal.",
    };
  }
  redirect("/login?setup=done");
}
