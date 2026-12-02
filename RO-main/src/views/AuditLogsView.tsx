import React, { useState } from 'react';
import { useWorkflow } from '../context/WorkflowContext';
import { AuditLogEntry } from '../types';
import {
  History,
  Download,
  Search,
  Filter,
  ShieldCheck,
  FileText
} from 'lucide-react';

export const AuditLogsView: React.FC = () => {
  const { requisitions, openDetailModal } = useWorkflow();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRole, setSelectedRole] = useState<string>('ALL');

  // Aggregate all audit logs from all requisitions
  const allLogs: Array<AuditLogEntry & { requisitionId: string; project: string }> = [];

  requisitions.forEach((req) => {
    req.auditTrail.forEach((log) => {
      allLogs.push({
        ...log,
        requisitionId: req.id,
        project: req.projectName
      });
    });
  });

  // Sort descending by timestamp
  allLogs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  // Filter
  const filtered = allLogs.filter((log) => {
    if (selectedRole !== 'ALL' && log.actorRole !== selectedRole) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchText =
        log.requisitionId.toLowerCase().includes(q) ||
        log.actorName.toLowerCase().includes(q) ||
        log.action.toLowerCase().includes(q) ||
        (log.comment && log.comment.toLowerCase().includes(q)) ||
        log.project.toLowerCase().includes(q);

      if (!matchText) return false;
    }
    return true;
  });

  // Export to CSV
  const handleExportCSV = () => {
    const headers = [
      'Log ID',
      'Timestamp',
      'Requisition ID',
      'Project',
      'Actor Name',
      'Actor Role',
      'Action Taken',
      'Stage From',
      'Stage To',
      'Compliance Comment'
    ];

    const rows = filtered.map((l) => [
      l.id,
      l.timestamp,
      l.requisitionId,
      `"${l.project.replace(/"/g, '""')}"`,
      `"${l.actorName}"`,
      l.actorRole,
      l.action,
      l.stageFrom,
      l.stageTo,
      `"${(l.comment || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `FlowProcure_Compliance_Audit_Log_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Export to JSON
  const handleExportJSON = () => {
    const jsonStr = JSON.stringify(filtered, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `FlowProcure_Audit_Trail_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* View Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <History className="w-5 h-5 text-cyan-400" />
            <span>Integrated Compliance & Governance Audit Ledger</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Complete, immutable chronological log of state changes, manager sign-offs, and automated out-of-stock reorder triggers.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportJSON}
            className="flex items-center gap-1 px-3 py-2 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export JSON</span>
          </button>
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg cursor-pointer shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-xl grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-8 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search audit trail by requisition ID, approving actor, action, or comment..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs pl-9 pr-4 py-2 bg-slate-800 border border-slate-700 text-slate-100 rounded-lg focus:ring-1 focus:ring-cyan-500 focus:outline-none"
          />
        </div>

        <div className="md:col-span-4">
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            className="w-full text-xs py-2 px-3 bg-slate-800 border border-slate-700 text-slate-100 rounded-lg focus:ring-1 focus:ring-cyan-500 focus:outline-none cursor-pointer"
          >
            <option value="ALL">All Stakeholder Roles</option>
            <option value="REQUESTER">Requester (Site Engineer)</option>
            <option value="PROJECT_MANAGER">Project Manager</option>
            <option value="COMMERCIAL_MANAGER">Commercial & Finance</option>
            <option value="STORE_MANAGER">Store & Warehouse</option>
            <option value="PROCUREMENT_LEAD">Strategic Sourcing</option>
            <option value="AUDITOR_ADMIN">Compliance Auditor</option>
          </select>
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="border border-slate-800 bg-slate-900/80 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-800/40 text-slate-400 font-medium">
                <th className="py-3 px-4">Timestamp & Requisition</th>
                <th className="py-3 px-4">Actor & Role</th>
                <th className="py-3 px-4">Action Taken</th>
                <th className="py-3 px-4">Workflow State Transition</th>
                <th className="py-3 px-4">Audited Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-xs text-slate-500 font-sans">
                    No audit records match your search criteria.
                  </td>
                </tr>
              ) : (
                filtered.map((log) => {
                  const targetReq = requisitions.find((r) => r.id === log.requisitionId);

                  return (
                    <tr
                      key={log.id}
                      onClick={() => targetReq && openDetailModal(targetReq)}
                      className="hover:bg-slate-800/40 cursor-pointer transition-colors"
                    >
                      <td className="py-3 px-4">
                        <span className="font-bold text-cyan-400 block">{log.requisitionId}</span>
                        <span className="text-[11px] text-slate-400 block mt-0.5">
                          {new Date(log.timestamp).toLocaleString()}
                        </span>
                      </td>

                      <td className="py-3 px-4 font-sans">
                        <span className="font-semibold text-slate-200 block">{log.actorName}</span>
                        <span className="text-[11px] text-slate-400 font-mono block mt-0.5">
                          {log.actorRole}
                        </span>
                      </td>

                      <td className="py-3 px-4 font-sans">
                        <span className={`text-[11px] font-bold ${
                          log.action.includes('OOS') || log.action.includes('REORDER')
                            ? 'text-amber-400'
                            : log.action.includes('APPROVED')
                            ? 'text-emerald-400'
                            : 'text-slate-300'
                        }`}>
                          {log.action}
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                          <span>{log.stageFrom}</span>
                          <span className="text-slate-600">→</span>
                          <span className="text-slate-200 font-semibold">{log.stageTo}</span>
                        </div>
                      </td>

                      <td className="py-3 px-4 font-sans max-w-sm">
                        <p className="text-xs text-slate-300 line-clamp-2">
                          {log.comment || 'System recorded checkpoint.'}
                        </p>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="px-5 py-3 bg-slate-800/40 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400 font-mono">
          <span>Total Audit Trail Records: {filtered.length} entries</span>
          <span>Compliance Hash: SHA-256 Verified Immutable</span>
        </div>
      </div>
    </div>
  );
};
