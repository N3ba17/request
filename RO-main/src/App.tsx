import React from 'react';
import { WorkflowProvider, useWorkflow } from './context/WorkflowContext';
import { Navbar } from './components/Navbar';
import { RoleBar } from './components/RoleBar';
import { PushNotificationToast } from './components/PushNotificationToast';
import { NotificationDrawer } from './components/NotificationDrawer';
import { CreateRequisitionModal } from './components/CreateRequisitionModal';
import { RequisitionDetailModal } from './components/RequisitionDetailModal';
import { DashboardView } from './views/DashboardView';
import { RequisitionListView } from './views/RequisitionListView';
import { MasterDataView } from './views/MasterDataView';
import { BottleneckAnalyticsView } from './views/BottleneckAnalyticsView';
import { AuditLogsView } from './views/AuditLogsView';
import { ReportsView } from './views/ReportsView';

const MainLayout: React.FC = () => {
  const { activeTab } = useWorkflow();

  return (
    <div className="min-h-full flex flex-col bg-slate-950 text-slate-100">
      {/* Top Bar with 3-Zone Contract */}
      <Navbar />

      {/* Role-Based Access Control and Persona Switcher */}
      <RoleBar />

      {/* Main View Area */}
      <main className="flex-1">
        {activeTab === 'DASHBOARD' && <DashboardView />}
        {activeTab === 'REQUISITIONS' && <RequisitionListView />}
        {activeTab === 'MASTER_DATA' && <MasterDataView />}
        {activeTab === 'BOTTLENECKS' && <BottleneckAnalyticsView />}
        {activeTab === 'AUDIT_LOGS' && <AuditLogsView />}
        {activeTab === 'REPORTS' && <ReportsView />}
      </main>

      {/* Modals & Slide-overs */}
      <CreateRequisitionModal />
      <RequisitionDetailModal />
      <NotificationDrawer />
      <PushNotificationToast />

      {/* Clean Footer */}
      <footer className="border-t border-slate-800/80 px-6 py-4 bg-slate-900/40 text-xs text-slate-500 flex flex-wrap items-center justify-between gap-4 mt-auto no-print">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-slate-400">FlowProcure</span>
          <span aria-hidden="true">·</span>
          <span>Enterprise Material, Service & Machinery Flow Governance</span>
        </div>
        <div className="flex items-center gap-3">
          <span>Multi-Tier PM, Commercial & Warehouse Gateways</span>
          <span aria-hidden="true">·</span>
          <span>Automated Stockout Reorder Triggers</span>
        </div>
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <WorkflowProvider>
      <MainLayout />
    </WorkflowProvider>
  );
}
