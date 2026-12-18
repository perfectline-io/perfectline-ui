/**
 * The docs site's theme switcher as a perfectline.config.json: what someone picked (theme, accent, corners)
 * becomes a config with only the fields that differ from the defaults, ready to copy into a project.
 */
import type { UserConfig } from "./resolve.ts";

export interface SwitchState {
  theme?: "light" | "dark" | "dim" | "system";
  accent?: "iris" | "ember" | "jade" | "mono" | (string & {});
  corners?: "sharp" | "balanced" | "soft";
}

export const SCHEMA_PATH = "./node_modules/@perfectline-io/ui/dist/config.schema.json";
const ALL = ["light", "dark", "dim"] as const;

export function configFromSwitches(state: SwitchState): UserConfig {
  const config: UserConfig = { $schema: SCHEMA_PATH };
  if (state.accent && state.accent !== "iris") config.accent = state.accent;
  // A theme picked by hand becomes the default one, shown whatever the OS prefers; "system" keeps the defaults.
  if (state.theme && state.theme !== "system") {
    const picked = state.theme;
    config.themes = [picked, ...ALL.filter((t) => t !== picked)];
    config.followSystem = false;
  }
  if (state.corners && state.corners !== "sharp") config.radius = state.corners;
  return config;
}

/** The config as the file's text. */
export function configJson(state: SwitchState): string {
  return `${JSON.stringify(configFromSwitches(state), null, 2)}\n`;
}
