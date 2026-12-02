import React from 'react';
import { useWorkflow } from '../context/WorkflowContext';
import {
  AlertTriangle,
  Clock,
  TrendingDown,
  CheckCircle2,
  ArrowRight,
  ShieldAlert,
  Zap,
  BarChart3
} from 'lucide-react';

export const BottleneckAnalyticsView: React.FC = () => {
  const { requisitions, stageMetrics, openDetailModal } = useWorkflow();

  const bottleneckReqs = requisitions.filter((r) => r.isBottleneck);

  // Compute overall cycle time stats
  const totalAvgHours = stageMetrics.reduce((sum, m) => sum + m.averageHours, 0);

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* View Header */}
      <div>
        <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-cyan-400" />
          <span>Procurement Cycle & Bottleneck Diagnostics</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Detailed turnaround breakdown across Project Manager gates, Commercial PO clearance, Warehouse fulfillment, and Supplier backorders.
        </p>
      </div>

      {/* Cycle Time Overview KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-xl space-y-1.5">
          <span className="text-xs text-slate-400">Total Avg. Cycle Duration</span>
          <div className="text-2xl font-bold font-mono tabular-nums text-white">
            {totalAvgHours.toFixed(1)} hrs
          </div>
          <p className="text-[11px] text-slate-500">From Requester submission to site fulfillment</p>
        </div>

        <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-xl space-y-1.5">
          <span className="text-xs text-slate-400">Active SLA Breaches</span>
          <div className="text-2xl font-bold font-mono tabular-nums text-rose-400">
            {bottleneckReqs.length} Requisitions
          </div>
          <p className="text-[11px] text-rose-400/80 font-medium">Exceeding 24h/48h operational limits</p>
        </div>

        <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-xl space-y-1.5">
          <span className="text-xs text-slate-400">Primary Bottleneck Stage</span>
          <div className="text-lg font-bold text-amber-300">
            Commercial & PO Board
          </div>
          <p className="text-[11px] text-slate-400">Avg 28.5 hrs dwell time</p>
        </div>

        <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-xl space-y-1.5">
          <span className="text-xs text-slate-400">Fastest Approval Stage</span>
          <div className="text-lg font-bold text-emerald-400">
            Project Manager Sign-off
          </div>
          <p className="text-[11px] text-slate-400">Avg 8.4 hrs turnaround</p>
        </div>
      </div>

      {/* Stage Turnaround Comparison Table */}
      <div className="p-5 bg-slate-900/80 border border-slate-800 rounded-xl space-y-4">
        <div>
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-cyan-400" />
            <span>Turnaround Performance by Approval Stage</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Comparison between actual average dwell hours and target SLA benchmarks.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {stageMetrics.map((stage) => {
            const isExceeded = stage.averageHours > stage.slaLimitHours;
            const percentOfSla = Math.min(100, Math.round((stage.averageHours / stage.slaLimitHours) * 100));

            return (
              <div
                key={stage.stage}
                className={`p-4 rounded-lg border ${
                  isExceeded
                    ? 'bg-rose-950/20 border-rose-800/50'
                    : 'bg-slate-800/40 border-slate-700/60'
                } space-y-3`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-200">{stage.label}</span>
                  {isExceeded && (
                    <span className="text-[10px] text-rose-400 font-bold px-1.5 py-0.5 bg-rose-900/40 rounded border border-rose-700/40">
                      SLA Breach
                    </span>
                  )}
                </div>

                {/* Progress bar of SLA consumption */}
                <div>
                  <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                    <span>SLA Consumption</span>
                    <span className="font-mono tabular-nums">{percentOfSla}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-700 rounded overflow-hidden">
                    <div
                      className={`h-full rounded ${
                        isExceeded ? 'bg-rose-500' : 'bg-cyan-400'
                      }`}
                      style={{ width: `${percentOfSla}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-1 text-xs font-mono">
                  <div className="flex justify-between text-slate-400">
                    <span>Avg Dwell:</span>
                    <span className="text-white font-semibold">{stage.averageHours} hrs</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Target SLA:</span>
                    <span>{stage.slaLimitHours} hrs</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Active Queue:</span>
                    <span className="text-cyan-300 font-bold">{stage.currentActiveCount}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Identified Bottleneck Requisitions Table */}
      <div className="border border-slate-800 bg-slate-900/80 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-400" />
              <span>Flagged Bottlenecks & Stalled Requisitions ({bottleneckReqs.length})</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Requisitions that have breached stage turnaround thresholds and require immediate manager escalation.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-800/40 text-slate-400 font-medium">
                <th className="py-3 px-4">Requisition</th>
                <th className="py-3 px-4">Project & Gate</th>
                <th className="py-3 px-4 text-center">Time in Stage</th>
                <th className="py-3 px-4">Bottleneck Root Cause Analysis</th>
                <th className="py-3 px-4 text-center">Escalation Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {bottleneckReqs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-xs text-emerald-400">
                    No active bottlenecks detected! All requisitions are moving within SLA thresholds.
                  </td>
                </tr>
              ) : (
                bottleneckReqs.map((req) => (
                  <tr
                    key={req.id}
                    onClick={() => openDetailModal(req)}
                    className="hover:bg-slate-800/40 cursor-pointer transition-colors"
                  >
                    <td className="py-3.5 px-4 font-mono">
                      <span className="font-bold text-rose-400 block">{req.id}</span>
                      <span className="text-slate-300 font-sans font-medium line-clamp-1 mt-0.5">
                        {req.title}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="text-slate-200 block truncate max-w-[180px]">
                        {req.projectName}
                      </span>
                      <span className="text-[11px] text-cyan-300 font-mono block mt-0.5">
                        Stage: {req.stage}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <span className="text-sm font-bold font-mono text-rose-400 block">
                        {req.currentStageDurationHours}h
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono block">
                        Limit: 24h
                      </span>
                    </td>

                    <td className="py-3.5 px-4 max-w-md">
                      <p className="text-xs text-rose-200/90 leading-relaxed bg-rose-950/30 p-2 rounded border border-rose-800/40">
                        {req.bottleneckReason || 'Stalled awaiting stakeholder sign-off.'}
                      </p>
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openDetailModal(req);
                        }}
                        className="px-3 py-1 text-xs font-semibold text-rose-200 bg-rose-950/60 hover:bg-rose-900 border border-rose-700/60 rounded-md cursor-pointer transition-colors"
                      >
                        Expedite Gate
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Strategic Process Optimization Recommendations */}
      <div className="p-5 bg-slate-900/80 border border-slate-800 rounded-xl space-y-3">
        <h3 className="text-xs font-bold text-white flex items-center gap-2">
          <Zap className="w-4 h-4 text-cyan-400" />
          <span>Automated Flow Optimization Recommendations</span>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="p-3 bg-slate-800/40 rounded-lg border border-slate-700/50 space-y-1">
            <span className="font-semibold text-cyan-300">Fast-Track Low Value POs</span>
            <p className="text-slate-400 leading-relaxed">
              Introduce delegated authority limits: automatic commercial pass for routine maintenance under $25,000.
            </p>
          </div>
          <div className="p-3 bg-slate-800/40 rounded-lg border border-slate-700/50 space-y-1">
            <span className="font-semibold text-cyan-300">Warehouse Min-Max Buffer</span>
            <p className="text-slate-400 leading-relaxed">
              Establish automatic reorder triggers when critical consumable stock drops below 15-day safety reserves.
            </p>
          </div>
          <div className="p-3 bg-slate-800/40 rounded-lg border border-slate-700/50 space-y-1">
            <span className="font-semibold text-cyan-300">Escalation Reminders</span>
            <p className="text-slate-400 leading-relaxed">
              Dispatch push notification reminders to Commercial Director if high-urgency POs remain unsigned after 12 hours.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
