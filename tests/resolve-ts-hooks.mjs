import { existsSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";

export async function resolve(specifier, context, nextResolve) {
  try {
    return await nextResolve(specifier, context);
  } catch (error) {
    if (
      error &&
      error.code === "ERR_MODULE_NOT_FOUND" &&
      (specifier.startsWith("./") || specifier.startsWith("../"))
    ) {
      const parentPath = fileURLToPath(context.parentURL);
      const base = parentPath.slice(0, parentPath.lastIndexOf("\\") + 1);
      const candidates = specifier.endsWith(".js")
        ? [specifier.slice(0, -3) + ".ts"]
        : [specifier + ".ts"];
      for (const candidate of candidates) {
        const full = base + candidate.slice(2).replaceAll("/", "\\");
        if (existsSync(full)) {
          return { url: pathToFileURL(full).href, shortCircuit: true };
        }
      }
    }
    throw error;
  }
}
