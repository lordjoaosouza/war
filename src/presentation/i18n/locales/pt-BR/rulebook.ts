import { ARMIES_PER_OWNED_CARD, HAND_LIMIT } from '#domain/cards/trade-value.ts';
import { MAXIMUM_DICE, MAXIMUM_PLAYERS, MINIMUM_PLAYERS } from '#domain/match/match-limits.ts';
import { EMPIRE } from '#domain/objectives/objective-catalog.ts';
import type { Rulebook } from '../../messages/rulebook.ts';

export const rulebook: Rulebook = {
  title: 'Regras do jogo',
  sections: [
    {
      heading: null,
      paragraphs: ['Cada um recebe um objetivo secreto. Vence quem cumprir o seu primeiro.'],
    },
    {
      heading: '1. Reforço',
      paragraphs: [
        'Você recebe metade dos seus territórios em exércitos, e nunca menos de 3. Um continente inteiro dá bônus, que só entra nele. Três cartas que combinem viram mais exércitos.',
      ],
    },
    {
      heading: '2. Ataque',
      paragraphs: [
        `Ataque vizinhos, por terra ou pelas linhas tracejadas do mar, com 1 a ${MAXIMUM_DICE} dados. Precisa sobrar 1 exército de guarda. A defesa joga até ${MAXIMUM_DICE} dados. O maior enfrenta o maior, e assim por diante: em cada par, quem perde tira 1 exército. Empate é da defesa.`,
        'Tomou o território? Entram de 1 até a quantidade de dados que você jogou. Pode atacar quantas vezes quiser.',
      ],
    },
    {
      heading: '3. Remanejamento',
      paragraphs: ['Mova exércitos entre vizinhos seus. Cada exército anda uma vez só.'],
    },
    {
      heading: 'Cartas',
      paragraphs: [
        `Conquistou ao menos um território na vez, ganha uma carta. Com ${HAND_LIMIT} na mão, a troca é obrigatória. Se a carta trocada é de um território seu, ele ganha mais ${ARMIES_PER_OWNED_CARD}. Eliminou alguém? As cartas dessa pessoa passam para você, até o limite de ${HAND_LIMIT}.`,
      ],
    },
    {
      heading: 'Objetivos',
      paragraphs: [
        `Se o seu é eliminar uma cor e outra pessoa faz isso antes, ele passa a ser dominar ${EMPIRE.territories} territórios. Na primeira rodada ninguém ataca.`,
      ],
    },
    {
      heading: 'Com o computador',
      paragraphs: [
        `A partida tem de ${MINIMUM_PLAYERS} a ${MAXIMUM_PLAYERS} exércitos. Quem manda na sala pode completar a mesa com o computador e escolher o nível: fácil, médio ou difícil. Ele segue as mesmas regras, joga os mesmos dados e não vê as cartas nem o objetivo de ninguém.`,
      ],
    },
  ],
};
