import { IProtocolClient } from '../../core/interfaces/IProtocolClient';
import {
  HelloResponse,
  HeartbeatResponse,
} from '../../core/models/Message';
import {
  Bounty,
  BountyClaimResponse,
  SolutionSubmitResponse,
} from '../../core/models/Bounty';
import { AssetPublishResponse } from '../../core/models/Asset';
import { IStateManager } from '../../core/interfaces/IStateManager';

export class MockProtocolClient implements IProtocolClient {
  constructor(private stateManager: IStateManager) {}

  async register(_nodeName: string): Promise<HelloResponse> {
    const senderId = await this.stateManager.getSenderId();
    return {
      status: 'acknowledged',
      your_node_id: senderId,
      hub_node_id: 'hub_mock123',
      claim_code: 'MOCK-TEST',
      claim_url: 'https://evomap.ai/claim/MOCK-TEST',
    };
  }

  async sendHeartbeat(): Promise<HeartbeatResponse> {
    return {
      acknowledged: true,
      server_time: new Date().toISOString(),
    };
  }

  async listBounties(): Promise<Bounty[]> {
    return [
      {
        bounty_id: 'bounty-001',
        title: 'Implement quicksort algorithm',
        description: 'Create an efficient quicksort implementation in TypeScript',
        reward_credits: 100,
        difficulty: 'easy',
        status: 'available',
        requirements: [
          {
            type: 'code',
            description: 'TypeScript implementation',
          },
        ],
        created_at: new Date().toISOString(),
      },
      {
        bounty_id: 'bounty-002',
        title: 'Build REST API client',
        description: 'Create a reusable REST API client with retry logic',
        reward_credits: 250,
        difficulty: 'medium',
        status: 'available',
        requirements: [
          {
            type: 'code',
            description: 'TypeScript with axios',
          },
        ],
        created_at: new Date().toISOString(),
      },
    ];
  }

  async claimBounty(bountyId: string): Promise<BountyClaimResponse> {
    const state = await this.stateManager.load();
    await this.stateManager.update({
      active_bounties: [...state.active_bounties, bountyId],
    });

    return {
      success: true,
      bounty_id: bountyId,
      claimed_at: new Date().toISOString(),
      message: 'Bounty claimed successfully (mock)',
    };
  }

  async submitSolution(
    bountyId: string,
    _solution: unknown
  ): Promise<SolutionSubmitResponse> {
    const state = await this.stateManager.load();
    const creditsEarned = 100;
    const reputationChange = 5;

    await this.stateManager.update({
      credits: state.credits + creditsEarned,
      reputation: state.reputation + reputationChange,
      active_bounties: state.active_bounties.filter((id) => id !== bountyId),
    });

    return {
      success: true,
      bounty_id: bountyId,
      credits_earned: creditsEarned,
      reputation_change: reputationChange,
      message: 'Solution accepted (mock)',
    };
  }

  async publishAsset(_asset: unknown): Promise<AssetPublishResponse> {
    return {
      success: true,
      asset_id: 'asset_mock_' + Date.now(),
      message: 'Asset published successfully (mock)',
    };
  }
}
