import { computeSHA256, computeAssetId } from '../../../src/infrastructure/crypto/HashUtils';

describe('HashUtils', () => {
  describe('computeSHA256', () => {
    it('should compute SHA256 hash of string', () => {
      const hash = computeSHA256('hello world');
      expect(hash).toBe('b94d27b9934d3e08a52e52d7da7dabfac484efe37a5380ee9088f7ace2efcde9');
    });

    it('should compute SHA256 hash of buffer', () => {
      const buffer = Buffer.from('hello world');
      const hash = computeSHA256(buffer);
      expect(hash).toBe('b94d27b9934d3e08a52e52d7da7dabfac484efe37a5380ee9088f7ace2efcde9');
    });

    it('should produce different hashes for different inputs', () => {
      const hash1 = computeSHA256('input1');
      const hash2 = computeSHA256('input2');
      expect(hash1).not.toBe(hash2);
    });
  });

  describe('computeAssetId', () => {
    it('should compute asset ID from object', () => {
      const asset = { name: 'test', type: 'gene' };
      const assetId = computeAssetId(asset);
      expect(assetId).toMatch(/^[0-9a-f]{64}$/);
    });

    it('should produce same hash for same object', () => {
      const asset = { name: 'test', type: 'gene' };
      const id1 = computeAssetId(asset);
      const id2 = computeAssetId(asset);
      expect(id1).toBe(id2);
    });

    it('should produce same hash regardless of key order', () => {
      const asset1 = { name: 'test', type: 'gene' };
      const asset2 = { type: 'gene', name: 'test' };
      const id1 = computeAssetId(asset1);
      const id2 = computeAssetId(asset2);
      expect(id1).toBe(id2);
    });
  });
});
