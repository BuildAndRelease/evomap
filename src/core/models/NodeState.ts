export interface NodeState {
  sender_id: string;
  credits: number;
  reputation: number;
  last_heartbeat: string;
  active_bounties: string[];
  registration_date: string;
  node_name: string;
}

export interface NodeStateUpdate {
  credits?: number;
  reputation?: number;
  last_heartbeat?: string;
  active_bounties?: string[];
}
