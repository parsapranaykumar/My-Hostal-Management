import type { Request } from 'express';
import type { Types } from 'mongoose';

export interface AuthenticatedOwner {
  id: string;
  name: string;
  email: string;
  role: 'OWNER';
  businessId: string;
  assignedBranchId: string | null;
  permissions: string[];
}

export interface AuthenticatedRequest extends Request {
  owner?: AuthenticatedOwner;
  csrfToken?: string;
}

export interface SessionIdentity {
  userId: Types.ObjectId;
  owner: AuthenticatedOwner;
  csrfToken: string;
}
