(function () {
  const { DEFAULT_STATE, calculate } = window.RoofTrussCalc;

  let state = JSON.parse(JSON.stringify(DEFAULT_STATE));
  let latestResult = null;

  const RATE_FIELDS = [
    { key: 'msPipes', label: 'MS Pipes & Tubes (per kg)' },
    { key: 'giPipes', label: 'GI Pipes & Tubes (per kg)' },
    { key: 'msPlate', label: 'MS Plate 10mm (per kg)' },
    { key: 'msFlat', label: 'MS Flat (per kg)' },
    { key: 'roofSheet', label: 'Roof Sheet Rate Index' },
    { key: 'pvcHardware', label: 'PVC Drainage & Fascia Index' },
    { key: 'paintMaterials', label: 'Paint & Primer Materials Index' },
    { key: 'hardwares', label: 'Hardware, Bolts & Welding Rods Index' },
    { key: 'paintingLabour', label: 'Painting Labour Index' },
    { key: 'roofTrussLabour', label: 'Fabrication Labour Index' },
    { key: 'powerCharges', label: 'Power Charges Index' }
  ];

  const INR = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2
  });

  const NUM = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 2
  });

  function fmtINR(v) {
    return INR.format(v || 0);
  }

  function fmtNum(v) {
    return NUM.format(v || 0);
  }

  // Navigation
  function goToStep(stepNum) {
    document.querySelectorAll('.step-page').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.step-btn').forEach(b => b.classList.remove('active'));
    const targetPage = document.getElementById(`step-${stepNum}`);
    const targetBtn = document.querySelector(`.step-btn[data-step="${stepNum}"]`);
    if (targetPage) targetPage.classList.add('active');
    if (targetBtn) targetBtn.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Build Market Rates table rows
  function buildRatesTable() {
    const tbody = document.getElementById('ratesTableBody');
    tbody.innerHTML = RATE_FIELDS.map(f => `
      <tr>
        <td><strong>${f.label}</strong></td>
        <td>
          <input type="number" step="1" min="1" data-rate-key="${f.key}" value="${state.rates[f.key]}" />
        </td>
      </tr>
    `).join('');

    tbody.querySelectorAll('input[data-rate-key]').forEach(inp => {
      inp.addEventListener('input', () => {
        state.rates[inp.dataset.rateKey] = parseFloat(inp.value) || 0;
        updateAll();
      });
    });
  }

  // Sync UI inputs from state
  function syncInputsFromState() {
    const numKeys = [
      'length', 'breadth', 'extLength', 'extBreadth',
      'postLengthSide', 'postBreadthSide', 'middlePillars', 'rafterAngle',
      'postHeight', 'postSize', 'postThickness',
      'trussPipeSize', 'trussPipeThickness', 'webPipeSize', 'webPipeThickness',
      'trussRailingCount', 'verticalWebCount', 'purlinCount', 'lowerPurlinCount',
      'sheetLength', 'sheetThickness', 'gutterWidth', 'ridgeCapWidth',
      'girderHeight', 'girderGap', 'fasciaWidth', 'fasciaThickness',
      'hipPercent', 'hipSideWebCount', 'hipMiddleWebCount'
    ];
    numKeys.forEach(k => {
      const el = document.getElementById(k);
      if (el) el.value = state[k];
    });

    const boolKeys = [
      'useGiPipe', 'msPipeBranded', 'useRoundPipe',
      'msPostEnabled', 'sideGirderEnabled', 'fasciaEnabled'
    ];
    boolKeys.forEach(k => {
      const el = document.getElementById(k);
      if (el) el.checked = !!state[k];
    });

    document.getElementById('sheetProfile').value = state.sheetProfile;
    document.getElementById('sheetBrand').value = state.sheetBrand;

    document.querySelectorAll('.choice-card[data-chala]').forEach(btn => {
      btn.classList.toggle('active', Number(btn.dataset.chala) === state.chala);
    });

    document.querySelectorAll('.seg-btn[data-slope]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.slope === state.slopeDir);
    });

    document.querySelectorAll('input[data-rate-key]').forEach(inp => {
      inp.value = state.rates[inp.dataset.rateKey];
    });
  }

  // Render Live Blueprint SVG (Plan + Truss Elevation)
  function renderBlueprint(res) {
    const s = res.state;
    const k = res.kpis;
    const hipBox = document.getElementById('hipSection');
    if (hipBox) hipBox.style.opacity = (s.chala >= 3) ? '1' : '0.45';

    document.getElementById('blueprintBadge').textContent =
      `${s.chala}-Chala · ${s.rafterAngle}° Slope`;

    // Plan View dimensions
    const px = 30, py = 36, pw = 210, ph = 140;
    const hipFrac = (s.hipPercent / 100) * 0.7;
    let roofLines = '';

    if (s.chala === 1) {
      roofLines = `<line x1="${px}" y1="${py + ph / 2}" x2="${px + pw}" y2="${py + ph / 2}" stroke="#94a3b8" stroke-dasharray="4 4" />`;
    } else if (s.chala === 2) {
      if (s.slopeDir === 'breadth') {
        roofLines = `<line x1="${px}" y1="${py + ph / 2}" x2="${px + pw}" y2="${py + ph / 2}" stroke="#1d4ed8" stroke-width="2.5" />`;
      } else {
        roofLines = `<line x1="${px + pw / 2}" y1="${py}" x2="${px + pw / 2}" y2="${py + ph}" stroke="#1d4ed8" stroke-width="2.5" />`;
      }
    } else if (s.chala === 3) {
      const dx = pw * hipFrac;
      roofLines = `
        <line x1="${px + dx}" y1="${py + ph / 2}" x2="${px + pw}" y2="${py + ph / 2}" stroke="#1d4ed8" stroke-width="2.5" />
        <line x1="${px}" y1="${py}" x2="${px + dx}" y2="${py + ph / 2}" stroke="#1d4ed8" stroke-width="2" />
        <line x1="${px}" y1="${py + ph}" x2="${px + dx}" y2="${py + ph / 2}" stroke="#1d4ed8" stroke-width="2" />
      `;
    } else {
      const dx = pw * hipFrac;
      roofLines = `
        <line x1="${px + dx}" y1="${py + ph / 2}" x2="${px + pw - dx}" y2="${py + ph / 2}" stroke="#1d4ed8" stroke-width="2.5" />
        <line x1="${px}" y1="${py}" x2="${px + dx}" y2="${py + ph / 2}" stroke="#1d4ed8" stroke-width="2" />
        <line x1="${px}" y1="${py + ph}" x2="${px + dx}" y2="${py + ph / 2}" stroke="#1d4ed8" stroke-width="2" />
        <line x1="${px + pw}" y1="${py}" x2="${px + pw - dx}" y2="${py + ph / 2}" stroke="#1d4ed8" stroke-width="2" />
        <line x1="${px + pw}" y1="${py + ph}" x2="${px + pw - dx}" y2="${py + ph / 2}" stroke="#1d4ed8" stroke-width="2" />
      `;
    }

    // Truss Elevation
    const ex = 285, ey = 176, ew = 200;
    const peakH = Math.min(95, Math.max(24, (s.rafterAngle / 45) * 95));
    let trussSvg = '';
    if (s.chala === 1) {
      trussSvg = `
        <polygon points="${ex},${ey} ${ex + ew},${ey} ${ex},${ey - peakH}" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.2" />
        <line x1="${ex + ew * 0.33}" y1="${ey}" x2="${ex + ew * 0.33}" y2="${ey - peakH * 0.67}" stroke="#64748b" stroke-width="1.3" />
        <line x1="${ex + ew * 0.66}" y1="${ey}" x2="${ex + ew * 0.66}" y2="${ey - peakH * 0.34}" stroke="#64748b" stroke-width="1.3" />
        <line x1="${ex}" y1="${ey}" x2="${ex + ew * 0.33}" y2="${ey - peakH * 0.67}" stroke="#94a3b8" stroke-width="1.2" />
        <line x1="${ex + ew * 0.33}" y1="${ey}" x2="${ex + ew * 0.66}" y2="${ey - peakH * 0.34}" stroke="#94a3b8" stroke-width="1.2" />
      `;
    } else {
      const midX = ex + ew / 2;
      trussSvg = `
        <polygon points="${ex},${ey} ${ex + ew},${ey} ${midX},${ey - peakH}" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.2" />
        <line x1="${midX}" y1="${ey}" x2="${midX}" y2="${ey - peakH}" stroke="#1d4ed8" stroke-width="1.6" />
        <line x1="${ex + ew * 0.25}" y1="${ey}" x2="${ex + ew * 0.25}" y2="${ey - peakH * 0.5}" stroke="#64748b" stroke-width="1.3" />
        <line x1="${ex + ew * 0.75}" y1="${ey}" x2="${ex + ew * 0.75}" y2="${ey - peakH * 0.5}" stroke="#64748b" stroke-width="1.3" />
        <line x1="${midX}" y1="${ey}" x2="${ex + ew * 0.25}" y2="${ey - peakH * 0.5}" stroke="#94a3b8" stroke-width="1.2" />
        <line x1="${midX}" y1="${ey}" x2="${ex + ew * 0.75}" y2="${ey - peakH * 0.5}" stroke="#94a3b8" stroke-width="1.2" />
      `;
    }

    const postLines = s.msPostEnabled
      ? `<line x1="${ex}" y1="${ey}" x2="${ex}" y2="${ey + 36}" stroke="#0f172a" stroke-width="3.5" />
         <line x1="${ex + ew}" y1="${ey}" x2="${ex + ew}" y2="${ey + 36}" stroke="#0f172a" stroke-width="3.5" />`
      : '';

    document.getElementById('svgPreview').innerHTML = `
      <svg viewBox="0 0 515 230" xmlns="http://www.w3.org/2000/svg">
        <text x="${px}" y="22" font-size="11" font-weight="700" fill="#475569">TOP ROOF PLAN</text>
        <rect x="${px}" y="${py}" width="${pw}" height="${ph}" rx="3" fill="#eff6ff" stroke="#1e3a8a" stroke-width="2" />
        ${roofLines}
        <text x="${px + pw / 2}" y="${py + ph + 18}" text-anchor="middle" font-size="11" font-weight="600" fill="#0f172a">Length: ${s.length} ft (+${s.extLength} ft)</text>
        <text x="${px - 10}" y="${py + ph / 2}" text-anchor="middle" font-size="11" font-weight="600" fill="#0f172a" transform="rotate(-90 ${px - 10} ${py + ph / 2})">Breadth: ${s.breadth} ft</text>

        <text x="${ex}" y="22" font-size="11" font-weight="700" fill="#475569">TRUSS ELEVATION</text>
        ${trussSvg}
        ${postLines}
        <text x="${ex + ew / 2}" y="${ey + 50}" text-anchor="middle" font-size="11" font-weight="600" fill="#475569">Angle: ${s.rafterAngle}° · Rise: ${fmtNum(k.riseHeight)} ft</text>
      </svg>
    `;
  }

  // Render BOQ Table with Search & Category Filter
  function renderBoqTable() {
    if (!latestResult) return;
    const q = (document.getElementById('boqSearch').value || '').toLowerCase();
    const cat = document.getElementById('boqCategoryFilter').value;

    const filtered = latestResult.boq.filter(item => {
      const matchCat = cat === 'all' || item.category === cat;
      const matchText = !q || item.name.toLowerCase().includes(q) || item.category.toLowerCase().includes(q);
      return matchCat && matchText;
    });

    const filteredTotal = filtered.reduce((acc, i) => acc + i.amount, 0);
    const tbody = document.getElementById('boqTableBody');
    tbody.innerHTML = filtered.map(item => `
      <tr>
        <td>${item.id}</td>
        <td><strong>${item.name}</strong></td>
        <td><span class="cat-pill">${item.category}</span></td>
        <td class="num">${fmtNum(item.qty)}</td>
        <td>${item.unit}</td>
        <td class="num">${fmtINR(item.rate)}</td>
        <td class="num"><strong>${fmtINR(item.amount)}</strong></td>
      </tr>
    `).join('') + `
      <tr class="total-row">
        <td colspan="6">${cat === 'all' && !q ? 'GRAND TOTAL' : 'FILTERED SUBTOTAL'}</td>
        <td class="num">${fmtINR(filteredTotal)}</td>
      </tr>
    `;
  }

  // Main Render Loop
  function updateAll() {
    latestResult = calculate(state);
    const k = latestResult.kpis;

    // Live Strip
    document.getElementById('stripTotal').textContent = fmtINR(k.grandTotal);
    document.getElementById('stripPerSft').textContent = `${fmtINR(k.costPerSftActual)} / SFT`;
    document.getElementById('stripArea').textContent = `${fmtNum(k.areaActual)} SFT`;
    document.getElementById('stripSteel').textContent = `${fmtNum(k.structuralSteelKg)} kg`;

    // Step 1 Stats
    document.getElementById('statActualArea').textContent = `${fmtNum(k.areaActual)} SFT`;
    document.getElementById('statExtArea').textContent = `${fmtNum(k.areaExtended)} SFT`;
    document.getElementById('statTotalPosts').textContent = `${k.totalPosts} Nos`;
    document.getElementById('statRise').textContent = `${fmtNum(k.riseHeight)} ft`;

    // Step 2 Auto Hip Purlin
    document.getElementById('hipPurlinAuto').value = `${k.hipPurlinCount} Nos`;

    // Step 4 KPIs
    document.getElementById('kpiTotal').textContent = fmtINR(k.grandTotal);
    document.getElementById('kpiMatLabSplit').textContent =
      `Materials ${fmtINR(k.totalMaterials)} · Labour ${fmtINR(k.totalLabour)}`;
    document.getElementById('kpiPerSftActual').textContent = fmtINR(k.costPerSftActual);
    document.getElementById('kpiActualArea').textContent = `${fmtNum(k.areaActual)} SFT Actual Area`;
    document.getElementById('kpiPerSftExt').textContent = fmtINR(k.costPerSftExtended);
    document.getElementById('kpiExtArea').textContent = `${fmtNum(k.areaExtended)} SFT Extended Area`;
    document.getElementById('kpiSteel').textContent = `${fmtNum(k.structuralSteelKg)} kg`;
    document.getElementById('kpiSteelSub').textContent =
      `${k.structuralSteelMt.toFixed(2)} MT · Roof Sheets ${fmtNum(k.sheetWeightKg)} kg`;

    // Summary of Works
    const worksBody = document.getElementById('worksTableBody');
    worksBody.innerHTML = latestResult.worksSummary.map(w => `
      <tr>
        <td>${w.name}</td>
        <td class="num">${fmtINR(w.materials)}</td>
        <td class="num">${fmtINR(w.labour)}</td>
        <td class="num"><strong>${fmtINR(w.total)}</strong></td>
        <td class="num">${fmtINR(w.perSft)}</td>
      </tr>
    `).join('') + `
      <tr class="total-row">
        <td>TOTAL PROJECT COST</td>
        <td class="num">${fmtINR(k.totalMaterials)}</td>
        <td class="num">${fmtINR(k.totalLabour)}</td>
        <td class="num">${fmtINR(k.grandTotal)}</td>
        <td class="num">${fmtINR(k.costPerSftActual)}</td>
      </tr>
    `;

    // Category Bars
    const maxAmt = Math.max(...latestResult.materialGroups.map(g => g.amount), 1);
    document.getElementById('categoryBars').innerHTML = latestResult.materialGroups.map(g => {
      const pct = (g.amount / k.grandTotal) * 100 || 0;
      const barW = (g.amount / maxAmt) * 100;
      return `
        <div class="bar-row">
          <div class="bar-meta">
            <span>${g.name}</span>
            <strong>${fmtINR(g.amount)} (${pct.toFixed(1)}%)</strong>
          </div>
          <div class="bar-track">
            <div class="bar-fill" style="width:${barW.toFixed(1)}%"></div>
          </div>
        </div>
      `;
    }).join('');

    // BOQ & Materials Schedule
    renderBoqTable();

    document.getElementById('matScheduleBody').innerHTML = latestResult.materialsSchedule.map(m => `
      <tr>
        <td>${m.id}</td>
        <td><strong>${m.name}</strong></td>
        <td class="num">${fmtNum(m.qty1)}</td>
        <td>${m.unit1}</td>
        <td class="num">${fmtNum(m.qty2)}</td>
        <td>${m.unit2}</td>
      </tr>
    `).join('');

    renderBlueprint(latestResult);
  }

  // CSV Download Helper
  function downloadCsv(filename, headers, rows) {
    const escape = v => `"${String(v).replace(/"/g, '""')}"`;
    const csv = [headers.map(escape).join(','), ...rows.map(r => r.map(escape).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  // Wire up events
  function bindEvents() {
    document.querySelectorAll('.step-btn').forEach(btn => {
      btn.addEventListener('click', () => goToStep(btn.dataset.step));
    });
    document.querySelectorAll('.next-step, .prev-step').forEach(btn => {
      btn.addEventListener('click', () => goToStep(btn.dataset.goto));
    });

    document.querySelectorAll('.choice-card[data-chala]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.chala = Number(btn.dataset.chala);
        syncInputsFromState();
        updateAll();
      });
    });

    document.querySelectorAll('.seg-btn[data-slope]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.slopeDir = btn.dataset.slope;
        syncInputsFromState();
        updateAll();
      });
    });

    document.querySelectorAll('input[type="number"]:not([data-rate-key])').forEach(inp => {
      inp.addEventListener('input', () => {
        state[inp.id] = parseFloat(inp.value) || 0;
        updateAll();
      });
    });

    document.querySelectorAll('input[type="checkbox"]').forEach(chk => {
      chk.addEventListener('change', () => {
        state[chk.id] = chk.checked;
        updateAll();
      });
    });

    document.getElementById('sheetProfile').addEventListener('change', e => {
      state.sheetProfile = e.target.value;
      updateAll();
    });

    document.getElementById('sheetBrand').addEventListener('change', e => {
      state.sheetBrand = e.target.value;
      updateAll();
    });

    document.getElementById('boqSearch').addEventListener('input', renderBoqTable);
    document.getElementById('boqCategoryFilter').addEventListener('change', renderBoqTable);

    document.getElementById('btnReset').addEventListener('click', () => {
      state = JSON.parse(JSON.stringify(DEFAULT_STATE));
      syncInputsFromState();
      updateAll();
    });

    const doPrint = () => window.print();
    document.getElementById('btnPrint').addEventListener('click', doPrint);
    document.getElementById('btnPrintBottom').addEventListener('click', doPrint);

    document.getElementById('btnExportBoq').addEventListener('click', () => {
      if (!latestResult) return;
      const rows = latestResult.boq.map(i => [
        i.id, i.name, i.category, i.qty.toFixed(2), i.unit, i.rate.toFixed(2), i.amount.toFixed(2)
      ]);
      rows.push(['', 'GRAND TOTAL', '', '', '', '', latestResult.kpis.grandTotal.toFixed(2)]);
      downloadCsv(
        'roof-truss-boq.csv',
        ['No.', 'Description', 'Category', 'Quantity', 'Unit', 'Rate (INR)', 'Amount (INR)'],
        rows
      );
    });

    document.getElementById('btnExportMat').addEventListener('click', () => {
      if (!latestResult) return;
      const rows = latestResult.materialsSchedule.map(m => [
        m.id, m.name, m.qty1.toFixed(2), m.unit1, m.qty2.toFixed(2), m.unit2
      ]);
      downloadCsv(
        'roof-truss-materials-schedule.csv',
        ['No.', 'Material Description', 'Order Qty', 'Unit', 'Weight / Alt Qty', 'Unit'],
        rows
      );
    });
  }

  // Init
  buildRatesTable();
  syncInputsFromState();
  bindEvents();
  updateAll();
})();
