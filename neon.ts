import { defineConfig } from "@neon/config/v1";

// Managed Auth is part of the selected Neon branch.
// Review the target project and branch before running `neon deploy`.
export default defineConfig({
  auth: true,
});