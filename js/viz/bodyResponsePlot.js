import { computeAcousticMetrics, relativePlateThickness } from '../domain/acoustics.js';

export function computeGraduationComparison(wood, refWood, refThicknessMm) {
  const m = computeAcousticMetrics(wood.density_kg_m3, wood.youngs_modulus_gpa);
  const mRef = computeAcousticMetrics(refWood.density_kg_m3, refWood.youngs_modulus_gpa);

  // Equal bending stiffness: D ~ E * h^3 => h_stiff = h_ref * (E_ref / E)^(1/3)
  const equalStiffMm = refThicknessMm * (refWood.youngs_modulus_gpa / wood.youngs_modulus_gpa) ** (1 / 3);
  const stiffMassRatio = (wood.density_kg_m3 * equalStiffMm) / (refWood.density_kg_m3 * refThicknessMm);

  // Equal modal frequency: f ~ (h / L^2) * c => h_freq = h_ref * (c_ref / c)
  const equalFreqMm = refThicknessMm * relativePlateThickness(m.soundSpeedMs, mRef.soundSpeedMs);
  const freqMassRatio = (wood.density_kg_m3 * equalFreqMm) / (refWood.density_kg_m3 * refThicknessMm);

  const trRatio =
    wood.radial_shrink_pct && wood.tangential_shrink_pct
      ? wood.tangential_shrink_pct / wood.radial_shrink_pct
      : null;

  return {
    metrics: m,
    refMetrics: mRef,
    equalStiffMm,
    stiffMassRatio,
    equalFreqMm,
    freqMassRatio,
    trRatio
  };
}

function pctDelta(ratio) {
  const pct = (ratio - 1) * 100;
  const sign = pct >= 0 ? '+' : '';
  return `${sign}${pct.toFixed(0)}% mass`;
}

function barRow(label, val, refVal, unit, maxVal) {
  const pct = Math.min(100, Math.round((val / maxVal) * 100));
  const refPct = Math.min(100, Math.round((refVal / maxVal) * 100));
  return `
    <div class="ledger-meter">
      <div class="meter-head">
        <span>${label}</span>
        <strong>${val} ${unit} <span class="muted">(ref: ${refVal})</span></strong>
      </div>
      <div class="meter-track" style="position:relative;">
        <div class="meter-fill fill-low" style="width:${pct}%;background:var(--accent);"></div>
        <div title="Reference Benchmark" style="position:absolute;top:0;bottom:0;left:${refPct}%;width:2px;background:#ffffff;"></div>
      </div>
    </div>`;
}

export function renderCoupledBodyView(container, topSpecies, backSpecies, refTop, refBack) {
  if (!container || !topSpecies || !backSpecies || !refTop || !refBack) return;

  const topComp = computeGraduationComparison(topSpecies, refTop, 2.65);
  const backComp = computeGraduationComparison(backSpecies, refBack, 2.4);

  container.innerHTML = `
    <div class="ledger-head">
      <h3>Orthotropic Material Trade-Offs &amp; Plate Graduation Scaling</h3>
      <span class="muted">White tick marks show Sitka Spruce (2.65 mm) &amp; East Indian Rosewood (2.40 mm) benchmarks</span>
    </div>
    <div class="grad-grid">
      <div class="ledger-card">
        <div class="card-kicker">Soundboard: ${topSpecies.common_name} vs. ${refTop.common_name}</div>
        ${barRow('Radiation Ratio (R = c/ρ)', topComp.metrics.radiationRatio.toFixed(2), topComp.refMetrics.radiationRatio.toFixed(2), '', 16)}
        ${barRow('Sound Speed (c)', topComp.metrics.soundSpeedMs.toFixed(0), topComp.refMetrics.soundSpeedMs.toFixed(0), 'm/s', 6000)}
        ${barRow('Internal Damping (tan δ)', topSpecies.damping_tan_delta.toFixed(4), refTop.damping_tan_delta.toFixed(4), '', 0.012)}
        <div class="grad-boxes">
          <div class="mode-box">
            <span>Equal-Stiffness Top (E·h³)</span>
            <strong>${topComp.equalStiffMm.toFixed(2)} mm <em class="muted">(${pctDelta(topComp.stiffMassRatio)})</em></strong>
          </div>
          <div class="mode-box">
            <span>Equal-Frequency Top (h·c)</span>
            <strong>${topComp.equalFreqMm.toFixed(2)} mm <em class="muted">(${pctDelta(topComp.freqMassRatio)})</em></strong>
          </div>
        </div>
      </div>

      <div class="ledger-card">
        <div class="card-kicker">Back &amp; Sides: ${backSpecies.common_name} vs. ${refBack.common_name}</div>
        ${barRow('Acoustic Impedance (Z = ρ·c)', backComp.metrics.impedanceMrayl.toFixed(2), backComp.refMetrics.impedanceMrayl.toFixed(2), 'MRayl', 6.5)}
        ${barRow('Sound Speed (c)', backComp.metrics.soundSpeedMs.toFixed(0), backComp.refMetrics.soundSpeedMs.toFixed(0), 'm/s', 6000)}
        ${barRow('T/R Shrinkage Anisotropy', backComp.trRatio ? backComp.trRatio.toFixed(2) : '—', '2.15', 'ratio', 3.2)}
        <div class="grad-boxes">
          <div class="mode-box">
            <span>Equal-Stiffness Back (E·h³)</span>
            <strong>${backComp.equalStiffMm.toFixed(2)} mm <em class="muted">(${pctDelta(backComp.stiffMassRatio)})</em></strong>
          </div>
          <div class="mode-box">
            <span>Equal-Frequency Back (h·c)</span>
            <strong>${backComp.equalFreqMm.toFixed(2)} mm <em class="muted">(${pctDelta(backComp.freqMassRatio)})</em></strong>
          </div>
        </div>
      </div>
    </div>
  `;
}
