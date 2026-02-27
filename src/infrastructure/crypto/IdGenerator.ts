import { randomBytes } from 'crypto';
import { SENDER_ID_PREFIX } from '../../config/constants';

export function generateSenderId(): string {
  const randomHex = randomBytes(16).toString('hex');
  return `${SENDER_ID_PREFIX}${randomHex}`;
}
