/* TEEZROX INDUSTRIAL CONFIGURE — catalogue-data.js
   Demonstration catalogue: categories, configurator option templates and sample products.
   All prices, specifications and products are fictional demonstration data. */
window.TZ = window.TZ || {};

(function () {
  function ch(v, label, price, extra) {
    return Object.assign({ value: String(v), label: label == null ? String(v) : label, price: Number(price) || 0 }, extra || {});
  }
  function op(key, label, type, section, props) {
    return Object.assign({ key: key, label: label, type: type, section: section }, props || {});
  }
  function withDefaults(list, d) {
    list.forEach(function (o) {
      if (d && Object.prototype.hasOwnProperty.call(d, o.key)) o.default = d[o.key];
    });
    return list;
  }
  function qty(label, unit, key, min, max, step, def, ppu, extra) {
    return op(key, label, 'number', '', Object.assign({ unit: unit, min: min, max: max, step: step, default: def, pricePerUnit: ppu, required: true }, extra || {}));
  }

  const CATEGORIES = [
    { id: 'injection', name: 'Injection Moulding Machines', family: 'injection', desc: 'Vertical, horizontal, two-station, double-slide, servo-hydraulic and insert moulding machines.' },
    { id: 'blow', name: 'Blow Moulding Machines', family: 'blow', desc: 'Single and double head, single and double station, accumulator-head and HDPE machines.' },
    { id: 'extrusion', name: 'Extrusion Machinery', family: 'extrusion', desc: 'Single and twin screw extruders, pipe lines, film lines, blown film plants and recycling extruders.' },
    { id: 'moulds', name: 'Industrial Moulds', family: 'mould', desc: 'Thermoforming, vacuum forming, PVC / CPVC / UPVC fittings, PET preform and multi-cavity moulds.' },
    { id: 'screwbarrel', name: 'Screws and Barrels', family: 'screw', desc: 'Single, twin, parallel, barrier and vented screws with bimetallic and treated barrels.' },
    { id: 'recycling', name: 'Recycling Machinery', family: 'recycling', desc: 'Shredders, crushers, densifiers, washing lines, extruders, screen changers and pelletizers.' },
    { id: 'pipe', name: 'Pipe Processing Machinery', family: 'pipe', desc: 'Slotting, threading, perforation, chamfering and automatic cutting machines.' },
    { id: 'auxiliary', name: 'Auxiliary Equipment', family: 'auxiliary', desc: 'Hopper dryers, chillers, heaters, mixers, power packs, conveyors, granulators and robots.' }
  ];

  /* ================= OPTION TEMPLATES ================= */
  const T = {};

  T.injection = function (d) {
    return withDefaults([
      op('orientation', 'Machine orientation', 'radio', 'Machine', { required: true, default: 'Vertical', choices: [ch('Vertical', 'Vertical'), ch('Horizontal', 'Horizontal')] }),
      op('clampForce', 'Clamping force', 'select', 'Machine', {
        required: true, default: '100T',
        choices: [
          ch('15T', '15 T', 0, { dims: { W: -620, H: -520 } }), ch('30T', '30 T', 0, { dims: { W: -460, H: -400 } }),
          ch('50T', '50 T', 0, { dims: { W: -300, H: -280 } }), ch('100T', '100 T', 0, { dims: { W: 0, H: 0 } }),
          ch('150T', '150 T', 350000, { dims: { W: 190, H: 160 } }), ch('250T', '250 T', 780000, { dims: { W: 430, H: 310 } }),
          ch('Custom', 'Custom tonnage', 0, { dims: { W: 60, H: 40 } })
        ]
      }),
      op('customTonnage', 'Custom clamping force', 'number', 'Machine', { showIf: [{ option: 'clampForce', in: ['Custom'] }], min: 10, max: 600, step: 5, unit: 'T', default: 120, pricePerUnit: 4500, dimPerUnit: { H: 1.2 }, required: true }),
      op('stations', 'Number of stations', 'select', 'Machine', { default: '1', choices: [ch('1', '1 station', 0), ch('2', '2 stations', 220000, { dims: { W: 160 } }), ch('3', '3 stations', 420000, { dims: { W: 320 } })] }),
      op('shotWeight', 'Shot weight', 'select', 'Injection unit', { required: true, default: '250g', choices: [ch('60g', '60 g', 0), ch('100g', '100 g', 25000), ch('150g', '150 g', 60000), ch('250g', '250 g', 120000), ch('500g', '500 g', 220000), ch('1000g', '1,000 g', 380000)] }),
      op('injectionUnit', 'Injection unit', 'radio', 'Injection unit', { default: 'Single-cylinder', choices: [ch('Single-cylinder', 'Single cylinder', 0), ch('Twin-cylinder', 'Twin cylinder', 140000), ch('Accumulator', 'Accumulator assisted', 210000)] }),
      op('screwDiameter', 'Screw diameter', 'select', 'Injection unit', { default: '40mm', choices: [ch('28mm', '28 mm', 0), ch('32mm', '32 mm', 12000), ch('36mm', '36 mm', 22000), ch('40mm', '40 mm', 34000), ch('45mm', '45 mm', 48000), ch('50mm', '50 mm', 62000)] }),
      op('injectionSpeed', 'Injection speed', 'number', 'Injection unit', { min: 40, max: 320, step: 5, unit: 'mm/s', default: 120, pricePerUnit: 600, required: true }),
      op('driveType', 'Drive type', 'radio', 'Drive & power', { default: 'Hydraulic', choices: [ch('Hydraulic', 'Hydraulic', 0), ch('Servo-hydraulic', 'Servo-hydraulic', 185000), ch('All-electric', 'All-electric', 320000)] }),
      op('motorCapacity', 'Motor capacity', 'select', 'Drive & power', { default: '11kW', choices: [ch('5.5kW', '5.5 kW', 0), ch('7.5kW', '7.5 kW', 18000), ch('11kW', '11 kW', 36000), ch('15kW', '15 kW', 52000), ch('22kW', '22 kW', 78000), ch('30kW', '30 kW', 105000)] }),
      op('voltage', 'Voltage requirement', 'radio', 'Drive & power', { default: '415V', choices: [ch('415V', '415 V · 3-phase · 50 Hz', 0), ch('440V', '440 V · 3-phase · 60 Hz', 18000), ch('380V', '380 V · 3-phase · 50 Hz', 12000), ch('220V', '220 V · single-phase', 25000)] }),
      op('mouldCompatibility', 'Mould compatibility', 'checks', 'Mould & automation', { default: ['Two-plate'], choices: [ch('Two-plate', 'Two-plate mould', 0), ch('Three-plate', 'Three-plate mould', 0), ch('Hot-runner', 'Hot-runner compatible', 45000), ch('Insert', 'Insert moulding', 0), ch('Unscrewing', 'Unscrewing mould', 85000)] }),
      op('automation', 'Automation options', 'checks', 'Mould & automation', { choices: [ch('Robot', 'Servo robot take-out', 165000), ch('Conveyor', 'Conveyor + bin', 48000), ch('PLC-HMI', 'PLC + HMI upgrade', 65000), ch('Vision', 'Vision inspection', 240000), ch('Lubrication', 'Central lubrication', 28000)] }),
      op('attachments', 'Special attachments', 'checks', 'Mould & automation', { choices: [ch('Core-puller', 'Core puller (1 circuit)', 38000), ch('Hydraulic-ejector', 'Hydraulic ejector', 32000), ch('Air-blow', 'Air blow-off', 15000), ch('Heater-zones', 'Additional heater zones', 22000)] }),
      op('specialNotes', 'Special technical notes', 'text', 'Mould & automation', { placeholder: 'e.g. insert loading fixture required', maxLength: 200 })
    ], d);
  };

  T.blow = function (d) {
    return withDefaults([
      op('machineType', 'Machine type', 'radio', 'Machine', { required: true, default: 'Single-station', choices: [ch('Single-station', 'Single-station', 0), ch('Double-station', 'Double-station', 280000, { dims: { L: 380 } }), ch('Accumulator-head', 'Accumulator-head', 420000, { dims: { H: 160 } }), ch('Continuous', 'HDPE continuous extrusion', 0)] }),
      op('heads', 'Number of heads', 'radio', 'Machine', { required: true, default: 'Single-head', choices: [ch('Single-head', 'Single-head', 0, { draw: { heads: 1 } }), ch('Double-head', 'Double-head', 145000, { draw: { heads: 2 } }), ch('Triple-head', 'Triple-head', 260000, { draw: { heads: 3 } })] }),
      op('stage', 'Process stage', 'radio', 'Machine', { default: 'Single-stage', choices: [ch('Single-stage', 'Single-stage', 0), ch('Double-stage', 'Double-stage', 180000)] }),
      op('capacity', 'Container capacity', 'select', 'Container & material', {
        required: true, default: '1 L',
        choices: [
          ch('100ml', '100 ml', 0, { dims: { H: -420 } }), ch('250ml', '250 ml', 0, { dims: { H: -300 } }), ch('500ml', '500 ml', 0, { dims: { H: -180 } }),
          ch('1L', '1 L', 0, { dims: { H: -80 } }), ch('2L', '2 L', 40000, { dims: { H: 0 } }), ch('5L', '5 L', 120000, { dims: { H: 120 } }),
          ch('10L', '10 L', 300000, { dims: { H: 250 } }), ch('20L', '20 L', 540000, { dims: { H: 420 } })
        ]
      }),
      op('material', 'Container material', 'radio', 'Container & material', { required: true, default: 'HDPE', choices: [ch('HDPE', 'HDPE', 0), ch('LDPE', 'LDPE', 0), ch('PP', 'PP', 0), ch('Custom', 'Other material', 0)] }),
      op('materialCustom', 'Specify material', 'text', 'Container & material', { showIf: [{ option: 'material', in: ['Custom'] }], placeholder: 'e.g. HDPE + 10% regrind', required: true }),
      op('operation', 'Operation mode', 'radio', 'Automation', { default: 'Automatic', choices: [ch('Automatic', 'Automatic', 0), ch('Semi-automatic', 'Semi-automatic', -90000)] }),
      op('deflashing', 'Deflashing attachment', 'checkbox', 'Automation', { price: 42000 }),
      op('vstrip', 'V-strip neck cutting attachment', 'checkbox', 'Automation', { price: 28000 }),
      op('parison', 'Parison control', 'radio', 'Automation', { default: 'None', choices: [ch('None', 'None', 0), ch('Electronic', 'Electronic parison control', 95000), ch('Servo', 'Wall-thickness servo control', 165000)] }),
      op('motorCapacity', 'Motor capacity', 'select', 'Drive & power', { default: '11kW', choices: [ch('7.5kW', '7.5 kW', 0), ch('11kW', '11 kW', 22000), ch('15kW', '15 kW', 38000), ch('22kW', '22 kW', 62000), ch('30kW', '30 kW', 95000)] }),
      op('voltage', 'Power requirement', 'radio', 'Drive & power', { default: '415V', choices: [ch('415V', '415 V · 3-phase · 50 Hz', 0), ch('440V', '440 V · 3-phase · 60 Hz', 18000), ch('380V', '380 V · 3-phase · 50 Hz', 12000)] }),
      op('notes', 'Special technical notes', 'text', 'Drive & power', { placeholder: 'e.g. multi-layer die head, handle mould' })
    ], d);
  };

  T.extrusion = function (d) {
    return withDefaults([
      op('configuration', 'Extruder configuration', 'radio', 'Extruder', { required: true, default: 'Single-screw', choices: [ch('Single-screw', 'Single-screw', 0), ch('Twin-screw', 'Twin-screw', 380000), ch('Twin-parallel', 'Twin parallel', 260000)] }),
      op('screwDiameter', 'Screw diameter', 'select', 'Extruder', { default: '65mm', choices: [ch('45mm', '45 mm', 0), ch('55mm', '55 mm', 65000), ch('65mm', '65 mm', 140000), ch('75mm', '75 mm', 240000), ch('90mm', '90 mm', 380000), ch('110mm', '110 mm', 540000)] }),
      op('ldr', 'L/D ratio', 'select', 'Extruder', { default: '28D', choices: [ch('24D', '24 D', 0), ch('28D', '28 D', 45000), ch('32D', '32 D', 85000), ch('40D', '40 D', 140000)] }),
      op('screwMaterial', 'Screw & barrel material', 'radio', 'Extruder', { default: 'Nitrided', choices: [ch('Nitrided', 'Nitrided 38CrMoAlA', 0), ch('Bimetallic', 'Bimetallic', 95000), ch('Chrome', 'Hard chrome plated', 65000), ch('SS410', 'Stainless steel 410', 120000)] }),
      op('venting', 'Vacuum venting system', 'checkbox', 'Extruder', { price: 55000 }),
      op('lineType', 'Line configuration', 'radio', 'Line & downstream', { default: 'Standalone', choices: [ch('Standalone', 'Standalone extruder', 0), ch('Pipe-line', 'Pipe extrusion line', 0), ch('Film-line', 'Blown film plant', 0), ch('Sheet-line', 'Sheet extrusion line', 0)] }),
      op('downstream', 'Downstream equipment', 'checks', 'Line & downstream', { choices: [ch('Die-head', 'Die head & screen changer', 165000), ch('Calibration-tank', 'Calibration / vacuum tank', 195000), ch('Haul-off', 'Haul-off unit', 240000), ch('Winder', 'Winder / cutter', 135000), ch('Dosing', 'Gravimetric dosing', 125000), ch('Cooling-trough', 'Water cooling trough', 88000)] }),
      op('mainMotor', 'Main motor drive', 'radio', 'Drive & power', { default: 'AC-VFD', choices: [ch('AC-VFD', 'AC motor + VFD', 0), ch('DC', 'DC drive', 140000), ch('Servo', 'Servo drive', 280000)] }),
      op('motorCapacity', 'Motor capacity', 'select', 'Drive & power', { default: '37kW', choices: [ch('22kW', '22 kW', 0), ch('37kW', '37 kW', 45000), ch('55kW', '55 kW', 78000), ch('75kW', '75 kW', 95000), ch('110kW', '110 kW', 140000)] }),
      op('heaterZones', 'Number of heater zones', 'number', 'Drive & power', { min: 3, max: 10, step: 1, default: 5, pricePerUnit: 9000, required: true }),
      op('voltage', 'Voltage requirement', 'radio', 'Drive & power', { default: '415V', choices: [ch('415V', '415 V · 3-phase · 50 Hz', 0), ch('440V', '440 V · 3-phase · 60 Hz', 18000)] }),
      op('notes', 'Special technical notes', 'text', 'Drive & power', { placeholder: 'e.g. LDPE / LLDPE film grade' })
    ], d);
  };

  T.mould = function (d) {
    return withDefaults([
      op('mouldType', 'Mould type', 'radio', 'Mould design', { required: true, default: 'Two-plate', choices: [ch('Thermoforming', 'Thermoforming', 0), ch('Vacuum-forming', 'Vacuum forming', 0), ch('Two-plate', 'Two-plate injection', 25000), ch('Three-plate', 'Three-plate injection', 85000), ch('Hot-runner', 'Hot-runner', 185000), ch('Split', 'Split / unscrewing', 220000)] }),
      op('application', 'Application', 'select', 'Mould design', { default: 'Injection moulding', choices: [ch('Injection moulding', 'Injection moulding'), ch('Thermoforming', 'Thermoforming'), ch('Vacuum forming', 'Vacuum forming'), ch('Pipe fittings', 'Pipe fittings'), ch('PET preform', 'PET preform'), ch('Packaging', 'Packaging containers'), ch('Automotive', 'Automotive parts')] }),
      op('cavities', 'Number of cavities', 'select', 'Mould design', {
        required: true, default: '4',
        choices: [
          ch('1', '1 cavity', 0, { dims: { L: -120, W: -80 }, draw: { cavities: 1 } }), ch('2', '2 cavities', 40000, { dims: { L: -80, W: -40 }, draw: { cavities: 2 } }),
          ch('4', '4 cavities', 85000, { dims: { L: 0, W: 0 }, draw: { cavities: 4 } }), ch('8', '8 cavities', 160000, { dims: { L: 80, W: 40 }, draw: { cavities: 8 } }),
          ch('12', '12 cavities', 240000, { dims: { L: 140, W: 70 }, draw: { cavities: 12 } }), ch('16', '16 cavities', 310000, { dims: { L: 200, W: 100 }, draw: { cavities: 16 } }),
          ch('24', '24 cavities', 420000, { dims: { L: 280, W: 150 }, draw: { cavities: 24 } }), ch('32', '32 cavities', 540000, { dims: { L: 340, W: 190 }, draw: { cavities: 32 } })
        ]
      }),
      op('productDims', 'Product dimensions', 'text', 'Mould design', { placeholder: 'e.g. 120 × 80 × 45 mm' }),
      op('polymer', 'Polymer compatibility', 'checks', 'Material & runner', { default: ['PP'], choices: [ch('PVC', 'PVC', 0), ch('CPVC', 'CPVC', 0), ch('UPVC', 'UPVC', 0), ch('PP', 'PP', 0), ch('PET', 'PET', 15000), ch('HDPE', 'HDPE', 0), ch('ABS', 'ABS', 0), ch('PS', 'PS', 0)] }),
      op('coreCavityMaterial', 'Core & cavity material', 'radio', 'Material & runner', { default: 'P20', choices: [ch('P20', 'P20', 0), ch('2311', '1.2311', 0), ch('H13', 'H13', 85000), ch('S136', 'S136 ESR', 120000), ch('BeCu', 'BeCu inserts', 165000), ch('Al7075', 'Aluminium 7075', -15000)] }),
      op('cooling', 'Cooling system', 'radio', 'Material & runner', { default: 'Conventional', choices: [ch('Conventional', 'Conventional drilling', 0), ch('Baffle', 'Baffle cooling', 45000), ch('Bubbler', 'Bubbler cooling', 65000), ch('Conformal', 'Conformal cooling', 155000)] }),
      op('runner', 'Runner system', 'radio', 'Material & runner', { default: 'Cold', choices: [ch('Cold', 'Cold runner', 0), ch('Hot-4', 'Hot runner — 4 drops', 185000), ch('Hot-8', 'Hot runner — 8 drops', 265000), ch('Hot-valve', 'Hot runner — valve gate', 340000)] }),
      op('cutting', 'Cutting mechanism', 'radio', 'Compatibility', { default: 'Manual', choices: [ch('Manual', 'Manual', 0), ch('Hydraulic', 'Hydraulic in-mould cutting', 95000), ch('Pneumatic', 'Pneumatic cutting', 68000), ch('Robotic', 'Robotic take-off', 165000)] }),
      op('machineCompat', 'Machine compatibility', 'select', 'Compatibility', { default: '100T-250T', choices: [ch('50T-100T', '50 T – 100 T'), ch('100T-250T', '100 T – 250 T'), ch('250T-400T', '250 T – 400 T'), ch('400T+', '400 T and above')] }),
      op('drawingUpload', 'Product / mould drawing', 'file', 'Compatibility', { hint: 'Optional. The file name is recorded in the configuration reference. Send the file separately with the enquiry.' }),
      op('notes', 'Special technical notes', 'text', 'Compatibility', { placeholder: 'e.g. side core, unscrewing ring, textured surface' })
    ], d);
  };

  T.screw = function (d) {
    return withDefaults([
      op('screwType', 'Screw type', 'radio', 'Screw & barrel', { required: true, default: 'Single screw', choices: [ch('Single', 'Single screw', 0), ch('Twin', 'Twin screw', 240000), ch('Twin-parallel', 'Twin parallel screw', 190000), ch('Barrier', 'Barrier screw', 85000), ch('Vented', 'Vented screw', 70000)] }),
      op('materialGrade', 'Material grade', 'select', 'Screw & barrel', { default: '38CrMoAlA', choices: [ch('38CrMoAlA', '38CrMoAlA', 0), ch('SACM645', 'SACM645', 18000), ch('SKD61', 'SKD61', 42000), ch('9Cr18MoV', '9Cr18MoV', 56000), ch('Duplex', 'Duplex stainless', 95000)] }),
      op('screwDiameter', 'Screw diameter', 'select', 'Screw & barrel', {
        required: true, default: '90mm',
        choices: [
          ch('45mm', '45 mm', 0, { dims: { W: -100, H: -100 } }), ch('60mm', '60 mm', 6000, { dims: { W: -80, H: -80 } }),
          ch('75mm', '75 mm', 14000, { dims: { W: -60, H: -60 } }), ch('90mm', '90 mm', 24000, { dims: { W: -40, H: -40 } }),
          ch('120mm', '120 mm', 42000, { dims: { W: -10, H: -10 } }), ch('150mm', '150 mm', 68000, { dims: { W: 0, H: 0 } }),
          ch('180mm', '180 mm', 96000, { dims: { W: 30, H: 30 } })
        ]
      }),
      op('barrelDiameter', 'Barrel diameter', 'select', 'Screw & barrel', { default: '150mm', choices: [ch('50mm', '50 mm', 0), ch('65mm', '65 mm', 6000), ch('80mm', '80 mm', 14000), ch('95mm', '95 mm', 24000), ch('125mm', '125 mm', 42000), ch('150mm', '150 mm', 68000), ch('185mm', '185 mm', 96000)] }),
      op('screwLength', 'Screw length (L/D)', 'select', 'Screw & barrel', { default: '25D', choices: [ch('20D', '20 D', 0), ch('25D', '25 D', 12000), ch('30D', '30 D', 26000), ch('35D', '35 D', 42000), ch('40D', '40 D', 58000)] }),
      op('barrelLength', 'Barrel length', 'select', 'Screw & barrel', {
        default: '1500mm',
        choices: [
          ch('800mm', '800 mm', 0, { dims: { L: -700 } }), ch('1000mm', '1,000 mm', 12000, { dims: { L: -500 } }), ch('1200mm', '1,200 mm', 24000, { dims: { L: -300 } }),
          ch('1500mm', '1,500 mm', 36000, { dims: { L: 0 } }), ch('1800mm', '1,800 mm', 52000, { dims: { L: 300 } }), ch('2100mm', '2,100 mm', 68000, { dims: { L: 600 } }),
          ch('2500mm', '2,500 mm', 92000, { dims: { L: 1000 } }), ch('3000mm', '3,000 mm', 120000, { dims: { L: 1500 } })
        ]
      }),
      op('ldr', 'L/D ratio', 'radio', 'Screw & barrel', { default: '25:1', choices: [ch('20:1', '20 : 1'), ch('25:1', '25 : 1'), ch('30:1', '30 : 1'), ch('35:1', '35 : 1'), ch('40:1', '40 : 1')] }),
      op('surfaceTreatment', 'Surface treatment', 'checks', 'Metallurgy & treatment', { choices: [ch('Nitriding', 'Gas nitriding', 38000), ch('Chrome', 'Hard chrome plating', 52000), ch('Bimetallic', 'Bimetallic coating', 135000), ch('Polishing', 'Internal polishing', 15000)] }),
      op('grooveFeed', 'Grooved feed section', 'checkbox', 'Metallurgy & treatment', { price: 42000 }),
      op('application', 'Application', 'radio', 'Application & documents', { default: 'Extrusion', choices: [ch('Extrusion', 'Extrusion', 0), ch('Injection', 'Injection', 0), ch('Blow', 'Blow moulding', 0), ch('Rubber', 'Rubber', 25000), ch('Food', 'Food processing', 65000)] }),
      op('drawingUpload', 'Screw profile drawing', 'file', 'Application & documents', { hint: 'Optional. Record the drawing or 3D file name here. Send the file separately with the enquiry.' }),
      op('notes', 'Special technical notes', 'text', 'Application & documents', { placeholder: 'e.g. match existing OEM barrel' })
    ], d);
  };

  T.recycling = function (d) {
    return withDefaults([
      op('material', 'Processing material', 'checks', 'Input material', { default: ['PP'], choices: [ch('PP', 'PP', 0), ch('HDPE', 'HDPE', 0), ch('LDPE', 'LDPE', 0), ch('PET', 'PET', 15000), ch('Nylon', 'Nylon', 25000), ch('Raffia', 'Raffia', 0), ch('Mixed', 'Mixed plastic', 20000)] }),
      op('inputCondition', 'Input material condition', 'radio', 'Input material', { required: true, default: 'Clean-rigid', choices: [ch('Clean-rigid', 'Clean rigid scrap', 0), ch('Clean-film', 'Clean film', 0), ch('Printed-film', 'Printed film', 45000), ch('Contaminated', 'Heavily contaminated', 98000), ch('Wet-flakes', 'Wet flakes', 65000)] }),
      op('throughput', 'Required throughput', 'select', 'Input material', {
        required: true, default: '250',
        choices: [
          ch('25', '25 kg/hr', 0, { dims: { L: -1000, H: -320 } }), ch('50', '50 kg/hr', 0, { dims: { L: -800, H: -240 } }), ch('100', '100 kg/hr', 0, { dims: { L: -600, H: -160 } }),
          ch('250', '250 kg/hr', 0, { dims: { L: 0, H: 0 } }), ch('500', '500 kg/hr', 580000, { dims: { L: 450, H: 150 } }), ch('1000', '1,000 kg/hr', 1400000, { dims: { L: 1000, H: 300 } })
        ]
      }),
      op('washing', 'Washing requirement', 'radio', 'Process line', { default: 'None', choices: [ch('None', 'None', 0), ch('Cold', 'Cold washing tank', 185000), ch('Hot', 'Hot washing + friction washer', 420000), ch('Full', 'Full washing line', 680000)] }),
      op('drying', 'Drying requirement', 'radio', 'Process line', { default: 'None', choices: [ch('None', 'None', 0), ch('Dewatering', 'Dewatering machine', 145000), ch('Thermal', 'Thermal drying hopper', 220000), ch('Squeeze', 'Squeeze dryer', 260000)] }),
      op('crusher', 'Crusher requirement', 'radio', 'Process line', { default: 'None', choices: [ch('None', 'None', 0), ch('Granulator', 'Granulator 30 HP', 185000), ch('Heavy', 'Heavy-duty crusher 60 HP', 290000), ch('Shredder', 'Shredder + crusher', 520000)] }),
      op('densifier', 'Densifier / agglomerator', 'checkbox', 'Process line', { price: 240000 }),
      op('extruderConfig', 'Extruder configuration', 'radio', 'Extruder & pelletizing', { default: 'Single-90', choices: [ch('Single-90', 'Single-screw 90 mm', 0), ch('Single-120', 'Single-screw 120 mm', 180000), ch('Twin-110', 'Twin-screw 110 mm', 420000), ch('Vented', 'Vented degassing extruder', 160000)] }),
      op('screenChanger', 'Screen changer', 'radio', 'Extruder & pelletizing', { default: 'Manual', choices: [ch('Manual', 'Manual', 0), ch('Hydraulic', 'Hydraulic double-piston', 145000), ch('Laser', 'Laser filter', 420000)] }),
      op('pelletizing', 'Pelletizing type', 'radio', 'Extruder & pelletizing', { default: 'Strand', choices: [ch('Strand', 'Strand pelletizer', 0), ch('Die-face', 'Die-face pelletizer', 165000), ch('Underwater', 'Underwater pelletizer', 290000)] }),
      op('power', 'Power requirement', 'radio', 'Extruder & pelletizing', { default: '415V', choices: [ch('415V', '415 V · 50 Hz', 0), ch('440V', '440 V · 60 Hz', 22000), ch('380V', '380 V · 50 Hz', 15000)] }),
      op('notes', 'Special technical notes', 'text', 'Extruder & pelletizing', { placeholder: 'e.g. output moisture target below 1%' })
    ], d);
  };

  T.pipe = function (d) {
    return withDefaults([
      op('machineType', 'Machine type', 'radio', 'Pipe & operation', { required: true, default: 'Slotting', choices: [ch('Slotting', 'Pipe slotting machine', 0), ch('Threading', 'Pipe threading machine', 0), ch('Perforation', 'Pipe perforation machine', 0), ch('Chamfering', 'Pipe chamfering machine', 0), ch('Cutting', 'Automatic cutting machine', 0)] }),
      op('pipeMaterial', 'Pipe material', 'radio', 'Pipe & operation', { default: 'PVC', choices: [ch('PVC', 'PVC', 0), ch('CPVC', 'CPVC', 18000), ch('UPVC', 'UPVC', 0), ch('HDPE', 'HDPE', 24000), ch('PPR', 'PPR', 18000), ch('Steel', 'GI / Steel', 35000)] }),
      op('pipeDiameter', 'Pipe diameter range', 'select', 'Pipe & operation', {
        default: '50-160',
        choices: [
          ch('16-63', '16 – 63 mm', 0, { dims: { W: -200, H: -160 } }), ch('50-160', '50 – 160 mm', 0, { dims: { W: 0, H: 0 } }),
          ch('110-250', '110 – 250 mm', 95000, { dims: { W: 200, H: 150 } }), ch('200-400', '200 – 400 mm', 240000, { dims: { W: 420, H: 280 } })
        ]
      }),
      op('pipeLength', 'Pipe length', 'number', 'Pipe & operation', { unit: 'mm', min: 500, max: 6000, step: 100, default: 3000, pricePerUnit: 42, required: true }),
      op('slotDiameter', 'Slot / hole diameter', 'number', 'Tooling & control', { unit: 'mm', min: 1, max: 25, step: 0.5, default: 5, pricePerUnit: 1800, required: true }),
      op('slotPitch', 'Slot pitch', 'number', 'Tooling & control', { unit: 'mm', min: 5, max: 100, step: 1, default: 25, pricePerUnit: 300, required: true }),
      op('heads', 'Number of heads', 'select', 'Tooling & control', { default: '1', choices: [ch('1', '1 head', 0, { draw: { heads: 1 } }), ch('2', '2 heads', 95000, { draw: { heads: 2 } }), ch('4', '4 heads', 210000, { draw: { heads: 4 } })] }),
      op('controlSystem', 'Control system', 'radio', 'Tooling & control', { default: 'PLC-HMI', choices: [ch('Relay', 'Relay + VFD', 0), ch('PLC-HMI', 'PLC + HMI', 85000), ch('PLC-Servo', 'PLC + servo axes', 185000)] }),
      op('operation', 'Operation', 'radio', 'Tooling & control', { default: 'Automatic', choices: [ch('Semi-automatic', 'Semi-automatic', -45000), ch('Automatic', 'Automatic', 0)] }),
      op('capacity', 'Production capacity', 'number', 'Tooling & control', { unit: 'pcs/hr', min: 50, max: 3600, step: 10, default: 600, pricePerUnit: 90, required: true }),
      op('notes', 'Special technical notes', 'text', 'Tooling & control', { placeholder: 'e.g. drip irrigation lateral pipe' })
    ], d);
  };

  T.auxiliary = function (d, sizeLabel, sizeChoices, accChoices) {
    return withDefaults([
      op('capacity', sizeLabel || 'Capacity', 'select', 'Configuration', {
        required: true, default: '100', choices: sizeChoices || [
          ch('25', '25 kg', 0, { dims: { H: -260 } }), ch('50', '50 kg', 0, { dims: { H: -130 } }), ch('100', '100 kg', 0, { dims: { H: 0 } }),
          ch('150', '150 kg', 35000, { dims: { H: 110 } }), ch('250', '250 kg', 68000, { dims: { H: 260 } }), ch('400', '400 kg', 110000, { dims: { H: 420 } })
        ]
      }),
      op('construction', 'Construction', 'radio', 'Configuration', { default: 'Standard', choices: [ch('Standard', 'Standard (powder coated MS)', 0), ch('SS304', 'SS304 contact parts', 28000), ch('SS316', 'SS316 contact parts', 68000), ch('Flameproof', 'Flameproof construction', 95000)] }),
      op('voltage', 'Utility requirement', 'radio', 'Utilities & options', { default: '415V', choices: [ch('415V', '415 V · 3-phase · 50 Hz', 0), ch('440V', '440 V · 60 Hz', 14000), ch('380V', '380 V · 50 Hz', 9000)] }),
      op('accessories', 'Accessories', 'checks', 'Utilities & options', { choices: accChoices || [ch('PID', 'PID temperature controller', 0), ch('Loader', 'Auto loader', 32000), ch('Magnet', 'Magnetic separator', 12000), ch('Level', 'Level sensor', 8500), ch('Stand', 'Mobile stand', 7500)] }),
      op('notes', 'Special technical notes', 'text', 'Utilities & options', { placeholder: 'e.g. match with 100 T machine' })
    ], d);
  };

  window.TZ_SEED_PARTS = { ch: ch, op: op, qty: qty, T: T, CATEGORIES: CATEGORIES };
})();
