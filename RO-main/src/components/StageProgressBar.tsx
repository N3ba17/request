import React from 'react';
import { RequisitionStage } from '../types';
import { Check, Clock, AlertTriangle, ArrowRight } from 'lucide-react';

interface StageProgressBarProps {
  stage: RequisitionStage;
  isBottleneck?: boolean;
  bottleneckReason?: string;
  compact?: boolean;
}

export const StageProgressBar: React.FC<StageProgressBarProps> = ({
  stage,
  isBottleneck,
  bottleneckReason,
  compact = false
}) => {
  // Determine step index:
  // 1: PENDING_PM_APPROVAL
  // 2: PENDING_COMMERCIAL
  // 3: PENDING_STORE_FULFILLMENT
  // 4: REORDER_IN_PROCUREMENT or ISSUED_FULFILLED
  const getStepNumber = (s: RequisitionStage): number => {
    switch (s) {
      case 'DRAFT':
        return 0;
      case 'PENDING_PM_APPROVAL':
        return 1;
      case 'PENDING_COMMERCIAL':
        return 2;
      case 'PENDING_STORE_FULFILLMENT':
        return 3;
      case 'REORDER_IN_PROCUREMENT':
        return 4; // Out of stock reorder cycle
      case 'ISSUED_FULFILLED':
        return 5;
      case 'REJECTED':
        return -1;
      default:
        return 1;
    }
  };

  const currentStep = getStepNumber(stage);

  if (stage === 'REJECTED') {
    return (
      <div className="text-xs text-rose-400 font-medium flex items-center gap-1.5">
        <span className="w-2 h-2 rounded-full bg-rose-500"></span>
        <span>Requisition Rejected</span>
      </div>
    );
  }

  if (compact) {
    const getCompactLabel = () => {
      switch (stage) {
        case 'PENDING_PM_APPROVAL':
          return '1/4 · PM Review';
        case 'PENDING_COMMERCIAL':
          return '2/4 · Commercial PO';
        case 'PENDING_STORE_FULFILLMENT':
          return '3/4 · Store Issue';
        case 'REORDER_IN_PROCUREMENT':
          return '⚠️ Auto-Reorder in Procurement';
        case 'ISSUED_FULFILLED':
          return 'Fulfilled & Issued';
        default:
          return stage;
      }
    };

    return (
      <div className="flex items-center gap-2">
        <span
          className={`text-xs font-mono tabular-nums ${
            stage === 'REORDER_IN_PROCUREMENT'
              ? 'text-amber-400 font-semibold'
              : stage === 'ISSUED_FULFILLED'
              ? 'text-emerald-400'
              : isBottleneck
              ? 'text-rose-400 font-semibold'
              : 'text-slate-300'
          }`}
        >
          {getCompactLabel()}
        </span>
        {isBottleneck && (
          <span title={bottleneckReason} className="cursor-help">
            <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
          </span>
        )}
      </div>
    );
  }

  const steps = [
    { label: 'Project Manager', desc: 'Project Scope & Budget', step: 1 },
    { label: 'Commercial Board', desc: 'PO Terms & Thresholds', step: 2 },
    { label: 'Store Fulfillment', desc: 'Stock Check & Dispatch', step: 3 },
    {
      label: stage === 'REORDER_IN_PROCUREMENT' ? 'Procurement Reorder' : 'Dispatch / Complete',
      desc: stage === 'REORDER_IN_PROCUREMENT' ? 'Automated Reorder Active' : 'Issued to Site',
      step: 4
    }
  ];

  return (
    <div className="w-full">
      <div className="grid grid-cols-4 gap-2">
        {steps.map((st, idx) => {
          const isPassed = currentStep > st.step || (currentStep === 5 && st.step <= 4);
          const isCurrent =
            currentStep === st.step ||
            (currentStep === 4 && st.step === 4) ||
            (currentStep === 5 && st.step === 4);
          const isOOSReorder = st.step === 4 && stage === 'REORDER_IN_PROCUREMENT';

          return (
            <div key={idx} className="flex flex-col">
              {/* Connector line and dot indicator */}
              <div className="flex items-center gap-1.5 mb-1.5">
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono tabular-nums shrink-0 border ${
                    isPassed
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                      : isOOSReorder
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                      : isCurrent
                      ? isBottleneck
                        ? 'bg-rose-500/20 text-rose-300 border-rose-500/50'
                        : 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50 font-bold'
                      : 'bg-slate-800 text-slate-500 border-slate-700'
                  }`}
                >
                  {isPassed ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : isOOSReorder ? (
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                  ) : isCurrent ? (
                    <Clock className="w-3.5 h-3.5" />
                  ) : (
                    st.step
                  )}
                </div>
                <div
                  className={`h-1 flex-1 rounded ${
                    isPassed
                      ? 'bg-emerald-500/40'
                      : isCurrent
                      ? isOOSReorder
                        ? 'bg-amber-500/40'
                        : isBottleneck
                        ? 'bg-rose-500/40'
                        : 'bg-cyan-500/40'
                      : 'bg-slate-800'
                  }`}
                />
              </div>

              {/* Step info */}
              <div className="min-w-0">
                <p
                  className={`text-xs font-semibold truncate ${
                    isOOSReorder
                      ? 'text-amber-400'
                      : isCurrent
                      ? isBottleneck
                        ? 'text-rose-400'
                        : 'text-cyan-400'
                      : isPassed
                      ? 'text-slate-200'
                      : 'text-slate-500'
                  }`}
                >
                  {st.label}
                </p>
                <p className="text-[11px] text-slate-400 truncate mt-0.5">
                  {st.desc}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {isBottleneck && bottleneckReason && (
        <div className="mt-3 text-xs bg-rose-950/40 border border-rose-800/40 p-2.5 rounded text-rose-200 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold">Workflow Bottleneck Flagged: </span>
            <span>{bottleneckReason}</span>
          </div>
        </div>
      )}
    </div>
  );
};
