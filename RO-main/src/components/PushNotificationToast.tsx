import React from 'react';
import { useWorkflow } from '../context/WorkflowContext';
import { Bell, X, AlertTriangle, CheckCircle2, ArrowRight } from 'lucide-react';

export const PushNotificationToast: React.FC = () => {
  const { pushToast, dismissToast, openDetailModal, requisitions } = useWorkflow();

  if (!pushToast) return null;

  const handleViewRequisition = () => {
    const target = requisitions.find((r) => r.id === pushToast.requisitionId);
    if (target) {
      openDetailModal(target);
    }
    dismissToast();
  };

  const isReorder = pushToast.type === 'REORDER_TRIGGER' || pushToast.type === 'OOS_ALERT';

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-md w-full animate-in fade-in slide-in-from-bottom-4 duration-200">
      <div className={`p-4 rounded-lg shadow-xl border ${
        isReorder 
          ? 'bg-amber-950/90 border-amber-500/40 text-amber-100'
          : 'bg-slate-800/95 border-slate-700 text-slate-100'
      }`}>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <div className="mt-0.5">
              {isReorder ? (
                <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
              ) : pushToast.type === 'APPROVAL' ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              ) : (
                <Bell className="w-5 h-5 text-cyan-400 shrink-0" />
              )}
            </div>
            <div>
              <p className="text-xs font-semibold text-white tracking-tight">
                {pushToast.title}
              </p>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                {pushToast.message}
              </p>
              {pushToast.requisitionId !== 'SYSTEM' && (
                <button
                  onClick={handleViewRequisition}
                  className="mt-2.5 text-xs text-cyan-400 hover:text-cyan-300 font-medium flex items-center gap-1 cursor-pointer"
                >
                  <span>Open Requisition {pushToast.requisitionId}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <button
            onClick={dismissToast}
            className="text-slate-400 hover:text-slate-200 p-1 rounded hover:bg-slate-700/50 cursor-pointer"
            aria-label="Dismiss notification"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
