import {
  HelloResponse,
  HeartbeatResponse,
} from '../models/Message';
import {
  Bounty,
  BountyClaimResponse,
  SolutionSubmitResponse,
} from '../models/Bounty';
import { AssetPublishResponse } from '../models/Asset';

export interface IProtocolClient {
  register(nodeName: string): Promise<HelloResponse>;
  sendHeartbeat(): Promise<HeartbeatResponse>;
  listBounties(): Promise<Bounty[]>;
  claimBounty(bountyId: string): Promise<BountyClaimResponse>;
  submitSolution(bountyId: string, solution: unknown): Promise<SolutionSubmitResponse>;
  publishAsset(asset: unknown): Promise<AssetPublishResponse>;
}
