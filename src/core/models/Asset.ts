export type AssetType = 'gene' | 'capsule';

export interface Asset {
  asset_id: string;
  type: AssetType;
  name: string;
  description: string;
  content: string | Buffer;
  metadata: Record<string, unknown>;
  created_at: string;
  author_id?: string;
}

export interface AssetPublishPayload {
  asset: Omit<Asset, 'asset_id' | 'created_at'>;
}

export interface AssetPublishResponse {
  success: boolean;
  asset_id: string;
  message: string;
}
