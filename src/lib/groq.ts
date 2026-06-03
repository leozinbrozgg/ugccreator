import type { ModeloJSON, ProdutoJSON, AmbienteJSON, CenaID } from '../types';
import { getApiKey, addUsage } from './storage';
import { getCena } from './utils';

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const MODEL = 'meta-llama/llama-4-scout-17b-16e-instruct';

function getHeaders(apiKey: string) {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${apiKey}`,
  };
}

function ensureApiKey(): string {
  const key = getApiKey();
  if (!key) {
    throw new Error('NO_KEY');
  }
  return key;
}

// ---- Prompts de extração ----
const PROMPT_MODELO = `Analise esta imagem de uma pessoa (modelo) e retorne um JSON técnico detalhado seguindo EXATAMENTE esta estrutura. Retorne APENAS o JSON, sem texto adicional:
{
  "tipo": "modelo",
  "aparencia": {
    "genero_aparente": "",
    "idade_aparente": "",
    "tom_de_pele": "",
    "formato_rosto": "",
    "cabelo": "",
    "expressao": "",
    "pose": "",
    "corpo_enquadramento": ""
  },
  "imagem": {
    "enquadramento": "",
    "angulo_camera": "",
    "iluminacao": "",
    "qualidade": "",
    "fundo_original": ""
  },
  "observacoes_para_consistencia": ""
}`;

const PROMPT_PRODUTO = `Analise esta imagem de um produto e retorne um JSON técnico detalhado seguindo EXATAMENTE esta estrutura. Se for uma roupa, inclua os campos extras de roupa. Retorne APENAS o JSON, sem texto adicional:
{
  "tipo": "produto",
  "categoria": "",
  "nome_sugerido": "",
  "cor_principal": "",
  "cores_secundarias": [],
  "formato": "",
  "material_aparente": "",
  "textura": "",
  "tamanho_aproximado": "",
  "detalhes_visuais": "",
  "forma_de_uso": "",
  "observacoes_para_preservar_produto": "",
  "modelagem": "",
  "caimento": "",
  "comprimento": "",
  "decote": "",
  "manga": "",
  "tecido_aparente": "",
  "detalhes_da_peca": "",
  "como_aplicar_na_modelo": ""
}`;

const PROMPT_AMBIENTE = `Analise esta imagem de um ambiente/cenário e retorne um JSON técnico detalhado seguindo EXATAMENTE esta estrutura. Retorne APENAS o JSON, sem texto adicional:
{
  "tipo": "ambiente",
  "categoria": "",
  "descricao": "",
  "elementos_visuais": [],
  "iluminacao": "",
  "cores_predominantes": [],
  "estilo": "",
  "profundidade": "",
  "pontos_de_posicionamento_da_modelo": "",
  "observacoes_para_integracao": ""
}`;

// ---- Detectar mime type ----
function getMimeType(base64: string): string {
  if (base64.startsWith('data:image/')) {
    const match = base64.match(/data:([^;]+);/);
    return match ? match[1] : 'image/jpeg';
  }
  return 'image/jpeg';
}

// ---- Analisar imagem ----
type TipoAnalise = 'modelo' | 'produto' | 'ambiente';

export async function analisarImagem(
  base64: string,
  tipo: TipoAnalise
): Promise<ModeloJSON | ProdutoJSON | AmbienteJSON> {
  const apiKey = ensureApiKey();

  const promptMap: Record<TipoAnalise, string> = {
    modelo: PROMPT_MODELO,
    produto: PROMPT_PRODUTO,
    ambiente: PROMPT_AMBIENTE,
  };

  const mime = getMimeType(base64);
  // Garantir que seja um data URL completo
  const imageUrl = base64.startsWith('data:') ? base64 : `data:${mime};base64,${base64}`;

  const body = {
    model: MODEL,
    messages: [
      {
        role: 'user',
        content: [
          { type: 'text', text: promptMap[tipo] },
          { type: 'image_url', image_url: { url: imageUrl } },
        ],
      },
    ],
    response_format: { type: 'json_object' },
    max_tokens: 1024,
  };

  const res = await fetch(GROQ_URL, {
    method: 'POST',
    headers: getHeaders(apiKey),
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    if (res.status === 401) throw new Error('INVALID_KEY');
    if (res.status === 413) throw new Error('IMAGE_TOO_LARGE');
    if (res.status === 400) throw new Error('BAD_REQUEST');
    throw new Error(err?.error?.message || 'API_ERROR');
  }

  const data = await res.json();
  const tokens = data.usage?.total_tokens || 0;
  const actionMap: Record<TipoAnalise, string> = {
    modelo: 'analyze_model',
    produto: 'analyze_product',
    ambiente: 'analyze_environment',
  };
  addUsage(actionMap[tipo], tokens);

  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new Error('INVALID_RESPONSE');

  try {
    return JSON.parse(content);
  } catch {
    throw new Error('PARSE_ERROR');
  }
}

// ---- Gerar prompts de imagem e vídeo ----
export async function gerarPrompts(
  jsonModelo: ModeloJSON,
  jsonProduto: ProdutoJSON,
  jsonAmbiente: AmbienteJSON,
  cena: CenaID
): Promise<{ prompt_imagem: string; prompt_video: string }> {
  const apiKey = ensureApiKey();

  const cenaNomes: Record<CenaID, string> = {
    segurando: 'Modelo segurando o produto de forma natural',
    usando: 'Modelo usando, vestindo ou aplicando o produto',
    mostrando: 'Modelo mostrando o produto próximo à câmera',
    review: 'Modelo fazendo review e recomendando o produto',
    unboxing: 'Modelo abrindo ou apresentando o produto (unboxing)',
    espelho: 'Modelo gravando no espelho (ideal para moda e prova de roupas)',
  };

  const text = `Com base nos dados técnicos abaixo, gere um prompt detalhado para geração de imagem UGC realista 9:16 para TikTok Shop e um prompt para geração de vídeo UGC. Retorne um JSON com as chaves: prompt_imagem, prompt_video.

Modelo: ${JSON.stringify(jsonModelo)}
Produto: ${JSON.stringify(jsonProduto)}
Ambiente: ${JSON.stringify(jsonAmbiente)}
Cena: ${cenaNomes[cena]}`;

  const body = {
    model: MODEL,
    messages: [{ role: 'user', content: text }],
    response_format: { type: 'json_object' },
    max_tokens: 1024,
  };

  const res = await fetch(GROQ_URL, {
    method: 'POST',
    headers: getHeaders(apiKey),
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    if (res.status === 401) throw new Error('INVALID_KEY');
    throw new Error('API_ERROR');
  }

  const data = await res.json();
  addUsage('generate_prompts', data.usage?.total_tokens || 0);

  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new Error('INVALID_RESPONSE');

  try {
    const parsed = JSON.parse(content);
    return {
      prompt_imagem: parsed.prompt_imagem || '',
      prompt_video: parsed.prompt_video || '',
    };
  } catch {
    throw new Error('PARSE_ERROR');
  }
}

// ---- Gerar roteiro e movimentos UGC ----
export async function gerarRoteiroEMovimentos(
  jsonProduto: ProdutoJSON,
  cenaId: CenaID
): Promise<{ roteiro: string; movimentos: string }> {
  const apiKey = ensureApiKey();
  const cena = getCena(cenaId);

  const text = `Com base neste produto: ${JSON.stringify(jsonProduto)} e na cena UGC selecionada: "${cena.nome}" (${cena.descricao}, onde a modelo está ${cena.acao_da_modelo}), gere:
1. Um roteiro curto de UGC em português. O roteiro deve usar um tom extremamente coloquial, simples, cotidiano e natural, como se fosse um criador de conteúdo gravando um vídeo real e espontâneo para o TikTok, falando diretamente com um amigo (evite linguagem corporativa ou comercial formal). Deve conter um gancho forte nos primeiros 3 segundos, destacar de forma prática o benefício do produto e finalizar com uma chamada de ação direta e natural para compra. Máximo 3 frases.
2. Recomendações curtas de movimentos de câmera e ações físicas que o criador deve fazer durante a gravação para ilustrar o produto e a cena (por exemplo, "Aproxima o produto do rosto com um sorriso", "Faz um movimento rápido de transição", "Mostra a textura bem de perto").

Retorne obrigatoriamente um JSON seguindo exatamente esta estrutura (sem formatações markdown adicionais, apenas o objeto JSON puro):
{
  "roteiro": "Roteiro aqui...",
  "movimentos": "Descreva aqui os movimentos recomendados de forma concisa..."
}
`;

  const body = {
    model: MODEL,
    messages: [{ role: 'user', content: text }],
    response_format: { type: 'json_object' },
    max_tokens: 512,
  };

  const res = await fetch(GROQ_URL, {
    method: 'POST',
    headers: getHeaders(apiKey),
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    if (res.status === 401) throw new Error('INVALID_KEY');
    throw new Error('API_ERROR');
  }

  const data = await res.json();
  addUsage('generate_script', data.usage?.total_tokens || 0);

  const content = data.choices?.[0]?.message?.content || '';
  try {
    const parsed = JSON.parse(content);
    return {
      roteiro: parsed.roteiro || '',
      movimentos: parsed.movimentos || '',
    };
  } catch {
    return {
      roteiro: content,
      movimentos: 'Grave closes do produto mostrando os detalhes e use movimentos suaves.',
    };
  }
}

// ---- Validar chave ----
export async function validarChave(key: string): Promise<boolean> {
  try {
    const res = await fetch(GROQ_URL, {
      method: 'POST',
      headers: getHeaders(key),
      body: JSON.stringify({
        model: MODEL,
        messages: [{ role: 'user', content: 'Hi' }],
        max_tokens: 1,
      }),
    });
    return res.ok || res.status === 400;
  } catch {
    return false;
  }
}

// ---- Tratamento de erros ----
export function getErrorMessage(error: unknown): string {
  const msg = error instanceof Error ? error.message : String(error);
  const map: Record<string, string> = {
    NO_KEY: 'Configure sua chave API do Groq em Configurações.',
    INVALID_KEY: 'Chave API inválida. Verifique em Configurações.',
    IMAGE_TOO_LARGE: 'A imagem é muito grande. Use uma imagem menor que 4MB.',
    TOKEN_LIMIT: 'Você atingiu seu limite de tokens. Aumente o limite em Configurações.',
    BAD_REQUEST: 'Não foi possível analisar esta imagem. Tente com outra foto.',
    PARSE_ERROR: 'Não foi possível analisar esta imagem. Tente com outra foto.',
    INVALID_RESPONSE: 'Resposta inválida da API. Tente novamente.',
    API_ERROR: 'Erro na API do Groq. Tente novamente.',
  };
  return map[msg] || 'Não foi possível conectar à Groq. Verifique sua conexão.';
}
