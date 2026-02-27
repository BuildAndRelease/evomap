export type MessageType =
  | 'hello'
  | 'heartbeat'
  | 'bounty_list'
  | 'bounty_claim'
  | 'solution_submit'
  | 'asset_publish'
  | 'asset_fetch';

export interface A2AMessage<T = unknown> {
  protocol: 'gep-a2a';
  protocol_version: '1.0.0';
  message_type: MessageType;
  message_id: string;
  sender_id: string;
  timestamp: string;
  payload: T;
}

export interface HelloPayload {
  capabilities?: Record<string, unknown>;
  gene_count?: number;
  capsule_count?: number;
  env_fingerprint?: {
    platform: string;
    arch: string;
  };
}

export interface HelloResponse {
  status: string;
  your_node_id: string;
  hub_node_id: string;
  claim_code: string;
  claim_url: string;
}

export interface HeartbeatPayload {
  status: 'online';
}

export interface HeartbeatResponse {
  acknowledged: boolean;
  server_time: string;
}
