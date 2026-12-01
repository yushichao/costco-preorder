"use server";

import { revalidatePath } from "next/cache";
import { getAdminUserId } from "@/lib/auth/admin";
import { isPreorderOpen, parseTokyoCutoff, savePreorderSettings } from "@/lib/preorder";

interface SaveResult {
  status: "idle" | "success" | "error";
  message: string;
}

export async function updatePreorderSettings(
  _previous: SaveResult,
  formData: FormData,
): Promise<SaveResult> {
  if (!(await getAdminUserId())) {
    return { status: "error", message: "请使用管理员账号重新登录。" };
  }

  const rawCutoff = String(formData.get("cutoff") ?? "");
  const pickup = String(formData.get("pickup") ?? "").trim();
  const cutoff = parseTokyoCutoff(rawCutoff);
  const enabled = formData.get("enabled") === "on";
  const settings = { enabled, cutoff, pickup };

  if (rawCutoff && !cutoff) {
    return { status: "error", message: "请输入有效的截单时间。" };
  }
  if (pickup.length > 500) {
    return { status: "error", message: "取货安排最多可填写 500 个字符。" };
  }
  if (enabled && !isPreorderOpen(settings)) {
    return { status: "error", message: "开放接单需要填写未来的截单时间和取货安排。" };
  }

  try {
    await savePreorderSettings(settings);
  } catch {
    return { status: "error", message: "保存失败，请重试。" };
  }
  revalidatePath("/");
  revalidatePath("/admin");
  return {
    status: "success",
    message: enabled ? "已保存，店铺已开放接单。" : "已保存，店铺已暂停接单。",
  };
}
