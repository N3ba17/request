import React from 'react';
import { useWorkflow } from '../context/WorkflowContext';
import { StageProgressBar } from '../components/StageProgressBar';
import {
  Clock,
  AlertTriangle,
  FileCheck2,
  Package,
  Layers,
  ArrowRight,
  TrendingUp,
  Plus
} from 'lucide-react';

export const DashboardView: React.FC = () => {
  const {
    currentUser,
    projects,
    requisitions,
    stageMetrics,
    openDetailModal,
    openCreateModal,
    setActiveTab
  } = useWorkflow();

  // Metrics computation
  const totalRequisitions = requisitions.length;
  const pendingPM = requisitions.filter((r) => r.stage === 'PENDING_PM_APPROVAL').length;
  const pendingCommercial = requisitions.filter((r) => r.stage === 'PENDING_COMMERCIAL').length;
  const pendingStore = requisitions.filter((r) => r.stage === 'PENDING_STORE_FULFILLMENT').length;
  const reordersInProcurement = requisitions.filter((r) => r.stage === 'REORDER_IN_PROCUREMENT').length;
  const fulfilledCount = requisitions.filter((r) => r.stage === 'ISSUED_FULFILLED').length;

  const bottlenecks = requisitions.filter((r) => r.isBottleneck);

  // Category counts
  const materialCount = requisitions.filter((r) => r.category === 'MATERIAL').length;
  const serviceCount = requisitions.filter((r) => r.category === 'SERVICE').length;
  const machineCount = requisitions.filter((r) => r.category === 'MACHINE').length;

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Top Banner & KPI Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">
            Procurement Cycle & Flow Executive Dashboard
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            {currentUser.role === 'PROJECT_MANAGER'
              ? `Assigned PM Scope (${currentUser.name}): ${projects.map((p) => p.name).join(' · ')}`
              : 'Real-time tracking of material, service, and machine requisitions across project approval gates.'}
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg transition-colors shadow-sm cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Raise New Requisition</span>
        </button>
      </div>

      {/* KPI 4-Card Strip with tabular figures */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Volume */}
        <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-xl space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Total Active Requisitions</span>
            <Layers className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-white">
            {totalRequisitions}
          </div>
          <div className="text-xs text-slate-500 flex items-center gap-1.5">
            <span>{materialCount} Material</span>
            <span aria-hidden="true">·</span>
            <span>{serviceCount} Service</span>
            <span aria-hidden="true">·</span>
            <span>{machineCount} Machine</span>
          </div>
        </div>

        {/* Pending Approvals */}
        <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-xl space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Pending Approval Gates</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-amber-400">
            {pendingPM + pendingCommercial + pendingStore}
          </div>
          <div className="text-xs text-slate-400 flex items-center gap-1.5">
            <span>PM: {pendingPM}</span>
            <span aria-hidden="true">·</span>
            <span>Commercial: {pendingCommercial}</span>
            <span aria-hidden="true">·</span>
            <span>Store: {pendingStore}</span>
          </div>
        </div>

        {/* Auto-Reorders Triggered */}
        <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-xl space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Out-of-Stock Auto-Reorders</span>
            <AlertTriangle className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-rose-400">
            {reordersInProcurement}
          </div>
          <div className="text-xs text-slate-400">
            {reordersInProcurement > 0 ? (
              <span className="text-amber-300 font-medium">Automatic PO reorder active in Sourcing</span>
            ) : (
              <span>Warehouse stock levels nominal</span>
            )}
          </div>
        </div>

        {/* Fulfilled & Issued */}
        <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-xl space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Fulfilled & Issued</span>
            <FileCheck2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-emerald-400">
            {fulfilledCount}
          </div>
          <div className="text-xs text-slate-500">
            Completed site dispatches
          </div>
        </div>
      </div>

      {/* Critical Bottleneck Alert Notice */}
      {bottlenecks.length > 0 && (
        <div className="p-4 bg-rose-950/30 border border-rose-800/40 rounded-xl flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold text-rose-200">
                {bottlenecks.length} Potential Bottlenecks Detected Exceeding SLA Targets
              </p>
              <p className="text-xs text-rose-300/80 mt-0.5 leading-relaxed">
                Requisitions are currently delayed past the 24h standard threshold in Commercial Review and Out-of-Stock Reorder stages.
              </p>
            </div>
          </div>

          <button
            onClick={() => setActiveTab('BOTTLENECKS')}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-200 bg-rose-900/40 hover:bg-rose-900/70 border border-rose-700/50 rounded-lg transition-colors cursor-pointer"
          >
            <span>Diagnose Bottlenecks</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* APPROVAL STAGE PIPELINE VISUALIZER (Interactive Stage Funnel) */}
      <div className="p-5 bg-slate-900/80 border border-slate-800 rounded-xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-cyan-400" />
              <span>Multi-Stage Approval & Procurement Flow Engine</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Current distribution of requisitions across organizational checkpoints and average turnaround times.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {stageMetrics.map((sm) => {
            const isOos = sm.stage === 'REORDER_IN_PROCUREMENT';
            return (
              <div
                key={sm.stage}
                className="p-3.5 bg-slate-800/40 border border-slate-700/50 rounded-lg space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-200">{sm.label}</span>
                  <span
                    className={`text-xs font-mono tabular-nums px-2 py-0.5 rounded ${
                      sm.currentActiveCount > 0
                        ? isOos
                          ? 'bg-amber-500/20 text-amber-300 font-bold'
                          : 'bg-cyan-500/20 text-cyan-300 font-bold'
                        : 'bg-slate-800 text-slate-500'
                    }`}
                  >
                    {sm.currentActiveCount} Active
                  </span>
                </div>

                <div className="space-y-1 text-xs">
                  <div className="flex justify-between text-slate-400">
                    <span>Avg Dwell Time:</span>
                    <span className="font-mono tabular-nums text-slate-200">{sm.averageHours}h</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>SLA Threshold:</span>
                    <span className="font-mono tabular-nums text-slate-400">{sm.slaLimitHours}h</span>
                  </div>
                  {sm.bottleneckCount > 0 && (
                    <div className="flex justify-between text-rose-400 font-semibold pt-1 border-t border-slate-700/50">
                      <span>SLA Breaches:</span>
                      <span className="font-mono tabular-nums">{sm.bottleneckCount} Requisitions</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* RECENT REQUISITIONS TABLE */}
      <div className="border border-slate-800 bg-slate-900/80 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Package className="w-4 h-4 text-cyan-400" />
              <span>Real-Time Requisitions & Active Stage Tracking</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Click any requisition to view dynamic specifications, issue inventory, or execute manager approvals.
            </p>
          </div>

          <button
            onClick={() => setActiveTab('REQUISITIONS')}
            className="text-xs text-cyan-400 hover:text-cyan-300 font-medium flex items-center gap-1 cursor-pointer"
          >
            <span>View All ({requisitions.length})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-800/40 text-slate-400 font-medium">
                <th className="py-3 px-4">Requisition ID</th>
                <th className="py-3 px-4">Category & Title</th>
                <th className="py-3 px-4">Project & Assigned PM</th>
                <th className="py-3 px-4">Current Stage & Status</th>
                <th className="py-3 px-4 text-right">Line Items</th>
                <th className="py-3 px-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {requisitions.map((req) => (
                <tr
                  key={req.id}
                  onClick={() => openDetailModal(req)}
                  className="hover:bg-slate-800/40 cursor-pointer transition-colors"
                >
                  <td className="py-3 px-4">
                    <span className="font-mono font-bold text-cyan-400 block">{req.id}</span>
                    <span className="text-[11px] text-slate-500 font-mono block mt-0.5">
                      {req.trackingNumber}
                    </span>
                  </td>

                  <td className="py-3 px-4 max-w-xs">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <span className="text-[11px] font-semibold text-slate-400">
                        {req.category}
                      </span>
                      <span aria-hidden="true" className="text-slate-600">·</span>
                      <span className={`text-[11px] ${
                        req.urgency === 'EMERGENCY_CRITICAL'
                          ? 'text-rose-400 font-semibold'
                          : req.urgency === 'URGENT'
                          ? 'text-amber-400'
                          : 'text-slate-500'
                      }`}>
                        {req.urgency.replace('_', ' ')}
                      </span>
                    </div>
                    <span className="font-medium text-slate-200 line-clamp-1">
                      {req.title}
                    </span>
                  </td>

                  <td className="py-3 px-4">
                    <span className="font-medium text-slate-200 block truncate max-w-[200px]">
                      {req.projectName}
                    </span>
                    <span className="text-[11px] text-slate-400 block mt-0.5">
                      PM: {req.projectManagerName}
                    </span>
                  </td>

                  <td className="py-3 px-4">
                    <StageProgressBar
                      stage={req.stage}
                      isBottleneck={req.isBottleneck}
                      bottleneckReason={req.bottleneckReason}
                      compact
                    />
                  </td>

                  <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-200 font-semibold">
                    {req.items.length} {req.items.length === 1 ? 'item' : 'items'}
                  </td>

                  <td className="py-3 px-4 text-center">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openDetailModal(req);
                      }}
                      className="px-2.5 py-1 text-xs font-medium text-cyan-400 hover:text-cyan-300 bg-cyan-950/40 hover:bg-cyan-900/60 border border-cyan-800/60 rounded cursor-pointer"
                    >
                      Open & Act
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
