import { createHash } from 'crypto';

export function computeSHA256(data: string | Buffer): string {
  const hash = createHash('sha256');
  hash.update(data);
  return hash.digest('hex');
}

export function computeAssetId(asset: unknown): string {
  const canonicalJson = JSON.stringify(asset, Object.keys(asset as object).sort());
  return computeSHA256(canonicalJson);
}
