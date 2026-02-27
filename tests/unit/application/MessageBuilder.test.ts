import { MessageBuilder } from '../../../src/application/services/MessageBuilder';
import { IStateManager } from '../../../src/core/interfaces/IStateManager';
import { MessageType } from '../../../src/core/models/Message';
import { PROTOCOL_NAME, PROTOCOL_VERSION } from '../../../src/config/constants';

describe('MessageBuilder', () => {
  let messageBuilder: MessageBuilder;
  let mockStateManager: jest.Mocked<IStateManager>;

  beforeEach(() => {
    mockStateManager = {
      getSenderId: jest.fn().mockResolvedValue('node_abc123'),
      load: jest.fn(),
      save: jest.fn(),
      update: jest.fn(),
    } as any;

    messageBuilder = new MessageBuilder(mockStateManager);
  });

  describe('buildMessage', () => {
    it('should build a valid hello message', async () => {
      const payload = { capabilities: {} };
      const message = await messageBuilder.buildMessage('hello', payload);

      expect(message.protocol).toBe(PROTOCOL_NAME);
      expect(message.protocol_version).toBe(PROTOCOL_VERSION);
      expect(message.message_type).toBe('hello');
      expect(message.sender_id).toBe('node_abc123');
      expect(message.message_id).toMatch(/^[0-9a-f-]{36}$/);
      expect(message.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T/);
      expect(message.payload).toEqual(payload);
    });

    it('should build messages with different types', async () => {
      const types: MessageType[] = ['hello', 'heartbeat', 'bounty_list', 'bounty_claim'];

      for (const type of types) {
        const message = await messageBuilder.buildMessage(type, {});
        expect(message.message_type).toBe(type);
      }
    });

    it('should generate unique message IDs', async () => {
      const message1 = await messageBuilder.buildMessage('hello', {});
      const message2 = await messageBuilder.buildMessage('hello', {});

      expect(message1.message_id).not.toBe(message2.message_id);
    });
  });

  describe('validateMessage', () => {
    it('should validate a correct message', async () => {
      const message = await messageBuilder.buildMessage('hello', { capabilities: {} });
      expect(messageBuilder.validateMessage(message)).toBe(true);
    });

    it('should reject message with wrong protocol', async () => {
      const message = await messageBuilder.buildMessage('hello', {});
      message.protocol = 'WRONG' as any;
      expect(messageBuilder.validateMessage(message)).toBe(false);
    });

    it('should reject message with missing fields', () => {
      const invalidMessage = {
        protocol: PROTOCOL_NAME,
        protocol_version: PROTOCOL_VERSION,
        message_type: 'hello',
      } as any;

      expect(messageBuilder.validateMessage(invalidMessage)).toBe(false);
    });
  });
});
