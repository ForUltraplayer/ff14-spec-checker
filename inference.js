// @file web/inference.js
// @brief Shared Evercold score calculation for all browser views.

(() => {
  "use strict";

  const model = window.EVERCOLD_MODEL;
  if (!model) return;
  const c = model.coefficients;
  const gpuByName = new Map(model.gpus.map((gpu) => [gpu.name, gpu]));
  const cpuOffsetByName = new Map((model.cpu_presets || []).map((cpu) => [cpu.name, cpu.cpuOffset || 0]));

  function score({ gpu, res, preset, upscaler, cpuTier, cpuName, cpuOffset, renderScale }) {
    const device = gpuByName.get(gpu);
    if (renderScale !== undefined || !device || !Object.hasOwn(c.resolution, res) ||
        !Object.hasOwn(c.cpu, cpuTier) || !["max", "high"].includes(preset) ||
        !["FSR", "DLSS"].includes(upscaler) || (upscaler === "DLSS" && !gpu.startsWith("RTX "))) return null;
    const cpu = c.cpu[cpuTier];
    const alpha = c.cpu_res_scale[cpuTier.startsWith("x3d_") ? "x3d" : "non_x3d"][res];
    const perCpu = Number.isFinite(cpuOffset) ? cpuOffset : (cpuOffsetByName.get(cpuName) || 0);
    const effect = c.upscaler[upscaler] + (upscaler === "DLSS" ? c.dlss_resolution[res] : 0);
    const gpuLog = c.intercept + device.coef + c.resolution[res] + c.preset[preset] + (cpu + perCpu) * alpha + effect;
    const ceilingLog = c.log_ceiling + cpu + perCpu;
    const power = c.ceiling_power;
    return (Math.exp(-power * gpuLog) + Math.exp(-power * ceilingLog)) ** (-1 / power);
  }

  // PI70 log factors per CPU tier (calibrated on cross-validation residuals); pooled fallback.
  function interval(cpuTier, value) {
    const iv = model.model_spec.intervals;
    const [low, high] = iv.by_cpu_tier?.[cpuTier] ?? [iv.factor_pi70_low_log, iv.factor_pi70_high_log];
    return [value * Math.exp(low), value * Math.exp(high)];
  }

  window.EVERCOLD_INFERENCE = { score, interval };
})();
