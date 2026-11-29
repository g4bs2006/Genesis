# Fase 2 (solução nutritiva): pesquisa guardada

**Data:** 28/11/2026. **Status:** parada. O Gabriel decidiu apresentar só a
fase 1 primeiro. Nada aqui foi implementado; é o ponto de partida quando a
fase 2 voltar.

## Decisões já tomadas pelo Gabriel

- O modelo da solução é o **C**: água e adubo absorvidos juntos. A alface bebe
  pela transpiração (o Van Henten já calcula) e leva o adubo junto. Venceu as
  alternativas "deriva por tabela" (A) e "íon por íon" (B).
- pH e EC fora da faixa **prejudicam o crescimento** no simulador, e não só a
  nota. A punição na nota continua.
- A tarifa é R$ 1,28/kWh desde o começo da fase 2 (decisão 0009).

## Números com fonte

| Parâmetro | Valor | Fonte |
| --- | --- | --- |
| Massa seca por litro transpirado | 3,1 g/L (2,86 em outro ensaio) | Heinen, de Jager & Niers 1991, *Neth. J. Agric. Sci.* 39:197-212, resumo; Heinen 1994, Rapport 1 AB-DLO, p. 31 |
| Adubo levado por litro bebido, em EC | ≈ 0,97 mS/cm | Conta: Heinen 1991, Tabela 4 (semana 6, só a planta): K 54,12, Ca 4,32 e Mg 2,04 mmol por pé ÷ 6,9 L. Os 6,9 L saem de 21,39 g de massa seca (Tabela 3: cabeça 18,53 + raízes 0,593 + 2,270) ÷ 3,1 g/L. Dá 9,7 meq/L de cátions, e a EC ≈ cátions (meq/L) ÷ 10 (regra de Sonneveld & Voogt 2009) |
| EC da solução do Heinen | ≈ 1,15 mS/cm | Heinen 1991, Tabela 1: K 5,254, Ca 2,344 e Mg 0,784 mmol/L |
| H⁺ consumido por litro bebido (o que faz o pH subir) | ≈ 2,0 mmol/L | Heinen 1991, Tabela 4: perda de H de 13,75 mmol por pé ÷ 6,9 L. Equivale a ~0,18 mmol de H por mmol de N absorvido |
| Tampão da solução (resistência a mudar de pH) | ≈ 0,125 mmol/L por unidade de pH | Heinen 1994, p. 23: 94,1 mL de HNO₃ 0,1 M (9,41 mmol) baixam 150 L de pH 6,5 para 6,0 |
| Conferência | 2 a 3 correções de pH por dia | Heinen 1994, p. 22 (dias 22 a 30) |
| pH alto | pH 7,0 dá 26% menos massa fresca que 5,8 | Anderson, de Villiers & Timmons 2017, *Horticulturae* 3:41 |
| pH alto (outro estudo) | −11% de folha em pH 7,5 e −24% em 8,5 | Estudo em hidroponia parada (MDPI *Water* 17(17):2637) |
| EC ótima | máximo em 1,8 mS/cm; cai em 0,8 a 1,2 e em 2,4 | Samarakoon et al. 2020, *HortScience* (NFT) |
| EC alta | 1,3 e 2,0 iguais; 2,9 e 3,9 piores | Miller, Langenhoven & Nemali 2020, Purdue HO-309-W |
| Inclinação da EC alta | −13% por dS/m acima do limiar | Maas & Hoffman 1977. Medido em solo: é só uma aproximação para hidroponia |
| Receita para 1000 L (alface) | 263 g MKP, 583 g KNO₃, 1003 g Ca(NO₃)₂, 513 g MgSO₄ | Agrolink, "Soluções nutritivas em ambiente protegido" |

## Desenho proposto (não aprovado ainda)

- A cada minuto simulado:
  - O nível cai com a transpiração.
  - A EC muda porque o adubo sai a 0,97 mS/cm por litro bebido.
  - O pH sobe 2,0 mmol/L × litros ÷ (tampão × volume).
- A EC sobe entre as reposições de água e cai depois delas.
- Atuadores:
  - `dosagemAB` sobe a EC.
  - `dosagemAcido` desce o pH.
  - `reposicaoAgua` enche o reservatório e dilui a solução.
- O fator de crescimento multiplica a fotossíntese (a respiração continua).
  - Ele é calibrado pelo **ciclo inteiro**: o crescimento é composto, então
    "−26% na colheita em pH 7" não é o mesmo que "−26% por dia".
- Segurança:
  - Não dosar adubo com EC acima de 2,5.
  - Não dosar ácido com pH abaixo de 5,0.
  - Parar de encher com o nível cheio.
- Regras fixas e PID passam a cuidar da solução:
  - adubo se a EC estiver abaixo de 1,3;
  - ácido se o pH estiver acima de 6,3;
  - água se o nível estiver abaixo de 70%.
- Teste de validação: a alface simulada deve ficar perto de 3,1 g de massa seca
  por litro transpirado.

## Perguntas em aberto (para o Gabriel)

1. **Lado baixo:** as fontes dizem que pH abaixo de 5,5 e EC abaixo de 1,2
   reduzem o crescimento, mas não dizem quanto. Espelhar o lado alto (como
   suposição registrada), só punir na nota, ou ler mais (Samarakoon 2020 e
   Arnon & Johnson 1942 inteiros)?
2. **Temperatura da água e bomba:** deixar fixas nesta fase (21 °C, bomba
   sempre ligada) ou modelar já?
3. **Reservatório:** 1000 L (1 L por pé, a caixa d'água comum) ou outro tamanho?
4. **Preço do adubo e do ácido:** buscar a cotação real antes de implementar.

## Ressalvas

- O tampão do Heinen é de solução com água desmineralizada. A água de torneira
  tem bicarbonato, que aumenta o tampão.
- A regra EC ≈ cátions ÷ 10 é uma aproximação.
