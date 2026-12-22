const crypto = require('crypto');

const B64T = './0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

function b64From24Bit(b2, b1, b0, n) {
  let w = (b2 << 16) | (b1 << 8) | b0;
  let out = '';
  for (let i = 0; i < n; i++) {
    out += B64T[w & 0x3f];
    w >>>= 6;
  }
  return out;
}

function sha256(buf) {
  return crypto.createHash('sha256').update(buf).digest();
}

/**
 * Verify legacy UNIX sha256-crypt ($5$) hashes migrated from SQLite (passlib).
 */
function verifySha256Crypt(password, storedHash) {
  if (!storedHash || !storedHash.startsWith('$5$')) return false;

  const parts = storedHash.split('$');
  let rounds = 5000;
  let salt = '';
  let expected = '';

  if (parts[2] && parts[2].startsWith('rounds=')) {
    rounds = Math.min(999999999, Math.max(1000, parseInt(parts[2].slice(7), 10) || 5000));
    salt = (parts[3] || '').slice(0, 16);
    expected = parts[4] || '';
  } else {
    salt = (parts[2] || '').slice(0, 16);
    expected = parts[3] || '';
  }

  const keyBuf = Buffer.from(password, 'utf8');
  const saltBuf = Buffer.from(salt, 'utf8');

  const altCtx = crypto.createHash('sha256');
  altCtx.update(keyBuf);
  altCtx.update(saltBuf);
  altCtx.update(keyBuf);
  const altResult = altCtx.digest();

  const ctx = crypto.createHash('sha256');
  ctx.update(keyBuf);
  ctx.update(saltBuf);

  let cnt = keyBuf.length;
  while (cnt >= 32) {
    ctx.update(altResult);
    cnt -= 32;
  }
  if (cnt > 0) ctx.update(altResult.subarray(0, cnt));

  for (cnt = keyBuf.length; cnt > 0; cnt >>>= 1) {
    ctx.update((cnt & 1) !== 0 ? altResult : keyBuf);
  }
  let digestA = ctx.digest();

  const dpCtx = crypto.createHash('sha256');
  for (let i = 0; i < keyBuf.length; i++) dpCtx.update(keyBuf);
  const dpResult = dpCtx.digest();

  const pBytes = Buffer.alloc(keyBuf.length);
  for (let off = 0; off < keyBuf.length; off += 32) {
    const len = Math.min(32, keyBuf.length - off);
    dpResult.copy(pBytes, off, 0, len);
  }

  const dsCtx = crypto.createHash('sha256');
  for (let i = 0; i < 16 + digestA[0]; i++) dsCtx.update(saltBuf);
  const dsResult = dsCtx.digest();

  const sBytes = Buffer.alloc(saltBuf.length);
  for (let off = 0; off < saltBuf.length; off += 32) {
    const len = Math.min(32, saltBuf.length - off);
    dsResult.copy(sBytes, off, 0, len);
  }

  let current = digestA;
  for (let i = 0; i < rounds; i++) {
    const roundCtx = crypto.createHash('sha256');
    roundCtx.update((i & 1) !== 0 ? pBytes : current);
    if (i % 3 !== 0) roundCtx.update(sBytes);
    if (i % 7 !== 0) roundCtx.update(pBytes);
    roundCtx.update((i & 1) !== 0 ? current : pBytes);
    current = roundCtx.digest();
  }

  const encoded =
    b64From24Bit(current[0], current[10], current[20], 4) +
    b64From24Bit(current[21], current[1], current[11], 4) +
    b64From24Bit(current[12], current[22], current[2], 4) +
    b64From24Bit(current[3], current[13], current[23], 4) +
    b64From24Bit(current[24], current[4], current[14], 4) +
    b64From24Bit(current[15], current[25], current[5], 4) +
    b64From24Bit(current[6], current[16], current[26], 4) +
    b64From24Bit(current[27], current[7], current[17], 4) +
    b64From24Bit(current[18], current[28], current[8], 4) +
    b64From24Bit(current[9], current[19], current[29], 4) +
    b64From24Bit(0, current[31], current[30], 3);

  const a = Buffer.from(encoded);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

module.exports = { verifySha256Crypt };
