// Interactive on-site mini-games for Abuja building hustles, shifts, fuel, and shops.

export function miniGameSpec(jobId, stepIndex, seed = 1) {
  const pick = Math.abs(Number(seed) || 1);
  if (jobId === 'phone' && stepIndex === 0) {
    return {
      kind: 'bench',
      title: 'Bench Multimeter Check',
      hint: 'Switch on the bench supply and isolate the fault rail until voltage locks near 5.0 V.',
      targetMin: 4.8,
      targetMax: 5.2,
      rails: [
        {id: 'bench', label: 'Bench 5V Rail', delta: 5.0},
        {id: 'short', label: 'Damaged Customer Cable', delta: -1.6},
        {id: 'screen', label: 'Display Backlight', delta: -0.7},
      ],
    };
  }
  if (jobId === 'kitchen' && stepIndex === 0) {
    return {
      kind: 'tray',
      title: 'Prep Order #104',
      hint: 'Match the customer ticket: Beef Suya + Dry Pepper + Foil Wrap. Leave out Onions & Peanut Yaji.',
      items: [
        {id: 'beef', label: 'Beef Suya', want: true},
        {id: 'spice', label: 'Dry Pepper Spice', want: true},
        {id: 'onions', label: 'Sliced Onions', want: false},
        {id: 'peanuts', label: 'Peanut Yaji', want: false},
        {id: 'foil', label: 'Foil Wrap', want: true},
      ],
    };
  }
  if (jobId === 'stock' && stepIndex === 0) {
    const shortIdx = pick % 4;
    return {
      kind: 'inspect',
      title: 'Carton Manifest Scan',
      hint: 'Tap the carton with a missing unit before signing the Banex delivery note.',
      items: Array.from({length: 4}, (_, i) => ({
        id: 'c' + i,
        label: 'Carton #' + (i + 1) + ' · ' + (i === shortIdx ? '7 / 8 units' : '8 / 8 units'),
        fault: i === shortIdx,
      })),
    };
  }
  if (jobId === 'clinic' && stepIndex === 0) {
    const dupIdx = (pick % 3) + 1;
    return {
      kind: 'inspect',
      title: 'Register Duplicate Check',
      hint: 'Spot the duplicate patient entry sharing ID #A-402 on the same date.',
      items: [
        {id: 'r0', label: '#A-402 · 14 Oct · Follow-up', fault: false},
        {id: 'r1', label: dupIdx === 1 ? '#A-402 · 14 Oct · Follow-up (dup)' : '#A-403 · 14 Oct · Intake', fault: dupIdx === 1},
        {id: 'r2', label: dupIdx === 2 ? '#A-402 · 14 Oct · Follow-up (dup)' : '#A-404 · 14 Oct · Lab', fault: dupIdx === 2},
        {id: 'r3', label: dupIdx === 3 ? '#A-402 · 14 Oct · Follow-up (dup)' : '#A-405 · 14 Oct · Pharmacy', fault: dupIdx === 3},
      ],
    };
  }
  if ((jobId === 'events' && stepIndex === 1) || (jobId === 'it' && stepIndex === 2)) {
    return {
      kind: 'faders',
      title: jobId === 'events' ? 'Stage Sound Check' : 'Meeting Room Audio Check',
      hint: 'Slide both channels into the green zone (65%–85%) without clipping.',
      min: 65,
      max: 85,
      channels: [
        {id: 'mic', label: 'Mic Gain', start: 25},
        {id: 'out', label: 'Room Output', start: 94},
      ],
    };
  }
  if (jobId === 'it' && stepIndex === 0) {
    return {
      kind: 'inspect',
      title: 'Print Spooler Diagnostic',
      hint: 'Everyone else prints fine. Tap the stuck workstation queue.',
      items: [
        {id: 'w1', label: 'Desk-01 · Ready', fault: false},
        {id: 'w2', label: 'Desk-02 · Spooler Jammed (99 jobs)', fault: true},
        {id: 'w3', label: 'Router · Online', fault: false},
        {id: 'w4', label: 'Main Switch · OK', fault: false},
      ],
    };
  }
  if (jobId === 'proof' && (stepIndex === 1 || stepIndex === 2)) {
    return {
      kind: 'tray',
      title: 'Print Proof Verification',
      hint: 'Configure the print press: A5 Size + Double-Sided + Approved Stamp (no A4 or Blank Backs).',
      items: [
        {id: 'a5', label: 'Paper: A5', want: true},
        {id: 'duplex', label: 'Double-Sided', want: true},
        {id: 'a4', label: 'Paper: A4', want: false},
        {id: 'blank', label: 'Blank Backs', want: false},
        {id: 'stamp', label: 'Client Sign-Off', want: true},
      ],
    };
  }
  if (jobId === 'produce' && (stepIndex === 1 || stepIndex === 2)) {
    const bruised = (pick % 3) + 1;
    return {
      kind: 'inspect',
      title: 'Produce Crate Quality Sort',
      hint: 'Pull out the bruised tomato crate before stacking for market.',
      items: Array.from({length: 4}, (_, i) => ({
        id: 'p' + i,
        label: 'Crate #' + (i + 1) + ' · ' + (i === bruised ? 'Bruised / Soft' : 'Firm Grade A'),
        fault: i === bruised,
      })),
    };
  }
  if (jobId === 'tailor' && (stepIndex === 1 || stepIndex === 2)) {
    return {
      kind: 'faders',
      title: 'Uniform Hem Alignment',
      hint: 'Match Left & Right leg hem pins cleanly inside 28–32 mm (3.0 cm cut).',
      min: 28,
      max: 32,
      maxRange: 50,
      unit: ' mm',
      channels: [
        {id: 'left', label: 'Left Hem', start: 12},
        {id: 'right', label: 'Right Hem', start: 44},
      ],
    };
  }
  return null;
}

export function storyMiniGameSpec(mode, seed = 1) {
  if (mode === 'luggage') {
    const pick = Math.abs(Number(seed) || 1);
    const stubs = [
      {tag: 'ABJ-418', col: 'Olive Canvas Duffel', seal: 'Red zip tie · Brass padlock'},
      {tag: 'JBI-704', col: 'Forest Holdall', seal: 'Yellow strap · Silver buckle'},
      {tag: 'LAG-259', col: 'Khaki Travel Case', seal: 'Green cord · Brass lock'},
    ];
    const match = stubs[pick % stubs.length];
    const bagIdx = (pick % 3) + 1;
    const decoys = [
      `#${match.tag} · Navy Tarpaulin · Rope knot`,
      `#LAG-911 · ${match.col} · Open zip`,
      `#${match.tag} · ${match.col} · Plastic seal only`,
      `#ABJ-305 · ${match.col} · ${match.seal}`,
    ];
    let d = 0;
    return {
      kind: 'inspect',
      title: 'Verify Your Jabi Bag Tag',
      hint: `Claim Stub #${match.tag}: ${match.col} · ${match.seal}. Check tag number, color, and lock carefully.`,
      prompt: 'Select the luggage that matches your claim stub.',
      successText: 'Luggage verified successfully.',
      failText: 'Wrong luggage. Check the tag number, colour and lock again.',
      items: Array.from({length: 4}, (_, i) => ({
        id: 'bag' + i,
        label: i === bagIdx ? `#${match.tag} · ${match.col} · ${match.seal}` : decoys[d++],
        fault: i === bagIdx,
      })),
    };
  }
  if (mode === 'pickup') {
    return {
      kind: 'tray',
      title: 'Pack Falmata’s Battery Parcel',
      hint: 'Secure 2× 12V Backup Cells + Waybill Slip cleanly (leave out Cracked Casing).',
      items: [
        {id: 'c1', label: '12V Cell A (Sealed)', want: true},
        {id: 'c2', label: '12V Cell B (Sealed)', want: true},
        {id: 'bad', label: 'Cracked Casing', want: false},
        {id: 'slip', label: 'Signed Waybill', want: true},
      ],
    };
  }
  if (mode === 'stall') {
    return {
      kind: 'faders',
      title: 'Tune Bisi’s Tailoring Lantern',
      hint: 'Set lantern dimmer and battery draw into the steady 65%–85% sewing zone.',
      min: 65,
      max: 85,
      channels: [
        {id: 'output', label: 'Lantern Brightness', start: 28},
        {id: 'draw', label: 'Regulator Output', start: 92},
      ],
    };
  }
  return null;
}

export function activityMiniGameSpec(siteId, actionId, seed = 1) {
  const pick = Math.abs(Number(seed) || 1);
  if (actionId === 'fuel') {
    return {
      kind: 'gauge',
      title: 'Utako Pump Nozzle',
      hint: 'Click Pump Fuel, then hit Stop Nozzle inside the 72%–94% green tank target without spilling.',
      min: 72,
      max: 94,
    };
  }
  if (actionId === 'print_cv') {
    return {
      kind: 'tray',
      title: 'CV Layout & Print Setup',
      hint: 'Select Clean Layout + Contact Header + 120gsm Card Stock (exclude Unformatted Draft).',
      items: [
        {id: 'layout', label: 'Clean Grid Layout', want: true},
        {id: 'header', label: 'Contact Header', want: true},
        {id: 'draft', label: 'Unformatted Draft', want: false},
        {id: 'stock', label: '120gsm Paper', want: true},
      ],
    };
  }
  if (actionId === 'work:civil' || actionId === 'work:corporate') {
    const badIdx = pick % 4;
    return {
      kind: 'inspect',
      title: actionId === 'work:civil' ? 'Secretariat Audit Desk' : 'Unity House Operations Queue',
      hint: 'Flag the mismatched voucher before signing off today’s shift.',
      items: Array.from({length: 4}, (_, i) => ({
        id: 'v' + i,
        label: 'File #' + (301 + i) + ' · ' + (i === badIdx ? 'Missing Sign-off' : 'Verified & Stamped'),
        fault: i === badIdx,
      })),
    };
  }
  if (actionId === 'trade:steady' || actionId === 'trade:high' || actionId === 'sell:steady' || actionId === 'sell:high') {
    return {
      kind: 'tray',
      title: 'Wuse Market Stall Basket',
      hint: 'Pack the buyer’s order: 2× Supplies + Sealed Receipt (leave out Damaged Stock).',
      items: [
        {id: 's1', label: 'Carton A (Fresh)', want: true},
        {id: 's2', label: 'Carton B (Fresh)', want: true},
        {id: 'bad', label: 'Damaged Sample', want: false},
        {id: 'slip', label: 'Printed Receipt', want: true},
      ],
    };
  }
  if (actionId === 'fix_car') {
    return {
      kind: 'faders',
      title: 'Garage Torque & Alignment',
      hint: 'Set front camber and wheel torque inside the workshop spec (65%–85%).',
      min: 65,
      max: 85,
      channels: [
        {id: 'camber', label: 'Alignment', start: 22},
        {id: 'torque', label: 'Lug Torque', start: 92},
      ],
    };
  }
  return null;
}

export function renderMiniGame(container, spec, {sfx, onSolve, onCleanup} = {}) {
  if (!container || !spec) return false;
  const box = document.createElement('section');
  box.className = 'minigame';

  const head = document.createElement('div');
  head.className = 'minigame-head';
  const title = document.createElement('strong');
  title.textContent = spec.title;
  const badge = document.createElement('span');
  badge.className = 'minigame-status';
  badge.textContent = 'Play to complete';
  head.append(title, badge);

  const hint = document.createElement('p');
  hint.className = 'minigame-hint';
  hint.textContent = spec.hint;

  const work = document.createElement('div');
  work.className = 'minigame-work';
  box.append(head, hint, work);
  container.append(box);

  let solved = false;
  function complete(summary) {
    if (solved) return;
    solved = true;
    box.classList.add('is-done');
    badge.textContent = summary || 'Verified';
    sfx?.playSfx('pickup');
    onSolve?.();
  }

  if (spec.kind === 'bench') {
    const active = new Set();
    const readout = document.createElement('div');
    readout.className = 'minigame-meter';
    work.append(readout);
    const grid = document.createElement('div');
    grid.className = 'minigame-grid';
    work.append(grid);

    const refresh = () => {
      let volts = 0;
      for (const r of spec.rails) if (active.has(r.id)) volts += r.delta;
      volts = Math.max(0, volts);
      readout.textContent = 'Reading: ' + volts.toFixed(1) + ' V (Target ' + spec.targetMin.toFixed(1) + '–' + spec.targetMax.toFixed(1) + ' V)';
      if (volts >= spec.targetMin && volts <= spec.targetMax) {
        complete('5.0 V stable');
      }
    };

    for (const r of spec.rails) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = r.label;
      btn.onclick = () => {
        if (solved) return;
        if (active.has(r.id)) active.delete(r.id);
        else active.add(r.id);
        btn.classList.toggle('is-active', active.has(r.id));
        sfx?.playSfx('ui');
        refresh();
      };
      grid.append(btn);
    }
    refresh();
  } else if (spec.kind === 'tray') {
    const picked = new Set();
    const grid = document.createElement('div');
    grid.className = 'minigame-grid';
    work.append(grid);
    const msg = document.createElement('div');
    msg.className = 'minigame-meter';
    msg.textContent = 'Select matching items, then verify.';
    work.append(msg);

    for (const item of spec.items) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = item.label;
      btn.onclick = () => {
        if (solved) return;
        if (picked.has(item.id)) picked.delete(item.id);
        else picked.add(item.id);
        btn.classList.toggle('is-active', picked.has(item.id));
        sfx?.playSfx('ui');
      };
      grid.append(btn);
    }
    const verify = document.createElement('button');
    verify.type = 'button';
    verify.className = 'primary';
    verify.textContent = 'Verify check';
    verify.onclick = () => {
      if (solved) return;
      const ok = spec.items.every(i => Boolean(i.want) === picked.has(i.id));
      if (ok) {
        msg.textContent = 'Matched cleanly.';
        complete('Verified');
      } else {
        sfx?.playSfx('fail');
        msg.textContent = 'Not quite — check the required items again.';
      }
    };
    work.append(verify);
  } else if (spec.kind === 'inspect') {
    const grid = document.createElement('div');
    grid.className = 'minigame-grid';
    work.append(grid);
    const msg = document.createElement('div');
    msg.className = 'minigame-meter';
    msg.textContent = spec.prompt || 'Tap the mismatched entry.';
    work.append(msg);

    for (const item of spec.items) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = item.label;
      btn.onclick = () => {
        if (solved) return;
        if (item.fault) {
          btn.classList.add('is-active');
          msg.textContent = spec.successText || 'Discrepancy flagged.';
          complete(spec.successText ? 'Verified' : 'Flagged cleanly');
        } else {
          sfx?.playSfx('fail');
          msg.textContent = spec.failText || 'That entry checks out — inspect the other lines.';
        }
      };
      grid.append(btn);
    }
  } else if (spec.kind === 'faders') {
    const vals = Object.fromEntries(spec.channels.map(c => [c.id, c.start]));
    const unit = spec.unit ?? '%';
    const maxVal = spec.maxRange ?? 100;
    const meter = document.createElement('div');
    meter.className = 'minigame-meter';
    work.append(meter);

    const check = () => {
      const ok = spec.channels.every(c => vals[c.id] >= spec.min && vals[c.id] <= spec.max);
      meter.textContent = spec.channels.map(c => c.label + ' ' + vals[c.id] + unit).join(' · ') + ' (Target ' + spec.min + '–' + spec.max + unit + ')';
      if (ok) complete('Balanced cleanly');
    };

    for (const ch of spec.channels) {
      const row = document.createElement('label');
      row.className = 'minigame-slider';
      const cap = document.createElement('span');
      cap.textContent = ch.label;
      const input = document.createElement('input');
      input.type = 'range';
      input.min = '0';
      input.max = String(maxVal);
      input.value = String(ch.start);
      input.oninput = () => {
        if (solved) return;
        vals[ch.id] = Number(input.value);
        check();
      };
      row.append(cap, input);
      work.append(row);
    }
    check();
  } else if (spec.kind === 'gauge') {
    let level = 15;
    let timer = null;
    let stopped = false;
    let seenConnected = Boolean(container.isConnected);
    const meter = document.createElement('div');
    meter.className = 'minigame-meter';
    const bar = document.createElement('div');
    bar.className = 'minigame-bar';
    const targetZone = document.createElement('div');
    targetZone.className = 'minigame-target';
    targetZone.style.left = spec.min + '%';
    targetZone.style.width = Math.max(4, spec.max - spec.min) + '%';
    const fill = document.createElement('span');
    bar.append(fill, targetZone);
    const controls = document.createElement('div');
    controls.className = 'minigame-grid';
    const pumpBtn = document.createElement('button');
    pumpBtn.type = 'button';
    pumpBtn.textContent = 'Start / Pump (+15%)';
    const stopBtn = document.createElement('button');
    stopBtn.type = 'button';
    stopBtn.className = 'primary';
    stopBtn.textContent = 'Stop Nozzle';
    controls.append(pumpBtn, stopBtn);
    work.append(meter, bar, controls);

    const stopTimer = () => {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    };
    const cleanup = () => {
      stopped = true;
      stopTimer();
    };
    box.cleanup = cleanup;
    onCleanup?.(cleanup);

    const paint = (note = '') => {
      meter.textContent = 'Tank fill: ' + Math.round(level) + '% (Target ' + spec.min + '–' + spec.max + '%)' + (note ? ' · ' + note : '');
      fill.style.width = Math.min(100, Math.max(0, level)) + '%';
    };

    pumpBtn.onclick = () => {
      if (solved || stopped) return;
      if (timer) {
        level = Math.min(100, level + 15);
      } else {
        level = Math.min(100, level + 15);
        timer = setInterval(() => {
          if (bar.isConnected) seenConnected = true;
          if (solved || stopped || (seenConnected && !bar.isConnected)) {
            stopTimer();
            return;
          }
          level += 4;
          if (level > 100) {
            level = 20;
            sfx?.playSfx('fail');
            paint('Overfilled — reset');
          } else {
            paint();
          }
        }, 120);
      }
      sfx?.playSfx('ui');
      paint();
    };
    stopBtn.onclick = () => {
      if (solved || stopped) return;
      stopTimer();
      if (level >= spec.min && level <= spec.max) {
        paint('Full!');
        complete('Tank topped up');
      } else {
        sfx?.playSfx('fail');
        paint(level < spec.min ? 'Needs more fuel' : 'Too full');
      }
    };
    paint();
  }

  return true;
}
