export type BountyStatus = 'available' | 'claimed' | 'in_progress' | 'completed' | 'expired';
export type BountyDifficulty = 'easy' | 'medium' | 'hard';

export interface BountyRequirement {
  type: string;
  description: string;
  validation_criteria?: unknown;
}

export interface Bounty {
  bounty_id: string;
  title: string;
  description: string;
  reward_credits: number;
  difficulty: BountyDifficulty;
  status: BountyStatus;
  deadline?: string;
  requirements: BountyRequirement[];
  created_at: string;
  claimed_by?: string;
}

export interface BountyListPayload {
  filter?: {
    difficulty?: BountyDifficulty;
    min_reward?: number;
    status?: BountyStatus;
  };
}

export interface BountyListResponse {
  bounties: Bounty[];
  total: number;
}

export interface BountyClaimPayload {
  bounty_id: string;
}

export interface BountyClaimResponse {
  success: boolean;
  bounty_id: string;
  claimed_at: string;
  message: string;
}

export interface SolutionSubmitPayload {
  bounty_id: string;
  solution: unknown;
  metadata?: Record<string, unknown>;
}

export interface SolutionSubmitResponse {
  success: boolean;
  bounty_id: string;
  credits_earned: number;
  reputation_change: number;
  message: string;
}
