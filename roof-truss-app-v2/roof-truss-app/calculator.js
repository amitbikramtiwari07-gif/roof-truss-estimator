/**
 * Roof Truss Fabrication Cost Calculator Engine
 * Pure calculation module — zero DOM dependencies.
 * Can be reused directly in Web, PWA, React, Node.js, or Capacitor mobile apps.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.RoofTrussCalc = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {

  const BASE_RATES = {
    msPipes: 72,
    giPipes: 85,
    msPlate: 80,
    msFlat: 65,
    roofSheet: 145,
    pvcHardware: 100,
    paintMaterials: 100,
    hardwares: 100,
    paintingLabour: 100,
    roofTrussLabour: 100,
    powerCharges: 100
  };

  const DEFAULT_STATE = {
    // Roof Style: 1, 2, 3, or 4 Chala
    chala: 4,
    // Dimensions (ft)
    length: 130,
    breadth: 80,
    extLength: 2,
    extBreadth: 2,
    // Posts
    postLengthSide: 10,
    postBreadthSide: 8,
    middlePillars: 4,
    // Slope Direction: 'length' or 'breadth'
    slopeDir: 'breadth',
    rafterAngle: 15,
    // Structural Specs
    postHeight: 10,
    postSize: 75,
    postThickness: 3,
    trussPipeSize: 50,
    trussPipeThickness: 2.5,
    webPipeSize: 33,
    webPipeThickness: 2.5,
    // Roof Sheet & Accessories
    sheetLength: 12,
    sheetThickness: 0.45,
    verticalWebCount: 8,
    trussRailingCount: 5,
    purlinCount: 12,
    lowerPurlinCount: 4,
    sideGirderEnabled: true,
    girderHeight: 12,
    girderGap: 2,
    gutterWidth: 8,
    fasciaWidth: 8,
    fasciaThickness: 10,
    ridgeCapWidth: 16,
    // Hip Geometry (3 & 4 Chala)
    hipPercent: 28,
    hipSideWebCount: 6,
    hipMiddleWebCount: 4,
    // Material & Brand Options
    useGiPipe: true,
    sheetProfile: 'double_ribbed', // 'double_ribbed', 'tile', 'corrugated'
    msPipeBranded: true,
    fasciaEnabled: true,
    sheetBrand: 'low', // 'low' or 'top'
    msPostEnabled: true,
    useRoundPipe: false,
    // Current Market Rates
    rates: {
      msPipes: 72,
      giPipes: 85,
      msPlate: 80,
      msFlat: 65,
      roofSheet: 145,
      pvcHardware: 100,
      paintMaterials: 100,
      hardwares: 100,
      paintingLabour: 100,
      roofTrussLabour: 100,
      powerCharges: 100
    }
  };

  function num(v, fallback = 0) {
    const n = parseFloat(v);
    return Number.isFinite(n) ? n : fallback;
  }

  function calculate(input) {
    const s = Object.assign({}, DEFAULT_STATE, input, {
      rates: Object.assign({}, DEFAULT_STATE.rates, (input && input.rates) || {})
    });

    const C3 = s.chala === 1 ? 1 : 0;
    const C4 = s.chala === 2 ? 1 : 0;
    const C5 = s.chala === 3 ? 1 : 0;
    const C6 = s.chala === 4 ? 1 : 0;
    const anyChala = C3 + C4 + C5 + C6;

    const C7 = Math.max(1, num(s.length, 130));
    const C8 = Math.max(1, num(s.breadth, 80));
    const C10 = Math.max(2, num(s.postLengthSide, 10));
    const C11 = Math.max(2, num(s.postBreadthSide, 8));
    const C13 = Math.max(0, num(s.extLength, 0));
    const C14 = Math.max(0, num(s.extBreadth, 0));
    const C17 = s.slopeDir === 'length' ? 1 : 0;
    const C18 = s.slopeDir === 'breadth' ? 1 : 0;

    const C19 = Math.max(0, num(s.postHeight, 10));
    const C20 = Math.max(1, num(s.postSize, 75));
    const C21 = Math.max(0.5, num(s.postThickness, 3));
    const C22 = Math.max(1, num(s.trussPipeSize, 50));
    const C23 = Math.max(0.5, num(s.trussPipeThickness, 2.5));
    const C24 = Math.max(1, num(s.webPipeSize, 33));
    const C25 = Math.max(0.5, num(s.webPipeThickness, 2.5));
    const C26 = Math.max(4, num(s.sheetLength, 12));
    const C27 = Math.max(0.2, num(s.sheetThickness, 0.45));
    const C28 = Math.min(60, Math.max(1, num(s.rafterAngle, 15)));
    const C29 = Math.max(2, Math.round(num(s.verticalWebCount, 8)));
    const C30 = Math.max(1, Math.round(num(s.trussRailingCount, 5)));
    const C31 = Math.max(2, Math.round(num(s.purlinCount, 12)));
    const C32 = s.sideGirderEnabled ? 1 : 0;
    const C33 = Math.max(1, num(s.girderHeight, 12));
    const C34 = Math.max(0.5, num(s.girderGap, 2));
    const C35 = Math.max(0, num(s.lowerPurlinCount, 4));
    const C36 = Math.max(0, num(s.middlePillars, 4));
    const C37 = Math.max(4, num(s.gutterWidth, 8));
    const C38 = Math.max(2, num(s.fasciaWidth, 8));
    const C39 = Math.max(2, num(s.fasciaThickness, 10));
    const C40 = Math.max(6, num(s.ridgeCapWidth, 16));
    const C41 = Math.min(45, Math.max(0, num(s.hipPercent, 28)));
    const C43 = Math.max(1, Math.round(num(s.hipSideWebCount, 6)));
    const C44 = Math.max(1, Math.round(num(s.hipMiddleWebCount, 4)));

    // Auto-calculated Hip Purlin Count
    const C42 = Math.max(1, C3 * (C31 / 2) + C4 * (C31 / 2) + (C5 + C6) * ((C31 / 2) - 1));

    // Material toggles
    const I5 = s.useGiPipe ? 1 : 0;
    const I6 = s.sheetProfile === 'double_ribbed' ? 1 : 0;
    const I7 = s.sheetProfile === 'tile' ? 1 : 0;
    const I8 = s.sheetProfile === 'corrugated' ? 1 : 0;
    const I9 = s.msPipeBranded ? 1 : 0;
    const I10 = s.fasciaEnabled ? 1 : 0;
    const I11 = s.sheetBrand === 'low' ? 1 : 0;
    const I12 = s.sheetBrand === 'top' ? 1 : 0;
    const I13 = s.msPostEnabled ? 1 : 0;
    const I14 = s.useRoundPipe ? 1 : 0;

    // Rate escalation multipliers (relative to baseline)
    const r = s.rates;
    const esc = {
      pipes: ((num(r.msPipes, 72) - BASE_RATES.msPipes) / BASE_RATES.msPipes) * (1 - I5) +
             ((num(r.giPipes, 85) - BASE_RATES.giPipes) / BASE_RATES.giPipes) * I5,
      msPlate: (num(r.msPlate, 80) - BASE_RATES.msPlate) / BASE_RATES.msPlate,
      msFlat: (num(r.msFlat, 65) - BASE_RATES.msFlat) / BASE_RATES.msFlat,
      roofSheet: (num(r.roofSheet, 145) - BASE_RATES.roofSheet) / BASE_RATES.roofSheet,
      pvcHardware: (num(r.pvcHardware, 100) - BASE_RATES.pvcHardware) / BASE_RATES.pvcHardware,
      paintMaterials: (num(r.paintMaterials, 100) - BASE_RATES.paintMaterials) / BASE_RATES.paintMaterials,
      hardwares: (num(r.hardwares, 100) - BASE_RATES.hardwares) / BASE_RATES.hardwares,
      paintingLabour: (num(r.paintingLabour, 100) - BASE_RATES.paintingLabour) / BASE_RATES.paintingLabour,
      roofTrussLabour: (num(r.roofTrussLabour, 100) - BASE_RATES.roofTrussLabour) / BASE_RATES.roofTrussLabour,
      powerCharges: (num(r.powerCharges, 100) - BASE_RATES.powerCharges) / BASE_RATES.powerCharges
    };

    // Geometry Engine
    const rad = (C28 * Math.PI) / 180;
    const D111 = Math.tan(rad);
    const D113 = Math.cos(rad);
    const C79 = C5 * C41 + C6 * C41;

    const Y1 = ((C7 + C13) / D113) * C3 + (((C7 + C13) / 2) / D113) * 2 * (C4 + C5 + C6);
    const Y2 = ((C8 + C14) / D113) * C3 + (((C8 + C14) / 2) / D113) * 2 * (C4 + C5 + C6);
    const Y7 = C7 * (100 - (C79 * C5 * 1 + C79 * C6 * 2)) / 100;
    const Y8 = C8 * (100 - (C79 * C5 * 1 + C79 * C6 * 2)) / 100;
    const S32 = Math.max(0, C30 - C5 - C6 * 2);

    const U5 = ((C8 + C14) / (C29 + 1) * C17 + (C7 + C13) / (C29 + 1) * C18) * C3 +
               ((((C8 + C14) / 2) / ((C29 / 2) + 1) * C17) + (((C7 + C13) / 2) / ((C29 / 2) + 1) * C18)) * (C4 + C5 + C6) -
               C24 / 304.8;

    const secTerm = Math.sqrt(Math.max(0, Math.pow(1 / D113, 2) - 1));
    const U8 = (secTerm * (C8 * C29 - (C8 / (C29 + 1) * (C29 * (C29 + 1) / 2))) * C17 +
                secTerm * (C7 * C29 - (C7 / (C29 + 1) * (C29 * (C29 + 1) / 2))) * C18) * C3 +
               (secTerm * ((C8 / 2) * C29 - ((C8 / 2) / ((C29 / 2) + 1) * (C29 * ((C29 / 2) + 1) / 2))) * C17 +
                secTerm * ((C7 / 2) * C29 - ((C7 / 2) / ((C29 / 2) + 1) * (C29 * ((C29 / 2) + 1) / 2))) * C18) * (C4 + C5 + C6);

    let u9_c3 = 0;
    const tanC3 = Math.tan(((C28 * C3 + C28 * C4) * Math.PI) / 180);
    for (let i = 1; i <= C29; i++) {
      u9_c3 += Math.sqrt(U5 * U5 + Math.pow(i * U5 * tanC3, 2));
    }
    let u9_c456 = 0;
    const halfWeb = Math.max(1, Math.floor(C29 / 2));
    const tanC456 = Math.tan(((C28 * C3 + C28 * (C4 + C5 + C6)) * Math.PI) / 180);
    for (let i = 1; i <= halfWeb; i++) {
      u9_c456 += Math.sqrt(U5 * U5 + Math.pow(i * U5 * tanC456, 2));
    }
    const U9 = u9_c3 * C3 + u9_c456 * 2 * (C4 + C5 + C6);

    // Side railing girder lengths
    const AH33 = (C7 * 2 + C8 * 2) * 2;
    const AH34 = (AH33 / (C34 + C24 / 304.8) / 2) * (C33 / 12);
    const AH35 = Math.sqrt(C34 * C34 + Math.pow(C33 / 12, 2));
    const AH36 = (AH33 / (C34 + C24 / 304.8) / 2) * AH35;
    const AH37 = AH34 + AH36;

    // 3 & 4 Chala Hip Geometry
    const H80 = (C7 + C13) * (C79 / 100) * C17 + (C8 + C14) * (C79 / 100) * C18;
    const E80 = Math.sqrt(Math.pow((C8 + C14) / 2, 2) + H80 * H80) * C17 +
                Math.sqrt(Math.pow((C7 + C13) / 2, 2) + H80 * H80) * C18;
    const K80 = E80 * D111;
    const G80 = Math.sqrt(E80 * E80 + K80 * K80);
    const J80 = Math.sqrt(H80 * H80 + K80 * K80);
    const L80 = G80 / C42;
    const M80 = Math.sqrt(Math.pow((C8 + C14) / 2, 2) + K80 * K80) * C17 +
                Math.sqrt(Math.pow((C7 + C13) / 2, 2) + K80 * K80) * C18;
    const G81 = G80 / (C43 + 1);
    const J81 = J80 / C42;
    const M81 = M80 / C42;
    const H83 = E80 / (C43 + 1);
    const H84 = H80 / (C44 + 1);
    const K84 = J80 / (C44 + 1);

    const hipMult = C5 * 1 + C6 * 2;
    const H91 = G80 * 2 * hipMult;
    const H92 = (Math.sqrt(Math.pow(C8 / 2, 2) + H80 * H80) * C17 * 2 +
                 Math.sqrt(Math.pow(C7 / 2, 2) + H80 * H80) * C18 * 2) * hipMult;
    const H93 = ((Math.sqrt(Math.max(0, G81 * G81 - H83 * H83)) * ((C43 + 2) * (C43 + 1) / 2) -
                  Math.sqrt(Math.max(0, Math.pow(G81 * (C43 + 1), 2) - Math.pow(H83 * (C43 + 1), 2)))) * 2) * hipMult;

    let h94Sum = 0;
    const diffSide = Math.max(0, G81 * G81 - H83 * H83);
    for (let i = 1; i <= C43; i++) {
      h94Sum += Math.sqrt(i * i * diffSide + H83 * H83);
    }
    const H94 = h94Sum * 2 * hipMult;

    let h96Sum = 0;
    const diffMid = Math.max(0, K84 * K84 - H84 * H84);
    for (let i = 1; i <= C44; i++) {
      h96Sum += Math.sqrt(i * i * diffMid + H84 * H84);
    }
    const H96 = h96Sum * hipMult;

    const H97 = J80 * hipMult;
    const H98 = (C7 * (C79 / 100) * C17 + C8 * (C79 / 100) * C18) * hipMult;
    const H99 = (Math.sqrt(Math.max(0, K84 * K84 - H84 * H84)) * ((C44 + 2) * (C44 + 1) / 2) -
                 Math.sqrt(Math.max(0, Math.pow(K84 * (C44 + 1), 2) - Math.pow(H84 * (C44 + 1), 2)))) * hipMult;
    const H101 = ((C42 * (C42 + 1) / 2) * Math.sqrt(Math.max(0, L80 * L80 - J81 * J81)) * 2) * hipMult;
    const H102 = ((C42 * (C42 + 1) / 2) * Math.sqrt(Math.max(0, L80 * L80 - M81 * M81)) * 2) * hipMult;

    const K77 = (J80 * (C7 + C13) * C18 + J80 * (C8 + C14) * C17) / 2;
    const K78 = M80 * H80;

    // Steel unit weight factors (kg per ft)
    const perimFactor = 4 * (1 - I14) + (22 / 7) * I14;
    const wtConst = (304.8 * 0.00785) / 1000;
    const P27 = C20 * perimFactor * C21 * wtConst; // Post pipe kg/ft
    const P28 = C22 * perimFactor * C23 * wtConst; // Rafter/purlin pipe kg/ft
    const P29 = C24 * perimFactor * C25 * wtConst; // Web pipe kg/ft

    const perimeterPosts = (C10 - 1) * 2 + (C11 - 1) * 2;
    const totalPosts = perimeterPosts + C36;

    // Total pipe lengths (ft)
    const K25 = (perimeterPosts * C19 + C19 * C36) * anyChala * I13;
    const K26 =
      (((Y7 + C13 + Y1 + (Y7 + C13) * D111) * S32) * C18 +
       ((Y8 + C14 + Y2 + (Y8 + C14) * D111) * S32) * C17 +
       ((Y7 + C13) * C31) * C17 + ((Y8 + C14) * C31) * C18 +
       ((Y7 + C13) * C35) * C17 + ((Y8 + C14) * C35) * C18) * C3 +
      (((Y8 + C14 + Y2 + ((Y8 + C14) / 2) * D111) * S32) * C17 +
       ((Y7 + C13 + Y1 + ((Y7 + C13) / 2) * D111) * S32) * C18 +
       ((Y7 + C13) * C31) * C17 + ((Y8 + C14) * C31) * C18 +
       ((Y7 + C13) * C35) * C17 + ((Y8 + C14) * C35) * C18) * (C4 + C5 + C6) +
      (H91 + H92 + H97 + H98 + H101 + H102) * (C5 + C6) +
      AH33 * C32 * anyChala;

    const K27 =
      (((U8 + U9) * S32) * C18 + ((U8 + U9) * S32) * C17) * C3 +
      (((U8 + U9) * S32) * C17 + ((U8 + U9) * S32) * C18) * (C4 + C5 + C6) +
      (H93 + H94 + H96 + H99) * (C5 + C6) +
      AH37 * C32 * anyChala;

    // BOQ Quantities
    const E48 = K25 * P27;
    const E49 = K26 * P28 + K27 * P29;
    const E50 = 0;

    const K29 = ((S32 * C31 * 4 + S32 * C35 * 4) * 0.5) * anyChala;
    const E51 = K29 * 50 * 6 * wtConst;

    const E55 =
      ((Y7 + 2) * C17 + (Y8 + 2) * C18) * C3 +
      ((Y7 + 2) * C17 + (Y8 + 2) * C18) * C4 * 2 +
      (C7 + C13) * C17 * 2 * C5 + (C8 + C14) * C17 * 1 * C5 +
      (C7 + C13) * C18 * 1 * C5 + (C8 + C14) * C18 * 2 * C5 +
      (C7 + C13) * C17 * 2 * C6 + (C8 + C14) * C17 * 2 * C6 +
      (C7 + C13) * C18 * 2 * C6 + (C8 + C14) * C18 * 2 * C6;

    const E52 = (E55 * C37 * (4 / 12) * 25 * 6 * wtConst) / 3;
    const K30 = ((((Y7 + 2) * C18 + (Y8 + 2) * C17) * C37 * (4 / 12) * 25) / 2 * anyChala) / 25.4;

    const plateMm2 =
      ((228.6 + C20) * (228.6 + C20) * 3 * perimeterPosts +
       (228.6 + C20) * (228.6 + C20) * 3 * C36 +
       totalPosts * 6 * 4 * 25.4 * 25.4 * 4) * anyChala * I13;
    const K31 = plateMm2 / (304.8 * 304.8);
    const E53 = plateMm2 * 10 * 0.00785 / 1000;

    const effSheetLen = Math.max(1, C26 - (6 + (20 - C28) / 5) / 12);
    const E54 =
      ((Y7 * Y2 / 3.25) * C18 / effSheetLen + (Y8 * Y1 / 3.25) * C17 / effSheetLen) * anyChala +
      (K77 / 3.25 / effSheetLen + K78 / 3.25 / effSheetLen) * hipMult * 1.1;

    const E56 = C3 * 2 * C19 + (C4 + C5 + C6) * 4 * C19;
    const E57 = C3 * 4 + (C4 + C5 + C6) * 8;
    const E58 = C3 * 4 + (C4 + C5 + C6) * 8;
    const E59 = (Y7 + 2 + Y8 + 2) * I10 * anyChala * 2;
    const E60 = ((Y7 + 2) * C18 + (Y8 + 2) * C17) * (C4 + C5 + C6) + G80 * 2 * (C5 + C6);

    const E61 =
      ((Y7 * C17 * (C31 + C35) + Y8 * C18 * (C31 + C35)) / 1.75) * (C3 + C4) +
      ((Y7 * C17 * 2 + Y8 * C18 * 2) / 1.75) * (C4 + C5 + C6);
    const E62 = E61;
    const E63 = ((E48 + E49 + E51 + E53) / 2 / 90) * anyChala;
    const E64 = totalPosts * 8 * anyChala * I13;
    const E65 = (S32 * C31 * 4 + S32 * C36 * 4 + perimeterPosts * 16) * anyChala;
    const E66 =
      ((Y7 + 2) * C18 + (Y8 + 2) * C17) * C3 +
      ((Y7 + 2) * C18 + (Y8 + 2) * C17) * (C4 + C5 + C6) * 2 +
      (Y7 + 2 + Y8 + 2) * I10 * anyChala;

    const areaActual = C7 * C8;
    const areaExtended = (C7 + C13) * (C8 + C14);
    const E67 = areaExtended * anyChala;

    // Paintable Surface Area (SFT)
    const surfArea =
      (K25 * C20 * perimFactor) / 304.8 +
      (K26 * C22 * perimFactor) / 304.8 +
      (K27 * C24 * perimFactor) / 304.8;

    const E68 = (surfArea / 100) * 1.25 * (1 - I5);
    const E69 = (surfArea / 100) * 2.5 * (1 - I5);
    const E70 = (E68 + E69) / 4;
    const E71 = (surfArea / 100) * 5.25 * (1 - I5);
    const E72 = E71 / 9;
    const E73 = E70 / 4;
    const E74 = E68 + E69;
    const E75 = surfArea * (1 - I5);
    const E76 = E63 * 90 * 0.14;

    // Effective Rates (Base * (1 + escalation))
    const pipeBaseRate = 72 * (1 - I5) * (1 - I9) + 88 * I5 + 80 * I9 * (1 - I5);
    const sheetBaseRate = (360 * I11 + 385 * I12) * C27 * C26 * (I6 + I7 * 1.15 + I8 * 0.8);
    const gutterBaseRate = 45 * C37 * 3 / 12;
    const fasciaBaseRate = (10 / 6 / 8) * C38 * C39;
    const ridgeBaseRate = 3.75 * C40;
    const fabLabourBaseRate = (25 * C3 + 30 * C4 + 35 * C5 + 40 * C6) + I10 * 1;

    function item(id, name, category, qty, unit, baseRate, escPct) {
      const rate = baseRate * (1 + escPct);
      const amount = qty * rate;
      return { id, name, category, qty, unit, rate, amount };
    }

    const boq = [
      item(1, 'MS/GI Post Pipe (50/75/100 mm)', 'Pipes & Tubes', E48, 'KG', pipeBaseRate, esc.pipes),
      item(2, 'MS/GI Truss, Girder & Purlin Pipe', 'Pipes & Tubes', E49, 'KG', pipeBaseRate, esc.pipes),
      item(3, 'MS Flat 6mm Heavy (Purlins)', 'Plates & Flats', E50, 'KG', 65, esc.msFlat),
      item(4, 'MS Flat 6mm x 40/50/62mm (Purlin Cleats)', 'Plates & Flats', E51, 'KG', 66, esc.msFlat),
      item(5, 'MS Flat 6mm x 25/40mm (Gutter Brackets)', 'Plates & Flats', E52, 'KG', 66, esc.msFlat),
      item(6, 'MS Base & Gusset Plate (10 mm)', 'Plates & Flats', E53, 'KG', 78, esc.msPlate),
      item(7, 'Profiled Roof Sheet', 'Roofing & Aux', E54, 'PC', sheetBaseRate, esc.roofSheet),
      item(8, `Rainwater Gutter (${C37}")`, 'Roofing & Aux', E55, 'RFT', gutterBaseRate, esc.roofSheet),
      item(9, 'Downtake PVC Pipe (4")', 'Drainage', E56, 'RFT', 40, esc.pvcHardware),
      item(10, 'PVC Bend (4")', 'Drainage', E57, 'PC', 35, esc.pvcHardware),
      item(11, 'PVC Pipe Bracket', 'Drainage', E58, 'PC', 20, esc.pvcHardware),
      item(12, 'PVC Fascia Border', 'Roofing & Aux', E59, 'RFT', fasciaBaseRate, esc.pvcHardware),
      item(13, 'Ridge Cap', 'Roofing & Aux', E60, 'RFT', ridgeBaseRate, esc.roofSheet),
      item(14, 'Self-Drilling Roof Screws', 'Hardware', E61, 'PC', 2, esc.hardwares),
      item(15, 'Screw Washers', 'Hardware', E62, 'PC', 1, esc.hardwares),
      item(16, 'Welding Electrodes (10 No.)', 'Hardware', E63, 'PKT', 400, esc.hardwares),
      item(17, 'Anchor / Foundation Nut-Bolts (Large)', 'Hardware', E64, 'PC', 40, esc.hardwares),
      item(18, 'Structural Nut-Bolts (Small)', 'Hardware', E65, 'PC', 20, esc.hardwares),
      item(19, 'Nut-Bolts (1" x 1/4")', 'Hardware', E66, 'PC', 4, esc.hardwares),
      item(20, 'Roof Truss Fabrication Labour', 'Labour', E67, 'SFT', fabLabourBaseRate, esc.roofTrussLabour),
      item(21, 'Anti-Rust Primer', 'Painting', E68, 'LTR', 375, esc.paintMaterials),
      item(22, 'Anti-Rust Enamel Paint', 'Painting', E69, 'LTR', 475, esc.paintMaterials),
      item(23, 'NC Thinner', 'Painting', E70, 'LTR', 150, esc.paintMaterials),
      item(24, 'Abrasive Sandpaper (Red Paper)', 'Painting', E71, 'PC', 25, esc.paintMaterials),
      item(25, 'Cleaning Cloths', 'Painting', E72, 'PC', 60, esc.paintMaterials),
      item(26, 'Turpentine Oil', 'Painting', E73, 'LTR', 130, esc.paintMaterials),
      item(27, 'Painting Brushes', 'Painting', E74, 'PC', 30, esc.paintMaterials),
      item(28, 'Truss Painting Labour (with Primer)', 'Labour', E75, 'SFT', 22, esc.paintingLabour),
      item(29, 'Welding Power Charges', 'Power', E76, 'UNIT', 13, esc.powerCharges)
    ];

    const sumIdx = (...indices) => indices.reduce((acc, idx) => acc + boq[idx].amount, 0);

    // 9-Bucket Summary of Materials
    const materialGroups = [
      { name: 'Pipes & Tubes (Truss & Posts)', amount: sumIdx(0, 1) },
      { name: 'MS Plates & Flats', amount: sumIdx(2, 3, 4, 5) },
      { name: 'Roof Sheets & Accessories', amount: sumIdx(6, 7, 11, 12) },
      { name: 'Hardware & Fasteners', amount: sumIdx(13, 14, 15, 16, 17, 18) },
      { name: 'Paint & Primer Materials', amount: sumIdx(20, 21, 22, 23, 24, 25, 26) },
      { name: 'Drainage & PVC Pipes', amount: sumIdx(8, 9, 10) },
      { name: 'Truss Fabrication Labour', amount: boq[19].amount },
      { name: 'Truss Painting Labour', amount: boq[27].amount },
      { name: 'Power Charges', amount: boq[28].amount }
    ];

    // Summary of Works (Materials vs Labour)
    const trussMat = boq.slice(0, 19).reduce((a, b) => a + b.amount, 0);
    const trussLab = boq[19].amount;
    const paintMat = boq.slice(20, 27).reduce((a, b) => a + b.amount, 0);
    const paintLab = boq[27].amount;
    const powerCost = boq[28].amount;

    const totalMaterials = trussMat + paintMat + powerCost;
    const totalLabour = trussLab + paintLab;
    const grandTotal = totalMaterials + totalLabour;

    const worksSummary = [
      {
        name: 'Terrace Roof Truss Fabrication',
        materials: trussMat,
        labour: trussLab,
        total: trussMat + trussLab,
        perSft: (trussMat + trussLab) / areaActual
      },
      {
        name: 'Anti-Rust Painting & Primer',
        materials: paintMat,
        labour: paintLab,
        total: paintMat + paintLab,
        perSft: (paintMat + paintLab) / areaActual
      },
      {
        name: 'Power Charges (Welding)',
        materials: powerCost,
        labour: 0,
        total: powerCost,
        perSft: powerCost / areaActual
      }
    ];

    // Dual-Unit Materials Procurement Schedule (20 items)
    const sheetWeightKg = E54 * (2.9172 * C26 * C27);
    const gutterWeightKg = (C37 * 3 / 12) * E55 * 0.328185;
    const ridgeWeightKg = E60 * (C40 / 12) * 0.328185;

    const materialsSchedule = [
      { id: 1, name: 'Post Pipe (50/75/100 mm)', qty1: K25, unit1: 'FT', qty2: E48, unit2: 'KG' },
      { id: 2, name: 'Main Truss, Girder & Purlin Pipe', qty1: K26, unit1: 'FT', qty2: K26 * P28, unit2: 'KG' },
      { id: 3, name: 'Truss & Girder Verticals / Diagonals', qty1: K27, unit1: 'FT', qty2: K27 * P29, unit2: 'KG' },
      { id: 4, name: 'MS Flat 6mm Heavy (Truss)', qty1: 0, unit1: 'FT', qty2: 0, unit2: 'KG' },
      { id: 5, name: 'MS Flat 6mm x 40/50/62mm (Purlins)', qty1: K29, unit1: 'FT', qty2: E51, unit2: 'KG' },
      { id: 6, name: 'MS Flat 6mm x 25/40mm (Gutter Brackets)', qty1: K30, unit1: 'FT', qty2: E52, unit2: 'KG' },
      { id: 7, name: 'MS Base & Gusset Plate (10 mm)', qty1: K31, unit1: 'SFT', qty2: E53, unit2: 'KG' },
      { id: 8, name: 'Profiled Roof Sheet', qty1: E54, unit1: 'PC', qty2: sheetWeightKg, unit2: 'KG' },
      { id: 9, name: `Rainwater Gutter (${C37}")`, qty1: E55, unit1: 'FT', qty2: gutterWeightKg, unit2: 'KG' },
      { id: 10, name: 'Downtake PVC Pipe (4")', qty1: E56, unit1: 'FT', qty2: E56, unit2: 'RFT' },
      { id: 11, name: 'PVC Bend (4")', qty1: E57, unit1: 'PC', qty2: E57, unit2: 'PC' },
      { id: 12, name: 'PVC Pipe Bracket', qty1: E58, unit1: 'PC', qty2: E58, unit2: 'PC' },
      { id: 13, name: 'PVC Fascia Border', qty1: E59, unit1: 'FT', qty2: E59, unit2: 'RFT' },
      { id: 14, name: 'Ridge Cap', qty1: E60, unit1: 'FT', qty2: ridgeWeightKg, unit2: 'KG' },
      { id: 15, name: 'Self-Drilling Roof Screws', qty1: E61, unit1: 'PC', qty2: E61, unit2: 'PC' },
      { id: 16, name: 'Screw Washers', qty1: E62, unit1: 'PC', qty2: E62, unit2: 'PC' },
      { id: 17, name: 'Welding Electrodes (10 No.)', qty1: E63, unit1: 'PKT', qty2: E63, unit2: 'PKT' },
      { id: 18, name: 'Anchor Nut-Bolts (Large)', qty1: E64, unit1: 'PC', qty2: E64, unit2: 'PC' },
      { id: 19, name: 'Structural Nut-Bolts (Small)', qty1: E65, unit1: 'PC', qty2: E65, unit2: 'PC' },
      { id: 20, name: 'Nut-Bolts (1" x 1/4")', qty1: E66, unit1: 'PC', qty2: E66, unit2: 'PC' }
    ];

    const structuralSteelKg = E48 + E49 + E50 + E51 + E52 + E53;

    // Geometry metadata for SVG diagram
    const mainSpan = C18 ? (C7 + C13) : (C8 + C14);
    const riseHeight = C3 ? (mainSpan * D111) : ((mainSpan / 2) * D111);

    return {
      state: s,
      kpis: {
        grandTotal,
        totalMaterials,
        totalLabour,
        areaActual,
        areaExtended,
        costPerSftActual: grandTotal / areaActual,
        costPerSftExtended: grandTotal / areaExtended,
        structuralSteelKg,
        structuralSteelMt: structuralSteelKg / 1000,
        sheetWeightKg,
        hipPurlinCount: C42,
        totalPosts,
        riseHeight,
        paintableAreaSft: surfArea
      },
      boq,
      materialGroups,
      worksSummary,
      materialsSchedule
    };
  }

  return {
    DEFAULT_STATE,
    BASE_RATES,
    calculate
  };
}));
