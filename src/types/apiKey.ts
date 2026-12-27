export type CreatedByBrief = {
  id: number;
  name: string | null;
  email: string | null;
};

export type AppKeyResponse = {
  id: number;
  name: string;
  description: string | null;
  key_prefix: string;
  is_active: boolean;
  expires_at: string | null;
  last_used_at: string | null;
  created_at: string;
  updated_at: string;
  created_by: CreatedByBrief | null;
  roles: string[];
  last_used_ip: string | null;
  /** False: the key only works on /api/v1/integrations. */
  full_api_access: boolean;
  last_full_access_use_at: string | null;
  /** Empty: any address. */
  allowed_ips: string[];
  last_denied_at: string | null;
  last_denied_ip: string | null;
  rate_limit_per_minute: number;
};

export type AppKeyCreatedResponse = AppKeyResponse & {
  full_key: string;
};

export type AppKeyListResponse = {
  data: AppKeyResponse[];
  total: number;
  page: number;
  per_page: number;
  has_more: boolean;
};

export type CreateAppKeyRequest = {
  name: string;
  description?: string | null;
  expires_at?: string | null;
  roles: string[];
};

export type UpdateAppKeyRequest = {
  name?: string;
  description?: string | null;
  expires_at?: string | null;
  allowed_ips?: string[];
  rate_limit_per_minute?: number;
  full_api_access?: boolean;
};

export type UpdateAppKeyRolesRequest = {
  roles: string[];
};
