import { createHash, randomBytes } from "node:crypto";

export const tokenBaru = () => randomBytes(32).toString("base64url");

/** Database hanya menyimpan hash-nya, jadi salinan database tidak bisa dipakai untuk masuk. */
export const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");
