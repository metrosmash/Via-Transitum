// Test-only resolver: maps extensionless and .js-suffixed relative imports
// to .ts sources so node --test can run the Lens Studio TypeScript modules.
import { register } from "node:module";

register("./resolve-ts-hooks.mjs", import.meta.url);
