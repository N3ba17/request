import React, { useState } from 'react';
import { useWorkflow, MasterItemInput } from '../context/WorkflowContext';
import { MasterCatalogItem, MasterItemUom, RequisitionCategory } from '../types';
import { STANDARD_UOM_OPTIONS } from '../data/mockDatabase';
import {
  Database,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Check,
  AlertCircle,
  Scale,
  SlidersHorizontal
} from 'lucide-react';

interface SpecPair {
  id: string;
  key: string;
  value: string;
}

export const MasterDataView: React.FC = () => {
  const {
    masterItems,
    createMasterItem,
    updateMasterItem,
    deleteMasterItem
  } = useWorkflow();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | RequisitionCategory>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');

  // Form Modal State (Create / Edit)
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MasterCatalogItem | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Form Fields
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState<RequisitionCategory>('MATERIAL');
  const [description, setDescription] = useState('');
  const [baseUom, setBaseUom] = useState('Pcs');
  const [isActive, setIsActive] = useState(true);
  const [allowedUoms, setAllowedUoms] = useState<MasterItemUom[]>([]);
  const [specPairs, setSpecPairs] = useState<SpecPair[]>([]);
  const [formError, setFormError] = useState<string | null>(null);

  // Filtered Master Items
  const filteredItems = masterItems.filter((item) => {
    if (selectedCategory !== 'ALL' && item.category !== selectedCategory) return false;
    if (statusFilter === 'ACTIVE' && !item.isActive) return false;
    if (statusFilter === 'INACTIVE' && item.isActive) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchCode = item.code.toLowerCase().includes(q);
      const matchName = item.name.toLowerCase().includes(q);
      const matchDesc = item.description.toLowerCase().includes(q);
      const matchUom = item.allowedUoms.some((u) => u.uom.toLowerCase().includes(q));
      if (!matchCode && !matchName && !matchDesc && !matchUom) return false;
    }
    return true;
  });

  // Summary counts
  const totalCount = masterItems.length;
  const materialCount = masterItems.filter((i) => i.category === 'MATERIAL').length;
  const serviceCount = masterItems.filter((i) => i.category === 'SERVICE').length;
  const machineCount = masterItems.filter((i) => i.category === 'MACHINE').length;
  const multiUomCount = masterItems.filter((i) => i.allowedUoms.length > 1).length;

  const openCreateForm = () => {
    setEditingItem(null);
    setCode('');
    setName('');
    setCategory('MATERIAL');
    setDescription('');
    setBaseUom('Pcs');
    setIsActive(true);
    setAllowedUoms([
      {
        id: `uom-${Date.now()}-1`,
        uom: 'Roll',
        conversionFactorToBase: 50,
        isDefault: true
      },
      {
        id: `uom-${Date.now()}-2`,
        uom: 'Pcs',
        conversionFactorToBase: 1,
        isDefault: false
      }
    ]);
    setSpecPairs([
      { id: `spec-${Date.now()}-1`, key: 'Standard', value: '' },
      { id: `spec-${Date.now()}-2`, key: 'Grade / Rating', value: '' }
    ]);
    setFormError(null);
    setIsFormOpen(true);
  };

  const openEditForm = (item: MasterCatalogItem) => {
    setEditingItem(item);
    setCode(item.code);
    setName(item.name);
    setCategory(item.category);
    setDescription(item.description);
    setBaseUom(item.baseUom);
    setIsActive(item.isActive);
    setAllowedUoms(item.allowedUoms.map((u) => ({ ...u })));
    setSpecPairs(
      Object.entries(item.defaultSpecifications).map(([k, v], idx) => ({
        id: `spec-${Date.now()}-${idx}`,
        key: k,
        value: v
      }))
    );
    setFormError(null);
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingItem(null);
    setFormError(null);
  };

  const addUomRow = () => {
    const usedUoms = new Set(allowedUoms.map((u) => u.uom));
    const nextOption = STANDARD_UOM_OPTIONS.find((opt) => !usedUoms.has(opt)) || 'Units';
    setAllowedUoms((prev) => [
      ...prev,
      {
        id: `uom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        uom: nextOption,
        conversionFactorToBase: 1,
        unitPrice: 0,
        isDefault: prev.length === 0
      }
    ]);
  };

  const updateUomRow = (id: string, field: keyof MasterItemUom, value: any) => {
    setAllowedUoms((prev) =>
      prev.map((u) => {
        if (field === 'isDefault') {
          return { ...u, isDefault: u.id === id };
        }
        return u.id === id ? { ...u, [field]: value } : u;
      })
    );
  };

  const removeUomRow = (id: string) => {
    if (allowedUoms.length <= 1) return;
    setAllowedUoms((prev) => {
      const remaining = prev.filter((u) => u.id !== id);
      if (!remaining.some((u) => u.isDefault) && remaining.length > 0) {
        remaining[0].isDefault = true;
      }
      return remaining;
    });
  };

  const addSpecPair = () => {
    setSpecPairs((prev) => [
      ...prev,
      { id: `spec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, key: '', value: '' }
    ]);
  };

  const updateSpecPair = (id: string, field: 'key' | 'value', val: string) => {
    setSpecPairs((prev) => prev.map((s) => (s.id === id ? { ...s, [field]: val } : s)));
  };

  const removeSpecPair = (id: string) => {
    setSpecPairs((prev) => prev.filter((s) => s.id !== id));
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const normalizedCode = code.trim().toUpperCase();
    if (!normalizedCode) {
      setFormError('Item SKU / Code is required.');
      return;
    }
    if (!name.trim()) {
      setFormError('Item Name is required.');
      return;
    }

    // Duplicate SKU check
    const duplicate = masterItems.find(
      (i) => i.code.toUpperCase() === normalizedCode && i.id !== editingItem?.id
    );
    if (duplicate) {
      setFormError(`An item with code "${normalizedCode}" already exists in the catalog.`);
      return;
    }

    // UOM validation
    const cleanedUoms = allowedUoms
      .map((u) => ({
        ...u,
        uom: u.uom.trim(),
        conversionFactorToBase: Number(u.conversionFactorToBase) || 1
      }))
      .filter((u) => u.uom.length > 0);

    if (cleanedUoms.length === 0) {
      setFormError('At least one valid Unit of Measurement (UOM) is required.');
      return;
    }

    const uomNames = cleanedUoms.map((u) => u.uom.toLowerCase());
    if (new Set(uomNames).size !== uomNames.length) {
      setFormError('Duplicate Units of Measurement are not allowed on the same master item.');
      return;
    }

    if (!cleanedUoms.some((u) => u.isDefault)) {
      cleanedUoms[0].isDefault = true;
    }

    const defaultSpecs: Record<string, string> = {};
    specPairs.forEach((sp) => {
      const k = sp.key.trim();
      const v = sp.value.trim();
      if (k) {
        defaultSpecs[k] = v || 'Standard';
      }
    });

    const payload: MasterItemInput = {
      code: normalizedCode,
      name: name.trim(),
      category,
      description: description.trim(),
      baseUom: baseUom.trim() || cleanedUoms[0].uom,
      allowedUoms: cleanedUoms,
      defaultSpecifications: defaultSpecs,
      isActive
    };

    if (editingItem) {
      updateMasterItem(editingItem.id, payload);
    } else {
      createMasterItem(payload);
    }

    closeForm();
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <Database className="w-5 h-5 text-cyan-400" />
            <span>Master Data Catalog & Unit of Measurement Registry</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Centralized CRUD governance for Materials, Services, and Machinery with multi-UOM conversions and standard pricing.
          </p>
        </div>

        <button
          onClick={openCreateForm}
          className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg transition-colors shadow-sm cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>Add Master Item</span>
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-xl space-y-1.5">
          <span className="text-xs text-slate-400">Total Master Catalog Items</span>
          <div className="text-2xl font-bold font-mono tabular-nums text-white">
            {totalCount}
          </div>
          <p className="text-xs text-slate-500">
            {masterItems.filter((i) => i.isActive).length} active for requisitions
          </p>
        </div>

        <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-xl space-y-1.5">
          <span className="text-xs text-slate-400">Material SKUs</span>
          <div className="text-2xl font-bold font-mono tabular-nums text-cyan-400">
            {materialCount}
          </div>
          <p className="text-xs text-slate-500">Consumables, cables, structural steel</p>
        </div>

        <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-xl space-y-1.5">
          <span className="text-xs text-slate-400">Multi-UOM Configured Items</span>
          <div className="text-2xl font-bold font-mono tabular-nums text-emerald-400">
            {multiUomCount}
          </div>
          <p className="text-xs text-slate-500">Supports Roll / Pcs / Box / Meters</p>
        </div>

        <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-xl space-y-1.5">
          <span className="text-xs text-slate-400">Services & Machinery</span>
          <div className="text-2xl font-bold font-mono tabular-nums text-amber-300">
            {serviceCount + machineCount}
          </div>
          <p className="text-xs text-slate-500">
            {serviceCount} Services · {machineCount} Machinery
          </p>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[260px]">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by SKU code, item name, or UOM (e.g. Roll, Pcs)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs pl-9 pr-4 py-2 bg-slate-800 border border-slate-700 text-slate-100 rounded-lg focus:ring-1 focus:ring-cyan-500 focus:outline-none"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'ALL' | 'ACTIVE' | 'INACTIVE')}
            className="text-xs py-2 px-3 bg-slate-800 border border-slate-700 text-slate-100 rounded-lg focus:ring-1 focus:ring-cyan-500 focus:outline-none cursor-pointer"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active Only</option>
            <option value="INACTIVE">Inactive Only</option>
          </select>
        </div>

        {/* Category segmented control */}
        <div className="flex items-center gap-1 p-1 bg-slate-800 rounded-lg">
          {(['ALL', 'MATERIAL', 'SERVICE', 'MACHINE'] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-cyan-500 text-slate-950 font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {cat === 'ALL' ? 'All Types' : cat === 'MATERIAL' ? 'Material' : cat === 'SERVICE' ? 'Service' : 'Machinery'}
            </button>
          ))}
        </div>
      </div>

      {/* Master Data Table */}
      <div className="border border-slate-800 bg-slate-900/80 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-800/40 text-slate-400 font-medium">
                <th className="py-3 px-4">SKU Code & Item</th>
                <th className="py-3 px-4">Category & Status</th>
                <th className="py-3 px-4">Allowed UOMs & Conversions</th>
                <th className="py-3 px-4">Default Specifications</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-xs text-slate-500">
                    No master catalog items found matching your criteria.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-800/30 transition-colors align-top">
                    <td className="py-3.5 px-4 max-w-xs">
                      <span className="font-mono font-bold text-cyan-400 block">
                        {item.code}
                      </span>
                      <span className="font-semibold text-slate-100 block mt-0.5">
                        {item.name}
                      </span>
                      {item.description && (
                        <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">
                          {item.description}
                        </p>
                      )}
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="text-xs font-medium text-slate-200 block">
                        {item.category}
                      </span>
                      <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-1.5">
                        <span>Base: {item.baseUom}</span>
                        <span aria-hidden="true">·</span>
                        <span className={item.isActive ? 'text-emerald-400' : 'text-slate-500'}>
                          {item.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="space-y-1 font-mono">
                        {item.allowedUoms.map((u) => (
                          <div
                            key={u.id}
                            className="flex items-center justify-between gap-4 text-[11px] bg-slate-800/40 px-2.5 py-1 rounded border border-slate-800"
                          >
                            <div className="flex items-center gap-1.5">
                              <span className="text-slate-100 font-semibold">{u.uom}</span>
                              {u.isDefault && (
                                <span className="text-[10px] text-cyan-400 font-sans">
                                  (Default)
                                </span>
                              )}
                            </div>
                            {u.uom !== item.baseUom && (
                              <span className="text-slate-400 font-sans">
                                1 {u.uom} = {u.conversionFactorToBase} {item.baseUom}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 max-w-xs">
                      {Object.keys(item.defaultSpecifications).length === 0 ? (
                        <span className="text-slate-500 text-[11px]">No default specs</span>
                      ) : (
                        <div className="space-y-1">
                          {Object.entries(item.defaultSpecifications).map(([k, v]) => (
                            <div key={k} className="text-[11px]">
                              <span className="text-slate-500">{k}: </span>
                              <span className="text-slate-300">{v}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      {deleteConfirmId === item.id ? (
                        <div className="inline-flex items-center gap-1.5 bg-rose-950/60 border border-rose-800/60 px-2 py-1 rounded">
                          <span className="text-[11px] text-rose-200 mr-1">Delete?</span>
                          <button
                            type="button"
                            onClick={() => {
                              deleteMasterItem(item.id);
                              setDeleteConfirmId(null);
                            }}
                            className="px-2 py-0.5 text-[11px] font-semibold bg-rose-500 text-white rounded hover:bg-rose-400 cursor-pointer"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteConfirmId(null)}
                            className="px-2 py-0.5 text-[11px] text-slate-300 hover:text-white cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditForm(item)}
                            className="p-1.5 text-slate-300 hover:text-cyan-400 bg-slate-800 hover:bg-slate-700/80 border border-slate-700 rounded transition-colors cursor-pointer"
                            title="Edit master item"
                            aria-label={`Edit ${item.name}`}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteConfirmId(item.id)}
                            className="p-1.5 text-slate-300 hover:text-rose-400 bg-slate-800 hover:bg-slate-700/80 border border-slate-700 rounded transition-colors cursor-pointer"
                            title="Delete master item"
                            aria-label={`Delete ${item.name}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="px-5 py-3 bg-slate-800/40 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400 font-mono">
          <span>
            Showing {filteredItems.length} of {masterItems.length} Master Catalog Records
          </span>
          <span>
            All Requisition Forms Pull Live From This Registry
          </span>
        </div>
      </div>

      {/* CREATE / EDIT MASTER ITEM MODAL */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-3xl rounded-xl shadow-2xl overflow-hidden my-6 animate-in zoom-in-95 duration-150">
            <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900">
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <Database className="w-4 h-4 text-cyan-400" />
                  <span>{editingItem ? `Edit Master Item: ${editingItem.code}` : 'Create Master Catalog Item'}</span>
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Configure SKU metadata, multiple Units of Measurement (e.g. Roll & Pcs), and default specs.
                </p>
              </div>
              <button
                type="button"
                onClick={closeForm}
                className="p-1.5 text-slate-400 hover:text-white rounded-md hover:bg-slate-800 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
              {formError && (
                <div className="p-3 bg-rose-950/60 border border-rose-700/60 rounded-lg text-xs text-rose-200 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Category & Active toggle */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Catalog Category *
                  </label>
                  <div className="grid grid-cols-3 gap-2 bg-slate-800/80 p-1 rounded-lg border border-slate-700/70">
                    {(['MATERIAL', 'SERVICE', 'MACHINE'] as RequisitionCategory[]).map((cat) => (
                      <button
                        type="button"
                        key={cat}
                        onClick={() => setCategory(cat)}
                        className={`py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer ${
                          category === cat
                            ? 'bg-cyan-500 text-slate-950'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {cat === 'MATERIAL' ? 'Material' : cat === 'SERVICE' ? 'Service' : 'Machinery'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-end justify-between gap-4">
                  <div className="flex-1">
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Base Reference UOM *
                    </label>
                    <input
                      type="text"
                      list="standard-uom-list"
                      value={baseUom}
                      onChange={(e) => setBaseUom(e.target.value)}
                      placeholder="e.g., Pcs, Meters, Days"
                      className="w-full text-xs bg-slate-800 border border-slate-700 text-slate-100 rounded-lg px-3 py-2 focus:ring-1 focus:ring-cyan-500 focus:outline-none"
                    />
                  </div>
                  <label className="flex items-center gap-2 text-xs text-slate-300 pb-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isActive}
                      onChange={(e) => setIsActive(e.target.checked)}
                      className="rounded border-slate-700 text-cyan-500 focus:ring-0"
                    />
                    <span>Active in Request Forms</span>
                  </label>
                </div>
              </div>

              {/* Code & Name */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-4">
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Item Code / SKU *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., MAT-CBL-25MM"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    className="w-full text-xs font-mono uppercase bg-slate-800 border border-slate-700 text-cyan-300 rounded-lg px-3 py-2 focus:ring-1 focus:ring-cyan-500 focus:outline-none"
                  />
                </div>
                <div className="md:col-span-8">
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Standard Item Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Armored Copper Control Cable 12-Core"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full text-xs bg-slate-800 border border-slate-700 text-slate-100 rounded-lg px-3 py-2 focus:ring-1 focus:ring-cyan-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Catalog Description
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Standard procurement description, usage notes, or approved vendor standard..."
                  className="w-full text-xs bg-slate-800 border border-slate-700 text-slate-100 rounded-lg px-3 py-2 focus:ring-1 focus:ring-cyan-500 focus:outline-none"
                />
              </div>

              {/* MULTIPLE UOM SECTION */}
              <div className="border border-slate-800 rounded-lg overflow-hidden bg-slate-900/40">
                <div className="px-4 py-2.5 bg-slate-800/60 border-b border-slate-800 flex items-center justify-between">
                  <div>
                    <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                      <Scale className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Allowed Units of Measurement (Multi-UOM & Conversion)</span>
                    </h3>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Add multiple UOMs (e.g., Roll and Pcs) so requesters can select their preferred unit when creating a request.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addUomRow}
                    className="flex items-center gap-1 text-xs text-cyan-400 hover:text-cyan-300 font-semibold px-2.5 py-1 bg-cyan-950/60 border border-cyan-800/60 rounded cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add UOM</span>
                  </button>
                </div>

                <div className="p-3 space-y-2">
                  <div className="grid grid-cols-12 gap-2 text-[10px] text-slate-400 px-2 font-semibold">
                    <div className="col-span-5">Unit of Measurement</div>
                    <div className="col-span-4">Equiv. in {baseUom || 'Base'}</div>
                    <div className="col-span-3 text-right">Default / Remove</div>
                  </div>

                  {allowedUoms.map((u) => (
                    <div
                      key={u.id}
                      className="grid grid-cols-12 gap-2 items-center bg-slate-800/40 p-2 rounded border border-slate-700/50"
                    >
                      <div className="col-span-5">
                        <input
                          type="text"
                          list="standard-uom-list"
                          value={u.uom}
                          onChange={(e) => updateUomRow(u.id, 'uom', e.target.value)}
                          placeholder="Roll, Pcs, Box..."
                          className="w-full text-xs bg-slate-900 border border-slate-700 text-slate-100 rounded px-2 py-1.5 focus:outline-none"
                        />
                      </div>
                      <div className="col-span-4">
                        <input
                          type="number"
                          min="0.01"
                          step="any"
                          value={u.conversionFactorToBase}
                          onChange={(e) =>
                            updateUomRow(u.id, 'conversionFactorToBase', parseFloat(e.target.value) || 1)
                          }
                          className="w-full text-xs font-mono tabular-nums bg-slate-900 border border-slate-700 text-slate-100 rounded px-2 py-1.5 focus:outline-none"
                        />
                      </div>
                      <div className="col-span-3 flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => updateUomRow(u.id, 'isDefault', true)}
                          className={`px-2 py-1 text-[10px] font-semibold rounded cursor-pointer ${
                            u.isDefault
                              ? 'bg-cyan-500 text-slate-950'
                              : 'bg-slate-900 text-slate-400 border border-slate-700 hover:text-white'
                          }`}
                          title="Set as default UOM"
                        >
                          {u.isDefault ? 'Default' : 'Set'}
                        </button>
                        {allowedUoms.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeUomRow(u.id)}
                            className="p-1 text-slate-400 hover:text-rose-400 cursor-pointer"
                            title="Remove UOM"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* DEFAULT TECHNICAL SPECIFICATIONS */}
              <div className="border border-slate-800 rounded-lg overflow-hidden bg-slate-900/40">
                <div className="px-4 py-2.5 bg-slate-800/60 border-b border-slate-800 flex items-center justify-between">
                  <div>
                    <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                      <SlidersHorizontal className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Default Technical Specifications ({specPairs.length})</span>
                    </h3>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Automatically pre-filled when a requester selects this item from the catalog.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addSpecPair}
                    className="flex items-center gap-1 text-xs text-cyan-400 hover:text-cyan-300 font-semibold px-2.5 py-1 bg-cyan-950/60 border border-cyan-800/60 rounded cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Attribute</span>
                  </button>
                </div>

                <div className="p-3 space-y-2">
                  {specPairs.length === 0 ? (
                    <p className="text-xs text-slate-500 text-center py-2">
                      No technical attributes configured. Click "Add Attribute" to define standard specs.
                    </p>
                  ) : (
                    specPairs.map((sp) => (
                      <div key={sp.id} className="flex items-center gap-2">
                        <input
                          type="text"
                          placeholder="Attribute (e.g. Grade, Voltage)"
                          value={sp.key}
                          onChange={(e) => updateSpecPair(sp.id, 'key', e.target.value)}
                          className="w-1/3 text-xs bg-slate-900 border border-slate-700 text-slate-300 rounded px-2.5 py-1.5 focus:outline-none"
                        />
                        <input
                          type="text"
                          placeholder="Standard Value (e.g. ASTM A615)"
                          value={sp.value}
                          onChange={(e) => updateSpecPair(sp.id, 'value', e.target.value)}
                          className="flex-1 text-xs bg-slate-900 border border-slate-700 text-slate-100 rounded px-2.5 py-1.5 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => removeSpecPair(sp.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-400 cursor-pointer"
                          title="Remove attribute"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <datalist id="standard-uom-list">
                {STANDARD_UOM_OPTIONS.map((opt) => (
                  <option key={opt} value={opt} />
                ))}
              </datalist>

              {/* Form Footer */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={closeForm}
                  className="px-4 py-2 text-xs font-medium text-slate-300 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg transition-colors shadow-md cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{editingItem ? 'Save Catalog Changes' : 'Create Master Item'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
