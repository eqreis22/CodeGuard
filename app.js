import { analyzeCode } from "./analyzer.js";

const codeInput = document.querySelector("#codeInput");
const fileInput = document.querySelector("#fileInput");
const fileName = document.querySelector("#fileName");
const lineCount = document.querySelector("#lineCount");
const results = document.querySelector("#results");
const riskBadge = document.querySelector("#riskBadge");
const analyzeButton = document.querySelector("#analyzeButton");

const sample = `const express = require("express");
const app = express();

const API_KEY = "sk_live_51Nexamplekey";
const password = "admin123";

app.get("/profile", (req, res) => {
  const name = req.query.name;
  res.send("<h1>Olá " + name + "</h1>");
});

app.post("/search", (req, res) => {
  const q = req.body.query;
  db.query("SELECT * FROM users WHERE name = '" + q + "'");
});`;

codeInput.value = sample;
updateLineCount();

function updateLineCount() {
  const count = codeInput.value ? codeInput.value.split(/\r\n|\r|\n/).length : 0;
  lineCount.textContent = `${count} ${count === 1 ? "linha" : "linhas"}`;
}

codeInput.addEventListener("input", updateLineCount);

fileInput.addEventListener("change", async () => {
  const file = fileInput.files[0];
  if (!file) return;
  if (file.size > 2 * 1024 * 1024) {
    alert("Selecione um arquivo com até 2 MB.");
    fileInput.value = "";
    return;
  }
  codeInput.value = await file.text();
  fileName.textContent = file.name;
  updateLineCount();
});

document.querySelector("#clearButton").addEventListener("click", () => {
  codeInput.value = "";
  fileName.textContent = "trecho-de-codigo.js";
  fileInput.value = "";
  updateLineCount();
  renderEmpty();
});

analyzeButton.addEventListener("click", () => {
  analyzeButton.disabled = true;
  analyzeButton.textContent = "Analisando...";
  requestAnimationFrame(() => {
    const findings = analyzeCode(codeInput.value);
    renderFindings(findings);
    analyzeButton.disabled = false;
    analyzeButton.innerHTML = '<svg viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/><circle cx="12" cy="12" r="9"/></svg> Analisar código';
  });
});

document.querySelector("#themeButton").addEventListener("click", () => {
  document.body.classList.toggle("light");
});

function renderEmpty() {
  riskBadge.textContent = "Aguardando análise";
  riskBadge.style.cssText = "";
  results.innerHTML = `<div class="empty-state"><div class="empty-icon">
    <svg viewBox="0 0 24 24"><path d="M12 2 4.5 5v5.8c0 4.7 3.2 9.1 7.5 10.2 4.3-1.1 7.5-5.5 7.5-10.2V5L12 2Zm-3 10 2 2 4-4"/></svg>
  </div><h3>Pronto para revisar</h3><p>Os achados de segurança aparecerão aqui após a análise.</p></div>`;
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;",
  })[char]);
}

function renderFindings(findings) {
  if (!findings.length) {
    riskBadge.textContent = "Nenhum padrão detectado";
    riskBadge.style.color = "var(--cyan)";
    results.innerHTML = `<div class="empty-state"><div class="empty-icon">
      <svg viewBox="0 0 24 24"><path d="M12 2 4.5 5v5.8c0 4.7 3.2 9.1 7.5 10.2 4.3-1.1 7.5-5.5 7.5-10.2V5L12 2Zm-3 10 2 2 4-4"/></svg>
    </div><h3>Nenhum padrão detectado</h3><p>O trecho não acionou as regras atuais. Isso não substitui uma revisão completa.</p></div>`;
    return;
  }

  const counts = {
    critica: findings.filter((item) => item.severity === "critica").length,
    alta: findings.filter((item) => item.severity === "alta").length,
    outra: findings.filter((item) => !["critica", "alta"].includes(item.severity)).length,
  };
  const level = counts.critica ? "Risco crítico" : counts.alta ? "Risco alto" : "Risco moderado";
  riskBadge.textContent = level;
  riskBadge.style.color = counts.critica || counts.alta ? "var(--danger)" : "var(--warning)";

  const summary = `<div class="summary">
    <div class="summary-item"><strong>${findings.length}</strong><span>TOTAL</span></div>
    <div class="summary-item"><strong>${counts.critica + counts.alta}</strong><span>ALTA PRIORIDADE</span></div>
    <div class="summary-item"><strong>${counts.outra}</strong><span>OUTROS</span></div>
  </div>`;

  const cards = findings.map((finding, index) => `
    <article class="finding ${index === 0 ? "open" : ""}">
      <button class="finding-head" type="button" aria-expanded="${index === 0}">
        <span class="severity-dot ${finding.severity}"></span>
        <span><span class="finding-title">${escapeHtml(finding.name)}</span><span class="finding-meta">${escapeHtml(finding.category)} · Linha ${finding.line} · ${finding.severity}</span></span>
        <span class="finding-arrow">›</span>
      </button>
      <div class="finding-body">
        <p><strong>Problema:</strong> ${escapeHtml(finding.description)}</p>
        <p><strong>Correção:</strong> ${escapeHtml(finding.recommendation)}</p>
        ${finding.snippet ? `<div class="code-line">${escapeHtml(finding.snippet)}</div>` : ""}
      </div>
    </article>
  `).join("");

  results.innerHTML = summary + cards;
  results.querySelectorAll(".finding-head").forEach((button) => {
    button.addEventListener("click", () => {
      const finding = button.closest(".finding");
      finding.classList.toggle("open");
      button.setAttribute("aria-expanded", String(finding.classList.contains("open")));
    });
  });
}
