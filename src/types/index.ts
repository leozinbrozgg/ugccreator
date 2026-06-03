// ============================================================
// Types — UGC Creator AI
// ============================================================

export type ItemType = 'modelo' | 'produto' | 'ambiente';

// ---- Modelo JSON ----
export interface ModeloJSON {
  tipo: 'modelo';
  aparencia: {
    genero_aparente: string;
    idade_aparente: string;
    tom_de_pele: string;
    formato_rosto: string;
    cabelo: string;
    expressao: string;
    pose: string;
    corpo_enquadramento: string;
  };
  imagem: {
    enquadramento: string;
    angulo_camera: string;
    iluminacao: string;
    qualidade: string;
    fundo_original: string;
  };
  observacoes_para_consistencia: string;
}

// ---- Produto JSON ----
export interface ProdutoJSON {
  tipo: 'produto';
  categoria: string;
  nome_sugerido: string;
  cor_principal: string;
  cores_secundarias: string[];
  formato: string;
  material_aparente: string;
  textura: string;
  tamanho_aproximado: string;
  detalhes_visuais: string;
  forma_de_uso: string;
  observacoes_para_preservar_produto: string;
  // Se for roupa:
  modelagem?: string;
  caimento?: string;
  comprimento?: string;
  decote?: string;
  manga?: string;
  tecido_aparente?: string;
  detalhes_da_peca?: string;
  como_aplicar_na_modelo?: string;
}

// ---- Ambiente JSON ----
export interface AmbienteJSON {
  tipo: 'ambiente';
  categoria: string;
  descricao: string;
  elementos_visuais: string[];
  iluminacao: string;
  cores_predominantes: string[];
  estilo: string;
  profundidade: string;
  pontos_de_posicionamento_da_modelo: string;
  observacoes_para_integracao: string;
}

export type JSONTecnico = ModeloJSON | ProdutoJSON | AmbienteJSON;

// ---- Biblioteca ----
export interface LibraryItem {
  id: string;
  nome: string;
  tipo: ItemType;
  imagem_base64: string;
  json_tecnico: JSONTecnico;
  data_criacao: string;
}

// ---- Cena ----
export type CenaID =
  | 'segurando'
  | 'usando'
  | 'mostrando'
  | 'review'
  | 'unboxing'
  | 'espelho';

export interface Cena {
  id: CenaID;
  nome: string;
  descricao: string;
  icon: string;
  acao_da_modelo: string;
  posicao_do_produto: string;
  orientacao_camera: string;
}

// ---- Criativo (resultado) ----
export interface CriativoJSON {
  modelo: { json_extraido: ModeloJSON | null };
  produto: { json_extraido: ProdutoJSON | null };
  ambiente: { json_extraido: AmbienteJSON | null };
  cena: {
    tipo: CenaID;
    descricao: string;
    acao_da_modelo: string;
    posicao_do_produto: string;
    orientacao_camera: string;
  };
  criativo_final: {
    formato: string;
    estilo: string;
    nivel_realismo: string;
    objetivo: string;
    prompt_imagem: string;
  };
}

// ---- Histórico ----
export interface HistoryItem {
  id: string;
  modelo_id: string;
  produto_id: string;
  ambiente_id: string;
  cena: CenaID;
  imagem_gerada_base64: string;
  prompt_imagem: string;
  prompt_video: string;
  roteiro_ugc: string;
  movimentos_video?: string;
  json_combinado: CriativoJSON;
  data_criacao: string;
  // Nomes para exibição
  modelo_nome: string;
  produto_nome: string;
  ambiente_nome: string;
  cena_nome: string;
}

// ---- Groq Usage ----
export interface GroqUsageEntry {
  action: string;
  tokens: number;
  date: string;
}

export interface GroqUsage {
  tokens_used: number;
  limit: number;
  history: GroqUsageEntry[];
}

// ---- User ----
export interface UserSettings {
  name: string;
  theme: 'dark' | 'light';
}

// ---- Storage Root ----
export interface AppStorage {
  groq_api_key: string;
  groq_usage: GroqUsage;
  user: UserSettings;
  library: {
    models: LibraryItem[];
    products: LibraryItem[];
    environments: LibraryItem[];
  };
  history: HistoryItem[];
}

// ---- Creator State ----
export interface CreatorState {
  modelo: LibraryItem | null;
  produto: LibraryItem | null;
  ambiente: LibraryItem | null;
  cena: CenaID | null;
}
