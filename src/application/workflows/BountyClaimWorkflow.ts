import { BountyService } from '../services/BountyService';
import { BountyClaimResponse, SolutionSubmitResponse } from '../../core/models/Bounty';
import { createLogger } from '../../infrastructure/logging/Logger';

const logger = createLogger('BountyClaimWorkflow');

export enum WorkflowState {
  IDLE = 'IDLE',
  FETCHING = 'FETCHING',
  SELECTED = 'SELECTED',
  CLAIMING = 'CLAIMING',
  CLAIMED = 'CLAIMED',
  SOLVING = 'SOLVING',
  SUBMITTING = 'SUBMITTING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
}

export class BountyClaimWorkflow {
  private state: WorkflowState = WorkflowState.IDLE;
  private currentBountyId?: string;

  constructor(private bountyService: BountyService) {}

  async claim(bountyId: string): Promise<BountyClaimResponse> {
    this.transitionTo(WorkflowState.SELECTED);
    this.currentBountyId = bountyId;

    try {
      this.transitionTo(WorkflowState.CLAIMING);
      const response = await this.bountyService.claimBounty(bountyId);

      this.transitionTo(WorkflowState.CLAIMED);
      logger.info('Bounty claimed, ready for solving', { bountyId });

      return response;
    } catch (error) {
      this.transitionTo(WorkflowState.FAILED);
      logger.error('Workflow failed during claim', { bountyId, error });
      throw error;
    }
  }

  async submit(bountyId: string, solution: unknown): Promise<SolutionSubmitResponse> {
    if (this.state !== WorkflowState.CLAIMED && this.state !== WorkflowState.SOLVING) {
      throw new Error('Cannot submit solution: bounty not claimed');
    }

    try {
      this.transitionTo(WorkflowState.SUBMITTING);
      const response = await this.bountyService.submitSolution(bountyId, solution);

      this.transitionTo(WorkflowState.COMPLETED);
      logger.info('Workflow completed successfully', { bountyId });

      this.reset();
      return response;
    } catch (error) {
      this.transitionTo(WorkflowState.FAILED);
      logger.error('Workflow failed during submission', { bountyId, error });
      throw error;
    }
  }

  markSolving(): void {
    if (this.state === WorkflowState.CLAIMED) {
      this.transitionTo(WorkflowState.SOLVING);
    }
  }

  getState(): WorkflowState {
    return this.state;
  }

  getCurrentBountyId(): string | undefined {
    return this.currentBountyId;
  }

  reset(): void {
    this.state = WorkflowState.IDLE;
    this.currentBountyId = undefined;
  }

  private transitionTo(newState: WorkflowState): void {
    logger.debug('State transition', { from: this.state, to: newState });
    this.state = newState;
  }
}
