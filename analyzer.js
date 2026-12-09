const RULES = [
  {
    id: "hardcoded-secret",
    name: "Segredo hardcoded",
    category: "Segredos",
    severity: "critica",
    regex: /\b(api[_-]?key|secret|client[_-]?secret|token|password)\b\s*[:=]\s*["'`]([^"'`\r\n]{6,})["'`]/gi,
    description: "Uma credencial ou token parece estar armazenado diretamente no código-fonte.",
    recommendation: "Use variáveis de ambiente ou um gerenciador de segredos e remova a credencial do histórico do repositório.",
  },
  {
    id: "plain-password",
    name: "Senha em texto puro",
    category: "Autenticação",
    severity: "alta",
    regex: /\b(password|senha)\b\s*[:=]\s*["'`][^"'`\r\n]+["'`]/gi,
    description: "Uma senha foi definida diretamente em uma variável ou comparação.",
    recommendation: "Armazene apenas hashes seguros com um algoritmo recomendado e valide a senha em uma etapa segura.",
  },
  {
    id: "unsafe-xss",
    name: "Renderização insegura",
    category: "XSS",
    severity: "alta",
    regex: /\binnerHTML\s*=|dangerouslySetInnerHTML|document\.write\s*\(|v-html\s*=|#[{]?[{]?\w+[#}]?[}]?/gi,
    description: "O trecho utiliza uma forma de renderização que pode interpretar HTML ou código fornecido pelo usuário.",
    recommendation: "Use renderização com escape automático ou sanitização explícita antes de inserir conteúdo externo.",
  },
  {
    id: "unsafe-eval",
    name: "Execução dinâmica",
    category: "Entrada e saída",
    severity: "critica",
    regex: /\b(eval|exec)\s*\(|\bnew\s+Function\s*\(/gi,
    description: "Entrada pode ser enviada a uma função que compila ou executa código dinamicamente.",
    recommendation: "Elimine execução dinâmica e use estruturas de dados, parsers seguros ou chamadas permitidas explicitamente.",
  },
  {
    id: "sql-concat",
    name: "Possível SQL inseguro",
    category: "Injeção",
    severity: "critica",
    regex: /(?:SELECT|INSERT|UPDATE|DELETE)[\s\S]{0,160}(?:\+|f["']|format\s*\(|\$\{)/gi,
    description: "Um trecho de SQL parece ser construído com concatenação ou interpolação.",
    recommendation: "Use consultas parametrizadas ou uma API ORM segura; nunca concatene entrada diretamente na consulta.",
  },
  {
    id: "weak-validation",
    name: "Validação insuficiente",
    category: "Validação",
    severity: "media",
    regex: /(?:request\.body|req\.body|request\.args|req\.query|params\s*\[|searchParams\.get|request\.getParameter)\b/gi,
    description: "Entrada externa é consumida sem evidência de validação ou autorização no trecho.",
    recommendation: "Valide tipo, formato, tamanho e faixa dos dados; aplique autorização no servidor antes de usar o valor.",
  },
  {
    id: "unprotected-route",
    name: "Possível rota desprotegida",
    category: "Controle de acesso",
    severity: "alta",
    regex: /(?:app|router)\.(?:get|post|put|patch|delete)\s*\(\s*["'`][^"'`]+["'`]\s*,\s*(?!auth|authorize|require|protect|secure|middleware)/gi,
    description: "Uma rota pode estar exposta sem um middleware visível de autenticação ou autorização.",
    recommendation: "Adicione verificações de autenticação e autorização, preferencialmente em middleware centralizado.",
  },
  {
    id: "debug-mode",
    name: "Modo de depuração ativo",
    category: "Configuração",
    severity: "media",
    regex: /\b(debug|debug_mode)\b\s*[:=]\s*(?:true|["'`]true["'`])/gi,
    description: "A configuração parece habilitar informações detalhadas de depuração.",
    recommendation: "Desative o modo de depuração em produção e configure o tratamento seguro de erros.",
  },
];

function lineAt(text, index) {
  return text.slice(0, index).split(/\r\n|\r|\n/).length;
}

function lineText(text, lineNumber) {
  return text.split(/\r\n|\r|\n/)[lineNumber - 1]?.trim() || "";
}

export function analyzeCode(code) {
  if (!code || !code.trim()) return [];

  const findings = [];
  for (const rule of RULES) {
    rule.regex.lastIndex = 0;
    let match;
    while ((match = rule.regex.exec(code)) !== null) {
      const line = lineAt(code, match.index);
      findings.push({
        id: `${rule.id}-${line}-${match.index}`,
        name: rule.name,
        category: rule.category,
        severity: rule.severity,
        line,
        description: rule.description,
        recommendation: rule.recommendation,
        snippet: lineText(code, line),
      });
      if (rule.regex.global === false) break;
    }
  }

  const unique = new Map();
  for (const finding of findings) {
    const key = `${finding.id.split("-")[0]}-${finding.line}`;
    if (!unique.has(key)) unique.set(key, finding);
  }
  return [...unique.values()].sort((a, b) => a.line - b.line);
}
