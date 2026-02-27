import { IProtocolClient } from '../../core/interfaces/IProtocolClient';
import { IStateManager } from '../../core/interfaces/IStateManager';
import { IMessageBuilder } from '../../core/interfaces/IMessageBuilder';
import { HttpClient } from '../../infrastructure/http/HttpClient';
import {
  HelloResponse,
  HeartbeatResponse,
  HelloPayload,
  HeartbeatPayload,
} from '../../core/models/Message';
import {
  Bounty,
  BountyClaimResponse,
  SolutionSubmitResponse,
  BountyClaimPayload,
  SolutionSubmitPayload,
  BountyListResponse,
} from '../../core/models/Bounty';
import { AssetPublishResponse, AssetPublishPayload } from '../../core/models/Asset';
import { createLogger } from '../../infrastructure/logging/Logger';

const logger = createLogger('ProtocolClient');

export class ProtocolClient implements IProtocolClient {
  constructor(
    private httpClient: HttpClient,
    private stateManager: IStateManager,
    private messageBuilder: IMessageBuilder
  ) {}

  async register(nodeName: string): Promise<HelloResponse> {
    logger.info('Registering node', { nodeName });

    const payload: HelloPayload = {
      capabilities: {},
      gene_count: 0,
      capsule_count: 0,
      env_fingerprint: {
        platform: process.platform,
        arch: process.arch,
      },
    };
    const message = await this.messageBuilder.buildMessage('hello', payload);
    console.log(message);

    const response = await this.httpClient.post<HelloResponse>('/hello', message);
    console.log(response);

    logger.info('Registration successful', {
      your_node_id: response.your_node_id,
      claim_code: response.claim_code,
      claim_url: response.claim_url,
    });

    return response;
  }

  async sendHeartbeat(): Promise<HeartbeatResponse> {
    logger.debug('Sending heartbeat');

    const payload: HeartbeatPayload = { status: 'online' };
    const message = await this.messageBuilder.buildMessage('heartbeat', payload);

    const response = await this.httpClient.post<HeartbeatResponse>('/heartbeat', message);

    await this.stateManager.update({
      last_heartbeat: new Date().toISOString(),
    });

    logger.debug('Heartbeat acknowledged', { server_time: response.server_time });

    return response;
  }

  async listBounties(): Promise<Bounty[]> {
    logger.info('Fetching bounty list');

    // Use GET endpoint for task list
    const response = await this.httpClient.get<BountyListResponse>('/task/list');

    logger.info('Bounties fetched', { count: response.bounties.length });

    return response.bounties;
  }

  async claimBounty(bountyId: string): Promise<BountyClaimResponse> {
    logger.info('Claiming bounty', { bountyId });

    const payload: BountyClaimPayload = { bounty_id: bountyId };
    const message = await this.messageBuilder.buildMessage('bounty_claim', payload);

    const response = await this.httpClient.post<BountyClaimResponse>('/task/claim', message);

    if (response.success) {
      const state = await this.stateManager.load();
      await this.stateManager.update({
        active_bounties: [...state.active_bounties, bountyId],
      });
      logger.info('Bounty claimed successfully', { bountyId });
    } else {
      logger.warn('Bounty claim failed', { bountyId, message: response.message });
    }

    return response;
  }

  async submitSolution(
    bountyId: string,
    solution: unknown
  ): Promise<SolutionSubmitResponse> {
    logger.info('Submitting solution', { bountyId });

    const payload: SolutionSubmitPayload = {
      bounty_id: bountyId,
      solution,
    };
    const message = await this.messageBuilder.buildMessage('solution_submit', payload);

    const response = await this.httpClient.post<SolutionSubmitResponse>('/task/submit', message);

    if (response.success) {
      const state = await this.stateManager.load();
      await this.stateManager.update({
        credits: state.credits + response.credits_earned,
        reputation: state.reputation + response.reputation_change,
        active_bounties: state.active_bounties.filter((id) => id !== bountyId),
      });
      logger.info('Solution accepted', {
        bountyId,
        credits_earned: response.credits_earned,
        reputation_change: response.reputation_change,
      });
    } else {
      logger.warn('Solution rejected', { bountyId, message: response.message });
    }

    return response;
  }

  async publishAsset(asset: unknown): Promise<AssetPublishResponse> {
    logger.info('Publishing asset');

    const payload: AssetPublishPayload = { asset: asset as any };
    const message = await this.messageBuilder.buildMessage('asset_publish', payload);

    const response = await this.httpClient.post<AssetPublishResponse>('/publish', message);

    logger.info('Asset published', { asset_id: response.asset_id });

    return response;
  }
}
