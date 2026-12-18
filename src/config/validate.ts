/**
 * A small JSON Schema (draft 7) validator for the parts config.schema.json uses: type, enum, pattern,
 * minimum/maximum, properties, patternProperties, additionalProperties, items, minItems, uniqueItems,
 * anyOf and local $ref. It keeps the CLI free of dependencies and gives one line per problem.
 */

export interface Schema {
  type?: string;
  enum?: unknown[];
  pattern?: string;
  minimum?: number;
  maximum?: number;
  properties?: Record<string, Schema>;
  patternProperties?: Record<string, Schema>;
  additionalProperties?: boolean | Schema;
  items?: Schema;
  minItems?: number;
  uniqueItems?: boolean;
  anyOf?: Schema[];
  $ref?: string;
  definitions?: Record<string, Schema>;
  description?: string;
  default?: unknown;
  title?: string;
}

const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1).replace(/\.$/, "");
const typeOf = (v: unknown) => (Array.isArray(v) ? "array" : v === null ? "null" : typeof v);

/** Every problem as "path: what is wrong"; an empty list means the value is valid. */
export function validate(value: unknown, root: Schema): string[] {
  const errors: string[] = [];
  const resolve = (s: Schema): Schema => {
    if (!s.$ref) return s;
    const name = s.$ref.replace(/^#\/definitions\//, "");
    const target = root.definitions?.[name];
    if (!target) throw new Error(`schema: unknown $ref ${s.$ref}`);
    return resolve(target);
  };
  const walk = (v: unknown, raw: Schema, path: string): void => {
    const s = resolve(raw);
    const at = path || "(root)";
    if (s.anyOf) {
      const fits = s.anyOf.some((alt) => {
        const before = errors.length;
        walk(v, alt, path);
        const ok = errors.length === before;
        errors.length = before;
        return ok;
      });
      if (!fits) {
        const options = s.anyOf
          .map(resolve)
          .map(
            (alt) =>
              alt.enum?.map((e) => JSON.stringify(e)).join(" | ") ?? lower(alt.description ?? alt.type ?? "a value")
          );
        errors.push(`${at}: must be ${options.join(", or ")}`);
      }
      return;
    }
    if (s.enum && !s.enum.some((e) => JSON.stringify(e) === JSON.stringify(v))) {
      errors.push(`${at}: must be one of ${s.enum.map((e) => JSON.stringify(e)).join(", ")}`);
      return;
    }
    if (s.type) {
      const t = typeOf(v);
      if (t !== s.type) {
        errors.push(`${at}: must be ${s.type === "array" || s.type === "object" ? `an ${s.type}` : `a ${s.type}`}`);
        return;
      }
    }
    if (typeof v === "string" && s.pattern && !new RegExp(s.pattern).test(v)) {
      errors.push(
        `${at}: ${JSON.stringify(v)} is not ${s.description ? lower(s.description) : `in the form ${s.pattern}`}`
      );
    }
    if (typeof v === "number") {
      if (s.minimum !== undefined && v < s.minimum) errors.push(`${at}: must be at least ${s.minimum}`);
      if (s.maximum !== undefined && v > s.maximum) errors.push(`${at}: must be at most ${s.maximum}`);
    }
    if (Array.isArray(v)) {
      if (s.minItems !== undefined && v.length < s.minItems) errors.push(`${at}: needs at least ${s.minItems} item(s)`);
      if (s.uniqueItems && new Set(v.map((x) => JSON.stringify(x))).size !== v.length) {
        errors.push(`${at}: has the same item twice`);
      }
      if (s.items) for (const [i, x] of v.entries()) walk(x, s.items, `${path}/${i}`);
    }
    if (typeOf(v) === "object") {
      for (const [k, x] of Object.entries(v as Record<string, unknown>)) {
        const named = s.properties?.[k];
        const patterned = Object.entries(s.patternProperties ?? {}).find(([re]) => new RegExp(re).test(k))?.[1];
        const sub = named ?? patterned;
        if (sub) walk(x, sub, `${path}/${k}`);
        else if (s.additionalProperties === false) errors.push(`${path}/${k}: unknown field`);
        else if (typeof s.additionalProperties === "object") walk(x, s.additionalProperties, `${path}/${k}`);
      }
    }
  };
  walk(value, root, "");
  return errors;
}
