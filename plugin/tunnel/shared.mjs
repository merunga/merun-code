export const MAX_BODY = 4 * 1024 * 1024;
export const MAX_PENDING = 4;
export const MAX_QUEUE = 32;
export const CHUNK = 256 * 1024;
const MAX_CHUNK = Math.ceil(CHUNK / 3) * 4;
const hopByHop = new Set(['connection', 'keep-alive', 'proxy-authenticate', 'proxy-authorization', 'te', 'trailer', 'transfer-encoding', 'upgrade', 'host']);

export function cleanHeaders(headers) {
  const connection = headers.get('connection') || '';
  const excluded = new Set(connection.toLowerCase().split(',').map(value => value.trim()));
  return [...headers].filter(([name]) => !hopByHop.has(name.toLowerCase()) && !name.toLowerCase().startsWith('proxy-') && !excluded.has(name.toLowerCase()));
}

export async function readBody(stream) {
  if (!stream) return new Uint8Array();
  const reader = stream.getReader();
  const chunks = [];
  let size = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_BODY) {
      await reader.cancel();
      throw new Error('body too large');
    }
    chunks.push(value);
  }
  const result = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    result.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return result;
}

export function encode(bytes) {
  let value = '';
  for (let index = 0; index < bytes.length; index += 32768) {
    value += String.fromCharCode(...bytes.subarray(index, index + 32768));
  }
  return btoa(value);
}

export function decode(value) {
  return Uint8Array.from(atob(value), char => char.charCodeAt(0));
}

export function* frames(id, bytes) {
  let offset = 0;
  do {
    const end = Math.min(offset + CHUNK, bytes.byteLength);
    yield JSON.stringify({ type: 'data', id, data: encode(bytes.subarray(offset, end)), end: end === bytes.byteLength });
    offset = end;
  } while (offset < bytes.byteLength);
}

export class Body {
  chunks = [];
  size = 0;
  push(frame) {
    if (typeof frame.data !== 'string' || frame.data.length > MAX_CHUNK) throw new Error('invalid chunk');
    const chunk = decode(frame.data);
    this.size += chunk.byteLength;
    if (this.size > MAX_BODY) throw new Error('body too large');
    this.chunks.push(chunk);
    return frame.end === true;
  }
  bytes() {
    const result = new Uint8Array(this.size);
    let offset = 0;
    for (const chunk of this.chunks) {
      result.set(chunk, offset);
      offset += chunk.byteLength;
    }
    return result;
  }
}
