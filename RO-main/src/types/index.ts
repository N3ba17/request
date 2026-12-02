export type RequisitionCategory = 'MATERIAL' | 'SERVICE' | 'MACHINE';

export type RequisitionStage =
  | 'DRAFT'
  | 'PENDING_PM_APPROVAL'
  | 'PENDING_COMMERCIAL'
  | 'PENDING_STORE_FULFILLMENT'
  | 'REORDER_IN_PROCUREMENT'
  | 'ISSUED_FULFILLED'
  | 'REJECTED';

export type UrgencyLevel = 'STANDARD' | 'URGENT' | 'EMERGENCY_CRITICAL';

export type UserRole =
  | 'REQUESTER'
  | 'PROJECT_MANAGER'
  | 'COMMERCIAL_MANAGER'
  | 'STORE_MANAGER'
  | 'PROCUREMENT_LEAD'
  | 'AUDITOR_ADMIN';

export interface UserProfile {
  id: string;
  name: string;
  role: UserRole;
  title: string;
  department: string;
  assignedProjectIds?: string[];
  avatarColor: string;
}

export interface Project {
  id: string;
  code: string;
  name: string;
  client: string;
  budgetAllocated: number;
  budgetSpent: number;
  projectManagerId: string;
  projectManagerName: string;
  location: string;
}

export interface DynamicItemSpec {
  label: string;
  value: string;
}

export interface MasterItemUom {
  id: string;
  uom: string;
  conversionFactorToBase: number;
  unitPrice?: number;
  isDefault: boolean;
}

export interface MasterCatalogItem {
  id: string;
  code: string;
  name: string;
  category: RequisitionCategory;
  description: string;
  baseUom: string;
  allowedUoms: MasterItemUom[];
  defaultSpecifications: Record<string, string>;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface RequisitionItem {
  id: string;
  masterItemId?: string;
  code: string;
  name: string;
  category: RequisitionCategory;
  specifications: Record<string, string>;
  quantityRequested: number;
  originalQuantityRequested?: number;
  quantityIssued?: number;
  unitOfMeasure: string;
  estimatedUnitPrice: number;
  totalEstimatedPrice: number;
  storeFulfillmentStatus: 'PENDING' | 'IN_STOCK' | 'OUT_OF_STOCK' | 'ISSUED';
  reorderTriggered?: boolean;
  reorderPoId?: string;
  supplierLeadTimeDays?: number;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  stageFrom: RequisitionStage;
  stageTo: RequisitionStage;
  comment?: string;
  details?: string;
}

export interface Requisition {
  id: string;
  trackingNumber: string;
  poNumber?: string;
  title: string;
  category: RequisitionCategory;
  projectId: string;
  projectName: string;
  projectManagerId: string;
  projectManagerName: string;
  requesterId: string;
  requesterName: string;
  requesterDepartment: string;
  urgency: UrgencyLevel;
  stage: RequisitionStage;
  createdAt: string;
  updatedAt: string;
  requiredByDate: string;
  costCenter: string;
  deliveryLocation: string;
  purpose: string;
  items: RequisitionItem[];
  subtotal: number;
  estimatedTax: number;
  totalAmount: number;
  currency: string;
  pmApproval?: {
    approvedBy: string;
    approvedAt: string;
    comments: string;
    budgetVerified: boolean;
  };
  commercialApproval?: {
    approvedBy: string;
    approvedAt: string;
    comments: string;
    paymentTerms: string;
    poGenerated: boolean;
    poNumber: string;
  };
  storeFulfillment?: {
    inspectedBy: string;
    inspectedAt: string;
    issuedItemsCount: number;
    outOfStockCount: number;
    notes: string;
    dispatchRef?: string;
  };
  autoReorderNotice?: {
    reorderId: string;
    triggeredAt: string;
    itemsCount: number;
    assignedBuyer: string;
    status: 'PO_DISPATCHED_TO_VENDOR' | 'AWAITING_SUPPLIER_DELIVERY' | 'RESTOCKED';
  };
  auditTrail: AuditLogEntry[];
  currentStageDurationHours: number;
  isBottleneck: boolean;
  bottleneckReason?: string;
}

export interface PushNotification {
  id: string;
  timestamp: string;
  title: string;
  message: string;
  requisitionId: string;
  targetRoles: UserRole[];
  type: 'INFO' | 'ACTION_REQUIRED' | 'APPROVAL' | 'OOS_ALERT' | 'REORDER_TRIGGER' | 'DISPATCH';
  read: boolean;
}

export interface StageBottleneckMetric {
  stage: RequisitionStage;
  label: string;
  averageHours: number;
  slaLimitHours: number;
  currentActiveCount: number;
  bottleneckCount: number;
  longestWaitHours: number;
}
