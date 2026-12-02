import React, { useState, useEffect } from 'react';
import { useWorkflow } from '../context/WorkflowContext';
import { MasterCatalogItem, RequisitionCategory } from '../types';
import { MasterItemAutocomplete } from './MasterItemAutocomplete';
import { X, Plus, Trash2, Layers, AlertCircle, FileText, Database } from 'lucide-react';

interface DraftSpecPair {
  id: string;
  key: string;
  value: string;
}

interface DraftItem {
  id: string;
  masterItemId: string;
  code: string;
  name: string;
  unit: string;
  quantity: number;
  specs: DraftSpecPair[];
}

export const CreateRequisitionModal: React.FC = () => {
  const {
    isCreateModalOpen,
    closeCreateModal,
    projects,
    masterItems,
    createRequisition,
    currentUser,
    setActiveTab
  } = useWorkflow();

  const [category, setCategory] = useState<RequisitionCategory>('MATERIAL');
  const [projectId, setProjectId] = useState<string>(projects[0]?.id || 'PRJ-01');
  const [formError, setFormError] = useState<string | null>(null);

  const buildDraftFromMaster = (master: MasterCatalogItem | undefined, rowId?: string): DraftItem => {
    if (!master) {
      return {
        id: rowId || `item-draft-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        masterItemId: '',
        code: '',
        name: '',
        unit: '',
        quantity: 1,
        specs: []
      };
    }

    const defaultUom = master.allowedUoms.find((u) => u.isDefault) || master.allowedUoms[0];
    const specs: DraftSpecPair[] = Object.entries(master.defaultSpecifications).map(([k, v], idx) => ({
      id: `sp-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
      key: k,
      value: v
    }));

    return {
      id: rowId || `item-draft-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      masterItemId: master.id,
      code: master.code,
      name: master.name,
      unit: defaultUom?.uom || master.baseUom,
      quantity: 1,
      specs
    };
  };

  const getActiveMasterForCategory = (cat: RequisitionCategory) =>
    masterItems.filter((m) => m.category === cat && m.isActive);

  const [items, setItems] = useState<DraftItem[]>(() => [
    buildDraftFromMaster(undefined, 'item-draft-1')
  ]);

  useEffect(() => {
    if (isCreateModalOpen) {
      setFormError(null);
    }
  }, [isCreateModalOpen]);

  useEffect(() => {
    if (projects.length > 0 && !projects.some((p) => p.id === projectId)) {
      setProjectId(projects[0].id);
    }
  }, [projects, projectId, isCreateModalOpen]);

  if (!isCreateModalOpen) return null;

  const selectedProject = projects.find((p) => p.id === projectId) || projects[0];
  const categoryCatalog = getActiveMasterForCategory(category);

  const handleCategoryChange = (newCat: RequisitionCategory) => {
    setCategory(newCat);
    setItems([buildDraftFromMaster(undefined, `item-draft-${Date.now()}`)]);
  };

  const handleMasterItemSelect = (rowId: string, selectedMaster: MasterCatalogItem) => {
    setItems((prev) =>
      prev.map((row) => (row.id === rowId ? buildDraftFromMaster(selectedMaster, row.id) : row))
    );
  };

  const handleMasterItemClear = (rowId: string) => {
    setItems((prev) =>
      prev.map((row) =>
        row.id === rowId ? buildDraftFromMaster(undefined, row.id) : row
      )
    );
  };

  const handleUomSelect = (rowId: string, newUomName: string) => {
    setItems((prev) =>
      prev.map((row) => (row.id === rowId ? { ...row, unit: newUomName } : row))
    );
  };

  const addItemRow = () => {
    setItems((prev) => [...prev, buildDraftFromMaster(undefined)]);
  };

  const removeItemRow = (id: string) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const updateItemQuantity = (id: string, value: number) => {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, quantity: value } : i))
    );
  };

  const addCustomSpecToRow = (rowId: string) => {
    setItems((prev) =>
      prev.map((row) =>
        row.id === rowId
          ? {
              ...row,
              specs: [
                ...row.specs,
                { id: `sp-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`, key: '', value: '' }
              ]
            }
          : row
      )
    );
  };

  const updateRowSpec = (rowId: string, specId: string, field: 'key' | 'value', val: string) => {
    setItems((prev) =>
      prev.map((row) =>
        row.id === rowId
          ? {
              ...row,
              specs: row.specs.map((s) => (s.id === specId ? { ...s, [field]: val } : s))
            }
          : row
      )
    );
  };

  const removeRowSpec = (rowId: string, specId: string) => {
    setItems((prev) =>
      prev.map((row) =>
        row.id === rowId
          ? { ...row, specs: row.specs.filter((s) => s.id !== specId) }
          : row
      )
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const invalidRow = items.find((i) => !i.masterItemId || !i.name.trim() || !i.unit.trim());
    if (invalidRow) {
      setFormError('Every line item must select a valid Master Catalog item and Unit of Measurement.');
      return;
    }

    createRequisition({
      category,
      projectId,
      items: items.map((it) => {
        const specsRecord: Record<string, string> = {};
        it.specs.forEach((sp) => {
          if (sp.key.trim()) {
            specsRecord[sp.key.trim()] = sp.value.trim() || 'Standard';
          }
        });

        return {
          masterItemId: it.masterItemId,
          code: it.code,
          name: it.name,
          category,
          specifications: specsRecord,
          quantityRequested: Number(it.quantity) || 1,
          unitOfMeasure: it.unit
        };
      })
    });

    // Reset rows for next requisition
    setItems([buildDraftFromMaster(undefined, `item-draft-${Date.now()}`)]);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-3xl rounded-xl shadow-2xl overflow-hidden my-6 animate-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/90">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-cyan-400" />
              <span>Raise Request</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Select a project, search items from Master Data, and specify quantities and Units of Measurement.
            </p>
          </div>
          <button
            type="button"
            onClick={closeCreateModal}
            className="p-1.5 text-slate-400 hover:text-white rounded-md hover:bg-slate-800 cursor-pointer"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[82vh] overflow-y-auto">
          {formError && (
            <div className="p-3 bg-rose-950/60 border border-rose-700/60 rounded-lg text-xs text-rose-200 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {/* Category Switch & Project Selector */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Category
              </label>
              <div className="grid grid-cols-3 gap-2 bg-slate-800/80 p-1 rounded-lg border border-slate-700/70">
                {(['MATERIAL', 'SERVICE', 'MACHINE'] as RequisitionCategory[]).map((cat) => (
                  <button
                    type="button"
                    key={cat}
                    onClick={() => handleCategoryChange(cat)}
                    className={`py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer ${
                      category === cat
                        ? 'bg-cyan-500 text-slate-950 shadow-sm'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {cat === 'MATERIAL' ? 'Material' : cat === 'SERVICE' ? 'Service' : 'Machinery'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Project & Approving PM
              </label>
              <select
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                className="w-full text-xs bg-slate-800 border border-slate-700 text-slate-100 rounded-lg px-3 py-2 focus:ring-1 focus:ring-cyan-500 focus:outline-none cursor-pointer"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} (PM: {p.projectManagerName})
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-slate-400 mt-1">
                Routed to <span className="text-cyan-300 font-medium">{selectedProject?.projectManagerName || 'Assigned PM'}</span> for PM approval.
              </p>
            </div>
          </div>

          {/* Master Data Line Items Selector */}
          <div className="border border-slate-800 rounded-lg bg-slate-900/40">
            <div className="px-4 py-3 bg-slate-800/60 border-b border-slate-800 rounded-t-lg flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Requested Items ({items.length})</span>
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    closeCreateModal();
                    setActiveTab('MASTER_DATA');
                  }}
                  className="flex items-center gap-1 text-xs text-slate-300 hover:text-cyan-300 px-2.5 py-1 bg-slate-900 border border-slate-700 rounded cursor-pointer"
                >
                  <Database className="w-3.5 h-3.5" />
                  <span>Manage Master Data</span>
                </button>
                <button
                  type="button"
                  disabled={categoryCatalog.length === 0}
                  onClick={addItemRow}
                  className="flex items-center gap-1 text-xs text-cyan-400 hover:text-cyan-300 font-semibold px-2.5 py-1 bg-cyan-950/60 border border-cyan-800/60 rounded cursor-pointer disabled:opacity-50"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Item</span>
                </button>
              </div>
            </div>

            <div className="p-4 space-y-3">
              {categoryCatalog.length === 0 ? (
                <div className="p-6 text-center bg-slate-800/30 rounded-lg border border-slate-800 space-y-2">
                  <p className="text-xs text-amber-300 font-medium">
                    No active {category.toLowerCase()} items found in Master Data.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      closeCreateModal();
                      setActiveTab('MASTER_DATA');
                    }}
                    className="px-3 py-1.5 text-xs font-semibold bg-cyan-500 text-slate-950 rounded cursor-pointer"
                  >
                    Create Master {category} Item First
                  </button>
                </div>
              ) : (
                items.map((item, idx) => {
                  const selectedMaster = categoryCatalog.find((m) => m.id === item.masterItemId);
                  const allowedUoms = selectedMaster?.allowedUoms || [];
                  const selectedUomObj = allowedUoms.find((u) => u.uom === item.unit);

                  return (
                    <div
                      key={item.id}
                      className="p-3 bg-slate-800/40 rounded-lg border border-slate-700/50 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-mono text-cyan-400 font-bold">
                            Item #{idx + 1}
                          </span>
                          {item.code && (
                            <>
                              <span className="text-slate-600">·</span>
                              <span className="font-mono text-slate-300">{item.code}</span>
                            </>
                          )}
                        </div>
                        {items.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeItemRow(item.id)}
                            className="text-slate-400 hover:text-rose-400 p-1 rounded cursor-pointer"
                            title="Remove Item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      {/* Primary Row: Master Catalog Typeahead Search, Qty, UOM Dropdown */}
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
                        <div className="md:col-span-6">
                          <label className="text-[10px] text-slate-400 block mb-0.5">
                            Search Master {category === 'MATERIAL' ? 'Material' : category === 'SERVICE' ? 'Service' : 'Machinery'} *
                          </label>
                          <MasterItemAutocomplete
                            catalog={categoryCatalog}
                            selectedMasterId={item.masterItemId}
                            initialText={item.name}
                            placeholder={
                              category === 'MATERIAL'
                                ? 'Type item name (e.g. Cable, Rebar, HDPE)...'
                                : category === 'SERVICE'
                                ? 'Type service name (e.g. Ultrasonic, Hydrostatic)...'
                                : 'Type machine name (e.g. Crane, Pile, Generator)...'
                            }
                            onSelect={(selected) => handleMasterItemSelect(item.id, selected)}
                            onClear={() => handleMasterItemClear(item.id)}
                            onManageMasterData={() => {
                              closeCreateModal();
                              setActiveTab('MASTER_DATA');
                            }}
                          />
                        </div>

                        <div className="md:col-span-2">
                          <label className="text-[10px] text-slate-400 block mb-0.5">Quantity *</label>
                          <input
                            type="number"
                            min="1"
                            value={item.quantity}
                            onChange={(e) =>
                              updateItemQuantity(item.id, Math.max(1, parseInt(e.target.value) || 1))
                            }
                            className="w-full text-xs font-mono tabular-nums bg-slate-900 border border-slate-700 text-slate-100 rounded px-2.5 py-1.5 focus:outline-none"
                          />
                        </div>

                        <div className="md:col-span-4">
                          <label className="text-[10px] text-slate-400 block mb-0.5">
                            Unit of Measurement {selectedMaster ? `(${allowedUoms.length} ${allowedUoms.length === 1 ? 'option' : 'options'})` : ''} *
                          </label>
                          <select
                            value={item.unit}
                            disabled={!selectedMaster}
                            onChange={(e) => handleUomSelect(item.id, e.target.value)}
                            className="w-full text-xs bg-slate-900 border border-slate-700 text-cyan-300 font-medium rounded px-2.5 py-1.5 focus:ring-1 focus:ring-cyan-500 focus:outline-none cursor-pointer disabled:opacity-50 disabled:text-slate-500"
                          >
                            {!selectedMaster ? (
                              <option value="">Select an item first...</option>
                            ) : (
                              allowedUoms.map((u) => (
                                <option key={u.id} value={u.uom}>
                                  {u.uom}
                                </option>
                              ))
                            )}
                          </select>
                          {selectedMaster && selectedUomObj && selectedUomObj.uom !== selectedMaster.baseUom && (
                            <span className="text-[10px] text-slate-400 block mt-0.5 font-mono">
                              1 {selectedUomObj.uom} = {selectedUomObj.conversionFactorToBase} {selectedMaster.baseUom}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Dynamic Customizable Specifications */}
                      {selectedMaster && (
                        <div className="pt-2 border-t border-slate-700/40 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] text-slate-400 font-medium">
                              Specifications (customizable)
                            </span>
                            <button
                              type="button"
                              onClick={() => addCustomSpecToRow(item.id)}
                              className="text-[11px] text-cyan-400 hover:text-cyan-300 flex items-center gap-1 cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                              <span>Add Spec</span>
                            </button>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            {item.specs.map((sp) => (
                              <div key={sp.id} className="flex items-center gap-1.5">
                                <input
                                  type="text"
                                  placeholder="Attribute"
                                  value={sp.key}
                                  onChange={(e) => updateRowSpec(item.id, sp.id, 'key', e.target.value)}
                                  className="w-2/5 text-[11px] bg-slate-900/60 border border-slate-700/60 text-slate-300 rounded px-2 py-1"
                                />
                                <input
                                  type="text"
                                  placeholder="Value"
                                  value={sp.value}
                                  onChange={(e) => updateRowSpec(item.id, sp.id, 'value', e.target.value)}
                                  className="flex-1 text-xs bg-slate-900 border border-slate-700 text-slate-200 rounded px-2 py-1 focus:outline-none"
                                />
                                <button
                                  type="button"
                                  onClick={() => removeRowSpec(item.id, sp.id)}
                                  className="p-1 text-slate-500 hover:text-rose-400 cursor-pointer"
                                  title="Remove specification"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Requester Footer Info */}
            <div className="px-4 py-2.5 bg-slate-800/80 border-t border-slate-800 rounded-b-lg flex items-center justify-between text-xs text-slate-400">
              <div>
                <span>Requester: </span>
                <span className="text-white font-medium">{currentUser.name}</span>
                <span className="mx-1.5">·</span>
                <span>{currentUser.department}</span>
              </div>
              <span className="font-mono text-slate-300">
                {items.length} {items.length === 1 ? 'item' : 'items'}
              </span>
            </div>
          </div>

          {/* Footer Submit Buttons */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={closeCreateModal}
              className="px-4 py-2 text-xs font-medium text-slate-300 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={categoryCatalog.length === 0}
              className="px-5 py-2 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg transition-colors shadow-md cursor-pointer disabled:opacity-50"
            >
              Submit to PM for Approval
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
