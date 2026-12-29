import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * Read and parse a JSON file.
 * Returns `fallback` when the file does not exist or is empty.
 * Throws a clear error when the file contains invalid JSON.
 */
export async function readJson(filePath, fallback = null) {
  let text;
  try {
    text = await readFile(filePath, "utf8");
  } catch (error) {
    if (error.code === "ENOENT") return fallback;
    throw error;
  }

  const cleanText = text.replace(/^\uFEFF/, "");
  if (cleanText.trim() === "") return fallback;

  try {
    return JSON.parse(cleanText);
  } catch {
    throw new Error(`Cannot read ${filePath}: the file does not contain valid JSON. Fix or delete the file.`);
  }
}

/**
 * Write data as JSON.
 * Writes to a temporary file first, then renames it into place, so a failed
 * write never leaves a half-written data file.
 */
export async function writeJson(filePath, data) {
  const dir = path.dirname(filePath);
  await mkdir(dir, { recursive: true });

  const tempPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  const text = `${JSON.stringify(data, null, 2)}\n`;

  try {
    await writeFile(tempPath, text, "utf8");
    await rename(tempPath, filePath);
  } catch (error) {
    await rm(tempPath, { force: true });
    throw error;
  }
}
