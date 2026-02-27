import { A2AMessage, MessageType } from '../models/Message';

export interface IMessageBuilder {
  buildMessage<T>(type: MessageType, payload: T): Promise<A2AMessage<T>>;
  validateMessage(message: A2AMessage): boolean;
}
