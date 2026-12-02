import React, { useState } from 'react';
import { useWorkflow } from '../context/WorkflowContext';
import {
  FileSpreadsheet,
  Download,
  Printer,
  Calendar,
  Building,
  CheckCircle2,
  AlertTriangle,
  Layers
} from 'lucide-react';

export const ReportsView: React.FC = () => {
  const { requisitions, projects, stageMetrics } = useWorkflow();

  const [selectedReportType, setSelectedReportType] = useState<
    'CYCLE_TIME' | 'STOCKOUT_REORDERS' | 'PROJECT_EXPENDITURE'
  >('CYCLE_TIME');

  // 1. Cycle Time & SLA Report
  const cycleTimeReport = stageMetrics.map((sm) => ({
    stage: sm.label,
    avgHours: sm.averageHours,
    slaTarget: sm.slaLimitHours,
    activeQueue: sm.currentActiveCount,
    slaBreaches: sm.bottleneckCount,
    complianceRate: sm.currentActiveCount > 0
      ? `${Math.max(0, 100 - (sm.bottleneckCount / sm.currentActiveCount) * 100).toFixed(0)}%`
      : '100%'
  }));

  // 2. Stockout & Auto-Reorders Report
  const reorderReqs = requisitions.filter(
    (r) => r.stage === 'REORDER_IN_PROCUREMENT' || r.items.some((i) => i.storeFulfillmentStatus === 'OUT_OF_STOCK')
  );

  // 3. Project Expenditure & PO Commitment
  const projectSummaries = projects.map((p) => {
    const projectReqs = requisitions.filter((r) => r.projectId === p.id);
    const totalCommitted = projectReqs.reduce((sum, r) => sum + r.totalAmount, 0);
    const approvedCount = projectReqs.filter((r) => r.stage !== 'REJECTED' && r.stage !== 'DRAFT').length;

    return {
      project: p.name,
      code: p.code,
      pm: p.projectManagerName,
      totalBudget: p.budgetAllocated,
      requisitionsCount: projectReqs.length,
      committedValue: totalCommitted,
      budgetConsumedPct: ((totalCommitted / p.budgetAllocated) * 100).toFixed(1)
    };
  });

  const handleExportCurrentCSV = () => {
    let headers: string[] = [];
    let rows: any[][] = [];
    let filename = '';

    if (selectedReportType === 'CYCLE_TIME') {
      filename = 'Procurement_Cycle_Time_SLA_Report';
      headers = ['Approval Stage', 'Avg Dwell Hours', 'Target SLA Hours', 'Active Queue', 'SLA Breaches', 'Compliance Rate'];
      rows = cycleTimeReport.map((r) => [r.stage, r.avgHours, r.slaTarget, r.activeQueue, r.slaBreaches, r.complianceRate]);
    } else if (selectedReportType === 'STOCKOUT_REORDERS') {
      filename = 'Inventory_Stockout_AutoReorders_Report';
      headers = ['Requisition ID', 'Project', 'Title', 'OOS Item Code', 'OOS Item Name', 'Quantity', 'Est Supplier Lead Time Days'];
      rows = reorderReqs.flatMap((r) =>
        r.items
          .filter((i) => i.storeFulfillmentStatus === 'OUT_OF_STOCK' || i.reorderTriggered)
          .map((i) => [r.id, `"${r.projectName}"`, `"${r.title}"`, i.code, `"${i.name}"`, i.quantityRequested, i.supplierLeadTimeDays || 7])
      );
    } else {
      filename = 'Project_Expenditure_PO_Summary';
      headers = ['Project Name', 'Code', 'Project Manager', 'Allocated Capex ($)', 'Requisitions Count', 'Committed PO ($)', 'Budget Consumed (%)'];
      rows = projectSummaries.map((p) => [
        `"${p.project}"`,
        p.code,
        `"${p.pm}"`,
        p.totalBudget,
        p.requisitionsCount,
        p.committedValue,
        `${p.budgetConsumedPct}%`
      ]);
    }

    const csvContent = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${filename}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handlePrintReport = () => {
    window.print();
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* View Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-cyan-400" />
            <span>Procurement & Expenditure Reporting Center</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Exportable governance reports for internal audit, board compliance, and strategic vendor reorder analysis.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handlePrintReport}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700/80 border border-slate-700 rounded-lg cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Report</span>
          </button>

          <button
            onClick={handleExportCurrentCSV}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg cursor-pointer shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download CSV</span>
          </button>
        </div>
      </div>

      {/* Report Type Selector Tabs */}
      <div className="flex items-center gap-2 p-1.5 bg-slate-900 border border-slate-800 rounded-xl">
        <button
          onClick={() => setSelectedReportType('CYCLE_TIME')}
          className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
            selectedReportType === 'CYCLE_TIME'
              ? 'bg-cyan-500 text-slate-950 shadow-sm'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          1. Procurement Cycle & SLA Benchmarking
        </button>
        <button
          onClick={() => setSelectedReportType('STOCKOUT_REORDERS')}
          className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
            selectedReportType === 'STOCKOUT_REORDERS'
              ? 'bg-cyan-500 text-slate-950 shadow-sm'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          2. Warehouse Stockout & Auto-Reorder Log
        </button>
        <button
          onClick={() => setSelectedReportType('PROJECT_EXPENDITURE')}
          className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
            selectedReportType === 'PROJECT_EXPENDITURE'
              ? 'bg-cyan-500 text-slate-950 shadow-sm'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          3. Project Budget & PO Commitment Matrix
        </button>
      </div>

      {/* REPORT 1: CYCLE TIME */}
      {selectedReportType === 'CYCLE_TIME' && (
        <div className="border border-slate-800 bg-slate-900/80 rounded-xl overflow-hidden space-y-4 p-5">
          <div>
            <h2 className="text-sm font-bold text-white">
              Cycle Turnaround & Stage Bottleneck Report
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Quantifies throughput efficiency across Project Manager validation, Commercial approval, and Central Store issue.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-800/40 text-slate-400 font-medium">
                  <th className="py-3 px-4">Stage Name</th>
                  <th className="py-3 px-4 text-right">Avg Dwell (Hours)</th>
                  <th className="py-3 px-4 text-right">Target SLA (Hours)</th>
                  <th className="py-3 px-4 text-center">Active Queue</th>
                  <th className="py-3 px-4 text-center">SLA Breaches</th>
                  <th className="py-3 px-4 text-right">SLA Compliance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {cycleTimeReport.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-800/40">
                    <td className="py-3 px-4 font-sans font-semibold text-slate-200">
                      {row.stage}
                    </td>
                    <td className="py-3 px-4 text-right tabular-nums text-white">
                      {row.avgHours} hrs
                    </td>
                    <td className="py-3 px-4 text-right tabular-nums text-slate-400">
                      {row.slaTarget} hrs
                    </td>
                    <td className="py-3 px-4 text-center tabular-nums text-cyan-300 font-bold">
                      {row.activeQueue}
                    </td>
                    <td className="py-3 px-4 text-center tabular-nums font-bold text-rose-400">
                      {row.slaBreaches}
                    </td>
                    <td className="py-3 px-4 text-right tabular-nums text-emerald-400 font-semibold">
                      {row.complianceRate}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* REPORT 2: STOCKOUT REORDERS */}
      {selectedReportType === 'STOCKOUT_REORDERS' && (
        <div className="border border-slate-800 bg-slate-900/80 rounded-xl overflow-hidden space-y-4 p-5">
          <div>
            <h2 className="text-sm font-bold text-white">
              Inventory Stockout & Automated Reorder Incident Register
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Tracks warehouse inventory deficits and automated reorder purchase requisitions dispatched to procurement.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-800/40 text-slate-400 font-medium">
                  <th className="py-3 px-4">Requisition ID</th>
                  <th className="py-3 px-4">Project</th>
                  <th className="py-3 px-4">Out-of-Stock Item</th>
                  <th className="py-3 px-4 text-right">Quantity</th>
                  <th className="py-3 px-4 text-center">Auto-Reorder Ref</th>
                  <th className="py-3 px-4 text-right">Supplier Lead Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {reorderReqs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-xs text-slate-500 font-sans">
                      No stockout incidents or automated reorders recorded.
                    </td>
                  </tr>
                ) : (
                  reorderReqs.flatMap((r) =>
                    r.items
                      .filter((i) => i.storeFulfillmentStatus === 'OUT_OF_STOCK' || i.reorderTriggered)
                      .map((i) => (
                        <tr key={i.id} className="hover:bg-slate-800/40">
                          <td className="py-3 px-4 font-bold text-cyan-400">
                            {r.id}
                          </td>
                          <td className="py-3 px-4 font-sans text-slate-200">
                            {r.projectName}
                          </td>
                          <td className="py-3 px-4 font-sans">
                            <span className="font-mono text-amber-400 block text-[11px]">{i.code}</span>
                            <span className="text-slate-100 font-medium block mt-0.5">{i.name}</span>
                          </td>
                          <td className="py-3 px-4 text-right tabular-nums text-white">
                            {i.quantityRequested} {i.unitOfMeasure}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <span className="text-xs text-amber-300 font-bold bg-amber-950/40 px-2 py-0.5 rounded border border-amber-600/40">
                              {i.reorderPoId || r.autoReorderNotice?.reorderId || 'AUTO-REORDER'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right tabular-nums text-slate-200">
                            {i.supplierLeadTimeDays || 7} days
                          </td>
                        </tr>
                      ))
                  )
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* REPORT 3: PROJECT EXPENDITURE */}
      {selectedReportType === 'PROJECT_EXPENDITURE' && (
        <div className="border border-slate-800 bg-slate-900/80 rounded-xl overflow-hidden space-y-4 p-5">
          <div>
            <h2 className="text-sm font-bold text-white">
              Project Capex Allocation & Requisition Commitment Report
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Summarizes approved and in-flight PO commitments against total capital budgets.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-800/40 text-slate-400 font-medium">
                  <th className="py-3 px-4">Project Name & Code</th>
                  <th className="py-3 px-4">Lead PM</th>
                  <th className="py-3 px-4 text-right">Total Capex Budget</th>
                  <th className="py-3 px-4 text-center">Active Requisitions</th>
                  <th className="py-3 px-4 text-right">Committed PO Value</th>
                  <th className="py-3 px-4 text-right">Budget Consumed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {projectSummaries.map((p, idx) => (
                  <tr key={idx} className="hover:bg-slate-800/40">
                    <td className="py-3 px-4 font-sans">
                      <span className="font-semibold text-slate-100 block">{p.project}</span>
                      <span className="font-mono text-cyan-400 text-[11px] block mt-0.5">{p.code}</span>
                    </td>
                    <td className="py-3 px-4 font-sans text-slate-300">
                      {p.pm}
                    </td>
                    <td className="py-3 px-4 text-right tabular-nums text-slate-200">
                      ${p.totalBudget.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-center tabular-nums text-cyan-300 font-semibold">
                      {p.requisitionsCount}
                    </td>
                    <td className="py-3 px-4 text-right tabular-nums text-emerald-400 font-bold">
                      ${p.committedValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-4 text-right tabular-nums text-white">
                      {p.budgetConsumedPct}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
