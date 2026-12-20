/**
 * A store-only ZIP writer (method 0, no compression) for the skill download, so the site build needs no `zip`
 * binary. Only `zip()` is exported; the CRC32, DOS-time and concatenation helpers stay private.
 */

const CRC_POLY = 0xedb88320;

function crc32(data: Uint8Array): number {
  let crc = 0xffffffff;
  for (const byte of data) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (CRC_POLY & -(crc & 1));
  }
  return (crc ^ 0xffffffff) >>> 0;
}

/** The DOS date and time a ZIP header carries: seconds since midnight, and days since 1980. */
function dosTime(d: Date): { time: number; date: number } {
  return {
    time: (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1),
    date: ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate(),
  };
}

function concat(parts: Uint8Array[]): Uint8Array {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}

/** One little-endian field of a ZIP header: 1, 2 or 4 bytes. */
function field(value: number, size: number): Uint8Array {
  const out = new Uint8Array(size);
  const view = new DataView(out.buffer);
  if (size === 2) view.setUint16(0, value, true);
  else if (size === 4) view.setUint32(0, value, true);
  else view.setUint8(0, value);
  return out;
}

/**
 * Zips entries (a name and its bytes, stored not compressed) into one ZIP file's bytes. Names are written as
 * UTF-8 (the flag 0x0800); entries keep the order they are given.
 */
export function zip(entries: { name: string; data: string | Uint8Array }[]): Uint8Array {
  const { time, date } = dosTime(new Date());
  const encode = new TextEncoder();
  const locals: Uint8Array[] = [];
  const directory: Uint8Array[] = [];
  let offset = 0;
  for (const { name, data } of entries) {
    const nameBytes = encode.encode(name);
    const bytes = typeof data === "string" ? encode.encode(data) : data;
    const crc = crc32(bytes);
    locals.push(
      concat([
        field(0x04034b50, 4),
        field(20, 2),
        field(0x0800, 2),
        field(0, 2),
        field(time, 2),
        field(date, 2),
        field(crc, 4),
        field(bytes.length, 4),
        field(bytes.length, 4),
        field(nameBytes.length, 2),
        field(0, 2),
        nameBytes,
      ]),
      bytes
    );
    directory.push(
      concat([
        field(0x02014b50, 4),
        field(20, 2),
        field(20, 2),
        field(0x0800, 2),
        field(0, 2),
        field(time, 2),
        field(date, 2),
        field(crc, 4),
        field(bytes.length, 4),
        field(bytes.length, 4),
        field(nameBytes.length, 2),
        field(0, 2),
        field(0, 2),
        field(0, 2),
        field(0, 2),
        field(0, 4),
        field(offset, 4),
        nameBytes,
      ])
    );
    offset += 30 + nameBytes.length + bytes.length;
  }
  const central = concat(directory);
  return concat([
    ...locals,
    central,
    concat([
      field(0x06054b50, 4),
      field(0, 2),
      field(0, 2),
      field(entries.length, 2),
      field(entries.length, 2),
      field(central.length, 4),
      field(offset, 4),
      field(0, 2),
    ]),
  ]);
}
