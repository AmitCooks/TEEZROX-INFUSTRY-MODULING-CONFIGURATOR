/* TEEZROX INDUSTRIAL CONFIGURE — catalogue-products-a.js
   Demonstration products: injection moulding, blow moulding, extrusion and moulds. */
(function () {
  const S = window.TZ_SEED_PARTS;
  const T = S.T;
  const products = [];

  function P(d) {
    return Object.assign({
      id: '', code: '', name: '', category: '', family: '', subtype: '', description: '',
      image: null, drawing: '', drawVariant: '', baseDims: { W: 1000, H: 1000, L: 1000 }, drawDefaults: {},
      basePrice: 0, enabled: true, notes: '', specs: [], options: []
    }, d, { options: d.options || [] });
  }
  function spec(label, value) { return { label: label, value: value }; }

  /* ---------------- A. INJECTION MOULDING MACHINES ---------------- */
  products.push(P({
    id: 'imm-v100', code: 'TZX-IM-V100', name: '100 Ton Vertical Injection Moulding Machine',
    category: 'injection', family: 'injection', subtype: 'Vertical · Insert moulding',
    description: 'Vertical clamp, 100 T, four-column design for insert moulding of electrical, automotive and tooling components. Configured with a single-station rotary table and servo-hydraulic option.',
    drawing: 'injection', baseDims: { W: 1850, H: 2650, L: 2450 }, basePrice: 1550000,
    specs: [spec('Clamping force', '15 – 250 T (configurable)'), spec('Shot weight', '60 – 1,000 g'), spec('Screw diameter', '28 – 50 mm'), spec('Injection pressure', 'Up to 2,100 kg/cm²'), spec('Platen size', '720 × 720 mm'), spec('Machine weight', 'Approx. 4,800 kg'), spec('Control', 'PLC with colour HMI')],
    options: T.injection({ clampForce: '100T', orientation: 'Vertical', shotWeight: '250g', motorCapacity: '11kW' })
  }));
  products.push(P({
    id: 'imm-h250', code: 'TZX-IM-H250', name: '250 Ton Horizontal Servo-Hydraulic Injection Moulding Machine',
    category: 'injection', family: 'injection', subtype: 'Horizontal · Servo-hydraulic',
    description: 'Horizontal toggle-clamp machine for medium and large moulds. Servo-hydraulic drive gives repeatable injection and lower energy use for packaging and household goods.',
    drawing: 'injection', baseDims: { W: 2150, H: 2350, L: 7850 }, basePrice: 3350000,
    specs: [spec('Clamping force', '100 – 250 T (configurable)'), spec('Shot weight', '250 – 1,000 g'), spec('Tie bar distance', '620 × 620 mm'), spec('Mould thickness', '250 – 650 mm'), spec('Dry cycle', 'Approx. 3.2 s'), spec('Machine weight', 'Approx. 11,500 kg')],
    options: T.injection({ clampForce: '250T', orientation: 'Horizontal', shotWeight: '500g', driveType: 'Servo-hydraulic', motorCapacity: '22kW', stations: '1' })
  }));
  products.push(P({
    id: 'imm-v30ds', code: 'TZX-IM-V30DS', name: '30 Ton Double-Slide Insert Moulding Machine',
    category: 'injection', family: 'injection', subtype: 'Vertical · Double-slide',
    description: 'Compact vertical machine with two sliding lower mould stations. The operator loads inserts at one station while the second station injects, which shortens the cycle for small components.',
    drawing: 'injection', baseDims: { W: 1250, H: 2300, L: 1750 }, basePrice: 985000,
    specs: [spec('Clamping force', '15 – 50 T (configurable)'), spec('Shot weight', '60 – 250 g'), spec('Sliding stations', '2 (standard)'), spec('Platen size', '480 × 480 mm'), spec('Machine weight', 'Approx. 2,250 kg')],
    options: T.injection({ clampForce: '30T', orientation: 'Vertical', shotWeight: '100g', motorCapacity: '7.5kW', stations: '1', mouldCompatibility: ['Two-plate', 'Insert'] })
  }));
  products.push(P({
    id: 'imm-v50ts', code: 'TZX-IM-V50TS', name: '50 Ton Two-Station Vertical Injection Moulding Machine',
    category: 'injection', family: 'injection', subtype: 'Vertical · Two-station rotary table',
    optionsNote: '',
    description: 'Vertical machine with a two-station rotary table for cable glands, connectors and industrial fasteners. The table indexes while the clamp is open to reduce idle time.',
    drawing: 'injection', baseDims: { W: 1650, H: 2450, L: 2050 }, basePrice: 1240000,
    specs: [spec('Clamping force', '30 – 150 T (configurable)'), spec('Shot weight', '100 – 500 g'), spec('Rotary table', '2 stations'), spec('Platen size', '560 × 560 mm'), spec('Machine weight', 'Approx. 3,400 kg')],
    options: T.injection({ clampForce: '50T', orientation: 'Vertical', shotWeight: '150g', motorCapacity: '11kW', stations: '2' })
  }));

  /* ---------------- B. BLOW MOULDING MACHINES ---------------- */
  products.push(P({
    id: 'bm-a05', code: 'TZX-BM-A05', name: '5 Litre Automatic HDPE Blow Moulding Machine',
    category: 'blow', family: 'blow', subtype: 'Automatic · Single-station · Continuous extrusion',
    description: 'Automatic extrusion blow moulding machine for 2 – 10 L HDPE containers such as jerry cans, lubricant bottles and chemical packaging. Includes moog-style parison control option and in-mould deflashing.',
    drawing: 'blow', baseDims: { W: 2350, H: 2750, L: 3850 }, basePrice: 1480000, drawDefaults: { heads: 1 },
    specs: [spec('Container capacity', 'up to 5 L (standard)'), spec('Clamping force', '5.5 T'), spec('Max mould size', '420 × 480 mm'), spec('Screw diameter', '75 mm'), spec('Output', 'Approx. 70 – 90 kg/hr'), spec('Machine weight', 'Approx. 5,200 kg')],
    options: T.blow({ capacity: '5L', heads: 'Single-head', machineType: 'Single-station', operation: 'Automatic', material: 'HDPE', parison: 'Electronic', motorCapacity: '15kW' })
  }));
  products.push(P({
    id: 'bm-s01', code: 'TZX-BM-S01', name: '1 Litre Single-Head Semi-Automatic Blow Moulding Machine',
    category: 'blow', family: 'blow', subtype: 'Semi-automatic · HDPE / LDPE bottles',
    description: 'Economical semi-automatic blow moulding machine for 100 ml – 2 L bottles, used by small and medium bottle units. Simple operation, manual deflashing and low power demand.',
    drawing: 'blow', baseDims: { W: 1450, H: 1950, L: 2150 }, basePrice: 540000, drawDefaults: { heads: 1 },
    specs: [spec('Container capacity', '100 ml – 2 L'), spec('Clamping force', '2.5 T'), spec('Max mould size', '260 × 300 mm'), spec('Screw diameter', '55 mm'), spec('Output', 'Approx. 28 – 35 kg/hr')],
    options: T.blow({ capacity: '1L', heads: 'Single-head', machineType: 'Single-station', operation: 'Semi-automatic', material: 'HDPE', parison: 'None', motorCapacity: '11kW' })
  }));

  /* ---------------- C. EXTRUSION MACHINERY ---------------- */
  products.push(P({
    id: 'ex-ts65', code: 'TZX-EX-TS65', name: '65 mm Twin-Screw Extruder',
    category: 'extrusion', family: 'extrusion', subtype: 'Twin-screw · Co-rotating',
    description: 'Co-rotating twin-screw extruder for compounding, masterbatch and filled compounds. Segmented screw and barrel design with interchangeable elements and vacuum venting.',
    drawing: 'extruder', baseDims: { W: 1150, H: 1450, L: 3650 }, basePrice: 1880000,
    specs: [spec('Screw diameter', '65 mm (configurable 45 – 110 mm)'), spec('L/D ratio', '28 D standard'), spec('Main motor', '37 kW AC + VFD'), spec('Output', 'Approx. 150 – 250 kg/hr'), spec('Screw material', 'Nitrided 38CrMoAlA'), spec('Machine weight', 'Approx. 3,100 kg')],
    options: T.extrusion({ configuration: 'Twin-screw', screwDiameter: '65mm', ldr: '28D', motorCapacity: '37kW', heaterZones: 5, lineType: 'Standalone' })
  }));
  products.push(P({
    id: 'ex-ss75', code: 'TZX-EX-SS75', name: '75 mm Single-Screw Pipe Extrusion Line',
    category: 'extrusion', family: 'extrusion', subtype: 'Single-screw · Pipe line',
    description: 'Complete PVC / HDPE pipe extrusion line: 75 mm single-screw extruder with die head, calibration tank, haul-off and cutting unit for 20 – 160 mm pipe.',
    drawing: 'extruder', baseDims: { W: 1350, H: 1650, L: 12500 }, basePrice: 2650000,
    specs: [spec('Screw diameter', '75 mm'), spec('L/D ratio', '32 D'), spec('Pipe range', '20 – 160 mm'), spec('Main motor', '55 kW'), spec('Line output', 'Approx. 120 – 180 kg/hr'), spec('Line length', 'Approx. 12.5 m')],
    options: T.extrusion({ configuration: 'Single-screw', screwDiameter: '75mm', ldr: '32D', motorCapacity: '55kW', heaterZones: 6, lineType: 'Pipe-line', downstream: ['Die-head', 'Calibration-tank', 'Haul-off', 'Winder'] })
  }));
  products.push(P({
    id: 'ex-bf55', code: 'TZX-EX-BF55', name: '55 mm Blown Film Plant',
    category: 'extrusion', family: 'extrusion', subtype: 'Single-screw · Multi-layer blown film',
    description: 'Blown film plant for LDPE / LLDPE carry bags and liners. Includes rotary die head option, water cooling trough and winder. Throughput and film width depend on selected options.',
    drawing: 'extruder', baseDims: { W: 1850, H: 2650, L: 6850 }, basePrice: 2150000,
    specs: [spec('Screw diameter', '55 mm'), spec('L/D ratio', '28 D'), spec('Film width', 'Approx. 600 – 1,200 mm'), spec('Film thickness', '20 – 120 micron'), spec('Main motor', '37 kW'), spec('Output', 'Approx. 60 – 90 kg/hr')],
    options: T.extrusion({ configuration: 'Single-screw', screwDiameter: '55mm', ldr: '28D', motorCapacity: '37kW', heaterZones: 5, lineType: 'Film-line', downstream: ['Winder', 'Cooling-trough', 'Dosing'] })
  }));

  /* ---------------- D. INDUSTRIAL MOULDS ---------------- */
  products.push(P({
    id: 'md-tf4', code: 'TZX-MD-TF4', name: 'Multi-Station Thermoforming Mould',
    category: 'moulds', family: 'mould', subtype: 'Thermoforming · Aluminium / Steel',
    description: 'Multi-station thermoforming mould for disposable cups, trays and lids. Formed from tooling aluminium for fast heat transfer, with vacuum holes and water cooling channels.',
    drawing: 'mould', baseDims: { W: 1100, H: 620, L: 950 }, basePrice: 285000, drawDefaults: { cavities: 4 },
    specs: [spec('Mould type', 'Thermoforming (4 stations)'), spec('Cavity material', 'Aluminium 7075 / P20'), spec('Product thickness', '0.3 – 1.2 mm sheet'), spec('Cooling', 'Drilled water channels'), spec('Lead time', 'Approx. 5 – 7 weeks (indicative)')],
    options: T.mould({ mouldType: 'Thermoforming', application: 'Thermoforming', cavities: '4', polymer: ['PP', 'PS', 'PET'], coreCavityMaterial: 'Al7075', runner: 'Cold', cutting: 'Manual', productDims: '' })
  }));
  products.push(P({
    id: 'md-pet8', code: 'TZX-MD-PET8', name: '8-Cavity PET Preform Mould',
    category: 'moulds', family: 'mould', subtype: 'PET preform · Hot runner',
    description: '8-cavity hot runner PET preform mould for water and CSD bottles (28 mm PCO neck). Hardened S136 / H13 inserts with balanced valve-gate hot runner.',
    drawing: 'mould', baseDims: { W: 520, H: 480, L: 600 }, basePrice: 425000, drawDefaults: { cavities: 8 },
    specs: [spec('Cavities', '8 (standard)'), spec('Neck type', '28 mm PCO / 3025'), spec('Preform weight', '9 – 32 g'), spec('Runner', 'Hot runner, valve gate'), spec('Core & cavity', 'P20 / S136 ESR option'), spec('Machine', '100 – 250 T')],
    options: T.mould({ mouldType: 'Two-plate', application: 'PET preform', cavities: '8', polymer: ['PET'], coreCavityMaterial: 'P20', cooling: 'Conventional', runner: 'Hot-8', cutting: 'Robotic', machineCompat: '100T-250T' })
  }));
  products.push(P({
    id: 'md-pf40', code: 'TZX-MD-PF40', name: 'PVC Pipe Fitting Mould — 40 mm',
    category: 'moulds', family: 'mould', subtype: 'Pipe fittings · CPVC / UPVC',
    description: 'Multi-cavity injection mould for 40 mm PVC / CPVC pipe fittings (elbow, tee, socket). Corrosion-protected cooling channels and side core pullers for threaded inserts.',
    drawing: 'mould', baseDims: { W: 420, H: 390, L: 460 }, basePrice: 195000, drawDefaults: { cavities: 4 },
    specs: [spec('Fitting size', '40 mm (elbow / tee / socket)'), spec('Cavities', '4 (standard)'), spec('Polymer', 'PVC / CPVC / UPVC'), spec('Core & cavity', 'P20 with hard chrome option'), spec('Machine', '50 – 100 T')],
    options: T.mould({ mouldType: 'Two-plate', application: 'Pipe fittings', cavities: '4', polymer: ['PVC', 'CPVC', 'UPVC'], coreCavityMaterial: 'P20', cooling: 'Conventional', runner: 'Cold', cutting: 'Manual', machineCompat: '50T-100T' })
  }));

  window.TZ_SEED_PRODUCTS_A = products;
})();
