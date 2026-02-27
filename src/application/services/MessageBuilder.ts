import { v4 as uuidv4 } from 'uuid';
import { IMessageBuilder } from '../../core/interfaces/IMessageBuilder';
import { IStateManager } from '../../core/interfaces/IStateManager';
import { A2AMessage, MessageType } from '../../core/models/Message';
import { ValidationError } from '../../core/errors';
import { PROTOCOL_NAME, PROTOCOL_VERSION } from '../../config/constants';

export class MessageBuilder implements IMessageBuilder {
  constructor(private stateManager: IStateManager) {}

  async buildMessage<T>(type: MessageType, payload: T): Promise<A2AMessage<T>> {
    const senderId = await this.stateManager.getSenderId();

    const message: A2AMessage<T> = {
      protocol: PROTOCOL_NAME,
      protocol_version: PROTOCOL_VERSION,
      message_type: type,
      message_id: uuidv4(),
      sender_id: senderId,
      timestamp: new Date().toISOString(),
      payload,
    };

    if (!this.validateMessage(message)) {
      throw new ValidationError('Invalid message structure', { message });
    }

    return message;
  }

  validateMessage(message: A2AMessage): boolean {
    return !!(
      message.protocol === PROTOCOL_NAME &&
      message.protocol_version === PROTOCOL_VERSION &&
      message.message_type &&
      message.message_id &&
      message.sender_id &&
      message.timestamp &&
      message.payload !== undefined
    );
  }
}
