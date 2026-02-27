import { BountyClaimWorkflow, WorkflowState } from '../../../src/application/workflows/BountyClaimWorkflow';
import { BountyService } from '../../../src/application/services/BountyService';

describe('BountyClaimWorkflow', () => {
  let workflow: BountyClaimWorkflow;
  let mockBountyService: jest.Mocked<BountyService>;

  beforeEach(() => {
    mockBountyService = {
      claimBounty: jest.fn(),
      submitSolution: jest.fn(),
      listAvailableBounties: jest.fn(),
    } as any;

    workflow = new BountyClaimWorkflow(mockBountyService);
  });

  describe('claim', () => {
    it('should successfully claim a bounty', async () => {
      const bountyId = 'bounty-123';
      const mockResponse = {
        success: true,
        bounty_id: bountyId,
        claimed_at: new Date().toISOString(),
        message: 'Claimed',
      };

      mockBountyService.claimBounty.mockResolvedValue(mockResponse);

      const response = await workflow.claim(bountyId);

      expect(response).toEqual(mockResponse);
      expect(workflow.getState()).toBe(WorkflowState.CLAIMED);
      expect(workflow.getCurrentBountyId()).toBe(bountyId);
    });

    it('should transition to FAILED on error', async () => {
      mockBountyService.claimBounty.mockRejectedValue(new Error('Claim failed'));

      await expect(workflow.claim('bounty-123')).rejects.toThrow('Claim failed');
      expect(workflow.getState()).toBe(WorkflowState.FAILED);
    });
  });

  describe('submit', () => {
    it('should submit solution after claiming', async () => {
      const bountyId = 'bounty-123';
      const solution = { answer: 42 };

      mockBountyService.claimBounty.mockResolvedValue({
        success: true,
        bounty_id: bountyId,
        claimed_at: new Date().toISOString(),
        message: 'Claimed',
      });

      mockBountyService.submitSolution.mockResolvedValue({
        success: true,
        bounty_id: bountyId,
        credits_earned: 100,
        reputation_change: 5,
        message: 'Accepted',
      });

      await workflow.claim(bountyId);
      const response = await workflow.submit(bountyId, solution);

      expect(response.success).toBe(true);
      expect(response.credits_earned).toBe(100);
      expect(workflow.getState()).toBe(WorkflowState.IDLE);
    });

    it('should reject submission without claiming first', async () => {
      await expect(workflow.submit('bounty-123', {})).rejects.toThrow(
        'Cannot submit solution: bounty not claimed'
      );
    });
  });

  describe('state transitions', () => {
    it('should start in IDLE state', () => {
      expect(workflow.getState()).toBe(WorkflowState.IDLE);
    });

    it('should allow marking as solving', async () => {
      mockBountyService.claimBounty.mockResolvedValue({
        success: true,
        bounty_id: 'bounty-123',
        claimed_at: new Date().toISOString(),
        message: 'Claimed',
      });

      await workflow.claim('bounty-123');
      workflow.markSolving();

      expect(workflow.getState()).toBe(WorkflowState.SOLVING);
    });

    it('should reset to IDLE after completion', async () => {
      mockBountyService.claimBounty.mockResolvedValue({
        success: true,
        bounty_id: 'bounty-123',
        claimed_at: new Date().toISOString(),
        message: 'Claimed',
      });

      mockBountyService.submitSolution.mockResolvedValue({
        success: true,
        bounty_id: 'bounty-123',
        credits_earned: 100,
        reputation_change: 5,
        message: 'Accepted',
      });

      await workflow.claim('bounty-123');
      await workflow.submit('bounty-123', {});

      expect(workflow.getState()).toBe(WorkflowState.IDLE);
      expect(workflow.getCurrentBountyId()).toBeUndefined();
    });
  });
});
