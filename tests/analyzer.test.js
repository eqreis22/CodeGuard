import test from "node:test";
import assert from "node:assert/strict";
import { analyzeCode } from "../analyzer.js";

test("detecta segredo hardcoded e senha em texto puro", () => {
  const findings = analyzeCode('const API_KEY = "chave_secreta_longa";\nconst password = "admin123";');
  assert.ok(findings.some((item) => item.id.startsWith("hardcoded-secret")));
  assert.ok(findings.some((item) => item.id.startsWith("plain-password")));
});

test("detecta renderizacao insegura e SQL concatenado", () => {
  const findings = analyzeCode(
    'element.innerHTML = name;\nconst query = "SELECT * FROM users WHERE name = " + name;',
  );
  assert.ok(findings.some((item) => item.id.startsWith("unsafe-xss")));
  assert.ok(findings.some((item) => item.id.startsWith("sql-concat")));
});

test("detecta entrada externa sem validacao", () => {
  const findings = analyzeCode("const name = req.query.name;");
  assert.ok(findings.some((item) => item.id.startsWith("weak-validation")));
});

test("retorna vazio para entrada vazia", () => {
  assert.deepEqual(analyzeCode("  \n "), []);
});
