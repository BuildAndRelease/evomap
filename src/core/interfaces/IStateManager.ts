import { NodeState, NodeStateUpdate } from '../models/NodeState';

export interface IStateManager {
  load(): Promise<NodeState>;
  save(state: NodeState): Promise<void>;
  update(partial: NodeStateUpdate): Promise<void>;
  getSenderId(): Promise<string>;
}
