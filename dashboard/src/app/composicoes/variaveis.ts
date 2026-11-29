/** Como cada variável aparece na tela: número formatado, faixa e o selo "exemplo". */
import {
  FAIXAS,
  GRUPOS_CELULAR,
  GRUPOS_CELULAR_SO_AR,
  valorExibido,
  VARIAVEIS_DESKTOP,
  type Grupo,
  type Passo,
  type Variavel,
} from '@/modules/estufa'
import { ENTRADAS, SAIDAS } from '@/modules/treino'
import { formatarNumero } from '@/shared/lib/formatar'

const CAMINHO: Record<Variavel, string> = {
  temperatura: 'ar.temperatura',
  umidade: 'ar.umidade',
  vpd: 'ar.vpd',
  co2: 'ar.co2',
  luz: 'ar.luz',
  ph: 'solucao.ph',
  ec: 'solucao.ec',
  temperaturaAgua: 'solucao.temperaturaAgua',
  nivel: 'solucao.nivel',
}

export const ehExemplo = (passo: Passo, v: Variavel) => passo.leitura.exemplos?.includes(CAMINHO[v]) ?? false

/**
 * Valor fixo não vira cartão: na fase 1 a solução nutritiva é parada, e quatro
 * cartões que nunca mudam escondiam o ar, que muda. Quando a gravação trouxer a
 * solução de verdade (sem a marca de exemplo), os cartões voltam sozinhos.
 */
export const gruposCelular = (passo: Passo): Grupo[] =>
  GRUPOS_CELULAR.some((g) => g.variaveis.some((v) => ehExemplo(passo, v))) ? GRUPOS_CELULAR_SO_AR : GRUPOS_CELULAR

export const variaveisDesktop = (passo: Passo): Variavel[][] =>
  VARIAVEIS_DESKTOP.filter((vs) => !vs.every((v) => ehExemplo(passo, v)))

export function formatarVariavel(v: Variavel, valor: number) {
  return formatarNumero(valorExibido(v, valor), FAIXAS[v].casas)
}

export function faixaTexto(v: Variavel) {
  const f = FAIXAS[v]
  return `${formatarVariavel(v, f.min)} a ${formatarVariavel(v, f.max)}${v === 'nivel' ? '%' : ''}`
}

const ENTRADAS_DA_SOLUCAO = new Set(['ph', 'ec', 'temperaturaAgua', 'nivel', 'variacaoPh', 'variacaoEc'])
const SAIDAS_DA_SOLUCAO = new Set(['dosagemAB', 'dosagemAcido', 'reposicaoAgua', 'bomba'])
const indices = (lista: readonly { id: string }[], ids: Set<string>) =>
  lista.flatMap((e, i) => (ids.has(e.id) ? [i] : []))

/**
 * Entradas e saídas da rede que a gravação não usa: com a solução nutritiva
 * fixa (fase 1), as entradas dela nunca mudam (só somam uma constante) e as
 * ações dela não chegam no simulador. As telas da rede as mostram apagadas.
 */
export function apagadasDaRede(passo: Passo | undefined): { entradas: number[]; saidas: number[] } {
  if (!passo || !ehExemplo(passo, 'ph')) return { entradas: [], saidas: [] }
  return { entradas: indices(ENTRADAS, ENTRADAS_DA_SOLUCAO), saidas: indices(SAIDAS, SAIDAS_DA_SOLUCAO) }
}
