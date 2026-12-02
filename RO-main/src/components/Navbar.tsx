import React from 'react';
import { useWorkflow } from '../context/WorkflowContext';
import {
  Layers,
  Bell,
  Plus,
  Volume2,
  VolumeX,
  RotateCcw
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    openCreateModal,
    notifications,
    toggleNotificationDrawer,
    soundEnabled,
    toggleSound,
    resetToSeedData
  } = useWorkflow();

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <header className="flex items-center justify-between gap-8 px-6 py-3.5 bg-slate-900 border-b border-slate-800 shrink-0">
      {/* Zone 1: Brand wordmark with subtle system descriptor */}
      <div className="flex items-center gap-3 shrink-0">
        <div className="w-9 h-9 rounded-lg bg-cyan-600/20 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
          <Layers className="w-5 h-5" />
        </div>
        <button
          onClick={() => setActiveTab('DASHBOARD')}
          className="text-left cursor-pointer focus-visible:outline-none"
        >
          <span className="text-base font-bold tracking-tight text-white whitespace-nowrap block">
            FlowProcure
          </span>
          <span className="text-xs text-slate-400 font-normal block">
            Requisition & Workflow Engine
          </span>
        </button>
      </div>

      {/* Zone 2: Navigation Links */}
      <nav className="hidden md:flex items-center gap-1">
        <button
          onClick={() => setActiveTab('DASHBOARD')}
          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'DASHBOARD'
              ? 'bg-slate-800 text-cyan-400 border border-slate-700/60'
              : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
          }`}
        >
          Overview
        </button>
        <button
          onClick={() => setActiveTab('REQUISITIONS')}
          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'REQUISITIONS'
              ? 'bg-slate-800 text-cyan-400 border border-slate-700/60'
              : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
          }`}
        >
          Requisitions
        </button>
        <button
          onClick={() => setActiveTab('MASTER_DATA')}
          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'MASTER_DATA'
              ? 'bg-slate-800 text-cyan-400 border border-slate-700/60'
              : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
          }`}
        >
          Master Data
        </button>
        <button
          onClick={() => setActiveTab('BOTTLENECKS')}
          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'BOTTLENECKS'
              ? 'bg-slate-800 text-cyan-400 border border-slate-700/60'
              : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
          }`}
        >
          Bottlenecks
        </button>
        <button
          onClick={() => setActiveTab('AUDIT_LOGS')}
          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'AUDIT_LOGS'
              ? 'bg-slate-800 text-cyan-400 border border-slate-700/60'
              : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
          }`}
        >
          Audit Logs
        </button>
        <button
          onClick={() => setActiveTab('REPORTS')}
          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'REPORTS'
              ? 'bg-slate-800 text-cyan-400 border border-slate-700/60'
              : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
          }`}
        >
          Reports
        </button>
      </nav>

      {/* Zone 3: Actions & Notifications */}
      <div className="flex items-center gap-2.5 shrink-0">
        {/* Sound feedback toggle */}
        <button
          onClick={toggleSound}
          title={soundEnabled ? 'Push notification alerts enabled' : 'Notification alerts muted'}
          className="p-2 text-slate-400 hover:text-slate-200 rounded-md hover:bg-slate-800 transition-colors cursor-pointer"
          aria-label="Toggle notification sounds"
        >
          {soundEnabled ? <Volume2 className="w-4 h-4 text-cyan-400" /> : <VolumeX className="w-4 h-4" />}
        </button>

        {/* Reset seed demo data */}
        <button
          onClick={resetToSeedData}
          title="Reset sample requisitions and workflows"
          className="p-2 text-slate-400 hover:text-slate-200 rounded-md hover:bg-slate-800 transition-colors cursor-pointer"
          aria-label="Reset demo state"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        {/* Push Notification Drawer Button */}
        <button
          onClick={toggleNotificationDrawer}
          className="relative p-2 text-slate-300 hover:text-white rounded-md hover:bg-slate-800 transition-colors cursor-pointer"
          aria-label="Open notifications center"
        >
          <Bell className="w-4 h-4" />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 bg-amber-500 text-slate-950 font-bold text-[10px] rounded-full flex items-center justify-center font-mono">
              {unreadCount}
            </span>
          )}
        </button>

        {/* Primary CTA: New Requisition */}
        <button
          onClick={openCreateModal}
          className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-md transition-colors shadow-sm whitespace-nowrap cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>New Requisition</span>
        </button>
      </div>
    </header>
  );
};
