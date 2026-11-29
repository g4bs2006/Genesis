/**
 * Desenvolvedor · Vitrine do produtor (passo 10, decisão 0007): qual gravação
 * alimenta o modo Produtor (Agora, Histórico, Ciclo, Dinheiro e o Visor) e em
 * que velocidade ela toca. A escolha fica só neste navegador (usePreferencias):
 * o banco não aceita escrita anônima, e assim continua.
 * Junta estufa (a reprodução) e treino (o resumo de cada gravação).
 */
import { Card } from '@astryxdesign/core/Card'
import { Heading } from '@astryxdesign/core/Heading'
import { HStack } from '@astryxdesign/core/HStack'
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl'
import { Skeleton } from '@astryxdesign/core/Skeleton'
import { List, ListItem } from '@astryxdesign/core/List'
import { Button } from '@astryxdesign/core/Button'
import { CheckIcon } from '@heroicons/react/24/outline'
import { Text } from '@astryxdesign/core/Text'
import { VStack } from '@astryxdesign/core/VStack'
import { CardAlface } from '@/modules/alface'
import { useEstufaAtual, useEstufas, usePassoAtual, useRelogio, type Estufa } from '@/modules/estufa'
import { useGravacoes, type ResumoGravacao } from '@/modules/treino'
import { useAtraso } from '@/shared/hooks/useAtraso'
import { formatarNumero } from '@/shared/lib/formatar'
import { usePreferencias } from '@/shared/stores/preferencias'
import { rotuloCurto, rotuloVelocidade, VELOCIDADES_REPRODUCAO } from './velocidades'
import { useTelaLarga } from '@/shared/hooks/useTelaLarga'

/** dias para começar a reprodução: o começo, o meio e perto da colheita */
const DIAS_INICIAIS = [0, 10, 20, 30] as const

type Linha = { id: string; estufa: Estufa; resumo: ResumoGravacao | undefined }

export function PaginaVitrine() {
  const estufas = useEstufas()
  const gravacoes = useGravacoes()
  const esboco = useAtraso(!estufas.data)
  if (!estufas.data) return esboco ? <Skeleton height={520} radius={3} /> : null
  const linhas = estufas.data.map((e) => ({ id: e.id, estufa: e, resumo: gravacoes.data?.find((g) => g.id === e.id) }))
  return <Vitrine linhas={linhas} />
}

function Vitrine({ linhas }: { linhas: Linha[] }) {
  const atual = useEstufaAtual()
  const { estufaId, escolherEstufa, trocarVelocidade, diaInicialReproducao, trocarDiaInicial } = usePreferencias()
  const { estado, controle } = useRelogio()
  const numero = (v: number | undefined, casas = 0, unidade = '') =>
    v === undefined ? '—' : `${formatarNumero(v, casas)}${unidade}`

  return (
    <VStack gap={5} paddingBlock={6}>
      <VStack gap={1}>
        <Heading level={1}>Vitrine do produtor</Heading>
        <Text color="secondary">
          A gravação que o modo Produtor mostra (Agora, Histórico, Ciclo, Dinheiro e o Visor), tocada do dia 0 ao fim e
          de novo. Fica salvo neste navegador.
        </Text>
      </VStack>

      <Card>
        <VStack gap={3}>
          <HStack justify="between" align="center" wrap="wrap" gap={2}>
            <Heading level={2}>Gravação</Heading>
            <Text type="supporting" color="secondary">
              {estufaId ? 'escolhida por você' : 'padrão: o campeão mais recente'}
            </Text>
          </HStack>
          <List edge="flush" hasDividers>
            {linhas.map((l) => {
              const r = l.resumo?.resumo
              return (
                <ListItem
                  key={l.id}
                  label={l.estufa.nome}
                  description={
                    // Text quebra a linha no celular (a descrição pura era cortada com "…")
                    <Text type="supporting" color="secondary">
                      {r
                        ? `${numero(r.massaPorPe, 0, ' g')} por pé · ${numero(r.foraDaFaixa * 100, 1, '%')} fora da faixa · ${numero(r.energiaKwh, 0, ' kWh')} · nota ${r.nota === undefined ? '—' : `${r.nota < 0 ? '−' : ''}R$ ${formatarNumero(Math.abs(r.nota))}`}`
                        : 'sem resumo do ciclo'}
                    </Text>
                  }
                  isSelected={l.id === atual?.id}
                  endContent={l.id === atual?.id ? <CheckIcon width={18} aria-hidden /> : undefined}
                  onClick={() => escolherEstufa(l.id)}
                />
              )
            })}
          </List>
          {estufaId && (
            <Button
              label="Voltar ao padrão (campeão mais recente)"
              variant="ghost"
              onClick={() => escolherEstufa(null)}
            />
          )}
          <Text type="supporting" color="secondary">
            Números do ciclo inteiro de cada gravação, todas no mesmo clima.
          </Text>
        </VStack>
      </Card>

      <Card>
        <VStack gap={2}>
          <Heading level={2}>Velocidade</Heading>
          <SegmentedControl
            label="Velocidade da reprodução"
            value={String(estado?.velocidade ?? '')}
            onChange={(v) => {
              trocarVelocidade(Number(v))
              controle?.acelerar(Number(v))
            }}
          >
            {VELOCIDADES_REPRODUCAO.map((v) => (
              <SegmentedControlItem key={v} value={String(v)} label={rotuloCurto(v)} />
            ))}
          </SegmentedControl>
          <Text type="supporting" color="secondary">
            {rotuloVelocidade(estado?.velocidade ?? VELOCIDADES_REPRODUCAO[1])}: o ciclo de 35 dias leva{' '}
            {duracaoDoCiclo(estado?.velocidade ?? VELOCIDADES_REPRODUCAO[1])}.
          </Text>
        </VStack>
      </Card>

      <Card>
        <VStack gap={2}>
          <Heading level={2}>Começar no dia</Heading>
          <SegmentedControl
            label="Dia do ciclo em que a reprodução começa"
            value={String(diaInicialReproducao ?? 0)}
            onChange={(v) => trocarDiaInicial(Number(v))}
          >
            {DIAS_INICIAIS.map((d) => (
              <SegmentedControlItem key={d} value={String(d)} label={`dia ${d}`} />
            ))}
          </SegmentedControl>
          <HStack gap={2} align="center" wrap="wrap">
            <Text type="supporting" color="secondary">
              Vale ao abrir o app: o relógio começa nesse dia, com as últimas 24 h já no gráfico. Bom para apresentar
              com a alface grande.
            </Text>
            <Button label="Recarregar agora" variant="secondary" onClick={() => location.reload()} />
          </HStack>
        </VStack>
      </Card>

      {atual && <OQueOProdutorVe estufa={atual} />}
    </VStack>
  )
}

function OQueOProdutorVe({ estufa }: { estufa: Estufa }) {
  const passo = usePassoAtual(estufa.id)
  const largo = useTelaLarga()
  if (!passo) return <Skeleton height={240} radius={3} />
  return (
    <VStack gap={2}>
      <Heading level={2}>O que o produtor vê agora</Heading>
      <CardAlface estufa={estufa} leitura={passo.leitura} deitado={largo} />
    </VStack>
  )
}

/** 5040 passos / passos por segundo, em minutos ou horas */
function duracaoDoCiclo(passosPorSegundo: number): string {
  const segundos = 5040 / passosPorSegundo
  return segundos >= 3600 ? `${formatarNumero(segundos / 3600, 1)} h` : `${Math.round(segundos / 60)} min`
}
