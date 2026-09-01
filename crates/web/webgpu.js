/**
 * WebGPU visualization engine.
 *
 * Renders probability distributions as histograms.
 * Falls back to Canvas 2D when WebGPU unavailable.
 */

let device = null;
let context = null;
let renderPipeline = null;

/**
 * Initialize WebGPU. Returns true if available.
 */
async function initWebGPU() {
  if (!navigator.gpu) {
    console.warn('WebGPU not available, using Canvas 2D fallback');
    return false;
  }

  const adapter = await navigator.gpu.requestAdapter();
  if (!adapter) return false;

  device = await adapter.requestDevice();
  const canvas = document.getElementById('webgpu-canvas');
  context = canvas.getContext('webgpu');

  const format = navigator.gpu.getPreferredCanvasFormat();
  context.configure({ device, format, alphaMode: 'premultiplied' });

  const shaderCode = /* wgsl */`
    struct Bar {
      x: f32,
      _pad0: f32,
      w: f32,
      h: f32,
    };

    struct VSOut {
      @builtin(position) pos: vec4<f32>,
      @location(0) color: vec4<f32>,
    };

    @group(0) @binding(0) var<storage, read> bars: array<Bar>;
    @group(0) @binding(1) var<storage, read> barColors: array<vec4<f32>>;

    @vertex
    fn vs_main(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> VSOut {
      let positions = array<vec2<f32>, 6>(
        vec2<f32>(0.0, 0.0), vec2<f32>(1.0, 0.0), vec2<f32>(0.0, 1.0),
        vec2<f32>(0.0, 1.0), vec2<f32>(1.0, 0.0), vec2<f32>(1.0, 1.0),
      );

      let bar = bars[ii];
      let p = positions[vi];
      let screenX = bar.x + p.x * bar.w;
      let screenY = p.y * bar.h;

      var out: VSOut;
      out.pos = vec4<f32>(screenX * 2.0 - 1.0, screenY * 2.0 - 1.0, 0.0, 1.0);
      out.color = barColors[ii];
      return out;
    }

    @fragment
    fn fs_main(@location(0) color: vec4<f32>) -> @location(0) vec4<f32> {
      return color;
    }
  `;

  const shaderModule = device.createShaderModule({ code: shaderCode });

  renderPipeline = device.createRenderPipeline({
    layout: 'auto',
    vertex: { module: shaderModule, entryPoint: 'vs_main' },
    fragment: {
      module: shaderModule,
      entryPoint: 'fs_main',
      targets: [{ format }],
    },
    primitive: { topology: 'triangle-list' },
  });

  return true;
}

/**
 * Render histogram bars via WebGPU.
 */
function renderHistogram(bars, canvas) {
  if (!device || !context) return;

  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width * devicePixelRatio;
  canvas.height = rect.height * devicePixelRatio;

  const barData = new Float32Array(bars.length * 4);
  const colorData = new Float32Array(bars.length * 4);

  for (let i = 0; i < bars.length; i++) {
    barData[i * 4 + 0] = bars[i].x;
    barData[i * 4 + 1] = 0;
    barData[i * 4 + 2] = bars[i].w;
    barData[i * 4 + 3] = bars[i].h;
    colorData[i * 4 + 0] = bars[i].color[0];
    colorData[i * 4 + 1] = bars[i].color[1];
    colorData[i * 4 + 2] = bars[i].color[2];
    colorData[i * 4 + 3] = bars[i].color[3];
  }

  const barBuffer = device.createBuffer({
    size: barData.byteLength,
    usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
  });
  device.queue.writeBuffer(barBuffer, 0, barData);

  const colorBuffer = device.createBuffer({
    size: colorData.byteLength,
    usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
  });
  device.queue.writeBuffer(colorBuffer, 0, colorData);

  const bindGroup = device.createBindGroup({
    layout: renderPipeline.getBindGroupLayout(0),
    entries: [
      { binding: 0, resource: { buffer: barBuffer } },
      { binding: 1, resource: { buffer: colorBuffer } },
    ],
  });

  const encoder = device.createCommandEncoder();
  const pass = encoder.beginRenderPass({
    colorAttachments: [
      {
        view: context.getCurrentTexture().createView(),
        clearValue: { r: 0.055, g: 0.055, b: 0.063, a: 1.0 },
        loadOp: 'clear',
        storeOp: 'store',
      },
    ],
  });

  pass.setPipeline(renderPipeline);
  pass.setBindGroup(0, bindGroup);
  pass.draw(6, bars.length);
  pass.end();

  device.queue.submit([encoder.finish()]);
}

/**
 * Fallback: Canvas 2D rendering.
 */
function renderHistogram2D(bars, canvas) {
  const ctx = canvas.getContext('2d');
  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width * devicePixelRatio;
  canvas.height = rect.height * devicePixelRatio;
  ctx.scale(devicePixelRatio, devicePixelRatio);

  const w = rect.width;
  const h = rect.height;

  ctx.fillStyle = '#0E0E10';
  ctx.fillRect(0, 0, w, h);

  for (const bar of bars) {
    const x = bar.x * w;
    const bw = bar.w * w;
    const bh = bar.h * h;

    ctx.fillStyle = `rgba(${bar.color[0] * 255}, ${bar.color[1] * 255}, ${bar.color[2] * 255}, ${bar.color[3]})`;
    ctx.fillRect(x, h - bh, Math.max(bw - 1, 1), bh);
  }
}

/**
 * Generate histogram bars from distribution data.
 */
function generateHistogramBars(distributions) {
  const colors = [
    [0.36, 0.49, 1.0, 0.85],
    [0.3, 0.7, 0.3, 0.85],
    [1.0, 0.6, 0.0, 0.85],
    [0.8, 0.3, 0.8, 0.85],
    [0.0, 0.7, 0.8, 0.85],
  ];

  const bars = [];
  const numBins = distributions[0]?.histogram?.length || 0;
  if (numBins === 0) return bars;

  const maxCount = Math.max(
    ...distributions.flatMap((d) => d.histogram.map((b) => b.count))
  );

  const groupWidth = 1.0 / numBins;
  const barWidth = groupWidth / (distributions.length + 0.5);

  for (let binIdx = 0; binIdx < numBins; binIdx++) {
    for (let distIdx = 0; distIdx < distributions.length; distIdx++) {
      const dist = distributions[distIdx];
      const bin = dist.histogram[binIdx];
      const count = bin?.count || 0;

      const groupX = binIdx * groupWidth + groupWidth * 0.02;
      const x = groupX + distIdx * barWidth;
      const h = maxCount > 0 ? (count / maxCount) * 0.92 : 0;

      bars.push({
        x,
        w: barWidth * 0.85,
        h,
        color: colors[distIdx % colors.length],
      });
    }
  }

  return bars;
}

/**
 * Render a distribution visualization to a canvas.
 */
function visualizeDistribution(canvasId, distributions) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;

  const bars = generateHistogramBars(distributions);

  if (device) {
    renderHistogram(bars, canvas);
  } else {
    renderHistogram2D(bars, canvas);
  }
}
