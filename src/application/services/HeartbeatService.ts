import { IProtocolClient } from '../../core/interfaces/IProtocolClient';
import { createLogger } from '../../infrastructure/logging/Logger';

const logger = createLogger('HeartbeatService');

export class HeartbeatService {
  private intervalId?: NodeJS.Timeout;
  private isRunning = false;

  constructor(
    private protocolClient: IProtocolClient,
    private intervalMs: number
  ) {}

  start(): void {
    if (this.isRunning) {
      logger.warn('Heartbeat service already running');
      return;
    }

    logger.info('Starting heartbeat service', { intervalMs: this.intervalMs });
    this.isRunning = true;

    this.intervalId = setInterval(async () => {
      try {
        await this.protocolClient.sendHeartbeat();
      } catch (error) {
        logger.error('Heartbeat failed', { error });
      }
    }, this.intervalMs);
  }

  stop(): void {
    if (!this.isRunning) {
      logger.warn('Heartbeat service not running');
      return;
    }

    logger.info('Stopping heartbeat service');
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = undefined;
    }
    this.isRunning = false;
  }

  getStatus(): { running: boolean; intervalMs: number } {
    return {
      running: this.isRunning,
      intervalMs: this.intervalMs,
    };
  }
}
