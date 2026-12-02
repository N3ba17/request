import React from 'react';
import { useWorkflow } from '../context/WorkflowContext';
import { UserCheck, ShieldCheck } from 'lucide-react';

export const RoleBar: React.FC = () => {
  const { currentUser, allUsers, switchUser } = useWorkflow();

  return (
    <div className="bg-slate-900/90 border-b border-slate-800/80 px-6 py-2.5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Left: Current Active Role Description with zero-pill metadata */}
        <div className="flex items-center gap-3 text-xs">
          <div className="flex items-center gap-1.5 text-slate-400">
            <ShieldCheck className="w-4 h-4 text-cyan-400" />
            <span className="font-medium text-slate-200">Active Persona & Permissions:</span>
          </div>
          
          <div className="flex items-center gap-2 text-slate-400">
            <span className="font-semibold text-white">{currentUser.name}</span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span className="text-cyan-300 font-medium">{currentUser.title}</span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span>{currentUser.department}</span>
          </div>
        </div>

        {/* Right: Quick Role Selector Switcher */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 flex items-center gap-1">
            <UserCheck className="w-3.5 h-3.5 text-slate-400" />
            <span>Switch Role:</span>
          </span>
          <select
            value={currentUser.id}
            onChange={(e) => switchUser(e.target.value)}
            className="text-xs bg-slate-800 border border-slate-700 text-slate-200 rounded px-2.5 py-1 focus:ring-1 focus:ring-cyan-500 focus:outline-none cursor-pointer"
          >
            {allUsers.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name} ({user.title.split(' ')[0]} - {user.role.replace('_', ' ')})
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};
