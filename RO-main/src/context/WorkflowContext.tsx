import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Requisition,
  UserProfile,
  Project,
  PushNotification,
  RequisitionCategory,
  UrgencyLevel,
  RequisitionItem,
  AuditLogEntry,
  StageBottleneckMetric,
  MasterCatalogItem,
  MasterItemUom
} from '../types';
import {
  INITIAL_USERS,
  INITIAL_PROJECTS,
  INITIAL_REQUISITIONS,
  INITIAL_NOTIFICATIONS,
  INITIAL_STAGE_METRICS,
  INITIAL_MASTER_ITEMS
} from '../data/mockDatabase';

interface NewRequisitionInput {
  title?: string;
  category: RequisitionCategory;
  projectId: string;
  urgency?: UrgencyLevel;
  requiredByDate?: string;
  costCenter?: string;
  deliveryLocation?: string;
  purpose?: string;
  items: Array<{
    masterItemId?: string;
    code: string;
    name: string;
    category: RequisitionCategory;
    specifications: Record<string, string>;
    quantityRequested: number;
    unitOfMeasure: string;
    estimatedUnitPrice?: number;
  }>;
}

export interface MasterItemInput {
  code: string;
  name: string;
  category: RequisitionCategory;
  description: string;
  baseUom: string;
  allowedUoms: MasterItemUom[];
  defaultSpecifications: Record<string, string>;
  isActive: boolean;
}

export type ActiveTabType =
  | 'DASHBOARD'
  | 'REQUISITIONS'
  | 'MASTER_DATA'
  | 'BOTTLENECKS'
  | 'AUDIT_LOGS'
  | 'REPORTS';

interface WorkflowContextType {
  currentUser: UserProfile;
  allUsers: UserProfile[];
  projects: Project[];
  requisitions: Requisition[];
  masterItems: MasterCatalogItem[];
  notifications: PushNotification[];
  stageMetrics: StageBottleneckMetric[];
  activeTab: ActiveTabType;
  selectedRequisition: Requisition | null;
  isCreateModalOpen: boolean;
  isDetailModalOpen: boolean;
  notificationDrawerOpen: boolean;
  pushToast: PushNotification | null;
  soundEnabled: boolean;
  
  // Actions
  switchUser: (userId: string) => void;
  setActiveTab: (tab: ActiveTabType) => void;
  openCreateModal: () => void;
  closeCreateModal: () => void;
  openDetailModal: (requisition: Requisition) => void;
  closeDetailModal: () => void;
  toggleNotificationDrawer: () => void;
  toggleSound: () => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  dismissToast: () => void;
  
  // Workflow state machine
  createRequisition: (input: NewRequisitionInput) => Requisition;
  updateQuantitiesByPM: (
    reqId: string,
    itemQuantities: Array<{ itemId: string; quantityRequested: number }>,
    reason?: string
  ) => void;
  approveByPM: (
    reqId: string,
    comments: string,
    budgetVerified: boolean,
    itemQuantities?: Array<{ itemId: string; quantityRequested: number }>
  ) => void;
  rejectByPM: (reqId: string, comments: string) => void;
  approveByCommercial: (reqId: string, comments: string, paymentTerms: string) => void;
  fulfillByStore: (
    reqId: string,
    itemStatuses: Array<{ itemId: string; status: 'IN_STOCK' | 'OUT_OF_STOCK'; leadTimeDays?: number }>,
    notes: string,
    dispatchRef?: string
  ) => void;
  resolveReorderProcurement: (reqId: string, supplierNote: string) => void;
  createMasterItem: (input: MasterItemInput) => MasterCatalogItem;
  updateMasterItem: (id: string, input: MasterItemInput) => void;
  deleteMasterItem: (id: string) => void;
  resetToSeedData: () => void;
}

const WorkflowContext = createContext<WorkflowContextType | undefined>(undefined);

const STORAGE_KEYS = {
  REQUISITIONS: 'flowprocure_requisitions_v1',
  MASTER_ITEMS: 'flowprocure_master_items_v1',
  CURRENT_USER_ID: 'flowprocure_current_user_v1',
  NOTIFICATIONS: 'flowprocure_notifications_v1',
  SOUND: 'flowprocure_sound_v1'
};

export const WorkflowProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<UserProfile>(() => {
    const savedUserId = localStorage.getItem(STORAGE_KEYS.CURRENT_USER_ID);
    const found = INITIAL_USERS.find((u) => u.id === savedUserId);
    return found || INITIAL_USERS[1]; // Default to Marcus Vance (PM) for immediate approval interaction
  });

  const [requisitions, setRequisitions] = useState<Requisition[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.REQUISITIONS);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse cached requisitions', e);
      }
    }
    return INITIAL_REQUISITIONS;
  });

  const [masterItems, setMasterItems] = useState<MasterCatalogItem[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.MASTER_ITEMS);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse cached master items', e);
      }
    }
    return INITIAL_MASTER_ITEMS;
  });

  const [notifications, setNotifications] = useState<PushNotification[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse cached notifications', e);
      }
    }
    return INITIAL_NOTIFICATIONS;
  });

  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    return localStorage.getItem(STORAGE_KEYS.SOUND) !== 'false';
  });

  const [activeTab, setActiveTab] = useState<ActiveTabType>('DASHBOARD');
  const [selectedRequisition, setSelectedRequisition] = useState<Requisition | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [notificationDrawerOpen, setNotificationDrawerOpen] = useState(false);
  const [pushToast, setPushToast] = useState<PushNotification | null>(null);

  // Sync state to local storage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.REQUISITIONS, JSON.stringify(requisitions));
  }, [requisitions]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.MASTER_ITEMS, JSON.stringify(masterItems));
  }, [masterItems]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER_ID, currentUser.id);
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SOUND, String(soundEnabled));
  }, [soundEnabled]);

  // Keep selectedRequisition updated if requisitions change
  useEffect(() => {
    if (selectedRequisition) {
      const updated = requisitions.find((r) => r.id === selectedRequisition.id);
      if (updated) {
        setSelectedRequisition(updated);
      }
    }
  }, [requisitions]);

  // Audio chirp feedback using Web Audio API (safe, self-contained, no external mp3 files needed)
  const playChirp = (type: 'notification' | 'alert' | 'success') => {
    if (!soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      const now = ctx.currentTime;
      if (type === 'alert') {
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.15);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
        osc.start(now);
        osc.stop(now + 0.3);
      } else if (type === 'success') {
        osc.frequency.setValueAtTime(523.25, now); // C5
        osc.frequency.setValueAtTime(659.25, now + 0.08); // E5
        osc.frequency.setValueAtTime(783.99, now + 0.16); // G5
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);
        osc.start(now);
        osc.stop(now + 0.35);
      } else {
        osc.frequency.setValueAtTime(587.33, now); // D5
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.12);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.22);
        osc.start(now);
        osc.stop(now + 0.22);
      }
    } catch {
      // AudioContext unavailable or blocked by autoplay policy
    }
  };

  const dispatchPushNotification = (notif: Omit<PushNotification, 'id' | 'timestamp' | 'read'>) => {
    const newNotif: PushNotification = {
      ...notif,
      id: `NOTIF-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: 'Just now',
      read: false
    };

    setNotifications((prev) => [newNotif, ...prev]);
    setPushToast(newNotif);

    if (newNotif.type === 'OOS_ALERT' || newNotif.type === 'REORDER_TRIGGER') {
      playChirp('alert');
    } else if (newNotif.type === 'APPROVAL' || newNotif.type === 'DISPATCH') {
      playChirp('success');
    } else {
      playChirp('notification');
    }

    // Auto-dismiss toast after 6 seconds
    setTimeout(() => {
      setPushToast((current) => (current?.id === newNotif.id ? null : current));
    }, 6000);
  };

  const canUserAccessRequisition = (user: UserProfile, req: Requisition): boolean => {
    if (user.role === 'PROJECT_MANAGER') {
      return (
        req.projectManagerId === user.id ||
        Boolean(user.assignedProjectIds?.includes(req.projectId))
      );
    }
    return true;
  };

  const visibleProjects: Project[] =
    currentUser.role === 'PROJECT_MANAGER'
      ? INITIAL_PROJECTS.filter(
          (p) =>
            p.projectManagerId === currentUser.id ||
            Boolean(currentUser.assignedProjectIds?.includes(p.id))
        )
      : INITIAL_PROJECTS;

  const visibleRequisitions: Requisition[] = requisitions.filter((r) =>
    canUserAccessRequisition(currentUser, r)
  );

  const visibleNotifications: PushNotification[] =
    currentUser.role === 'PROJECT_MANAGER'
      ? notifications.filter((n) => {
          if (n.requisitionId === 'SYSTEM') return true;
          const targetReq = requisitions.find((r) => r.id === n.requisitionId);
          return targetReq ? canUserAccessRequisition(currentUser, targetReq) : false;
        })
      : notifications;

  const switchUser = (userId: string) => {
    const user = INITIAL_USERS.find((u) => u.id === userId);
    if (user) {
      setCurrentUser(user);
      if (selectedRequisition && !canUserAccessRequisition(user, selectedRequisition)) {
        setIsDetailModalOpen(false);
        setSelectedRequisition(null);
      }
    }
  };

  const openCreateModal = () => setIsCreateModalOpen(true);
  const closeCreateModal = () => setIsCreateModalOpen(false);

  const openDetailModal = (requisition: Requisition) => {
    if (!canUserAccessRequisition(currentUser, requisition)) return;
    setSelectedRequisition(requisition);
    setIsDetailModalOpen(true);
  };
  const closeDetailModal = () => {
    setIsDetailModalOpen(false);
    setSelectedRequisition(null);
  };

  const toggleNotificationDrawer = () => setNotificationDrawerOpen((prev) => !prev);
  const toggleSound = () => setSoundEnabled((prev) => !prev);

  const markNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const dismissToast = () => setPushToast(null);

  // Compute live stage metrics scoped to visible requisitions
  const stageMetrics: StageBottleneckMetric[] = INITIAL_STAGE_METRICS.map((metric) => {
    const matchingReqs = visibleRequisitions.filter((r) => r.stage === metric.stage);
    const count = matchingReqs.length;
    const bottlenecks = matchingReqs.filter((r) => r.currentStageDurationHours > metric.slaLimitHours).length;
    const longest = matchingReqs.reduce((max, r) => Math.max(max, r.currentStageDurationHours), 0);
    return {
      ...metric,
      currentActiveCount: count,
      bottleneckCount: bottlenecks,
      longestWaitHours: longest
    };
  });

  // Action: Create Requisition
  const createRequisition = (input: NewRequisitionInput): Requisition => {
    const project = INITIAL_PROJECTS.find((p) => p.id === input.projectId) || INITIAL_PROJECTS[0];
    const newId = `REQ-2026-0${requisitions.length + 86}`;
    const trackingNum = `TRK-${Math.floor(10000 + Math.random() * 89999)}`;
    const nowIso = new Date().toISOString();

    const items: RequisitionItem[] = input.items.map((item, idx) => {
      const unitPrice = item.estimatedUnitPrice ?? 0;
      return {
        id: `ITEM-${Date.now()}-${idx + 1}`,
        masterItemId: item.masterItemId,
        code: item.code.trim() || `GEN-${idx + 1}`,
        name: item.name,
        category: item.category,
        specifications: item.specifications,
        quantityRequested: item.quantityRequested,
        unitOfMeasure: item.unitOfMeasure,
        estimatedUnitPrice: unitPrice,
        totalEstimatedPrice: item.quantityRequested * unitPrice,
        storeFulfillmentStatus: 'PENDING'
      };
    });

    const generatedTitle =
      input.title?.trim() ||
      (items.length === 1
        ? `${items[0].name} (${items[0].quantityRequested} ${items[0].unitOfMeasure})`
        : `${items[0].name} + ${items.length - 1} more item${items.length - 1 > 1 ? 's' : ''}`);

    const subtotal = items.reduce((sum, item) => sum + item.totalEstimatedPrice, 0);
    const estimatedTax = subtotal * 0.08;
    const totalAmount = subtotal + estimatedTax;

    const initialAudit: AuditLogEntry = {
      id: `AUD-${Date.now()}-01`,
      timestamp: nowIso,
      actorName: currentUser.name,
      actorRole: currentUser.role,
      action: 'SUBMITTED',
      stageFrom: 'DRAFT',
      stageTo: 'PENDING_PM_APPROVAL',
      comment: `Requisition created and submitted for project "${project.name}".`
    };

    const newReq: Requisition = {
      id: newId,
      trackingNumber: trackingNum,
      title: generatedTitle,
      category: input.category,
      projectId: project.id,
      projectName: project.name,
      projectManagerId: project.projectManagerId,
      projectManagerName: project.projectManagerName,
      requesterId: currentUser.id,
      requesterName: currentUser.name,
      requesterDepartment: currentUser.department,
      urgency: input.urgency || 'STANDARD',
      stage: 'PENDING_PM_APPROVAL',
      createdAt: nowIso,
      updatedAt: nowIso,
      requiredByDate: input.requiredByDate || new Date().toISOString().split('T')[0],
      costCenter: input.costCenter || project.code,
      deliveryLocation: input.deliveryLocation || project.location,
      purpose: input.purpose || '',
      items,
      subtotal,
      estimatedTax,
      totalAmount,
      currency: 'USD',
      auditTrail: [initialAudit],
      currentStageDurationHours: 0.1,
      isBottleneck: false
    };

    setRequisitions((prev) => [newReq, ...prev]);

    // Dispatch automated notification to Project Manager
    dispatchPushNotification({
      title: `Action Required: New Requisition ${newReq.id}`,
      message: `${currentUser.name} submitted "${newReq.title}" (${items.length} line item${items.length > 1 ? 's' : ''}) for ${project.name}. Awaiting Project Manager review.`,
      requisitionId: newReq.id,
      targetRoles: ['PROJECT_MANAGER'],
      type: 'ACTION_REQUIRED'
    });

    closeCreateModal();
    return newReq;
  };

  // Action: Project Manager Modifies Quantities
  const updateQuantitiesByPM = (
    reqId: string,
    itemQuantities: Array<{ itemId: string; quantityRequested: number }>,
    reason?: string
  ) => {
    const targetReq = requisitions.find((r) => r.id === reqId);
    if (!targetReq || !canUserAccessRequisition(currentUser, targetReq)) return;

    const nowIso = new Date().toISOString();
    const changedDescriptions: string[] = [];

    targetReq.items.forEach((item) => {
      const match = itemQuantities.find((q) => q.itemId === item.id);
      if (!match) return;
      const nextQty = Math.max(1, Math.floor(match.quantityRequested) || 1);
      if (nextQty !== item.quantityRequested) {
        changedDescriptions.push(`${item.code}: ${item.quantityRequested} → ${nextQty} ${item.unitOfMeasure}`);
      }
    });

    if (changedDescriptions.length === 0) return;

    setRequisitions((prev) =>
      prev.map((req) => {
        if (req.id !== reqId) return req;

        const updatedItems = req.items.map((item) => {
          const match = itemQuantities.find((q) => q.itemId === item.id);
          if (!match) return item;
          const nextQty = Math.max(1, Math.floor(match.quantityRequested) || 1);
          if (nextQty === item.quantityRequested) return item;

          return {
            ...item,
            originalQuantityRequested: item.originalQuantityRequested ?? item.quantityRequested,
            quantityRequested: nextQty,
            totalEstimatedPrice: nextQty * item.estimatedUnitPrice
          };
        });

        const subtotal = updatedItems.reduce((sum, i) => sum + i.totalEstimatedPrice, 0);
        const estimatedTax = subtotal * 0.08;
        const totalAmount = subtotal + estimatedTax;

        const auditEntry: AuditLogEntry = {
          id: `AUD-${Date.now()}-QTY`,
          timestamp: nowIso,
          actorName: currentUser.name,
          actorRole: currentUser.role,
          action: 'PM_QUANTITY_MODIFIED',
          stageFrom: req.stage,
          stageTo: req.stage,
          comment: `PM adjusted quantities (${changedDescriptions.join('; ')}).${reason ? ` Note: ${reason}` : ''}`
        };

        return {
          ...req,
          updatedAt: nowIso,
          items: updatedItems,
          subtotal,
          estimatedTax,
          totalAmount,
          auditTrail: [...req.auditTrail, auditEntry]
        };
      })
    );

    dispatchPushNotification({
      title: `Quantities Adjusted by PM: ${reqId}`,
      message: `${currentUser.name} modified item quantities on ${reqId}: ${changedDescriptions.join(', ')}.`,
      requisitionId: reqId,
      targetRoles: ['REQUESTER', 'AUDITOR_ADMIN'],
      type: 'INFO'
    });
  };

  // Action: Project Manager Approval (with optional inline quantity adjustments)
  const approveByPM = (
    reqId: string,
    comments: string,
    budgetVerified: boolean,
    itemQuantities?: Array<{ itemId: string; quantityRequested: number }>
  ) => {
    const targetReq = requisitions.find((r) => r.id === reqId);
    if (!targetReq || !canUserAccessRequisition(currentUser, targetReq)) return;

    const nowIso = new Date().toISOString();
    const adjustedList: string[] = [];

    targetReq.items.forEach((item) => {
      const match = itemQuantities?.find((q) => q.itemId === item.id);
      if (!match) return;
      const nextQty = Math.max(1, Math.floor(match.quantityRequested) || 1);
      if (nextQty !== item.quantityRequested) {
        adjustedList.push(`${item.code}: ${item.quantityRequested} → ${nextQty} ${item.unitOfMeasure}`);
      }
    });

    setRequisitions((prev) =>
      prev.map((req) => {
        if (req.id !== reqId) return req;

        const updatedItems = req.items.map((item) => {
          const match = itemQuantities?.find((q) => q.itemId === item.id);
          if (!match) return item;
          const nextQty = Math.max(1, Math.floor(match.quantityRequested) || 1);
          if (nextQty === item.quantityRequested) return item;

          return {
            ...item,
            originalQuantityRequested: item.originalQuantityRequested ?? item.quantityRequested,
            quantityRequested: nextQty,
            totalEstimatedPrice: nextQty * item.estimatedUnitPrice
          };
        });

        const subtotal = updatedItems.reduce((sum, i) => sum + i.totalEstimatedPrice, 0);
        const estimatedTax = subtotal * 0.08;
        const totalAmount = subtotal + estimatedTax;

        const newAuditEntries: AuditLogEntry[] = [];
        if (adjustedList.length > 0) {
          newAuditEntries.push({
            id: `AUD-${Date.now()}-QTY`,
            timestamp: nowIso,
            actorName: currentUser.name,
            actorRole: currentUser.role,
            action: 'PM_QUANTITY_MODIFIED',
            stageFrom: 'PENDING_PM_APPROVAL',
            stageTo: 'PENDING_PM_APPROVAL',
            comment: `PM modified requested quantities prior to approval: ${adjustedList.join('; ')}.`
          });
        }

        newAuditEntries.push({
          id: `AUD-${Date.now() + 1}`,
          timestamp: nowIso,
          actorName: currentUser.name,
          actorRole: currentUser.role,
          action: 'PM_APPROVED',
          stageFrom: 'PENDING_PM_APPROVAL',
          stageTo: 'PENDING_COMMERCIAL',
          comment:
            comments ||
            (adjustedList.length > 0
              ? `Approved by Project Manager with quantity adjustments (${adjustedList.join('; ')}).`
              : 'Technical and project scope approved by Project Manager.')
        });

        return {
          ...req,
          stage: 'PENDING_COMMERCIAL',
          updatedAt: nowIso,
          currentStageDurationHours: 0.1,
          isBottleneck: false,
          items: updatedItems,
          subtotal,
          estimatedTax,
          totalAmount,
          pmApproval: {
            approvedBy: currentUser.name,
            approvedAt: nowIso,
            comments: comments || 'Approved based on project schedule and specification compliance.',
            budgetVerified
          },
          auditTrail: [...req.auditTrail, ...newAuditEntries]
        };
      })
    );

    dispatchPushNotification({
      title: `PM Approved: ${reqId} Forwarded to Commercial`,
      message:
        adjustedList.length > 0
          ? `Project Manager ${currentUser.name} adjusted quantities (${adjustedList.join(', ')}) and approved ${reqId}.`
          : `Project Manager ${currentUser.name} verified and approved requisition ${reqId}. Commercial PO Board review required.`,
      requisitionId: reqId,
      targetRoles: ['COMMERCIAL_MANAGER', 'REQUESTER'],
      type: 'APPROVAL'
    });
  };

  // Action: PM Rejection
  const rejectByPM = (reqId: string, comments: string) => {
    const nowIso = new Date().toISOString();
    setRequisitions((prev) =>
      prev.map((req) => {
        if (req.id !== reqId) return req;

        const auditEntry: AuditLogEntry = {
          id: `AUD-${Date.now()}`,
          timestamp: nowIso,
          actorName: currentUser.name,
          actorRole: currentUser.role,
          action: 'REJECTED_BY_PM',
          stageFrom: req.stage,
          stageTo: 'REJECTED',
          comment: comments || 'Requisition rejected by Project Manager.'
        };

        return {
          ...req,
          stage: 'REJECTED',
          updatedAt: nowIso,
          auditTrail: [...req.auditTrail, auditEntry]
        };
      })
    );

    dispatchPushNotification({
      title: `Requisition Rejected: ${reqId}`,
      message: `Project Manager ${currentUser.name} returned requisition ${reqId} with feedback: "${comments}"`,
      requisitionId: reqId,
      targetRoles: ['REQUESTER'],
      type: 'INFO'
    });
  };

  // Action: Commercial Approval & PO Release
  const approveByCommercial = (reqId: string, comments: string, paymentTerms: string) => {
    const nowIso = new Date().toISOString();
    const poNumber = `PO-2026-${Math.floor(4100 + Math.random() * 4900)}`;

    setRequisitions((prev) =>
      prev.map((req) => {
        if (req.id !== reqId) return req;

        const auditEntry: AuditLogEntry = {
          id: `AUD-${Date.now()}`,
          timestamp: nowIso,
          actorName: currentUser.name,
          actorRole: currentUser.role,
          action: 'COMMERCIAL_APPROVED',
          stageFrom: 'PENDING_COMMERCIAL',
          stageTo: 'PENDING_STORE_FULFILLMENT',
          comment: `Commercial authorization granted. Official PO ${poNumber} issued under terms "${paymentTerms}". Forwarded to Store Manager.`
        };

        return {
          ...req,
          poNumber,
          stage: 'PENDING_STORE_FULFILLMENT',
          updatedAt: nowIso,
          currentStageDurationHours: 0.1,
          isBottleneck: false,
          commercialApproval: {
            approvedBy: currentUser.name,
            approvedAt: nowIso,
            comments: comments || 'Approved for procurement and warehouse issue.',
            paymentTerms: paymentTerms || 'Net 30 Days EOM',
            poGenerated: true,
            poNumber
          },
          auditTrail: [...req.auditTrail, auditEntry]
        };
      })
    );

    dispatchPushNotification({
      title: `PO Authorized: ${poNumber} Sent to Store Manager`,
      message: `Commercial Director ${currentUser.name} authorized ${reqId} (${poNumber}). Store Manager can now verify stock or execute issue.`,
      requisitionId: reqId,
      targetRoles: ['STORE_MANAGER', 'REQUESTER'],
      type: 'APPROVAL'
    });
  };

  // Action: Store Manager Fulfillment or Out-of-Stock Reorder Trigger
  const fulfillByStore = (
    reqId: string,
    itemStatuses: Array<{ itemId: string; status: 'IN_STOCK' | 'OUT_OF_STOCK'; leadTimeDays?: number }>,
    notes: string,
    dispatchRef?: string
  ) => {
    const nowIso = new Date().toISOString();
    let hasOutOfStock = false;
    let oosCount = 0;
    let issuedCount = 0;

    setRequisitions((prev) =>
      prev.map((req) => {
        if (req.id !== reqId) return req;

        const updatedItems = req.items.map((item) => {
          const match = itemStatuses.find((s) => s.itemId === item.id);
          if (!match) return item;

          if (match.status === 'OUT_OF_STOCK') {
            hasOutOfStock = true;
            oosCount += 1;
            return {
              ...item,
              storeFulfillmentStatus: 'OUT_OF_STOCK' as const,
              reorderTriggered: true,
              reorderPoId: `AUTO-REORDER-${Math.floor(5000 + Math.random() * 4999)}`,
              supplierLeadTimeDays: match.leadTimeDays || 7
            };
          } else {
            issuedCount += 1;
            return {
              ...item,
              storeFulfillmentStatus: 'ISSUED' as const,
              quantityIssued: item.quantityRequested
            };
          }
        });

        const targetStage = hasOutOfStock ? 'REORDER_IN_PROCUREMENT' : 'ISSUED_FULFILLED';
        const autoReorderId = hasOutOfStock ? `AUTO-REORDER-${Math.floor(7000 + Math.random() * 2999)}` : undefined;

        const auditEntry: AuditLogEntry = {
          id: `AUD-${Date.now()}`,
          timestamp: nowIso,
          actorName: currentUser.name,
          actorRole: currentUser.role,
          action: hasOutOfStock ? 'STORE_OOS_TRIGGER' : 'ITEMS_ISSUED',
          stageFrom: 'PENDING_STORE_FULFILLMENT',
          stageTo: targetStage,
          comment: hasOutOfStock
            ? `Store Manager marked ${oosCount} item(s) OUT OF STOCK. Automated Reorder PO ${autoReorderId} triggered to Strategic Procurement!`
            : `All items verified in warehouse inventory and successfully issued under dispatch reference ${dispatchRef || 'DISP-WH-9912'}.`
        };

        const updatedReq: Requisition = {
          ...req,
          stage: targetStage,
          updatedAt: nowIso,
          currentStageDurationHours: 0.1,
          isBottleneck: hasOutOfStock,
          bottleneckReason: hasOutOfStock
            ? `Stockout detected in central store. Automatic reorder request generated for ${oosCount} item(s).`
            : undefined,
          items: updatedItems,
          storeFulfillment: {
            inspectedBy: currentUser.name,
            inspectedAt: nowIso,
            issuedItemsCount: issuedCount,
            outOfStockCount: oosCount,
            notes: notes || (hasOutOfStock ? 'Stock deficit detected. Procurement notified.' : 'Items checked and released.'),
            dispatchRef: dispatchRef || (hasOutOfStock ? undefined : 'DISP-WH-9912')
          },
          autoReorderNotice: hasOutOfStock
            ? {
                reorderId: autoReorderId!,
                triggeredAt: nowIso,
                itemsCount: oosCount,
                assignedBuyer: 'Aisha Patel',
                status: 'PO_DISPATCHED_TO_VENDOR'
              }
            : undefined,
          auditTrail: [...req.auditTrail, auditEntry]
        };

        return updatedReq;
      })
    );

    if (hasOutOfStock) {
      dispatchPushNotification({
        title: `🚨 AUTOMATIC REORDER TRIGGERED: ${reqId}`,
        message: `Store Manager ${currentUser.name} reported ${oosCount} OUT-OF-STOCK item(s). Automated Reorder PO dispatched to Procurement Specialist Aisha Patel!`,
        requisitionId: reqId,
        targetRoles: ['PROCUREMENT_LEAD', 'COMMERCIAL_MANAGER', 'AUDITOR_ADMIN'],
        type: 'REORDER_TRIGGER'
      });
    } else {
      dispatchPushNotification({
        title: `📦 Order Fulfilled & Dispatched: ${reqId}`,
        message: `Store Manager ${currentUser.name} issued all items for ${reqId}. Delivery dispatched to project site.`,
        requisitionId: reqId,
        targetRoles: ['REQUESTER', 'PROJECT_MANAGER'],
        type: 'DISPATCH'
      });
    }
  };

  // Action: Procurement Lead resolves reorder
  const resolveReorderProcurement = (reqId: string, supplierNote: string) => {
    const nowIso = new Date().toISOString();
    setRequisitions((prev) =>
      prev.map((req) => {
        if (req.id !== reqId) return req;

        const updatedItems = req.items.map((item) => ({
          ...item,
          storeFulfillmentStatus: 'ISSUED' as const,
          quantityIssued: item.quantityRequested
        }));

        const auditEntry: AuditLogEntry = {
          id: `AUD-${Date.now()}`,
          timestamp: nowIso,
          actorName: currentUser.name,
          actorRole: currentUser.role,
          action: 'REORDER_RESTOCKED_ISSUED',
          stageFrom: 'REORDER_IN_PROCUREMENT',
          stageTo: 'ISSUED_FULFILLED',
          comment: `Procurement expedited supplier emergency delivery. ${supplierNote || 'Items restocked in store and dispatched to site.'}`
        };

        return {
          ...req,
          stage: 'ISSUED_FULFILLED',
          updatedAt: nowIso,
          currentStageDurationHours: 0,
          isBottleneck: false,
          bottleneckReason: undefined,
          items: updatedItems,
          autoReorderNotice: req.autoReorderNotice
            ? { ...req.autoReorderNotice, status: 'RESTOCKED' }
            : undefined,
          auditTrail: [...req.auditTrail, auditEntry]
        };
      })
    );

    dispatchPushNotification({
      title: `✅ Auto-Reorder Resolved & Fulfilled: ${reqId}`,
      message: `Procurement Lead ${currentUser.name} completed supplier replenishment. All backordered items dispatched to site.`,
      requisitionId: reqId,
      targetRoles: ['REQUESTER', 'PROJECT_MANAGER', 'STORE_MANAGER'],
      type: 'APPROVAL'
    });
  };

  // Master Data CRUD Actions
  const createMasterItem = (input: MasterItemInput): MasterCatalogItem => {
    const nowIso = new Date().toISOString();
    const newItem: MasterCatalogItem = {
      id: `MST-${input.category.slice(0, 3)}-${Date.now()}`,
      code: input.code.trim().toUpperCase(),
      name: input.name.trim(),
      category: input.category,
      description: input.description.trim(),
      baseUom: input.baseUom.trim(),
      allowedUoms: input.allowedUoms,
      defaultSpecifications: input.defaultSpecifications,
      isActive: input.isActive,
      createdAt: nowIso,
      updatedAt: nowIso
    };
    setMasterItems((prev) => [newItem, ...prev]);
    dispatchPushNotification({
      title: `Master Catalog Updated: ${newItem.code}`,
      message: `${currentUser.name} added "${newItem.name}" with ${newItem.allowedUoms.length} UOM configuration(s).`,
      requisitionId: 'SYSTEM',
      targetRoles: ['REQUESTER', 'PROJECT_MANAGER', 'PROCUREMENT_LEAD', 'STORE_MANAGER'],
      type: 'INFO'
    });
    return newItem;
  };

  const updateMasterItem = (id: string, input: MasterItemInput) => {
    const nowIso = new Date().toISOString();
    setMasterItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              code: input.code.trim().toUpperCase(),
              name: input.name.trim(),
              category: input.category,
              description: input.description.trim(),
              baseUom: input.baseUom.trim(),
              allowedUoms: input.allowedUoms,
              defaultSpecifications: input.defaultSpecifications,
              isActive: input.isActive,
              updatedAt: nowIso
            }
          : item
      )
    );
    dispatchPushNotification({
      title: `Master Item Updated: ${input.code.trim().toUpperCase()}`,
      message: `${currentUser.name} updated specifications and UOM configuration for "${input.name.trim()}".`,
      requisitionId: 'SYSTEM',
      targetRoles: ['PROCUREMENT_LEAD', 'STORE_MANAGER'],
      type: 'INFO'
    });
  };

  const deleteMasterItem = (id: string) => {
    const target = masterItems.find((item) => item.id === id);
    setMasterItems((prev) => prev.filter((item) => item.id !== id));
    if (target) {
      dispatchPushNotification({
        title: `Master Item Removed: ${target.code}`,
        message: `${currentUser.name} removed "${target.name}" from the Master Catalog.`,
        requisitionId: 'SYSTEM',
        targetRoles: ['AUDITOR_ADMIN'],
        type: 'INFO'
      });
    }
  };

  const resetToSeedData = () => {
    setRequisitions(INITIAL_REQUISITIONS);
    setMasterItems(INITIAL_MASTER_ITEMS);
    setNotifications(INITIAL_NOTIFICATIONS);
    setCurrentUser(INITIAL_USERS[1]);
    localStorage.removeItem(STORAGE_KEYS.REQUISITIONS);
    localStorage.removeItem(STORAGE_KEYS.MASTER_ITEMS);
    localStorage.removeItem(STORAGE_KEYS.NOTIFICATIONS);
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER_ID);
    dispatchPushNotification({
      title: 'Demo Environment Reset',
      message: 'Requisitions, master catalog items, audit logs, and notifications have been restored.',
      requisitionId: 'SYSTEM',
      targetRoles: ['AUDITOR_ADMIN'],
      type: 'INFO'
    });
  };

  return (
    <WorkflowContext.Provider
      value={{
        currentUser,
        allUsers: INITIAL_USERS,
        projects: visibleProjects,
        requisitions: visibleRequisitions,
        masterItems,
        notifications: visibleNotifications,
        stageMetrics,
        activeTab,
        selectedRequisition,
        isCreateModalOpen,
        isDetailModalOpen,
        notificationDrawerOpen,
        pushToast,
        soundEnabled,
        switchUser,
        setActiveTab,
        openCreateModal,
        closeCreateModal,
        openDetailModal,
        closeDetailModal,
        toggleNotificationDrawer,
        toggleSound,
        markNotificationRead,
        markAllNotificationsRead,
        dismissToast,
        createRequisition,
        updateQuantitiesByPM,
        approveByPM,
        rejectByPM,
        approveByCommercial,
        fulfillByStore,
        resolveReorderProcurement,
        createMasterItem,
        updateMasterItem,
        deleteMasterItem,
        resetToSeedData
      }}
    >
      {children}
    </WorkflowContext.Provider>
  );
};

export const useWorkflow = () => {
  const context = useContext(WorkflowContext);
  if (!context) {
    throw new Error('useWorkflow must be used within a WorkflowProvider');
  }
  return context;
};
