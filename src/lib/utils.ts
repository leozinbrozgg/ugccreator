import type { CenaID, Cena } from '../types';

export const CENAS: Cena[] = [
  {
    id: 'segurando',
    nome: 'Segurando o produto',
    descricao: 'Modelo segura o produto de forma natural',
    icon: '🤝',
    acao_da_modelo: 'segurando o produto com as mãos de forma natural e relaxada',
    posicao_do_produto: 'nas mãos da modelo, visível e centralizado',
    orientacao_camera: 'frontal ou levemente diagonal, enquadrando mãos e rosto',
  },
  {
    id: 'usando',
    nome: 'Usando o produto',
    descricao: 'Modelo usa, veste ou aplica o produto',
    icon: '✨',
    acao_da_modelo: 'usando, vestindo ou aplicando o produto de forma natural',
    posicao_do_produto: 'integrado ao corpo ou rosto da modelo',
    orientacao_camera: 'enquadramento completo mostrando o produto em uso',
  },
  {
    id: 'mostrando',
    nome: 'Mostrando para câmera',
    descricao: 'Modelo apresenta o produto próximo à câmera',
    icon: '📸',
    acao_da_modelo: 'apresentando o produto próximo à câmera, olhando para a lente',
    posicao_do_produto: 'próximo à câmera, em destaque no primeiro plano',
    orientacao_camera: 'frontal, foco no produto com modelo ao fundo levemente desfocada',
  },
  {
    id: 'review',
    nome: 'Fazendo review',
    descricao: 'Modelo recomenda o produto como influencer',
    icon: '⭐',
    acao_da_modelo: 'falando para a câmera como se estivesse recomendando o produto',
    posicao_do_produto: 'visível nas mãos ou próximo ao rosto durante a fala',
    orientacao_camera: 'frontal, enquadramento busto com rosto e produto visíveis',
  },
  {
    id: 'unboxing',
    nome: 'Unboxing',
    descricao: 'Modelo abre ou apresenta o produto',
    icon: '📦',
    acao_da_modelo: 'abrindo a embalagem ou apresentando o produto pela primeira vez',
    posicao_do_produto: 'sendo retirado de embalagem ou mostrado pela primeira vez',
    orientacao_camera: 'levemente de cima (over shoulder) mostrando o produto sendo revelado',
  },
  {
    id: 'espelho',
    nome: 'Gravando no espelho',
    descricao: 'Ideal para moda e prova de roupas',
    icon: '🪞',
    acao_da_modelo: 'se olhando no espelho e mostrando o produto/roupa para a câmera',
    posicao_do_produto: 'vestido ou usado pela modelo, visível no reflexo',
    orientacao_camera: 'reflexo no espelho mostrando frente e costas do produto',
  },
];

export function getCena(id: CenaID): Cena {
  return CENAS.find((c) => c.id === id) || CENAS[0];
}

export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function downloadText(content: string, filename: string): void {
  const blob = new Blob([content], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function copyToClipboard(text: string): Promise<void> {
  return navigator.clipboard.writeText(text);
}
