import { existsSync } from "node:fs";
import { dirname, resolve as resolvePath } from "node:path";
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
      const parentDir = dirname(fileURLToPath(context.parentURL));
      const candidates = specifier.endsWith(".js")
        ? [specifier.slice(0, -3) + ".ts"]
        : [specifier + ".ts"];
      for (const candidate of candidates) {
        const full = resolvePath(parentDir, candidate);
        if (existsSync(full)) {
          return { url: pathToFileURL(full).href, shortCircuit: true };
        }
      }
    }
    throw error;
  }
}
