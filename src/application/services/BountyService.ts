import { IProtocolClient } from '../../core/interfaces/IProtocolClient';
import { Bounty, BountyClaimResponse, SolutionSubmitResponse } from '../../core/models/Bounty';
import { BountyError } from '../../core/errors';
import { createLogger } from '../../infrastructure/logging/Logger';

const logger = createLogger('BountyService');

export class BountyService {
  constructor(private protocolClient: IProtocolClient) {}

  async listAvailableBounties(): Promise<Bounty[]> {
    const bounties = await this.protocolClient.listBounties();
    return bounties.filter((b) => b.status === 'available');
  }

  async claimBounty(bountyId: string): Promise<BountyClaimResponse> {
    try {
      const response = await this.protocolClient.claimBounty(bountyId);

      if (!response.success) {
        throw new BountyError(`Failed to claim bounty: ${response.message}`, {
          bountyId,
        });
      }

      return response;
    } catch (error) {
      logger.error('Bounty claim failed', { bountyId, error });
      throw error;
    }
  }

  async submitSolution(bountyId: string, solution: unknown): Promise<SolutionSubmitResponse> {
    try {
      const response = await this.protocolClient.submitSolution(bountyId, solution);

      if (!response.success) {
        throw new BountyError(`Solution rejected: ${response.message}`, {
          bountyId,
        });
      }

      return response;
    } catch (error) {
      logger.error('Solution submission failed', { bountyId, error });
      throw error;
    }
  }
}
