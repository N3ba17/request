import React, { useState } from 'react';
import { useWorkflow } from '../context/WorkflowContext';
import { StageProgressBar } from './StageProgressBar';
import {
  X,
  Printer,
  FileCheck2,
  AlertTriangle,
  Package,
  Layers,
  History,
  ShieldCheck,
  Send,
  Building,
  User,
  Clock
} from 'lucide-react';

export const RequisitionDetailModal: React.FC = () => {
  const {
    isDetailModalOpen,
    closeDetailModal,
    selectedRequisition,
    currentUser,
    approveByPM,
    updateQuantitiesByPM,
    rejectByPM,
    approveByCommercial,
    fulfillByStore,
    resolveReorderProcurement
  } = useWorkflow();

  const [activeTab, setActiveTab] = useState<'DETAILS' | 'AUDIT_TRAIL' | 'PO_PRINT'>('DETAILS');

  // Form states for approval actions
  const [pmComment, setPmComment] = useState('');
  const [pmBudgetVerified, setPmBudgetVerified] = useState(true);
  const [pmItemQuantities, setPmItemQuantities] = useState<
    Array<{ itemId: string; quantityRequested: number }>
  >([]);

  const [commercialComment, setCommercialComment] = useState('');
  const [paymentTerms, setPaymentTerms] = useState('Net 30 Days EOM');

  // Store fulfillment per-item state
  const [storeNotes, setStoreNotes] = useState('');
  const [dispatchRef, setDispatchRef] = useState('DISP-WH-9941');
  const [itemStatuses, setItemStatuses] = useState<
    Array<{ itemId: string; status: 'IN_STOCK' | 'OUT_OF_STOCK'; leadTimeDays: number }>
  >([]);

  // Procurement reorder resolution note
  const [procurementResolutionNote, setProcurementResolutionNote] = useState('');

  // Sync item statuses and PM editable quantities when requisition opens or updates
  React.useEffect(() => {
    if (selectedRequisition) {
      setItemStatuses(
        selectedRequisition.items.map((item) => ({
          itemId: item.id,
          status: item.storeFulfillmentStatus === 'OUT_OF_STOCK' ? 'OUT_OF_STOCK' : 'IN_STOCK',
          leadTimeDays: item.supplierLeadTimeDays || 7
        }))
      );
      setPmItemQuantities(
        selectedRequisition.items.map((item) => ({
          itemId: item.id,
          quantityRequested: item.quantityRequested
        }))
      );
    }
  }, [selectedRequisition]);

  if (!isDetailModalOpen || !selectedRequisition) return null;

  const req = selectedRequisition;

  // Role authority checks
  const isAssignedPM =
    (currentUser.role === 'PROJECT_MANAGER' &&
      (currentUser.id === req.projectManagerId ||
        currentUser.assignedProjectIds?.includes(req.projectId))) ||
    currentUser.role === 'AUDITOR_ADMIN';

  const isCommercialAuthorized =
    currentUser.role === 'COMMERCIAL_MANAGER' || currentUser.role === 'AUDITOR_ADMIN';

  const isStoreAuthorized =
    currentUser.role === 'STORE_MANAGER' || currentUser.role === 'AUDITOR_ADMIN';

  const isProcurementAuthorized =
    currentUser.role === 'PROCUREMENT_LEAD' || currentUser.role === 'AUDITOR_ADMIN';

  const hasAnyOosSelected = itemStatuses.some((i) => i.status === 'OUT_OF_STOCK');

  const hasPmQuantityChanges = req.items.some((item) => {
    const edited = pmItemQuantities.find((q) => q.itemId === item.id);
    return edited !== undefined && edited.quantityRequested !== item.quantityRequested;
  });

  const handlePmQuantityChange = (itemId: string, qty: number) => {
    const safeQty = Number.isFinite(qty) ? Math.max(1, Math.floor(qty)) : 1;
    setPmItemQuantities((prev) =>
      prev.map((q) => (q.itemId === itemId ? { ...q, quantityRequested: safeQty } : q))
    );
  };

  const handleStoreStatusToggle = (itemId: string, status: 'IN_STOCK' | 'OUT_OF_STOCK') => {
    setItemStatuses((prev) =>
      prev.map((i) => (i.itemId === itemId ? { ...i, status } : i))
    );
  };

  const handleLeadTimeChange = (itemId: string, days: number) => {
    setItemStatuses((prev) =>
      prev.map((i) => (i.itemId === itemId ? { ...i, leadTimeDays: days } : i))
    );
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-5xl rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-150">
        {/* Modal Top Header */}
        <div className="px-6 py-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-slate-800 rounded-lg text-cyan-400 border border-slate-700/60">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-cyan-400">{req.id}</span>
                <span className="text-slate-500">·</span>
                <span className="text-xs text-slate-400 font-mono">Tracking: {req.trackingNumber}</span>
                {req.poNumber && (
                  <>
                    <span className="text-slate-500">·</span>
                    <span className="text-xs font-mono text-emerald-400 font-semibold">{req.poNumber}</span>
                  </>
                )}
              </div>
              <h1 className="text-base font-bold text-white tracking-tight mt-0.5 truncate max-w-2xl">
                {req.title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700/80 border border-slate-700 rounded-md transition-colors cursor-pointer"
              title="Print formal PO slip"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Slip</span>
            </button>
            <button
              onClick={closeDetailModal}
              className="p-1.5 text-slate-400 hover:text-white rounded-md hover:bg-slate-800 cursor-pointer"
              aria-label="Close dialog"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* View Tabs Bar */}
        <div className="px-6 bg-slate-900/90 border-b border-slate-800 flex items-center gap-6 text-xs shrink-0">
          <button
            onClick={() => setActiveTab('DETAILS')}
            className={`py-2.5 font-medium border-b-2 transition-colors cursor-pointer ${
              activeTab === 'DETAILS'
                ? 'border-cyan-400 text-cyan-400 font-semibold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Requisition & Approval Actions
          </button>
          <button
            onClick={() => setActiveTab('AUDIT_TRAIL')}
            className={`py-2.5 font-medium border-b-2 transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'AUDIT_TRAIL'
                ? 'border-cyan-400 text-cyan-400 font-semibold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>Compliance Audit Trail ({req.auditTrail.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('PO_PRINT')}
            className={`py-2.5 font-medium border-b-2 transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'PO_PRINT'
                ? 'border-cyan-400 text-cyan-400 font-semibold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileCheck2 className="w-3.5 h-3.5" />
            <span>Formal Purchase Order Document</span>
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activeTab === 'DETAILS' && (
            <>
              {/* Approval Stage Tracker Header */}
              <div className="p-4 bg-slate-800/40 rounded-xl border border-slate-700/60">
                <div className="flex items-center justify-between mb-3 text-xs">
                  <span className="font-semibold text-slate-200">
                    Approval & Fulfillment Pipeline
                  </span>
                  <span className="text-slate-400 font-mono">
                    Time in current stage: <span className="text-cyan-300 font-semibold">{req.currentStageDurationHours}h</span>
                  </span>
                </div>
                <StageProgressBar
                  stage={req.stage}
                  isBottleneck={req.isBottleneck}
                  bottleneckReason={req.bottleneckReason}
                />
              </div>

              {/* Meta Grid: Project, Requester, Delivery, Financials */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
                <div className="p-3 bg-slate-800/30 rounded-lg border border-slate-800">
                  <span className="text-slate-400 flex items-center gap-1 mb-1">
                    <Building className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Project & Lead PM</span>
                  </span>
                  <p className="font-semibold text-white truncate">{req.projectName}</p>
                  <p className="text-slate-400 mt-0.5">PM: {req.projectManagerName}</p>
                </div>

                <div className="p-3 bg-slate-800/30 rounded-lg border border-slate-800">
                  <span className="text-slate-400 flex items-center gap-1 mb-1">
                    <User className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Originating Requester</span>
                  </span>
                  <p className="font-semibold text-white truncate">{req.requesterName}</p>
                  <p className="text-slate-400 mt-0.5">{req.requesterDepartment}</p>
                </div>

                <div className="p-3 bg-slate-800/30 rounded-lg border border-slate-800">
                  <span className="text-slate-400 flex items-center gap-1 mb-1">
                    <Clock className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Schedule & Delivery</span>
                  </span>
                  <p className="font-semibold text-white">Need By: {req.requiredByDate}</p>
                  <p className="text-slate-400 mt-0.5 truncate">{req.deliveryLocation}</p>
                </div>

                <div className="p-3 bg-slate-800/30 rounded-lg border border-slate-800">
                  <span className="text-slate-400 flex items-center gap-1 mb-1">
                    <Layers className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Line Items & Category</span>
                  </span>
                  <p className="font-bold text-white font-mono tabular-nums text-sm">
                    {req.items.length} {req.items.length === 1 ? 'Item' : 'Items'}
                  </p>
                  <p className="text-slate-400 mt-0.5">Category: {req.category}</p>
                </div>
              </div>

              {/* Purpose & Technical Justification */}
              {req.purpose && (
                <div className="text-xs p-3 bg-slate-800/20 rounded-lg border border-slate-800 text-slate-300">
                  <span className="font-semibold text-slate-200">Engineering Purpose: </span>
                  {req.purpose}
                </div>
              )}

              {/* Dynamic Items Specification Table */}
              <div className="border border-slate-800 rounded-lg overflow-hidden">
                <div className="px-4 py-2.5 bg-slate-800/50 border-b border-slate-800 flex items-center justify-between">
                  <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Requisition Line Items & Technical Specs ({req.items.length})</span>
                  </h3>
                  <span className="text-xs text-slate-400">
                    Category: <span className="text-cyan-300 font-medium">{req.category}</span>
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 bg-slate-900/70 text-slate-400 font-medium">
                        <th className="py-2.5 px-3">Item Code & Name</th>
                        <th className="py-2.5 px-3">Dynamic Specifications</th>
                        <th className="py-2.5 px-3 text-right">Qty & UOM</th>
                        <th className="py-2.5 px-3 text-center">Warehouse Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 font-mono">
                      {req.items.map((item) => {
                        const statusColors: Record<string, string> = {
                          PENDING: 'text-slate-400',
                          IN_STOCK: 'text-cyan-400',
                          OUT_OF_STOCK: 'text-amber-400 font-bold',
                          ISSUED: 'text-emerald-400'
                        };

                        return (
                          <tr key={item.id} className="hover:bg-slate-800/30">
                            <td className="py-3 px-3 font-sans">
                              <span className="font-mono text-cyan-400 font-semibold block text-[11px]">
                                {item.code}
                              </span>
                              <span className="font-medium text-slate-200 block mt-0.5">
                                {item.name}
                              </span>
                            </td>

                            <td className="py-3 px-3 font-sans">
                              <div className="space-y-1">
                                {Object.entries(item.specifications).map(([key, val]) => (
                                  <div key={key} className="text-[11px]">
                                    <span className="text-slate-500">{key}: </span>
                                    <span className="text-slate-300">{val}</span>
                                  </div>
                                ))}
                              </div>
                            </td>

                            <td className="py-3 px-3 text-right tabular-nums text-slate-200 font-semibold">
                              <span>
                                {item.quantityRequested} {item.unitOfMeasure}
                              </span>
                              {item.originalQuantityRequested !== undefined &&
                                item.originalQuantityRequested !== item.quantityRequested && (
                                  <span className="block text-[10px] text-amber-300/80 font-normal mt-0.5">
                                    Orig: {item.originalQuantityRequested} {item.unitOfMeasure}
                                  </span>
                                )}
                            </td>

                            <td className="py-3 px-3 text-center">
                              <span className={`text-[11px] ${statusColors[item.storeFulfillmentStatus] || 'text-slate-400'}`}>
                                {item.storeFulfillmentStatus === 'OUT_OF_STOCK'
                                  ? '⚠️ Out of Stock (Reorder Triggered)'
                                  : item.storeFulfillmentStatus}
                              </span>
                              {item.reorderPoId && (
                                <span className="block text-[10px] text-amber-300/80 mt-0.5">
                                  Ref: {item.reorderPoId}
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Automated Reorder Alert Banner if active */}
              {req.stage === 'REORDER_IN_PROCUREMENT' && (
                <div className="p-4 bg-amber-950/40 border border-amber-600/50 rounded-xl space-y-2">
                  <div className="flex items-center gap-2 text-amber-300 text-xs font-bold">
                    <AlertTriangle className="w-4 h-4 text-amber-400" />
                    <span>Automated Strategic Reorder In Progress ({req.autoReorderNotice?.reorderId || 'AUTO-REORDER'})</span>
                  </div>
                  <p className="text-xs text-amber-200/90 leading-relaxed">
                    Store Manager flagged line items as OUT OF STOCK during warehouse check. An automated reorder PO has been triggered directly to the Strategic Sourcing Procurement Board.
                  </p>
                  <div className="flex items-center gap-4 text-xs text-amber-300/80 pt-1">
                    <span>Assigned Buyer: <strong className="text-white">{req.autoReorderNotice?.assignedBuyer || 'Aisha Patel'}</strong></span>
                    <span>·</span>
                    <span>Status: <strong className="text-white">{req.autoReorderNotice?.status?.replace(/_/g, ' ')}</strong></span>
                  </div>
                </div>
              )}

              {/* ACTION CENTER - ROLE AWARE STAGE GATES */}
              <div className="p-5 bg-slate-800/50 border border-slate-700/80 rounded-xl space-y-4">
                <div className="flex items-center justify-between border-b border-slate-700/60 pb-3">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-cyan-400" />
                    <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                      Stage Action Gate
                    </h3>
                  </div>
                  <span className="text-xs text-slate-400">
                    Acting as: <strong className="text-cyan-300">{currentUser.name}</strong> ({currentUser.role})
                  </span>
                </div>

                {/* 1. STAGE: PENDING_PM_APPROVAL */}
                {req.stage === 'PENDING_PM_APPROVAL' && (
                  <div className="space-y-3">
                    <p className="text-xs text-slate-300 leading-relaxed">
                      <strong>Step 1: Project Manager Technical & Budget Clearance</strong>. This requisition is allocated to project <span className="text-cyan-300 font-semibold">{req.projectName}</span> under Project Manager <span className="text-white font-semibold">{req.projectManagerName}</span>.
                    </p>

                    {!isAssignedPM ? (
                      <div className="p-3 bg-slate-800/80 border border-slate-700 rounded-lg text-xs text-amber-300 flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                        <div>
                          <span>Approval authority is restricted to <strong>{req.projectManagerName}</strong>. Switch role in the top bar to test PM approval!</span>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="space-y-2 border border-slate-700/60 rounded-lg p-3 bg-slate-900/60">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-slate-200">
                              Review & Modify Item Quantities
                            </span>
                            <span className="text-[11px] text-slate-400">
                              Adjust quantities before approving (audited automatically)
                            </span>
                          </div>

                          <div className="space-y-2">
                            {req.items.map((item) => {
                              const editedQty =
                                pmItemQuantities.find((q) => q.itemId === item.id)
                                  ?.quantityRequested ?? item.quantityRequested;
                              const isModified = editedQty !== item.quantityRequested;
                              const baselineQty =
                                item.originalQuantityRequested ?? item.quantityRequested;

                              return (
                                <div
                                  key={item.id}
                                  className="flex flex-wrap items-center justify-between gap-3 p-2.5 rounded bg-slate-800/40 border border-slate-700/40"
                                >
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-2 text-xs">
                                      <span className="font-mono text-cyan-400 font-bold">
                                        {item.code}
                                      </span>
                                      <span className="text-slate-200 font-medium truncate">
                                        {item.name}
                                      </span>
                                    </div>
                                    <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                                      Requested: {baselineQty} {item.unitOfMeasure}
                                      {isModified && (
                                        <span className="text-amber-300 ml-2">
                                          ({item.quantityRequested} → {editedQty} {item.unitOfMeasure})
                                        </span>
                                      )}
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-2">
                                    <label
                                      htmlFor={`pm-qty-${item.id}`}
                                      className="text-[11px] text-slate-400"
                                    >
                                      Approved Qty:
                                    </label>
                                    <input
                                      id={`pm-qty-${item.id}`}
                                      type="number"
                                      min="1"
                                      value={editedQty}
                                      onChange={(e) =>
                                        handlePmQuantityChange(
                                          item.id,
                                          parseInt(e.target.value, 10) || 1
                                        )
                                      }
                                      className="w-24 text-xs font-mono tabular-nums text-right bg-slate-900 border border-slate-700 focus:border-cyan-500 rounded px-2.5 py-1 text-white focus:outline-none"
                                    />
                                    <span className="text-xs text-slate-400 font-mono min-w-[3.5rem]">
                                      {item.unitOfMeasure}
                                    </span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs text-slate-300 font-medium mb-1">
                            PM Review Remarks / Technical Notes:
                          </label>
                          <input
                            type="text"
                            placeholder="e.g., Specs verified against engineering bill of materials. Budget cleared under Capex line."
                            value={pmComment}
                            onChange={(e) => setPmComment(e.target.value)}
                            className="w-full text-xs bg-slate-900 border border-slate-700 text-slate-100 rounded px-3 py-2 focus:ring-1 focus:ring-cyan-500 focus:outline-none"
                          />
                        </div>

                        <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={pmBudgetVerified}
                            onChange={(e) => setPmBudgetVerified(e.target.checked)}
                            className="rounded border-slate-700 text-cyan-500 focus:ring-0"
                          />
                          <span>Confirm project budget availability and scope compliance</span>
                        </label>

                        <div className="flex flex-wrap items-center gap-2.5 pt-2">
                          <button
                            type="button"
                            disabled={!hasPmQuantityChanges}
                            onClick={() => updateQuantitiesByPM(req.id, pmItemQuantities, pmComment)}
                            className="px-3.5 py-2 text-xs font-semibold text-cyan-300 bg-cyan-950/50 hover:bg-cyan-900/60 border border-cyan-700/60 rounded-md transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            Save Quantity Changes
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              approveByPM(req.id, pmComment, pmBudgetVerified, pmItemQuantities)
                            }
                            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-md transition-colors cursor-pointer"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>Approve & Forward to Commercial Board</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => rejectByPM(req.id, pmComment || 'Returned by PM for spec clarification.')}
                            className="px-4 py-2 text-xs font-medium text-rose-300 hover:text-white bg-rose-950/40 hover:bg-rose-900/60 border border-rose-800/60 rounded-md transition-colors cursor-pointer"
                          >
                            Reject Requisition
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* 2. STAGE: PENDING_COMMERCIAL */}
                {req.stage === 'PENDING_COMMERCIAL' && (
                  <div className="space-y-3">
                    <p className="text-xs text-slate-300 leading-relaxed">
                      <strong>Step 2: Commercial & Procurement PO Authorization</strong>. Authorized by PM {req.pmApproval?.approvedBy}. Awaiting Commercial Director sign-off to issue Purchase Order.
                    </p>

                    {!isCommercialAuthorized ? (
                      <div className="p-3 bg-slate-800/80 border border-slate-700 rounded-lg text-xs text-amber-300 flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                        <div>
                          <span>Commercial sign-off requires <strong>Commercial Manager (Sarah Jenkins)</strong>. Switch to Sarah Jenkins in the top bar to authorize.</span>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs text-slate-300 font-medium mb-1">
                              Payment Terms & Credit Cycle:
                            </label>
                            <select
                              value={paymentTerms}
                              onChange={(e) => setPaymentTerms(e.target.value)}
                              className="w-full text-xs bg-slate-900 border border-slate-700 text-slate-100 rounded px-3 py-2 focus:ring-1 focus:ring-cyan-500 focus:outline-none cursor-pointer"
                            >
                              <option value="Net 30 Days EOM">Net 30 Days EOM</option>
                              <option value="Net 60 Days with 2% 10-Day Discount">Net 60 Days (2% 10-Day)</option>
                              <option value="Progressive Milestone Billing">Progressive Milestone Billing</option>
                              <option value="Irrevocable Letter of Credit (LC)">Letter of Credit (LC)</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-xs text-slate-300 font-medium mb-1">
                              Commercial PO Release Notes:
                            </label>
                            <input
                              type="text"
                              placeholder="e.g., Quotation verified against benchmark price index."
                              value={commercialComment}
                              onChange={(e) => setCommercialComment(e.target.value)}
                              className="w-full text-xs bg-slate-900 border border-slate-700 text-slate-100 rounded px-3 py-2 focus:ring-1 focus:ring-cyan-500 focus:outline-none"
                            />
                          </div>
                        </div>

                        <div className="pt-2">
                          <button
                            onClick={() => approveByCommercial(req.id, commercialComment, paymentTerms)}
                            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-md transition-colors cursor-pointer"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>Authorize PO & Release to Store Manager</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* 3. STAGE: PENDING_STORE_FULFILLMENT */}
                {req.stage === 'PENDING_STORE_FULFILLMENT' && (
                  <div className="space-y-4">
                    <div>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        <strong>Step 3: Central Store Inventory & Fulfillment Inspection</strong>. Official PO generated ({req.poNumber}). Store Manager must verify warehouse inventory: mark items as either <strong>IN STOCK</strong> (ready for site dispatch) or <strong>OUT OF STOCK</strong> (which triggers automatic reorder request to procurement).
                      </p>
                    </div>

                    {!isStoreAuthorized ? (
                      <div className="p-3 bg-slate-800/80 border border-slate-700 rounded-lg text-xs text-amber-300 flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                        <div>
                          <span>Store inspection requires <strong>Store Manager (Kofi Mensah)</strong>. Switch role in the top bar to inspect and issue/trigger reorder.</span>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="space-y-2 border border-slate-700/60 rounded-lg p-3 bg-slate-900/60">
                          <span className="text-xs font-semibold text-slate-200 block mb-1">
                            Item Inventory Availability Checklist:
                          </span>

                          {req.items.map((item) => {
                            const curStatus = itemStatuses.find((s) => s.itemId === item.id)?.status || 'IN_STOCK';
                            const leadDays = itemStatuses.find((s) => s.itemId === item.id)?.leadTimeDays || 7;

                            return (
                              <div
                                key={item.id}
                                className="flex flex-wrap items-center justify-between gap-3 p-2.5 rounded bg-slate-800/40 border border-slate-700/40"
                              >
                                <div>
                                  <span className="font-mono text-cyan-400 text-xs font-bold">{item.code}</span>
                                  <span className="text-slate-200 text-xs font-medium ml-2">{item.name}</span>
                                  <span className="text-slate-400 text-xs ml-2 font-mono">({item.quantityRequested} {item.unitOfMeasure})</span>
                                </div>

                                <div className="flex items-center gap-3">
                                  <div className="flex items-center gap-1 bg-slate-900 p-0.5 rounded border border-slate-700">
                                    <button
                                      type="button"
                                      onClick={() => handleStoreStatusToggle(item.id, 'IN_STOCK')}
                                      className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                                        curStatus === 'IN_STOCK'
                                          ? 'bg-emerald-500 text-slate-950 font-bold'
                                          : 'text-slate-400 hover:text-white'
                                      }`}
                                    >
                                      In Stock
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleStoreStatusToggle(item.id, 'OUT_OF_STOCK')}
                                      className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                                        curStatus === 'OUT_OF_STOCK'
                                          ? 'bg-amber-500 text-slate-950 font-bold'
                                          : 'text-slate-400 hover:text-white'
                                      }`}
                                    >
                                      Out of Stock (Trigger Reorder)
                                    </button>
                                  </div>

                                  {curStatus === 'OUT_OF_STOCK' && (
                                    <div className="flex items-center gap-1.5 text-xs text-amber-300">
                                      <span>Est. Lead Time:</span>
                                      <input
                                        type="number"
                                        min="1"
                                        value={leadDays}
                                        onChange={(e) => handleLeadTimeChange(item.id, parseInt(e.target.value) || 1)}
                                        className="w-14 text-xs font-mono bg-slate-900 border border-amber-600/50 rounded px-2 py-0.5 text-white"
                                      />
                                      <span>days</span>
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {hasAnyOosSelected && (
                          <div className="p-3 bg-amber-950/50 border border-amber-500/50 rounded-lg text-xs text-amber-200 flex items-start gap-2">
                            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                            <div>
                              <span className="font-bold">Automated Reorder Trigger Activated: </span>
                              <span>
                                Confirming this status will instantly create an emergency replenishment purchase requisition and alert Strategic Sourcing Lead <strong>Aisha Patel</strong> via high-priority push notification.
                              </span>
                            </div>
                          </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs text-slate-300 font-medium mb-1">
                              Store Inspection Notes:
                            </label>
                            <input
                              type="text"
                              placeholder="e.g., Physical count verified against warehouse bay 4."
                              value={storeNotes}
                              onChange={(e) => setStoreNotes(e.target.value)}
                              className="w-full text-xs bg-slate-900 border border-slate-700 text-slate-100 rounded px-3 py-2 focus:ring-1 focus:ring-cyan-500 focus:outline-none"
                            />
                          </div>

                          {!hasAnyOosSelected && (
                            <div>
                              <label className="block text-xs text-slate-300 font-medium mb-1">
                                Dispatch Waybill / Gate Pass Ref:
                              </label>
                              <input
                                type="text"
                                value={dispatchRef}
                                onChange={(e) => setDispatchRef(e.target.value)}
                                className="w-full text-xs bg-slate-900 border border-slate-700 text-slate-100 rounded px-3 py-2 focus:ring-1 focus:ring-cyan-500 focus:outline-none"
                              />
                            </div>
                          )}
                        </div>

                        <div className="pt-2">
                          <button
                            onClick={() => fulfillByStore(req.id, itemStatuses, storeNotes, dispatchRef)}
                            className={`flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                              hasAnyOosSelected
                                ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-md'
                                : 'bg-emerald-400 hover:bg-emerald-300 text-slate-950 shadow-md'
                            }`}
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>
                              {hasAnyOosSelected
                                ? 'Submit Store Verification & Trigger Procurement Reorder'
                                : 'Issue All Items to Site & Complete Requisition'}
                            </span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* 4. STAGE: REORDER_IN_PROCUREMENT */}
                {req.stage === 'REORDER_IN_PROCUREMENT' && (
                  <div className="space-y-3">
                    <p className="text-xs text-slate-300 leading-relaxed">
                      <strong>Step 4: Strategic Reorder Resolution</strong>. Backordered items are actively being expedited with approved supplier partners.
                    </p>

                    {!isProcurementAuthorized ? (
                      <div className="p-3 bg-slate-800/80 border border-slate-700 rounded-lg text-xs text-amber-300 flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                        <div>
                          <span>Procurement fulfillment action requires <strong>Procurement Lead (Aisha Patel)</strong>. Switch to Aisha Patel in the top bar to confirm delivery & restock.</span>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div>
                          <label className="block text-xs text-slate-300 font-medium mb-1">
                            Supplier Restock & Delivery Confirmation Notes:
                          </label>
                          <input
                            type="text"
                            placeholder="e.g., Supplier delivered emergency batch to Central Store; inspected and dispatched to Site Pier 14."
                            value={procurementResolutionNote}
                            onChange={(e) => setProcurementResolutionNote(e.target.value)}
                            className="w-full text-xs bg-slate-900 border border-slate-700 text-slate-100 rounded px-3 py-2 focus:ring-1 focus:ring-cyan-500 focus:outline-none"
                          />
                        </div>

                        <button
                          onClick={() => resolveReorderProcurement(req.id, procurementResolutionNote)}
                          className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-md transition-colors cursor-pointer"
                        >
                          <FileCheck2 className="w-3.5 h-3.5" />
                          <span>Confirm Supplier Delivery & Close Requisition</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* 5. STAGE: ISSUED_FULFILLED */}
                {req.stage === 'ISSUED_FULFILLED' && (
                  <div className="p-4 bg-emerald-950/30 border border-emerald-600/40 rounded-lg flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-emerald-300 block">
                        Requisition Completed & Fulfilled
                      </span>
                      <p className="text-xs text-slate-400 mt-0.5">
                        All materials, services, or equipment have been verified, signed off, and issued to the project site.
                      </p>
                    </div>
                    <span className="text-xs font-mono text-emerald-400 bg-emerald-950/80 px-3 py-1 rounded border border-emerald-500/40">
                      Closed & Compliant
                    </span>
                  </div>
                )}
              </div>
            </>
          )}

          {/* TAB 2: AUDIT TRAIL */}
          {activeTab === 'AUDIT_TRAIL' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-bold text-white flex items-center gap-2">
                    <History className="w-4 h-4 text-cyan-400" />
                    <span>Immutable Compliance Audit Trail</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Chronological audit event logs recording all state transitions, approving actors, and timestamps.
                  </p>
                </div>
              </div>

              <div className="relative border-l border-slate-700 ml-3 space-y-6 pl-6 py-2">
                {req.auditTrail.map((log) => (
                  <div key={log.id} className="relative">
                    {/* Event Dot */}
                    <div className="absolute -left-[31px] top-1 w-3.5 h-3.5 rounded-full bg-cyan-500/20 border-2 border-cyan-400" />

                    <div className="bg-slate-800/40 border border-slate-800 rounded-lg p-3 space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-semibold text-white">{log.actorName}</span>
                          <span className="text-slate-500">·</span>
                          <span className="text-cyan-300 font-mono text-[11px]">{log.actorRole}</span>
                          <span className="text-slate-500">·</span>
                          <span className="text-slate-400 font-medium text-[11px]">Action: {log.action}</span>
                        </div>
                        <span className="text-[11px] font-mono text-slate-400">
                          {new Date(log.timestamp).toLocaleString()}
                        </span>
                      </div>

                      <div className="text-xs text-slate-400 flex items-center gap-2 font-mono">
                        <span>{log.stageFrom}</span>
                        <span>→</span>
                        <span className="text-cyan-300 font-semibold">{log.stageTo}</span>
                      </div>

                      {log.comment && (
                        <p className="text-xs text-slate-200 bg-slate-900/60 p-2 rounded border border-slate-800 mt-1">
                          "{log.comment}"
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: PO PRINT / FORMAL SLIP */}
          {activeTab === 'PO_PRINT' && (
            <div className="bg-white text-slate-900 p-8 rounded-lg shadow-lg font-sans space-y-6 print-container">
              {/* Slip Header */}
              <div className="flex items-start justify-between border-b border-slate-200 pb-6">
                <div>
                  <h2 className="text-xl font-bold tracking-tight text-slate-900">
                    FLOWPROCURE ENTERPRISE
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Material, Service & Machinery Flow Governance
                  </p>
                  <p className="text-xs text-slate-500">
                    Infrastructure Delivery Division · Cost Center: {req.costCenter}
                  </p>
                </div>

                <div className="text-right">
                  <span className="text-xs uppercase tracking-wider text-slate-400 block">
                    Purchase Order & Requisition Slip
                  </span>
                  <span className="text-base font-bold font-mono text-slate-900 block mt-0.5">
                    {req.poNumber || req.id}
                  </span>
                  <span className="text-xs font-mono text-slate-500 block">
                    Date: {new Date(req.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>

              {/* Meta Columns */}
              <div className="grid grid-cols-2 gap-6 text-xs border-b border-slate-200 pb-4">
                <div>
                  <p className="text-slate-500 font-semibold uppercase text-[10px]">Project Scoping</p>
                  <p className="font-bold text-slate-900 mt-1">{req.projectName}</p>
                  <p className="text-slate-600">Location: {req.deliveryLocation}</p>
                  <p className="text-slate-600">Project Manager: {req.projectManagerName}</p>
                </div>

                <div>
                  <p className="text-slate-500 font-semibold uppercase text-[10px]">Commercial & Requester</p>
                  <p className="font-bold text-slate-900 mt-1">Requester: {req.requesterName} ({req.requesterDepartment})</p>
                  <p className="text-slate-600">Required By: {req.requiredByDate}</p>
                  <p className="text-slate-600">Urgency Level: {req.urgency}</p>
                </div>
              </div>

              {/* Items Table */}
              <div>
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-300 text-slate-600">
                      <th className="py-2">Item Code</th>
                      <th className="py-2">Description & Specs</th>
                      <th className="py-2 text-right">Qty & UOM</th>
                      <th className="py-2 text-right">Fulfillment Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {req.items.map((i) => (
                      <tr key={i.id}>
                        <td className="py-2.5 font-mono text-slate-800 font-semibold">{i.code}</td>
                        <td className="py-2.5">
                          <span className="font-semibold block">{i.name}</span>
                          <span className="text-[11px] text-slate-500 block">
                            {Object.entries(i.specifications).map(([k, v]) => `${k}: ${v}`).join(' · ')}
                          </span>
                        </td>
                        <td className="py-2.5 text-right font-mono">
                          {i.quantityRequested} {i.unitOfMeasure}
                          {i.originalQuantityRequested !== undefined &&
                            i.originalQuantityRequested !== i.quantityRequested && (
                              <span className="block text-[10px] text-slate-500">
                                Orig: {i.originalQuantityRequested} {i.unitOfMeasure}
                              </span>
                            )}
                        </td>
                        <td className="py-2.5 text-right font-mono text-slate-700">{i.storeFulfillmentStatus}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Signatures & Approval Stamps */}
              <div className="grid grid-cols-3 gap-6 pt-6 border-t border-slate-200 text-xs">
                <div className="p-3 border border-slate-200 rounded text-center">
                  <p className="text-[10px] text-slate-400 uppercase">Project Manager Approval</p>
                  <p className="font-bold text-slate-800 mt-2">{req.pmApproval?.approvedBy || 'Pending Review'}</p>
                  <p className="text-[10px] text-slate-500 font-mono mt-1">
                    {req.pmApproval?.approvedAt ? new Date(req.pmApproval.approvedAt).toLocaleDateString() : '—'}
                  </p>
                  <div className="mt-2 text-[10px] text-emerald-700 font-semibold">
                    {req.pmApproval ? '✓ DIGITALLY CLEARED' : 'PENDING'}
                  </div>
                </div>

                <div className="p-3 border border-slate-200 rounded text-center">
                  <p className="text-[10px] text-slate-400 uppercase">Commercial & Finance Release</p>
                  <p className="font-bold text-slate-800 mt-2">{req.commercialApproval?.approvedBy || 'Pending Release'}</p>
                  <p className="text-[10px] text-slate-500 font-mono mt-1">
                    {req.commercialApproval?.approvedAt ? new Date(req.commercialApproval.approvedAt).toLocaleDateString() : '—'}
                  </p>
                  <div className="mt-2 text-[10px] text-emerald-700 font-semibold">
                    {req.commercialApproval ? '✓ PO AUTHORIZED' : 'PENDING'}
                  </div>
                </div>

                <div className="p-3 border border-slate-200 rounded text-center">
                  <p className="text-[10px] text-slate-400 uppercase">Central Warehouse / Store</p>
                  <p className="font-bold text-slate-800 mt-2">{req.storeFulfillment?.inspectedBy || 'Awaiting Check'}</p>
                  <p className="text-[10px] text-slate-500 font-mono mt-1">
                    {req.storeFulfillment?.inspectedAt ? new Date(req.storeFulfillment.inspectedAt).toLocaleDateString() : '—'}
                  </p>
                  <div className="mt-2 text-[10px] text-emerald-700 font-semibold">
                    {req.storeFulfillment ? '✓ INVENTORY FULFILLED' : 'PENDING'}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
