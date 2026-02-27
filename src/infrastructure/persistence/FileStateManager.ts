import * as fs from 'fs';
import * as path from 'path';
import { IStateManager } from '../../core/interfaces/IStateManager';
import { NodeState, NodeStateUpdate } from '../../core/models/NodeState';
import { StateError } from '../../core/errors';
import { generateSenderId } from '../crypto/IdGenerator';
import { STATE_FILE_PERMISSIONS } from '../../config/constants';
import { createLogger } from '../logging/Logger';

const logger = createLogger('FileStateManager');

export class FileStateManager implements IStateManager {
  private statePath: string;
  private cache?: NodeState;

  constructor(statePath: string) {
    this.statePath = statePath;
  }

  async load(): Promise<NodeState> {
    if (this.cache) {
      return this.cache;
    }

    try {
      await this.ensureStateDirectory();

      if (!fs.existsSync(this.statePath)) {
        logger.info('State file not found, initializing new state');
        return await this.initializeState();
      }

      const data = await fs.promises.readFile(this.statePath, 'utf-8');
      const state: NodeState = JSON.parse(data);
      this.cache = state;
      logger.debug('State loaded successfully', { sender_id: state.sender_id });
      return state;
    } catch (error) {
      throw new StateError('Failed to load state', {
        path: this.statePath,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  async save(state: NodeState): Promise<void> {
    try {
      await this.ensureStateDirectory();
      await fs.promises.writeFile(this.statePath, JSON.stringify(state, null, 2), {
        mode: STATE_FILE_PERMISSIONS,
      });
      this.cache = state;
      logger.debug('State saved successfully', { sender_id: state.sender_id });
    } catch (error) {
      throw new StateError('Failed to save state', {
        path: this.statePath,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  async update(partial: NodeStateUpdate): Promise<void> {
    const currentState = await this.load();
    const updatedState: NodeState = {
      ...currentState,
      ...partial,
    };
    await this.save(updatedState);
  }

  async getSenderId(): Promise<string> {
    const state = await this.load();
    return state.sender_id;
  }

  private async initializeState(): Promise<NodeState> {
    const state: NodeState = {
      sender_id: generateSenderId(),
      credits: 0,
      reputation: 0,
      last_heartbeat: new Date().toISOString(),
      active_bounties: [],
      registration_date: new Date().toISOString(),
      node_name: 'evomap-node',
    };
    await this.save(state);
    logger.info('New state initialized', { sender_id: state.sender_id });
    return state;
  }

  private async ensureStateDirectory(): Promise<void> {
    const dir = path.dirname(this.statePath);
    if (!fs.existsSync(dir)) {
      await fs.promises.mkdir(dir, { recursive: true, mode: 0o700 });
      logger.debug('State directory created', { dir });
    }
  }
}
