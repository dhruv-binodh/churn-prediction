const API_BASE = "";
let insightsLoaded = false;
let modelsLoaded = false;

function el(id) {
  return document.getElementById(id);
}

const chartConfig = {
  displayModeBar: true,
  responsive: true,
  scrollZoom: true,
  doubleClick: "reset+autosize",
};

const baseLayout = {
  paper_bgcolor: "rgba(0,0,0,0)",
  plot_bgcolor: "rgba(0,0,0,0)",
  margin: { l: 40, r: 20, t: 12, b: 40 },
  font: { family: "Space Mono", color: "#8a8578", size: 10 },
};

function showPage(pageName) {
  ["predict", "batch", "insights", "models"].forEach((page) => {
    const pageEl = el(`page-${page}`);
    if (pageEl) pageEl.classList.toggle("active", page === pageName);
  });

  document.querySelectorAll(".nav-link").forEach((link) => {
    link.classList.toggle("active", link.dataset.page === pageName);
  });

  if (pageName === "insights" && !insightsLoaded) loadInsights();
  if (pageName === "models" && !modelsLoaded) loadModels();
}

function updateLabelsAndTotal() {
  const tenure = Number(el("tenure").value || 0);
  const monthly = Number(el("monthly").value || 0);
  el("tenure-val").textContent = `${tenure} mo`;
  el("monthly-val").textContent = `$${monthly.toFixed(1)}`;
  el("total").value = (tenure * monthly).toFixed(2);
}

function payload() {
  return {
    gender: el("gender").value,
    SeniorCitizen: Number(el("senior").value),
    Partner: el("partner").value,
    Dependents: el("dependents").value,
    tenure: Number(el("tenure").value),
    PhoneService: el("phone").value,
    MultipleLines: el("multiple").value,
    InternetService: el("internet").value,
    OnlineSecurity: el("security").value,
    OnlineBackup: el("backup").value,
    DeviceProtection: el("protection").value,
    TechSupport: el("tech").value,
    StreamingTV: el("tv").value,
    StreamingMovies: el("movies").value,
    Contract: el("contract").value,
    PaperlessBilling: el("paperless").value,
    PaymentMethod: el("payment").value,
    MonthlyCharges: Number(el("monthly").value),
    TotalCharges: Number(el("total").value),
  };
}

function riskClass(risk) {
  if (risk === "high") return "high";
  if (risk === "medium") return "medium";
  return "low";
}

function polarToCartesian(cx, cy, radius, angleDeg) {
  const angle = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(angle),
    y: cy + radius * Math.sin(angle),
  };
}

function describeArc(cx, cy, radius, startAngle, endAngle) {
  const start = polarToCartesian(cx, cy, radius, endAngle);
  const end = polarToCartesian(cx, cy, radius, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? "0" : "1";
  return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArc} 0 ${end.x} ${end.y}`;
}

function buildGaugeSVG(value) {
  const size = 220;
  const cx = 110;
  const cy = 124;
  const r = 78;
  const start = 135;
  const end = 405;
  const sweep = end - start;
  const val = Math.max(0, Math.min(100, Number(value || 0)));
  const valAngle = start + (val / 100) * sweep;

  const getTick = (t) => {
    const angle = start + (t / 100) * sweep;
    const p = polarToCartesian(cx, cy, r + 20, angle);
    return `<text x="${p.x}" y="${p.y}" fill="#6b6560" font-family="Space Mono" font-size="9" text-anchor="middle" dominant-baseline="middle">${t}</text>`;
  };

  const color = val <= 30 ? "#28c840" : val <= 60 ? "#febc2e" : "#ff5f57";

  return `
  <svg width="100%" viewBox="0 0 ${size} 170" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Churn probability gauge">
    <path d="${describeArc(cx, cy, r, start, end)}" fill="none" stroke="#2a2a2a" stroke-width="12" stroke-linecap="round"/>
    <path d="${describeArc(cx, cy, r, start, start + sweep * 0.3)}" fill="none" stroke="#28c840" stroke-opacity="0.16" stroke-width="12" stroke-linecap="round"/>
    <path d="${describeArc(cx, cy, r, start + sweep * 0.3, start + sweep * 0.6)}" fill="none" stroke="#febc2e" stroke-opacity="0.16" stroke-width="12"/>
    <path d="${describeArc(cx, cy, r, start + sweep * 0.6, end)}" fill="none" stroke="#ff5f57" stroke-opacity="0.16" stroke-width="12" stroke-linecap="round"/>
    <path d="${describeArc(cx, cy, r, start, valAngle)}" fill="none" stroke="${color}" stroke-width="12" stroke-linecap="round"/>
    ${getTick(0)}
    ${getTick(30)}
    ${getTick(60)}
    ${getTick(100)}
    <text x="${cx}" y="${cy - 4}" fill="${color}" font-family="Space Mono" font-size="30" font-weight="700" text-anchor="middle">${val.toFixed(1)}%</text>
    <text x="${cx}" y="${cy + 14}" fill="#6b6560" font-family="Space Mono" font-size="9" text-anchor="middle" letter-spacing="1.5">CHURN RISK</text>
  </svg>`;
}

function renderGauge(value) {
  const root = el("gaugeChart");
  const parsed = new DOMParser().parseFromString(buildGaugeSVG(value), "image/svg+xml");
  const svg = parsed.documentElement;
  root.replaceChildren(svg);
}

function downsampleToFigmaCurve(values, bins = 20, minX = 0, maxX = 100) {
  if (!Array.isArray(values) || !values.length) {
    return Array.from({ length: bins }, (_, i) => ({ x: minX + ((maxX - minX) * i) / (bins - 1), y: 0 }));
  }

  const width = (maxX - minX) / bins;
  const out = Array.from({ length: bins }, (_, i) => ({
    x: minX + width * i + width / 2,
    y: 0,
  }));

  values.forEach((v) => {
    const n = Number(v);
    if (!Number.isFinite(n)) return;
    const idx = Math.max(0, Math.min(bins - 1, Math.floor((n - minX) / width)));
    out[idx].y += 1;
  });

  for (let i = 1; i < out.length - 1; i += 1) {
    out[i].y = Math.round((out[i - 1].y + out[i].y + out[i + 1].y) / 3);
  }

  return out;
}

function metricElement(value, label) {
  const node = document.createElement("div");
  node.className = "metric";

  const valueNode = document.createElement("strong");
  valueNode.textContent = String(value);

  const labelNode = document.createElement("span");
  labelNode.textContent = String(label);

  node.append(valueNode, labelNode);
  return node;
}

function renderMetrics(targetId, metrics) {
  const root = el(targetId);
  root.replaceChildren();
  metrics.forEach((entry) => {
    root.appendChild(metricElement(entry.value, entry.label));
  });
}

function appendTextCell(row, value) {
  const td = document.createElement("td");
  td.textContent = value;
  row.appendChild(td);
}

async function predict() {
  const button = el("predictBtn");
  button.disabled = true;
  button.textContent = "Running...";

  try {
    const response = await fetch(`${API_BASE}/api/predict`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload()),
    });

    const data = await response.json();
    if (!response.ok || data.error) {
      throw new Error(data.error || "Prediction failed.");
    }

    renderResults(data);
  } catch (error) {
    alert(error.message || "Error while predicting.");
  } finally {
    button.disabled = false;
    button.textContent = "Run Prediction";
  }
}

function renderResults(data) {
  const results = el("results");
  results.classList.add("visible");

  const risk = riskClass(data.risk);

  renderGauge(data.probability);

  const r = data.radar || {};
  Plotly.newPlot(
    "radarChart",
    [
      {
        type: "scatterpolar",
        fill: "toself",
        r: [
          Number(r.tenure_risk || 0) * 100,
          Number(r.price_risk || 0) * 100,
          Number(r.contract_risk || 0) * 100,
          Number(r.service_risk || 0) * 100,
          Number(r.payment_risk || 0) * 100,
        ],
        theta: ["Tenure", "Price", "Contract", "Service", "Payment"],
        line: { color: "#818cf8", width: 2 },
        fillcolor: "rgba(129,140,248,0.12)",
      },
    ],
    {
      ...baseLayout,
      margin: { l: 18, r: 18, t: 8, b: 8 },
      polar: {
        bgcolor: "rgba(0,0,0,0)",
        radialaxis: {
          visible: true,
          range: [0, 100],
          showticklabels: false,
          gridcolor: "#2a2a2a",
        },
        angularaxis: {
          gridcolor: "#2a2a2a",
          color: "#6b6560",
          tickfont: { family: "Space Mono", size: 10 },
        },
      },
      showlegend: false,
      height: 230,
    },
    chartConfig
  );

  const badge = el("riskBadge");
  badge.className = `risk-badge ${risk}`;
  badge.textContent = risk === "high" ? "HIGH RISK" : risk === "medium" ? "MEDIUM RISK" : "LOW RISK";

  const recList = el("recList");
  recList.replaceChildren();
  (data.recommendations || []).forEach((item) => {
    const node = document.createElement("div");
    node.className = "rec-item";
    node.textContent = item;
    recList.appendChild(node);
  });

  renderTags("riskFactors", data.risk_factors || [], "negative", "No major risk factors");
  renderTags("protectiveFactors", data.protective_factors || [], "positive", "No major protective factors");

  results.scrollIntoView({ behavior: "smooth", block: "start" });
}

function renderTags(target, items, klass, fallback) {
  const root = el(target);
  root.replaceChildren();
  const list = items.length ? items : [fallback];
  list.forEach((item) => {
    const chip = document.createElement("span");
    chip.className = `tag ${klass}`;
    chip.textContent = item;
    root.appendChild(chip);
  });
}

async function handleFileUpload(file) {
  if (!file) return;

  const progressWrap = el("batchProgress");
  const bar = el("batchBar");
  const text = el("batchText");
  const resultBlock = el("batchResults");

  progressWrap.classList.add("visible");
  resultBlock.classList.remove("visible");
  bar.style.width = "0%";
  text.textContent = "Uploading...";

  let pct = 0;
  const timer = setInterval(() => {
    pct = Math.min(92, pct + Math.random() * 14);
    bar.style.width = `${pct}%`;
    text.textContent = `Processing ${Math.round(pct)}%`;
  }, 280);

  try {
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch(`${API_BASE}/api/batch`, { method: "POST", body: formData });
    const data = await response.json();

    if (!response.ok || data.error) throw new Error(data.error || "Batch prediction failed.");

    clearInterval(timer);
    bar.style.width = "100%";
    text.textContent = "Completed";

    setTimeout(() => {
      progressWrap.classList.remove("visible");
      renderBatch(data);
    }, 300);
  } catch (error) {
    clearInterval(timer);
    progressWrap.classList.remove("visible");
    alert(error.message || "Upload failed.");
  }
}

function renderBatch(data) {
  renderMetrics("batchMetrics", [
    { value: data.summary?.total ?? 0, label: "TOTAL" },
    { value: data.summary?.high_risk ?? 0, label: "HIGH RISK" },
    { value: data.summary?.medium_risk ?? 0, label: "MEDIUM RISK" },
    { value: data.summary?.low_risk ?? 0, label: "LOW RISK" },
  ]);

  const rows = [...(data.results || [])].sort((a, b) => (b.probability || 0) - (a.probability || 0));
  const tbody = el("batchTableBody");
  tbody.replaceChildren();

  rows.forEach((row) => {
    const tr = document.createElement("tr");
    const risk = riskClass(row.risk);

    appendTextCell(tr, row.id || "N/A");
    appendTextCell(tr, row.probability == null ? "N/A" : `${row.probability}%`);

    const riskTd = document.createElement("td");
    const dot = document.createElement("span");
    dot.className = `risk-dot ${risk}`;
    riskTd.append(dot, document.createTextNode(risk));
    tr.appendChild(riskTd);

    appendTextCell(tr, row.contract || "N/A");
    appendTextCell(tr, `$${Number(row.monthly || 0).toFixed(2)}`);
    appendTextCell(tr, row.tenure == null ? "N/A" : String(row.tenure));

    tbody.appendChild(tr);
  });

  el("batchResults").classList.add("visible");
  el("batchResults").scrollIntoView({ behavior: "smooth", block: "start" });
}

function downloadTemplate() {
  const content = [
    "customerID,gender,SeniorCitizen,Partner,Dependents,tenure,PhoneService,MultipleLines,InternetService,OnlineSecurity,OnlineBackup,DeviceProtection,TechSupport,StreamingTV,StreamingMovies,Contract,PaperlessBilling,PaymentMethod,MonthlyCharges,TotalCharges",
    "CUST001,Male,0,Yes,No,12,Yes,No,Fiber optic,No,No,No,No,Yes,Yes,Month-to-month,Yes,Electronic check,89.95,1079.40",
    "CUST002,Female,1,No,No,48,Yes,Yes,DSL,Yes,Yes,Yes,Yes,No,No,Two year,No,Credit card (automatic),45.50,2184.00",
  ].join("\n");

  const blob = new Blob([content], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "churn_template.csv";
  a.click();
  URL.revokeObjectURL(url);
}

function buildHorizontalBar(target, dict) {
  const pairs = Object.entries(dict || {}).sort((a, b) => Number(b[1]) - Number(a[1]));
  const labels = pairs.map((p) => p[0]);
  const values = pairs.map((p) => Number(p[1]));
  const colors = values.map((v) => (v > 40 ? "#ff5f57" : v > 20 ? "#febc2e" : "#28c840"));
  const maxValue = values.length ? Math.max(...values) : 0;
  const xMax = Math.max(50, maxValue * 1.25);

  Plotly.newPlot(
    target,
    [
      {
        type: "bar",
        orientation: "h",
        x: values,
        y: labels,
        marker: { color: colors, line: { color: "#1a1a1a", width: 1 } },
        text: values.map((v) => `${Number(v).toFixed(1)}%`),
        textposition: "outside",
        hovertemplate: "%{y}: %{x:.1f}%<extra></extra>",
      },
    ],
    {
      ...baseLayout,
      margin: { l: 120, r: 20, t: 8, b: 30 },
      xaxis: {
        gridcolor: "#1a1a1a",
        griddash: "dot",
        zeroline: false,
        ticksuffix: "%",
        range: [0, xMax],
      },
      yaxis: { gridcolor: "rgba(0,0,0,0)", automargin: true },
    },
    chartConfig
  );
}

function buildVerticalBar(target, dict) {
  const labels = Object.keys(dict || {});
  const values = Object.values(dict || {});
  const colors = values.map((v) => (v > 40 ? "#ff5f57" : v > 20 ? "#febc2e" : "#28c840"));
  const maxValue = values.length ? Math.max(...values.map((v) => Number(v) || 0)) : 0;
  const yMax = Math.max(50, maxValue * 1.25);

  Plotly.newPlot(
    target,
    [
      {
        x: labels,
        y: values,
        type: "bar",
        marker: { color: colors, line: { color: "#1a1a1a", width: 1 } },
        text: values.map((v) => `${Number(v).toFixed(1)}%`),
        textposition: "outside",
        hovertemplate: "%{x}: %{y:.1f}%<extra></extra>",
      },
    ],
    {
      ...baseLayout,
      margin: { l: 40, r: 20, t: 12, b: 52 },
      xaxis: { gridcolor: "rgba(0,0,0,0)", tickangle: -10 },
      yaxis: { gridcolor: "#1a1a1a", ticksuffix: "%", range: [0, yMax] },
    },
    chartConfig
  );
}

function buildFigmaArea(target, valuesRetained, valuesChurned, minX, maxX, options = {}) {
  const retained = downsampleToFigmaCurve(valuesRetained, 20, minX, maxX);
  const churned = downsampleToFigmaCurve(valuesChurned, 20, minX, maxX);
  const xTickVals = options.xTickVals || [];
  const xTickText = options.xTickText || [];
  const yMax = options.yMax || Math.max(1, ...retained.map((p) => p.y), ...churned.map((p) => p.y));
  const yTickVals = options.yTickVals || [];

  Plotly.newPlot(
    target,
    [
      {
        x: retained.map((p) => p.x),
        y: retained.map((p) => p.y),
        type: "scatter",
        mode: "lines",
        name: "Retained",
        line: { color: "#28c840", width: 2, shape: "spline", smoothing: 1.1 },
        fill: "tozeroy",
        fillcolor: "rgba(40,200,64,0.08)",
      },
      {
        x: churned.map((p) => p.x),
        y: churned.map((p) => p.y),
        type: "scatter",
        mode: "lines",
        name: "Churned",
        line: { color: "#ff5f57", width: 2, shape: "spline", smoothing: 1.1 },
        fill: "tozeroy",
        fillcolor: "rgba(255,95,87,0.08)",
      },
    ],
    {
      ...baseLayout,
      margin: { l: 40, r: 20, t: 12, b: 28 },
      xaxis: {
        gridcolor: "#1a1a1a",
        griddash: "dot",
        tickmode: xTickVals.length ? "array" : "auto",
        tickvals: xTickVals.length ? xTickVals : undefined,
        ticktext: xTickText.length ? xTickText : undefined,
      },
      yaxis: {
        gridcolor: "#1a1a1a",
        griddash: "dot",
        range: [0, yMax],
        tickmode: yTickVals.length ? "array" : "auto",
        tickvals: yTickVals.length ? yTickVals : undefined,
      },
      legend: {
        font: { family: "Space Mono", size: 9, color: "#8a8578" },
        orientation: "h",
        y: -0.18,
        x: 0.5,
        xanchor: "center",
      },
    },
    chartConfig
  );
}

async function loadInsights() {
  try {
    const response = await fetch(`${API_BASE}/api/insights`);
    const data = await response.json();
    if (!response.ok || data.error) throw new Error(data.error || "Failed to load insights.");
    insightsLoaded = true;

    renderMetrics("insightMetrics", [
      { value: Number(data.total_customers || 0).toLocaleString(), label: "TOTAL CUSTOMERS" },
      { value: `${Number(data.churn_rate || 0)}%`, label: "CHURN RATE" },
      { value: `$${Number(data.avg_monthly || 0).toFixed(2)}`, label: "AVG MONTHLY" },
      { value: `${Number(data.avg_tenure || 0).toFixed(1)} mo`, label: "AVG TENURE" },
    ]);

    buildHorizontalBar("contractChart", data.contract_churn);
    buildHorizontalBar("internetChart", data.internet_churn);
    buildVerticalBar("paymentChart", data.payment_churn);

    buildFigmaArea(
      "chargesChart",
      data.charges_retained?.values || [],
      data.charges_churned?.values || [],
      18,
      120,
      {
        yMax: 280,
        yTickVals: [0, 70, 140, 210, 280],
        xTickVals: [18, 23, 28, 33, 38, 44, 49, 54, 59, 64, 69, 74, 79, 84, 89, 95, 105, 115],
        xTickText: ["$18", "$23", "$28", "$33", "$38", "$44", "$49", "$54", "$59", "$64", "$69", "$74", "$79", "$84", "$89", "$95", "$105", "$115"],
      }
    );

    buildFigmaArea(
      "tenureChart",
      data.tenure_retained || [],
      data.tenure_churned || [],
      0,
      72,
      {
        yMax: 200,
        yTickVals: [0, 50, 100, 150, 200],
        xTickVals: [0, 4, 12, 20, 28, 36, 44, 52, 60, 68],
        xTickText: ["0mo", "4mo", "12mo", "20mo", "28mo", "36mo", "44mo", "52mo", "60mo", "68mo"],
      }
    );
  } catch (error) {
    alert(error.message || "Could not load insights.");
  }
}

async function loadModels() {
  try {
    const response = await fetch(`${API_BASE}/api/models`);
    const rows = await response.json();
    if (!response.ok || !Array.isArray(rows) || !rows.length) throw new Error("No model data available.");
    modelsLoaded = true;

    const metrics = Object.keys(rows[0]).filter((k) => k !== "Model");
    const best = {};
    metrics.forEach((m) => {
      const values = rows.map((r) => Number(r[m])).filter((v) => Number.isFinite(v));
      best[m] = values.length ? Math.max(...values) : null;
    });

    const head = el("modelTableHead");
    head.replaceChildren();
    const modelHead = document.createElement("th");
    modelHead.textContent = "Model";
    head.appendChild(modelHead);
    metrics.forEach((m) => {
      const th = document.createElement("th");
      th.textContent = m;
      head.appendChild(th);
    });

    const body = el("modelTableBody");
    body.replaceChildren();
    rows.forEach((row) => {
      const tr = document.createElement("tr");
      appendTextCell(tr, row.Model == null ? "N/A" : String(row.Model));

      metrics.forEach((m) => {
        const td = document.createElement("td");
        const raw = row[m];
        const numeric = Number(raw);
        const hasValue = raw !== null && raw !== undefined && raw !== "" && Number.isFinite(numeric);

        td.textContent = hasValue ? numeric.toFixed(4) : "N/A";
        if (hasValue && best[m] !== null && numeric === best[m]) {
          td.style.color = "#28c840";
        }

        tr.appendChild(td);
      });

      body.appendChild(tr);
    });

    const preferred = ["ROC-AUC", "Recall", "F1-Score", "Precision", "Accuracy"];
    const available = preferred.filter((m) => metrics.includes(m));
    const palette = ["#818cf8", "#28c840", "#ff5f57", "#febc2e"];
    const modelYMax = Math.max(
      1.15,
      ...rows.flatMap((row) =>
        available.map((m) => {
          const v = Number(row[m]);
          return Number.isFinite(v) ? v * 1.25 : 0;
        })
      )
    );

    Plotly.newPlot(
      "modelBarChart",
      rows.map((row, i) => ({
        type: "bar",
        name: row.Model == null ? "N/A" : String(row.Model),
        x: available,
        y: available.map((m) => {
          const v = Number(row[m]);
          return Number.isFinite(v) ? v : 0;
        }),
        marker: { color: palette[i % palette.length], line: { color: "#1a1a1a", width: 1 } },
        text: available.map((m) => {
          const v = Number(row[m]);
          return Number.isFinite(v) ? v.toFixed(3) : "N/A";
        }),
        textposition: "outside",
      })),
      {
        ...baseLayout,
        barmode: "group",
        margin: { l: 40, r: 20, t: 12, b: 52 },
        yaxis: { range: [0, modelYMax], gridcolor: "#1a1a1a" },
        xaxis: { gridcolor: "rgba(0,0,0,0)" },
      },
      chartConfig
    );
  } catch (error) {
    alert(error.message || "Could not load models.");
  }
}

function initNav() {
  document.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", () => showPage(link.dataset.page));
  });
}

function initInputs() {
  el("tenure").addEventListener("input", updateLabelsAndTotal);
  el("monthly").addEventListener("input", updateLabelsAndTotal);
  el("predictBtn").addEventListener("click", predict);
  updateLabelsAndTotal();
}

function initBatch() {
  const input = el("fileInput");
  const zone = el("uploadZone");

  input.addEventListener("change", (event) => {
    handleFileUpload(event.target.files[0]);
    input.value = "";
  });

  el("downloadTemplateBtn").addEventListener("click", downloadTemplate);

  ["dragenter", "dragover"].forEach((name) => {
    zone.addEventListener(name, (event) => {
      event.preventDefault();
      zone.classList.add("drag");
    });
  });

  ["dragleave", "drop"].forEach((name) => {
    zone.addEventListener(name, (event) => {
      event.preventDefault();
      zone.classList.remove("drag");
    });
  });

  zone.addEventListener("drop", (event) => {
    const file = event.dataTransfer.files[0];
    if (file && file.name.toLowerCase().endsWith(".csv")) {
      handleFileUpload(file);
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initNav();
  initInputs();
  initBatch();
  showPage("predict");
});
