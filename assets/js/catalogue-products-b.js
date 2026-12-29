/* TEEZROX INDUSTRIAL CONFIGURE — catalogue-products-b.js
   Demonstration products: screws & barrels, recycling, pipe processing and auxiliary equipment. */
(function () {
  const S = window.TZ_SEED_PARTS;
  const T = S.T;
  const ch = S.ch;
  const products = [];

  function P(d) {
    return Object.assign({
      id: '', code: '', name: '', category: '', family: '', subtype: '', description: '',
      image: null, drawing: '', drawVariant: '', baseDims: { W: 1000, H: 1000, L: 1000 }, drawDefaults: {},
      basePrice: 0, enabled: true, notes: '', specs: [], options: []
    }, d, { options: d.options || [] });
  }
  function spec(label, value) { return { label: label, value: value }; }

  /* ---------------- E. SCREWS AND BARRELS ---------------- */
  products.push(P({
    id: 'sb-150', code: 'TZX-SB-150', name: '150 mm Single Screw Barrel',
    category: 'screwbarrel', family: 'screw', subtype: 'Single screw · 150 mm',
    description: '150 mm single screw and barrel set for pipe and profile extrusion. Nitrided 38CrMoAlA screw with bimetallic barrel option. Dimensions update from the selected diameter and length.',
    drawing: 'screw', baseDims: { W: 150, H: 150, L: 1500 }, basePrice: 168000,
    specs: [spec('Screw diameter', '150 mm (standard)'), spec('Barrel length', '1,500 mm (standard)'), spec('L/D ratio', '25 : 1'), spec('Screw material', '38CrMoAlA nitrided'), spec('Hardness', 'HV 900 – 1,000 (nitrided layer)'), spec('Application', 'Extrusion')],
    options: T.screw({ screwType: 'Single', screwDiameter: '150mm', barrelDiameter: '150mm', screwLength: '25D', barrelLength: '1500mm', application: 'Extrusion' })
  }));
  products.push(P({
    id: 'sb-tp92', code: 'TZX-SB-TP92', name: '92 mm Twin Parallel Screw Barrel',
    category: 'screwbarrel', family: 'screw', subtype: 'Twin parallel · 92 mm',
    description: 'Intermeshing twin parallel screw and barrel set for PVC pipe, profile and sheet extrusion. Available with bimetallic barrel liner for long life on filled compounds.',
    drawing: 'screw', baseDims: { W: 184, H: 130, L: 1800 }, basePrice: 345000,
    specs: [spec('Screw diameter', '92 mm × 2'), spec('Barrel length', '1,800 mm (standard)'), spec('L/D ratio', '25 : 1'), spec('Screw material', '38CrMoAlA nitrided'), spec('Barrel liner', 'Bimetallic option'), spec('Application', 'Extrusion')],
    options: T.screw({ screwType: 'Twin-parallel', materialGrade: 'SACM645', screwDiameter: '90mm', barrelDiameter: '95mm', screwLength: '25D', barrelLength: '1800mm', application: 'Extrusion', surfaceTreatment: ['Nitriding'] })
  }));

  /* ---------------- F. RECYCLING MACHINERY ---------------- */
  products.push(P({
    id: 'rc-250', code: 'TZX-RC-250', name: '250 kg/hr Plastic Recycling Line',
    category: 'recycling', family: 'recycling', subtype: 'Crushing · Washing · Pelletizing',
    description: 'Complete 250 kg/hr recycling line for rigid PP / HDPE scrap: crusher, friction washer, drying, extruder with hydraulic screen changer and strand pelletizer. Optional densifier for film.',
    drawing: 'recycling', baseDims: { W: 2250, H: 2650, L: 9500 }, basePrice: 2250000,
    specs: [spec('Throughput', '250 kg/hr (standard)'), spec('Suitable material', 'PP, HDPE, LDPE, raffia'), spec('Crusher', 'Heavy-duty 60 HP option'), spec('Extruder', '90 mm single-screw, vented option'), spec('Screen changer', 'Hydraulic double-piston option'), spec('Pelletizer', 'Strand / die-face / underwater')],
    options: T.recycling({ material: ['PP', 'HDPE'], throughput: '250', crusher: 'Heavy', drying: 'Dewatering', extruderConfig: 'Single-90', screenChanger: 'Hydraulic', pelletizing: 'Strand' })
  }));
  products.push(P({
    id: 'rc-500', code: 'TZX-RC-500', name: '500 kg/hr PET Washing and Pelletizing Line',
    category: 'recycling', family: 'recycling', subtype: 'Washing line · PET flakes',
    description: '500 kg/hr PET bottle washing and pelletizing line. Hot washing, friction washer, float-sink separation, thermal drying and underwater pelletizing with laser filter option.',
    drawing: 'recycling', baseDims: { W: 2650, H: 2950, L: 14500 }, basePrice: 3950000,
    specs: [spec('Throughput', '500 kg/hr (standard)'), spec('Suitable material', 'PET bottles, flakes'), spec('Washing', 'Hot wash + friction washer'), spec('Drying', 'Thermal drying'), spec('Extruder', '120 mm vented option'), spec('Pelletizer', 'Underwater option')],
    options: T.recycling({ material: ['PET'], inputCondition: 'Wet-flakes', throughput: '500', washing: 'Hot', drying: 'Thermal', crusher: 'Shredder', extruderConfig: 'Vented', screenChanger: 'Laser', pelletizing: 'Underwater', power: '415V' })
  }));

  /* ---------------- G. PIPE PROCESSING MACHINERY ---------------- */
  products.push(P({
    id: 'pp-sl110', code: 'TZX-PP-SL110', name: 'Automatic Pipe Slotting Machine',
    category: 'pipe', family: 'pipe', subtype: 'Slotting · PLC + HMI',
    description: 'Automatic CNC pipe slotting machine for PVC / HDPE drip irrigation and drainage pipes. PLC + HMI control with servo feed option; slot diameter, pitch and pipe length are configurable.',
    drawing: 'pipe', baseDims: { W: 950, H: 1450, L: 3650 }, basePrice: 785000,
    specs: [spec('Pipe diameter range', '20 – 160 mm (standard)'), spec('Pipe length', 'up to 6,000 mm'), spec('Slot diameter', '3 – 12 mm'), spec('Slot pitch', '10 – 60 mm'), spec('Control', 'PLC + HMI'), spec('Capacity', 'Approx. 600 pcs/hr (depends on pitch)')],
    options: T.pipe({ machineType: 'Slotting', pipeMaterial: 'PVC', pipeDiameter: '50-160', pipeLength: 3000, slotDiameter: 5, slotPitch: 25, heads: '1', controlSystem: 'PLC-HMI', operation: 'Automatic', capacity: 600 })
  }));
  products.push(P({
    id: 'pp-th63', code: 'TZX-PP-TH63', name: 'Pipe Threading Machine — 63 mm',
    category: 'pipe', family: 'pipe', subtype: 'Threading · Semi-automatic',
    description: 'Pipe threading machine for CPVC / GI pipes up to 63 mm. Die head with quick-change chasers, pneumatic clamping and chip tray. PLC control optional.',
    drawing: 'pipe', baseDims: { W: 780, H: 1250, L: 2850 }, basePrice: 465000,
    specs: [spec('Pipe diameter range', '16 – 63 mm'), spec('Thread length', 'Up to 60 mm'), spec('Spindle speed', '30 – 60 rpm'), spec('Motor', '3 HP'), spec('Control', 'Relay + VFD')],
    options: T.pipe({ machineType: 'Threading', pipeMaterial: 'CPVC', pipeDiameter: '16-63', pipeLength: 1500, slotDiameter: 5, slotPitch: 25, controlSystem: 'Relay', operation: 'Semi-automatic', capacity: 240 })
  }));

  /* ---------------- H. AUXILIARY EQUIPMENT ---------------- */
  products.push(P({
    id: 'ax-hd100', code: 'TZX-AX-HD100', name: 'Industrial Hopper Dryer — 100 kg',
    category: 'auxiliary', family: 'auxiliary', subtype: 'Hot air · Insulated hopper',
    description: 'Insulated hot air hopper dryer for removing moisture from hygroscopic granules before moulding. PID temperature control, auto loader and level sensor options.',
    drawing: 'auxiliary', drawVariant: 'dryer', baseDims: { W: 950, H: 1850, L: 1050 }, basePrice: 85000,
    specs: [spec('Hopper capacity', '100 kg (standard)'), spec('Heating', 'Hot air, 4.5 kW'), spec('Max temperature', '120 °C'), spec('Blower', '0.37 kW'), spec('Body', 'MS powder coated / SS304 option')],
    options: T.auxiliary({ capacity: '100', construction: 'Standard', accessories: ['PID', 'Loader'] }, 'Hopper capacity', null, null)
  }));
  products.push(P({
    id: 'ax-ch05', code: 'TZX-AX-CH05', name: 'Industrial Chiller — 5 TR',
    category: 'auxiliary', family: 'auxiliary', subtype: 'Air-cooled · Scroll compressor',
    description: 'Air-cooled industrial water chiller for mould and hydraulic oil cooling. Hermetic scroll compressor, stainless steel tank and pump. Capacity selectable from 1 to 10 TR.',
    drawing: 'auxiliary', drawVariant: 'chiller', baseDims: { W: 850, H: 1450, L: 1250 }, basePrice: 225000,
    specs: [spec('Cooling capacity', '5 TR (standard)'), spec('Compressor', 'Hermetic scroll'), spec('Refrigerant', 'R410A'), spec('Tank capacity', '120 L'), spec('Pump', '1 HP'), spec('Power', '3-phase 415 V')],
    options: T.auxiliary({ capacity: '5' }, 'Cooling capacity', [
      ch('1', '1 TR', 0, { dims: { H: -300, L: -250 } }), ch('2', '2 TR', 38000, { dims: { H: -220, L: -180 } }), ch('3', '3 TR', 72000, { dims: { H: -150, L: -120 } }),
      ch('5', '5 TR', 120000, { dims: { H: 0, L: 0 } }), ch('8', '8 TR', 240000, { dims: { H: 160, L: 150 } }), ch('10', '10 TR', 340000, { dims: { H: 240, L: 220 } })
    ], [ch('PID', 'Digital temperature controller', 0), ch('Pump', 'Additional circulation pump', 26000), ch('Tank', 'SS304 insulated tank', 38000), ch('Filter', 'Water filter + strainer', 9500)])
  }));
  products.push(P({
    id: 'ax-hsc90', code: 'TZX-AX-HSC90', name: 'Hydraulic Screen Changer — 90 mm',
    category: 'auxiliary', family: 'auxiliary', subtype: 'Double-piston · Continuous filter',
    description: 'Hydraulic double-piston screen changer for continuous filtration on recycling and extrusion lines. Fits 45 – 180 mm extruders. Includes hydraulic power pack as an option.',
    drawing: 'auxiliary', drawVariant: 'screen', baseDims: { W: 420, H: 560, L: 780 }, basePrice: 145000,
    specs: [spec('Screw diameter', '90 mm (standard)'), spec('Design', 'Double-piston, slide plate'), spec('Screen diameter', '90 mm'), spec('Max pressure', '350 bar'), spec('Body', '38CrMoAlA, nitrided')],
    options: T.auxiliary({ capacity: '90' }, 'Screw diameter', [
      ch('45', '45 mm', 0, { dims: { W: -90, H: -110, L: -160 } }), ch('65', '65 mm', 18000, { dims: { W: -55, H: -70, L: -100 } }), ch('90', '90 mm', 36000, { dims: { W: 0, H: 0, L: 0 } }),
      ch('120', '120 mm', 62000, { dims: { W: 60, H: 80, L: 120 } }), ch('150', '150 mm', 95000, { dims: { W: 130, H: 170, L: 240 } }), ch('180', '180 mm', 135000, { dims: { W: 210, H: 260, L: 360 } })
    ], [ch('HPU', 'Hydraulic power pack (2.2 kW)', 48000), ch('Valve', 'Proportional pressure control', 36000), ch('Heater', 'Heater bands + thermocouples', 18000), ch('Screen', '10 spare screen packs', 9500)])
  }));

  window.TZ_SEED_PRODUCTS_B = products;
})();
