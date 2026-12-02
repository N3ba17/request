import React from 'react';
import { useWorkflow } from '../context/WorkflowContext';
import { X, CheckCheck, AlertTriangle, CheckCircle2, Bell } from 'lucide-react';

export const NotificationDrawer: React.FC = () => {
  const {
    notificationDrawerOpen,
    toggleNotificationDrawer,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    openDetailModal,
    requisitions
  } = useWorkflow();

  if (!notificationDrawerOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-950/60 backdrop-blur-xs flex justify-end">
      <div className="w-full max-w-md bg-slate-900 border-l border-slate-800 h-full flex flex-col shadow-2xl animate-in slide-in-from-right duration-200">
        {/* Drawer Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-cyan-400" />
            <h2 className="text-sm font-semibold text-white">
              Stakeholder Notification Feed
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={markAllNotificationsRead}
              className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1 px-2 py-1 rounded hover:bg-slate-800 cursor-pointer"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span>Mark all read</span>
            </button>
            <button
              onClick={toggleNotificationDrawer}
              className="p-1 text-slate-400 hover:text-white rounded hover:bg-slate-800 cursor-pointer"
              aria-label="Close drawer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Notifications List */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-800/80 p-2">
          {notifications.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-500">
              No notifications yet.
            </div>
          ) : (
            notifications.map((item) => {
              const isAlert = item.type === 'OOS_ALERT' || item.type === 'REORDER_TRIGGER';
              return (
                <div
                  key={item.id}
                  className={`p-3 rounded-lg transition-colors ${
                    !item.read ? 'bg-slate-800/60' : 'hover:bg-slate-800/30'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <div className="mt-0.5">
                      {isAlert ? (
                        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                      ) : item.type === 'APPROVAL' ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : (
                        <Bell className="w-4 h-4 text-cyan-400 shrink-0" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-100 truncate">
                          {item.title}
                        </span>
                        <span className="text-[11px] text-slate-500 font-mono shrink-0">
                          {item.timestamp}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                        {item.message}
                      </p>
                      <div className="mt-2 flex items-center gap-3">
                        {item.requisitionId !== 'SYSTEM' && (
                          <button
                            onClick={() => {
                              const found = requisitions.find((r) => r.id === item.requisitionId);
                              if (found) openDetailModal(found);
                              markNotificationRead(item.id);
                              toggleNotificationDrawer();
                            }}
                            className="text-xs text-cyan-400 hover:text-cyan-300 font-medium cursor-pointer"
                          >
                            View Details
                          </button>
                        )}
                        {!item.read && (
                          <button
                            onClick={() => markNotificationRead(item.id)}
                            className="text-xs text-slate-400 hover:text-slate-200 cursor-pointer"
                          >
                            Mark as read
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
