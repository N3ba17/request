import {
  Project,
  UserProfile,
  Requisition,
  PushNotification,
  StageBottleneckMetric,
  MasterCatalogItem
} from '../types';

export const INITIAL_USERS: UserProfile[] = [
  {
    id: 'USR-001',
    name: 'Elena Rostova',
    role: 'REQUESTER',
    title: 'Lead Site Civil Engineer',
    department: 'Civil Works & Construction',
    assignedProjectIds: ['PRJ-01', 'PRJ-03'],
    avatarColor: 'bg-emerald-600'
  },
  {
    id: 'USR-002',
    name: 'Marcus Vance',
    role: 'PROJECT_MANAGER',
    title: 'Senior Project Director',
    department: 'Infrastructure Delivery',
    assignedProjectIds: ['PRJ-01', 'PRJ-03'],
    avatarColor: 'bg-blue-600'
  },
  {
    id: 'USR-003',
    name: 'David Sterling',
    role: 'PROJECT_MANAGER',
    title: 'Capital Projects Manager',
    department: 'Heavy Industry & Energy',
    assignedProjectIds: ['PRJ-02', 'PRJ-04'],
    avatarColor: 'bg-indigo-600'
  },
  {
    id: 'USR-004',
    name: 'Sarah Jenkins',
    role: 'COMMERCIAL_MANAGER',
    title: 'Commercial & Finance Director',
    department: 'Commercial Governance & Procurement Board',
    avatarColor: 'bg-amber-600'
  },
  {
    id: 'USR-005',
    name: 'Kofi Mensah',
    role: 'STORE_MANAGER',
    title: 'Central Inventory & Warehouse Superintendent',
    department: 'Materials & Yard Logistics',
    avatarColor: 'bg-purple-600'
  },
  {
    id: 'USR-006',
    name: 'Aisha Patel',
    role: 'PROCUREMENT_LEAD',
    title: 'Strategic Sourcing & Reorder Specialist',
    department: 'Global Supply Chain & Vendor Operations',
    avatarColor: 'bg-cyan-600'
  },
  {
    id: 'USR-007',
    name: 'Evelyn Reed',
    role: 'AUDITOR_ADMIN',
    title: 'Chief Compliance & Quality Auditor',
    department: 'Regulatory Compliance & Internal Audit',
    avatarColor: 'bg-rose-600'
  }
];

export const INITIAL_PROJECTS: Project[] = [
  {
    id: 'PRJ-01',
    code: 'METRO-L4',
    name: 'Metro Rail Expansion - Line 4 Viaduct',
    client: 'Metropolitan Transit Authority',
    budgetAllocated: 14500000,
    budgetSpent: 8940000,
    projectManagerId: 'USR-002',
    projectManagerName: 'Marcus Vance',
    location: 'Sector 7 North Corridor'
  },
  {
    id: 'PRJ-02',
    code: 'PORT-TERM-B',
    name: 'Deepwater Container Port Terminal B',
    client: 'Maritime Port Authority',
    budgetAllocated: 28000000,
    budgetSpent: 16400000,
    projectManagerId: 'USR-003',
    projectManagerName: 'David Sterling',
    location: 'Coastal Berth 12'
  },
  {
    id: 'PRJ-03',
    code: 'SOLAR-500MW',
    name: 'Helios 500MW Photovoltaic Solar Farm',
    client: 'CleanPower Grid Consortium',
    budgetAllocated: 9200000,
    budgetSpent: 4120000,
    projectManagerId: 'USR-002',
    projectManagerName: 'Marcus Vance',
    location: 'Highland Plateau Basin'
  },
  {
    id: 'PRJ-04',
    code: 'PETRO-REVAMP',
    name: 'Petrochem Polyethylene Plant Revamp',
    client: 'Apex Energy Refining Ltd.',
    budgetAllocated: 34000000,
    budgetSpent: 21800000,
    projectManagerId: 'USR-003',
    projectManagerName: 'David Sterling',
    location: 'Industrial Chemical Complex B'
  }
];

export const INITIAL_REQUISITIONS: Requisition[] = [
  {
    id: 'REQ-2026-081',
    trackingNumber: 'TRK-90412',
    poNumber: 'PO-2026-4018',
    title: 'High-Tensile Rebar & Structural Anchor Bolts for Pier 14',
    category: 'MATERIAL',
    projectId: 'PRJ-01',
    projectName: 'Metro Rail Expansion - Line 4 Viaduct',
    projectManagerId: 'USR-002',
    projectManagerName: 'Marcus Vance',
    requesterId: 'USR-001',
    requesterName: 'Elena Rostova',
    requesterDepartment: 'Civil Works & Construction',
    urgency: 'URGENT',
    stage: 'PENDING_STORE_FULFILLMENT',
    createdAt: '2026-11-06T09:15:00Z',
    updatedAt: '2026-11-08T14:30:00Z',
    requiredByDate: '2026-11-14',
    costCenter: 'CC-CIVIL-401',
    deliveryLocation: 'Pier 14 Laydown Yard',
    purpose: 'Urgent foundation reinforcement for elevated rail viaduct section 4B following geological soil test verification.',
    currency: 'USD',
    subtotal: 78500,
    estimatedTax: 6280,
    totalAmount: 84780,
    currentStageDurationHours: 18.5,
    isBottleneck: false,
    items: [
      {
        id: 'ITEM-8101',
        code: 'MAT-ST-32MM',
        name: 'Deformed Steel Rebar 32mm Grade 60',
        category: 'MATERIAL',
        specifications: {
          'Standard': 'ASTM A615 / A615M',
          'Grade': 'Grade 60 (Yield 420 MPa)',
          'Cert Required': 'Mill Test Certificate 3.1 EN 10204',
          'Cut Length': '12.0 Meters Bundled'
        },
        quantityRequested: 45,
        unitOfMeasure: 'Metric Tons',
        estimatedUnitPrice: 950,
        totalEstimatedPrice: 42750,
        storeFulfillmentStatus: 'IN_STOCK'
      },
      {
        id: 'ITEM-8102',
        code: 'MAT-ANC-M36',
        name: 'Heavy Duty Structural Anchor Bolts M36x600mm',
        category: 'MATERIAL',
        specifications: {
          'Material': 'High Tensile Alloy Grade 8.8 Galvanized',
          'Thread Spec': 'ISO Metric Coarse Thread',
          'Coating': 'Hot-Dip Galvanized ISO 1461',
          'Accessories': 'Double Hex Nut & Heavy Washer included'
        },
        quantityRequested: 350,
        unitOfMeasure: 'Units',
        estimatedUnitPrice: 65,
        totalEstimatedPrice: 22750,
        storeFulfillmentStatus: 'PENDING'
      },
      {
        id: 'ITEM-8103',
        code: 'MAT-GRP-900',
        name: 'Non-Shrink Structural Cementitious Grout',
        category: 'MATERIAL',
        specifications: {
          'Compressive Strength': '90 MPa @ 28 Days',
          'Flowability': 'High Flow Self-Consolidating',
          'Packaging': '25kg Moisture-Proof Sacks'
        },
        quantityRequested: 260,
        unitOfMeasure: 'Bags (25kg)',
        estimatedUnitPrice: 50,
        totalEstimatedPrice: 13000,
        storeFulfillmentStatus: 'PENDING'
      }
    ],
    pmApproval: {
      approvedBy: 'Marcus Vance',
      approvedAt: '2026-11-07T11:20:00Z',
      comments: 'Technical specs conform to Viaduct Structural Sheet REV-C. Allocation under approved Q4 Capex budget.',
      budgetVerified: true
    },
    commercialApproval: {
      approvedBy: 'Sarah Jenkins',
      approvedAt: '2026-11-08T14:30:00Z',
      comments: 'Commercial terms approved. PO-2026-4018 issued under master procurement framework with 30-day payment cycle.',
      paymentTerms: 'Net 30 Days EOM',
      poGenerated: true,
      poNumber: 'PO-2026-4018'
    },
    auditTrail: [
      {
        id: 'AUD-81-01',
        timestamp: '2026-11-06T09:15:00Z',
        actorName: 'Elena Rostova',
        actorRole: 'REQUESTER',
        action: 'SUBMITTED',
        stageFrom: 'DRAFT',
        stageTo: 'PENDING_PM_APPROVAL',
        comment: 'Requisition submitted for urgent pier 14 rebar and anchor bolts.'
      },
      {
        id: 'AUD-81-02',
        timestamp: '2026-11-07T11:20:00Z',
        actorName: 'Marcus Vance',
        actorRole: 'PROJECT_MANAGER',
        action: 'PM_APPROVED',
        stageFrom: 'PENDING_PM_APPROVAL',
        stageTo: 'PENDING_COMMERCIAL',
        comment: 'Approved. Line 4 budget allocated.'
      },
      {
        id: 'AUD-81-03',
        timestamp: '2026-11-08T14:30:00Z',
        actorName: 'Sarah Jenkins',
        actorRole: 'COMMERCIAL_MANAGER',
        action: 'COMMERCIAL_APPROVED',
        stageFrom: 'PENDING_COMMERCIAL',
        stageTo: 'PENDING_STORE_FULFILLMENT',
        comment: 'Commercial sign-off completed. PO-2026-4018 forwarded to central warehouse for dispatch or stock verification.'
      }
    ]
  },
  {
    id: 'REQ-2026-077',
    trackingNumber: 'TRK-88390',
    title: 'NDT Ultrasonic & Radiographic Weld Inspection Service',
    category: 'SERVICE',
    projectId: 'PRJ-04',
    projectName: 'Petrochem Polyethylene Plant Revamp',
    projectManagerId: 'USR-003',
    projectManagerName: 'David Sterling',
    requesterId: 'USR-001',
    requesterName: 'Elena Rostova',
    requesterDepartment: 'Quality Assurance & Mechanical',
    urgency: 'STANDARD',
    stage: 'PENDING_COMMERCIAL',
    createdAt: '2026-11-05T08:00:00Z',
    updatedAt: '2026-11-06T10:00:00Z',
    requiredByDate: '2026-11-18',
    costCenter: 'CC-QA-902',
    deliveryLocation: 'Reformed Gas Reactor Unit 2',
    purpose: '100% volumetric non-destructive testing of high-pressure stainless steel welds on primary catalytic reactor vessel.',
    currency: 'USD',
    subtotal: 42000,
    estimatedTax: 3360,
    totalAmount: 45360,
    currentStageDurationHours: 67.2,
    isBottleneck: true,
    bottleneckReason: 'Pending Commercial review for >48h. Requires multi-vendor rate comparison for specialized ultrasonic testing crew.',
    items: [
      {
        id: 'ITEM-7701',
        code: 'SVC-NDT-UT',
        name: 'Phased Array Ultrasonic Testing (PAUT)',
        category: 'SERVICE',
        specifications: {
          'Inspection Code': 'ASME Section VIII Div 1 & ASME B31.3',
          'Inspector Cert': 'ASNT Level III / PCN Level II',
          'Reporting': 'Digital weld scan mapping & defect sizing report within 24h',
          'Duration': '10 Working Days (2 shifts/day)'
        },
        quantityRequested: 80,
        unitOfMeasure: 'Weld Joints',
        estimatedUnitPrice: 320,
        totalEstimatedPrice: 25600,
        storeFulfillmentStatus: 'PENDING'
      },
      {
        id: 'ITEM-7702',
        code: 'SVC-RAD-XRAY',
        name: 'Radiographic Gamma Ray Testing & Film Digitization',
        category: 'SERVICE',
        specifications: {
          'Source': 'Selenium-75 / Iridium-192 isotope',
          'Film Class': 'Class 1 high sensitivity industrial radiographic film',
          'Safety': 'Radiation boundary exclusion zone & licensed RSO officer'
        },
        quantityRequested: 40,
        unitOfMeasure: 'Shots / Exposures',
        estimatedUnitPrice: 410,
        totalEstimatedPrice: 16400,
        storeFulfillmentStatus: 'PENDING'
      }
    ],
    pmApproval: {
      approvedBy: 'David Sterling',
      approvedAt: '2026-11-06T10:00:00Z',
      comments: 'Critical compliance requirement prior to hydrotesting scheduled for next month. Approved.',
      budgetVerified: true
    },
    auditTrail: [
      {
        id: 'AUD-77-01',
        timestamp: '2026-11-05T08:00:00Z',
        actorName: 'Elena Rostova',
        actorRole: 'REQUESTER',
        action: 'SUBMITTED',
        stageFrom: 'DRAFT',
        stageTo: 'PENDING_PM_APPROVAL',
        comment: 'Submitted QA testing requisition.'
      },
      {
        id: 'AUD-77-02',
        timestamp: '2026-11-06T10:00:00Z',
        actorName: 'David Sterling',
        actorRole: 'PROJECT_MANAGER',
        action: 'PM_APPROVED',
        stageFrom: 'PENDING_PM_APPROVAL',
        stageTo: 'PENDING_COMMERCIAL',
        comment: 'PM review complete. Budget confirmed under reactor revamp code.'
      }
    ]
  },
  {
    id: 'REQ-2026-074',
    trackingNumber: 'TRK-86105',
    poNumber: 'PO-2026-3982',
    title: 'Heavy Mobile Crane & Hydraulic Pile Driver Mobilization',
    category: 'MACHINE',
    projectId: 'PRJ-02',
    projectName: 'Deepwater Container Port Terminal B',
    projectManagerId: 'USR-003',
    projectManagerName: 'David Sterling',
    requesterId: 'USR-001',
    requesterName: 'Elena Rostova',
    requesterDepartment: 'Marine Engineering & Plant Ops',
    urgency: 'EMERGENCY_CRITICAL',
    stage: 'REORDER_IN_PROCUREMENT',
    createdAt: '2026-11-02T11:00:00Z',
    updatedAt: '2026-11-04T16:20:00Z',
    requiredByDate: '2026-11-10',
    costCenter: 'CC-PLANT-550',
    deliveryLocation: 'Berth 12 Quayside',
    purpose: 'Quay wall sheet pile installation and heavy precast concrete block placement.',
    currency: 'USD',
    subtotal: 135000,
    estimatedTax: 10800,
    totalAmount: 145800,
    currentStageDurationHours: 110.0,
    isBottleneck: true,
    bottleneckReason: 'Hydraulic Pile Driver was out of stock in warehouse fleet. Automated Reorder PO issued to external heavy equipment leasing partners.',
    items: [
      {
        id: 'ITEM-7401',
        code: 'MAC-CRN-150T',
        name: '150-Ton Crawler Lattice Boom Marine Crane',
        category: 'MACHINE',
        specifications: {
          'Model Series': 'Kobelco CKE1800-1F or equivalent',
          'Max Capacity': '150 Metric Tons @ 5.0m radius',
          'Boom Length': '54.9m Main Lattice Boom',
          'Operator': 'Certified Marine Class 1 Operator Included',
          'Fuel & Service': 'Wet Hire (Fuel & Routine Greasing by Supplier)'
        },
        quantityRequested: 1,
        quantityIssued: 1,
        unitOfMeasure: 'Month (30 Days)',
        estimatedUnitPrice: 68000,
        totalEstimatedPrice: 68000,
        storeFulfillmentStatus: 'ISSUED'
      },
      {
        id: 'ITEM-7402',
        code: 'MAC-PILE-VIB',
        name: 'Vibratory Hydraulic Sheet Pile Driver Hammer',
        category: 'MACHINE',
        specifications: {
          'Eccentric Moment': '45 kgm high-frequency model',
          'Clamping Force': '1200 kN hydraulic sheet clamp',
          'Power Pack': 'Tier 4 Final 400 HP Silent Hydraulic Power Pack',
          'Operator': 'Specialist Vibratory Hammer Technician Required'
        },
        quantityRequested: 1,
        quantityIssued: 0,
        unitOfMeasure: 'Month (30 Days)',
        estimatedUnitPrice: 67000,
        totalEstimatedPrice: 67000,
        storeFulfillmentStatus: 'OUT_OF_STOCK',
        reorderTriggered: true,
        reorderPoId: 'AUTO-REORDER-4402',
        supplierLeadTimeDays: 5
      }
    ],
    pmApproval: {
      approvedBy: 'David Sterling',
      approvedAt: '2026-11-03T09:10:00Z',
      comments: 'Critical path marine foundation item. Expedite immediately.',
      budgetVerified: true
    },
    commercialApproval: {
      approvedBy: 'Sarah Jenkins',
      approvedAt: '2026-11-03T16:00:00Z',
      comments: 'Emergency authorization granted. Approved rental threshold.',
      paymentTerms: 'Progressive Bi-Weekly Billing',
      poGenerated: true,
      poNumber: 'PO-2026-3982'
    },
    storeFulfillment: {
      inspectedBy: 'Kofi Mensah',
      inspectedAt: '2026-11-04T16:20:00Z',
      issuedItemsCount: 1,
      outOfStockCount: 1,
      notes: '150T Crawler Crane mobilized from Yard A. Vibratory Pile Driver is currently leased out on LNG terminal project; flagged OUT OF STOCK.',
      dispatchRef: 'DISP-WH-8901'
    },
    autoReorderNotice: {
      reorderId: 'AUTO-REORDER-4402',
      triggeredAt: '2026-11-04T16:21:00Z',
      itemsCount: 1,
      assignedBuyer: 'Aisha Patel',
      status: 'PO_DISPATCHED_TO_VENDOR'
    },
    auditTrail: [
      {
        id: 'AUD-74-01',
        timestamp: '2026-11-02T11:00:00Z',
        actorName: 'Elena Rostova',
        actorRole: 'REQUESTER',
        action: 'SUBMITTED',
        stageFrom: 'DRAFT',
        stageTo: 'PENDING_PM_APPROVAL',
        comment: 'Emergency requisition submitted for quayside pile installation machinery.'
      },
      {
        id: 'AUD-74-02',
        timestamp: '2026-11-03T09:10:00Z',
        actorName: 'David Sterling',
        actorRole: 'PROJECT_MANAGER',
        action: 'PM_APPROVED',
        stageFrom: 'PENDING_PM_APPROVAL',
        stageTo: 'PENDING_COMMERCIAL',
        comment: 'Approved by PM David Sterling.'
      },
      {
        id: 'AUD-74-03',
        timestamp: '2026-11-03T16:00:00Z',
        actorName: 'Sarah Jenkins',
        actorRole: 'COMMERCIAL_MANAGER',
        action: 'COMMERCIAL_APPROVED',
        stageFrom: 'PENDING_COMMERCIAL',
        stageTo: 'PENDING_STORE_FULFILLMENT',
        comment: 'Commercial terms authorized.'
      },
      {
        id: 'AUD-74-04',
        timestamp: '2026-11-04T16:20:00Z',
        actorName: 'Kofi Mensah',
        actorRole: 'STORE_MANAGER',
        action: 'STORE_OOS_TRIGGER',
        stageFrom: 'PENDING_STORE_FULFILLMENT',
        stageTo: 'REORDER_IN_PROCUREMENT',
        comment: 'Item MAC-PILE-VIB not in stock. AUTOMATED REORDER TRIGGERED TO STRATEGIC PROCUREMENT TEAM.'
      }
    ]
  },
  {
    id: 'REQ-2026-085',
    trackingNumber: 'TRK-91500',
    title: 'Photovoltaic Solar Inverters & DC Combiner Boxes',
    category: 'MATERIAL',
    projectId: 'PRJ-03',
    projectName: 'Helios 500MW Photovoltaic Solar Farm',
    projectManagerId: 'USR-002',
    projectManagerName: 'Marcus Vance',
    requesterId: 'USR-001',
    requesterName: 'Elena Rostova',
    requesterDepartment: 'Electrical & Renewable Systems',
    urgency: 'STANDARD',
    stage: 'PENDING_PM_APPROVAL',
    createdAt: '2026-11-09T03:10:00Z',
    updatedAt: '2026-11-09T03:10:00Z',
    requiredByDate: '2026-11-25',
    costCenter: 'CC-ELEC-720',
    deliveryLocation: 'Inverter Station Substation 3',
    purpose: 'Installation for solar array block 7 grid synchronization.',
    currency: 'USD',
    subtotal: 112000,
    estimatedTax: 8960,
    totalAmount: 120960,
    currentStageDurationHours: 4.2,
    isBottleneck: false,
    items: [
      {
        id: 'ITEM-8501',
        code: 'MAT-INV-250K',
        name: '250kW Utility-Scale String Inverter 1500V DC',
        category: 'MATERIAL',
        specifications: {
          'Voltage Rating': '1500V DC / 800V AC 3-Phase',
          'Efficiency': '99.0% Max CEC Efficiency',
          'Protection': 'IP66 Outdoor Enclosure + Anti-PID Function',
          'Warranty': '10-Year Manufacturer Standard'
        },
        quantityRequested: 16,
        unitOfMeasure: 'Units',
        estimatedUnitPrice: 5500,
        totalEstimatedPrice: 88000,
        storeFulfillmentStatus: 'PENDING'
      },
      {
        id: 'ITEM-8502',
        code: 'MAT-CMB-16ST',
        name: '16-String DC Smart Monitoring Combiner Box',
        category: 'MATERIAL',
        specifications: {
          'String Inputs': '16 Strings with 1500V 20A Solar Fuses',
          'Surge Protection': 'Type II DC Surge Arrester (SPD)',
          'Communication': 'RS485 Modbus RTU telemetry built-in'
        },
        quantityRequested: 24,
        unitOfMeasure: 'Units',
        estimatedUnitPrice: 1000,
        totalEstimatedPrice: 24000,
        storeFulfillmentStatus: 'PENDING'
      }
    ],
    auditTrail: [
      {
        id: 'AUD-85-01',
        timestamp: '2026-11-09T03:10:00Z',
        actorName: 'Elena Rostova',
        actorRole: 'REQUESTER',
        action: 'SUBMITTED',
        stageFrom: 'DRAFT',
        stageTo: 'PENDING_PM_APPROVAL',
        comment: 'Solar inverter and combiner box package submitted for PM Marcus Vance approval.'
      }
    ]
  },
  {
    id: 'REQ-2026-068',
    trackingNumber: 'TRK-82914',
    poNumber: 'PO-2026-3810',
    title: 'Precision Hydrostatic Pressure Testing & Nitrogen Purging',
    category: 'SERVICE',
    projectId: 'PRJ-01',
    projectName: 'Metro Rail Expansion - Line 4 Viaduct',
    projectManagerId: 'USR-002',
    projectManagerName: 'Marcus Vance',
    requesterId: 'USR-001',
    requesterName: 'Elena Rostova',
    requesterDepartment: 'MEP & Underground Utilities',
    urgency: 'STANDARD',
    stage: 'ISSUED_FULFILLED',
    createdAt: '2026-10-24T09:00:00Z',
    updatedAt: '2026-10-29T16:00:00Z',
    requiredByDate: '2026-11-02',
    costCenter: 'CC-MEP-302',
    deliveryLocation: 'Station 4 Fire Protection Loop',
    purpose: 'Statutory hydrostatic pressure test of fire fighting mains and nitrogen drying.',
    currency: 'USD',
    subtotal: 18500,
    estimatedTax: 1480,
    totalAmount: 19980,
    currentStageDurationHours: 0,
    isBottleneck: false,
    items: [
      {
        id: 'ITEM-6801',
        code: 'SVC-HYD-TEST',
        name: 'High-Pressure Hydrostatic Line Certification',
        category: 'SERVICE',
        specifications: {
          'Test Pressure': '24 Bar sustained for 4 hours',
          'Data Logging': 'Calibrated digital chart recorder certified by 3rd party',
          'Certificate': 'Form 4B Statutory Safety Compliance Certificate'
        },
        quantityRequested: 1,
        quantityIssued: 1,
        unitOfMeasure: 'Test Session',
        estimatedUnitPrice: 18500,
        totalEstimatedPrice: 18500,
        storeFulfillmentStatus: 'ISSUED'
      }
    ],
    pmApproval: {
      approvedBy: 'Marcus Vance',
      approvedAt: '2026-10-25T14:00:00Z',
      comments: 'Approved per NFPA-14 & Transit Authority Fire Code.',
      budgetVerified: true
    },
    commercialApproval: {
      approvedBy: 'Sarah Jenkins',
      approvedAt: '2026-10-26T11:30:00Z',
      comments: 'Purchase order generated. Fixed fee service contract.',
      paymentTerms: '100% on Acceptance Certificate',
      poGenerated: true,
      poNumber: 'PO-2026-3810'
    },
    storeFulfillment: {
      inspectedBy: 'Kofi Mensah',
      inspectedAt: '2026-10-29T16:00:00Z',
      issuedItemsCount: 1,
      outOfStockCount: 0,
      notes: 'Service work completed and handover certificate signed by Site Resident Engineer.',
      dispatchRef: 'SVC-CERT-4410'
    },
    auditTrail: [
      {
        id: 'AUD-68-01',
        timestamp: '2026-10-24T09:00:00Z',
        actorName: 'Elena Rostova',
        actorRole: 'REQUESTER',
        action: 'SUBMITTED',
        stageFrom: 'DRAFT',
        stageTo: 'PENDING_PM_APPROVAL',
        comment: 'Requisition submitted.'
      },
      {
        id: 'AUD-68-02',
        timestamp: '2026-10-25T14:00:00Z',
        actorName: 'Marcus Vance',
        actorRole: 'PROJECT_MANAGER',
        action: 'PM_APPROVED',
        stageFrom: 'PENDING_PM_APPROVAL',
        stageTo: 'PENDING_COMMERCIAL',
        comment: 'PM approval given.'
      },
      {
        id: 'AUD-68-03',
        timestamp: '2026-10-26T11:30:00Z',
        actorName: 'Sarah Jenkins',
        actorRole: 'COMMERCIAL_MANAGER',
        action: 'COMMERCIAL_APPROVED',
        stageFrom: 'PENDING_COMMERCIAL',
        stageTo: 'PENDING_STORE_FULFILLMENT',
        comment: 'Commercial terms cleared. PO-2026-3810 dispatched.'
      },
      {
        id: 'AUD-68-04',
        timestamp: '2026-10-29T16:00:00Z',
        actorName: 'Kofi Mensah',
        actorRole: 'STORE_MANAGER',
        action: 'ITEMS_ISSUED',
        stageFrom: 'PENDING_STORE_FULFILLMENT',
        stageTo: 'ISSUED_FULFILLED',
        comment: 'Handover complete. Requisition closed.'
      }
    ]
  }
];

export const INITIAL_NOTIFICATIONS: PushNotification[] = [
  {
    id: 'NOTIF-01',
    timestamp: 'Just now',
    title: '⚠️ Automatic Reorder Triggered: PO-2026-3982',
    message: 'Store Manager Kofi Mensah flagged item MAC-PILE-VIB (Vibratory Pile Driver) as OUT OF STOCK. Reorder PO dispatched to Strategic Sourcing.',
    requisitionId: 'REQ-2026-074',
    targetRoles: ['PROCUREMENT_LEAD', 'COMMERCIAL_MANAGER', 'AUDITOR_ADMIN'],
    type: 'OOS_ALERT',
    read: false
  },
  {
    id: 'NOTIF-02',
    timestamp: '18 minutes ago',
    title: 'Action Required: Requisition REQ-2026-085',
    message: 'Elena Rostova submitted a new material requisition ($120,960) for Helios 500MW Solar Farm. Awaiting Project Manager approval.',
    requisitionId: 'REQ-2026-085',
    targetRoles: ['PROJECT_MANAGER'],
    type: 'ACTION_REQUIRED',
    read: false
  },
  {
    id: 'NOTIF-03',
    timestamp: '2 hours ago',
    title: 'Commercial Approval Granted: PO-2026-4018',
    message: 'Sarah Jenkins signed off commercial authorization for REQ-2026-081 ($84,780). Moved to Store Manager for inventory issue.',
    requisitionId: 'REQ-2026-081',
    targetRoles: ['STORE_MANAGER', 'REQUESTER'],
    type: 'APPROVAL',
    read: true
  },
  {
    id: 'NOTIF-04',
    timestamp: 'Yesterday',
    title: 'Bottleneck Warning: REQ-2026-077',
    message: 'Service requisition has been idling in Commercial Approval stage for >48 hours (SLA breach). Escalation triggered.',
    requisitionId: 'REQ-2026-077',
    targetRoles: ['COMMERCIAL_MANAGER', 'PROJECT_MANAGER', 'AUDITOR_ADMIN'],
    type: 'INFO',
    read: true
  }
];

export const INITIAL_STAGE_METRICS: StageBottleneckMetric[] = [
  {
    stage: 'PENDING_PM_APPROVAL',
    label: '1. Project Manager Review',
    averageHours: 8.4,
    slaLimitHours: 24,
    currentActiveCount: 1,
    bottleneckCount: 0,
    longestWaitHours: 4.2
  },
  {
    stage: 'PENDING_COMMERCIAL',
    label: '2. Commercial & PO Board',
    averageHours: 28.5,
    slaLimitHours: 24,
    currentActiveCount: 1,
    bottleneckCount: 1,
    longestWaitHours: 67.2
  },
  {
    stage: 'PENDING_STORE_FULFILLMENT',
    label: '3. Store Fulfillment / Dispatch',
    averageHours: 11.2,
    slaLimitHours: 24,
    currentActiveCount: 1,
    bottleneckCount: 0,
    longestWaitHours: 18.5
  },
  {
    stage: 'REORDER_IN_PROCUREMENT',
    label: '4. Out-of-Stock Auto-Reorder',
    averageHours: 42.0,
    slaLimitHours: 48,
    currentActiveCount: 1,
    bottleneckCount: 1,
    longestWaitHours: 110.0
  }
];

export const STANDARD_UOM_OPTIONS: string[] = [
  'Pcs',
  'Roll',
  'Meters',
  'Box',
  'Units',
  'Metric Tons',
  'Bags (25kg)',
  'Bundle',
  'Liters',
  'Hours',
  'Days',
  'Week',
  'Month (30 Days)',
  'Test Session',
  'Weld Joints',
  'Lump Sum'
];

export const INITIAL_MASTER_ITEMS: MasterCatalogItem[] = [
  {
    id: 'MST-MAT-001',
    code: 'MAT-CBL-XLPE',
    name: 'XLPE Armored Power Cable 4-Core 95mm²',
    category: 'MATERIAL',
    description: 'Low-voltage flame-retardant armored copper power cable suitable for underground ducting and substation feeds.',
    baseUom: 'Meters',
    allowedUoms: [
      { id: 'uom-1', uom: 'Roll', conversionFactorToBase: 100, unitPrice: 4800, isDefault: true },
      { id: 'uom-2', uom: 'Meters', conversionFactorToBase: 1, unitPrice: 52, isDefault: false },
      { id: 'uom-3', uom: 'Pcs', conversionFactorToBase: 10, unitPrice: 500, isDefault: false }
    ],
    defaultSpecifications: {
      'Conductor': 'Stranded Annealed Copper IEC 60228',
      'Insulation': 'XLPE 0.6/1kV Rated',
      'Armoring': 'Galvanized Steel Wire Armor (SWA)'
    },
    isActive: true,
    createdAt: '2026-10-01T08:00:00Z',
    updatedAt: '2026-11-01T10:00:00Z'
  },
  {
    id: 'MST-MAT-002',
    code: 'MAT-MEM-HDPE',
    name: 'HDPE Waterproofing Geomembrane Sheet 2.0mm',
    category: 'MATERIAL',
    description: 'High-density polyethylene impermeable liner membrane for foundation waterproofing and containment basins.',
    baseUom: 'Pcs',
    allowedUoms: [
      { id: 'uom-4', uom: 'Roll', conversionFactorToBase: 25, unitPrice: 1125, isDefault: true },
      { id: 'uom-5', uom: 'Pcs', conversionFactorToBase: 1, unitPrice: 48, isDefault: false }
    ],
    defaultSpecifications: {
      'Thickness': '2.0 mm (ASTM D5199)',
      'Roll Width': '7.0 Meters Standard',
      'UV Resistance': 'Carbon Black 2.5% Stabilized'
    },
    isActive: true,
    createdAt: '2026-10-02T09:30:00Z',
    updatedAt: '2026-10-15T12:00:00Z'
  },
  {
    id: 'MST-MAT-003',
    code: 'MAT-ST-32MM',
    name: 'Deformed Steel Rebar 32mm Grade 60',
    category: 'MATERIAL',
    description: 'High-tensile structural reinforcement bar for bridge piers, viaduct foundations, and heavy slabs.',
    baseUom: 'Pcs',
    allowedUoms: [
      { id: 'uom-6', uom: 'Metric Tons', conversionFactorToBase: 13, unitPrice: 950, isDefault: true },
      { id: 'uom-7', uom: 'Bundle', conversionFactorToBase: 10, unitPrice: 740, isDefault: false },
      { id: 'uom-8', uom: 'Pcs', conversionFactorToBase: 1, unitPrice: 76, isDefault: false }
    ],
    defaultSpecifications: {
      'Standard': 'ASTM A615 / A615M',
      'Grade': 'Grade 60 (Yield 420 MPa)',
      'Cert Required': 'Mill Test Certificate 3.1 EN 10204',
      'Cut Length': '12.0 Meters'
    },
    isActive: true,
    createdAt: '2026-10-03T11:00:00Z',
    updatedAt: '2026-11-02T14:20:00Z'
  },
  {
    id: 'MST-MAT-004',
    code: 'MAT-ANC-M36',
    name: 'Heavy Duty Structural Anchor Bolts M36x600mm',
    category: 'MATERIAL',
    description: 'High-strength galvanized structural anchor bolt assembly with double hex nuts and hardened washers.',
    baseUom: 'Pcs',
    allowedUoms: [
      { id: 'uom-9', uom: 'Pcs', conversionFactorToBase: 1, unitPrice: 65, isDefault: true },
      { id: 'uom-10', uom: 'Box', conversionFactorToBase: 10, unitPrice: 620, isDefault: false }
    ],
    defaultSpecifications: {
      'Material': 'High Tensile Alloy Grade 8.8 Galvanized',
      'Thread Spec': 'ISO Metric Coarse Thread',
      'Coating': 'Hot-Dip Galvanized ISO 1461'
    },
    isActive: true,
    createdAt: '2026-10-05T14:00:00Z',
    updatedAt: '2026-10-20T09:00:00Z'
  },
  {
    id: 'MST-MAT-005',
    code: 'MAT-INV-250K',
    name: '250kW Utility-Scale String Inverter 1500V DC',
    category: 'MATERIAL',
    description: 'Outdoor utility-grade multi-MPPT photovoltaic string inverter.',
    baseUom: 'Units',
    allowedUoms: [
      { id: 'uom-11', uom: 'Units', conversionFactorToBase: 1, unitPrice: 5500, isDefault: true }
    ],
    defaultSpecifications: {
      'Voltage Rating': '1500V DC / 800V AC 3-Phase',
      'Efficiency': '99.0% Max CEC Efficiency',
      'Protection': 'IP66 Outdoor Enclosure + Anti-PID Function'
    },
    isActive: true,
    createdAt: '2026-10-10T10:00:00Z',
    updatedAt: '2026-11-05T16:00:00Z'
  },
  {
    id: 'MST-SVC-001',
    code: 'SVC-NDT-UT',
    name: 'Phased Array Ultrasonic Testing (PAUT)',
    category: 'SERVICE',
    description: 'Non-destructive volumetric weld testing service for pressure vessels and process piping.',
    baseUom: 'Weld Joints',
    allowedUoms: [
      { id: 'uom-12', uom: 'Weld Joints', conversionFactorToBase: 1, unitPrice: 320, isDefault: true },
      { id: 'uom-13', uom: 'Days', conversionFactorToBase: 8, unitPrice: 2400, isDefault: false }
    ],
    defaultSpecifications: {
      'Inspection Code': 'ASME Section VIII Div 1 & ASME B31.3',
      'Inspector Cert': 'ASNT Level III / PCN Level II',
      'Reporting': 'Digital weld scan mapping & defect sizing report within 24h'
    },
    isActive: true,
    createdAt: '2026-10-04T08:30:00Z',
    updatedAt: '2026-10-18T11:00:00Z'
  },
  {
    id: 'MST-SVC-002',
    code: 'SVC-HYD-TEST',
    name: 'High-Pressure Hydrostatic Line Certification',
    category: 'SERVICE',
    description: 'Statutory pressure testing, flushing, and nitrogen drying certification for industrial loops.',
    baseUom: 'Test Session',
    allowedUoms: [
      { id: 'uom-14', uom: 'Test Session', conversionFactorToBase: 1, unitPrice: 18500, isDefault: true },
      { id: 'uom-15', uom: 'Hours', conversionFactorToBase: 1, unitPrice: 850, isDefault: false }
    ],
    defaultSpecifications: {
      'Test Pressure': '24 Bar sustained for 4 hours',
      'Data Logging': 'Calibrated digital chart recorder certified by 3rd party',
      'Certificate': 'Form 4B Statutory Safety Compliance Certificate'
    },
    isActive: true,
    createdAt: '2026-10-08T09:15:00Z',
    updatedAt: '2026-10-25T15:00:00Z'
  },
  {
    id: 'MST-MAC-001',
    code: 'MAC-CRN-150T',
    name: '150-Ton Crawler Lattice Boom Marine Crane',
    category: 'MACHINE',
    description: 'Heavy-lift crawler lattice boom crane configured for marine quayside and heavy civil erection.',
    baseUom: 'Days',
    allowedUoms: [
      { id: 'uom-16', uom: 'Month (30 Days)', conversionFactorToBase: 30, unitPrice: 68000, isDefault: true },
      { id: 'uom-17', uom: 'Week', conversionFactorToBase: 7, unitPrice: 17500, isDefault: false },
      { id: 'uom-18', uom: 'Days', conversionFactorToBase: 1, unitPrice: 2700, isDefault: false }
    ],
    defaultSpecifications: {
      'Max Capacity': '150 Metric Tons @ 5.0m radius',
      'Boom Length': '54.9m Main Lattice Boom',
      'Operator': 'Certified Marine Class 1 Operator Included',
      'Fuel & Service': 'Wet Hire (Fuel & Routine Greasing Included)'
    },
    isActive: true,
    createdAt: '2026-10-06T07:45:00Z',
    updatedAt: '2026-10-28T13:00:00Z'
  },
  {
    id: 'MST-MAC-002',
    code: 'MAC-PILE-VIB',
    name: 'Vibratory Hydraulic Sheet Pile Driver Hammer',
    category: 'MACHINE',
    description: 'High-frequency silent hydraulic sheet pile driver with Tier 4 Final power pack.',
    baseUom: 'Days',
    allowedUoms: [
      { id: 'uom-19', uom: 'Month (30 Days)', conversionFactorToBase: 30, unitPrice: 67000, isDefault: true },
      { id: 'uom-20', uom: 'Days', conversionFactorToBase: 1, unitPrice: 2500, isDefault: false }
    ],
    defaultSpecifications: {
      'Eccentric Moment': '45 kgm high-frequency model',
      'Clamping Force': '1200 kN hydraulic sheet clamp',
      'Power Pack': 'Tier 4 Final 400 HP Silent Hydraulic Power Pack'
    },
    isActive: true,
    createdAt: '2026-10-07T12:00:00Z',
    updatedAt: '2026-11-04T16:00:00Z'
  },
  {
    id: 'MST-MAC-003',
    code: 'MAC-GEN-250K',
    name: '250 kVA Soundproof Diesel Site Generator',
    category: 'MACHINE',
    description: 'Acoustic canopy continuous-duty diesel generator for remote site substations and dewatering pumps.',
    baseUom: 'Days',
    allowedUoms: [
      { id: 'uom-21', uom: 'Days', conversionFactorToBase: 1, unitPrice: 380, isDefault: true },
      { id: 'uom-22', uom: 'Month (30 Days)', conversionFactorToBase: 30, unitPrice: 9800, isDefault: false }
    ],
    defaultSpecifications: {
      'Output Voltage': '400V / 230V 50Hz 3-Phase',
      'Noise Level': '68 dBA @ 7 Meters',
      'Tank Capacity': '650L Integrated Bunded Fuel Tank'
    },
    isActive: true,
    createdAt: '2026-10-12T10:00:00Z',
    updatedAt: '2026-11-01T08:00:00Z'
  }
];
