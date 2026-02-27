import { generateSenderId } from '../../../src/infrastructure/crypto/IdGenerator';
import { SENDER_ID_PREFIX } from '../../../src/config/constants';

describe('IdGenerator', () => {
  describe('generateSenderId', () => {
    it('should generate sender_id with correct prefix', () => {
      const senderId = generateSenderId();
      expect(senderId).toMatch(new RegExp(`^${SENDER_ID_PREFIX}[0-9a-f]{32}$`));
    });

    it('should generate unique IDs', () => {
      const id1 = generateSenderId();
      const id2 = generateSenderId();
      expect(id1).not.toBe(id2);
    });

    it('should generate IDs of correct length', () => {
      const senderId = generateSenderId();
      // "node_" (5 chars) + 32 hex chars = 37 total
      expect(senderId.length).toBe(37);
    });
  });
});
