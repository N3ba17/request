import React, { useState, useEffect } from 'react';
import { useWorkflow } from '../context/WorkflowContext';
import { RequisitionCategory, RequisitionStage } from '../types';
import { StageProgressBar } from '../components/StageProgressBar';
import {
  Search,
  Download,
  Plus,
  Layers,
  Filter,
  CheckCircle2,
  AlertTriangle,
  Clock
} from 'lucide-react';

export const RequisitionListView: React.FC = () => {
  const {
    currentUser,
    requisitions,
    openDetailModal,
    openCreateModal,
    projects
  } = useWorkflow();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedStage, setSelectedStage] = useState<string>('ALL');
  const [selectedProjectId, setSelectedProjectId] = useState<string>('ALL');
  const [bottlenecksOnly, setBottlenecksOnly] = useState<boolean>(false);

  useEffect(() => {
    if (selectedProjectId !== 'ALL' && !projects.some((p) => p.id === selectedProjectId)) {
      setSelectedProjectId('ALL');
    }
  }, [projects, selectedProjectId]);

  // Filter logic
  const filtered = requisitions.filter((r) => {
    // Search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchBasic =
        r.id.toLowerCase().includes(q) ||
        r.trackingNumber.toLowerCase().includes(q) ||
        r.title.toLowerCase().includes(q) ||
        r.projectName.toLowerCase().includes(q) ||
        r.requesterName.toLowerCase().includes(q) ||
        (r.poNumber && r.poNumber.toLowerCase().includes(q));

      const matchItem = r.items.some(
        (i) => i.name.toLowerCase().includes(q) || i.code.toLowerCase().includes(q)
      );

      if (!matchBasic && !matchItem) return false;
    }

    // Category
    if (selectedCategory !== 'ALL' && r.category !== selectedCategory) {
      return false;
    }

    // Stage
    if (selectedStage !== 'ALL' && r.stage !== selectedStage) {
      return false;
    }

    // Project
    if (selectedProjectId !== 'ALL' && r.projectId !== selectedProjectId) {
      return false;
    }

    // Bottlenecks
    if (bottlenecksOnly && !r.isBottleneck) {
      return false;
    }

    return true;
  });

  // Export to CSV
  const handleExportCSV = () => {
    const headers = [
      'Requisition ID',
      'Tracking Number',
      'PO Number',
      'Title',
      'Category',
      'Project',
      'Project Manager',
      'Requester',
      'Stage',
      'Urgency',
      'Items Count',
      'Total Amount USD',
      'Created At',
      'Bottleneck Flag'
    ];

    const rows = filtered.map((r) => [
      r.id,
      r.trackingNumber,
      r.poNumber || 'N/A',
      `"${r.title.replace(/"/g, '""')}"`,
      r.category,
      `"${r.projectName.replace(/"/g, '""')}"`,
      `"${r.projectManagerName}"`,
      `"${r.requesterName}"`,
      r.stage,
      r.urgency,
      r.items.length,
      r.totalAmount,
      r.createdAt,
      r.isBottleneck ? 'YES' : 'NO'
    ]);

    const csvContent = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `FlowProcure_Requisitions_${new Date().toISOString().split('T')[0]}.csv`);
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
          <h1 className="text-xl font-bold text-white tracking-tight">
            Procurement Requisitions & Workflow Register
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            {currentUser.role === 'PROJECT_MANAGER'
              ? `Showing only requisitions assigned to ${currentUser.name}: ${projects.map((p) => p.name).join(' · ')}`
              : 'Complete inventory of materials, technical services, and machinery requisitions with audit-locked tracking.'}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700/80 border border-slate-700 rounded-lg transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={openCreateModal}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg transition-colors shadow-sm cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Requisition</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-xl space-y-3">
        {/* Row 1: Search & Dropdowns */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by ID, item code, description, project, PO number, or engineer..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs pl-9 pr-4 py-2 bg-slate-800 border border-slate-700 text-slate-100 rounded-lg focus:ring-1 focus:ring-cyan-500 focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className="w-full text-xs py-2 px-3 bg-slate-800 border border-slate-700 text-slate-100 rounded-lg focus:ring-1 focus:ring-cyan-500 focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Projects ({projects.length})</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3 flex items-center">
            <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={bottlenecksOnly}
                onChange={(e) => setBottlenecksOnly(e.target.checked)}
                className="rounded border-slate-700 text-rose-500 focus:ring-0"
              />
              <span className="flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                <span>Show Bottlenecks Only</span>
              </span>
            </label>
          </div>
        </div>

        {/* Row 2: Category & Stage Segmented Controls (Buttons/tabs allowed per frontend design rules) */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-800">
          {/* Category tabs */}
          <div className="flex items-center gap-1 p-1 bg-slate-800 rounded-lg">
            {['ALL', 'MATERIAL', 'SERVICE', 'MACHINE'].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-cyan-500 text-slate-950 font-bold shadow-xs'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {cat === 'ALL' ? 'All Types' : cat === 'MATERIAL' ? 'Material' : cat === 'SERVICE' ? 'Service' : 'Machinery'}
              </button>
            ))}
          </div>

          {/* Stage tabs */}
          <div className="flex items-center gap-1 p-1 bg-slate-800 rounded-lg overflow-x-auto">
            {[
              { id: 'ALL', label: 'All Stages' },
              { id: 'PENDING_PM_APPROVAL', label: '1. PM Review' },
              { id: 'PENDING_COMMERCIAL', label: '2. Commercial PO' },
              { id: 'PENDING_STORE_FULFILLMENT', label: '3. Store Issue' },
              { id: 'REORDER_IN_PROCUREMENT', label: '4. Auto-Reorders' },
              { id: 'ISSUED_FULFILLED', label: 'Fulfilled' }
            ].map((st) => (
              <button
                key={st.id}
                onClick={() => setSelectedStage(st.id)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  selectedStage === st.id
                    ? 'bg-slate-900 text-cyan-400 border border-slate-700/60 font-semibold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* High-Density Data Grid */}
      <div className="border border-slate-800 bg-slate-900/80 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-800/40 text-slate-400 font-medium">
                <th className="py-3 px-4">Requisition & Ref</th>
                <th className="py-3 px-4">Type & Details</th>
                <th className="py-3 px-4">Project Scoping</th>
                <th className="py-3 px-4">Stage & Approval Gate</th>
                <th className="py-3 px-4 text-right">Line Items</th>
                <th className="py-3 px-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-xs text-slate-500">
                    No requisitions matched your search filters.
                  </td>
                </tr>
              ) : (
                filtered.map((req) => (
                  <tr
                    key={req.id}
                    onClick={() => openDetailModal(req)}
                    className="hover:bg-slate-800/40 cursor-pointer transition-colors"
                  >
                    <td className="py-3.5 px-4 font-mono">
                      <span className="font-bold text-cyan-400 block">{req.id}</span>
                      <span className="text-[11px] text-slate-500 block mt-0.5">
                        {req.trackingNumber}
                      </span>
                      {req.poNumber && (
                        <span className="text-[11px] text-emerald-400 font-semibold block mt-0.5">
                          {req.poNumber}
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 max-w-sm">
                      <div className="flex items-center gap-2 text-[11px] text-slate-400 mb-0.5">
                        <span className="font-medium text-slate-300">{req.category}</span>
                        <span aria-hidden="true" className="text-slate-600">·</span>
                        <span>{req.items.length} line items</span>
                        <span aria-hidden="true" className="text-slate-600">·</span>
                        <span className={req.urgency === 'EMERGENCY_CRITICAL' ? 'text-rose-400 font-bold' : req.urgency === 'URGENT' ? 'text-amber-400' : 'text-slate-500'}>
                          {req.urgency.replace('_', ' ')}
                        </span>
                      </div>
                      <span className="font-medium text-slate-100 line-clamp-1">
                        {req.title}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="font-medium text-slate-200 block truncate max-w-[200px]">
                        {req.projectName}
                      </span>
                      <span className="text-[11px] text-slate-400 block mt-0.5">
                        PM: {req.projectManagerName}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <StageProgressBar
                        stage={req.stage}
                        isBottleneck={req.isBottleneck}
                        bottleneckReason={req.bottleneckReason}
                        compact
                      />
                    </td>

                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-100 font-bold">
                      {req.items.length} {req.items.length === 1 ? 'item' : 'items'}
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openDetailModal(req);
                        }}
                        className="px-3 py-1 text-xs font-semibold text-cyan-400 hover:text-cyan-300 bg-cyan-950/40 hover:bg-cyan-900/60 border border-cyan-800/60 rounded-md transition-colors cursor-pointer"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* High-density grid footer */}
        <div className="px-5 py-3 bg-slate-800/40 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400 font-mono">
          <span>
            Displaying {filtered.length} of {requisitions.length} requisitions
          </span>
          <span>
            Total Line Items: {filtered.reduce((sum, r) => sum + r.items.length, 0)}
          </span>
        </div>
      </div>
    </div>
  );
};
