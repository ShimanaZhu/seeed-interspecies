import { isIP, SocketAddress } from 'node:net';

// index.mjs only listens on loopback. The local proxy must overwrite X-Real-IP,
// never append a chain or forward an untrusted client header.
export function proxyClientIp(req) {
  if (req.socket.remoteAddress !== '127.0.0.1') return null;
  const raw = req.headers['x-real-ip'];
  if (typeof raw !== 'string' || raw.includes('%')) return null;
  const family = isIP(raw);
  if (!family) return null;

  // Equivalent IPv6 spellings and IPv4-mapped addresses share one rate limit.
  const address = family === 6
    ? new SocketAddress({ address: raw, family: 'ipv6' }).address.replace(/^::ffff:/, '')
    : raw;
  if (address === '::' || address === '::1' || /^(?:0|127)\./.test(address)) return null;
  return address;
}
