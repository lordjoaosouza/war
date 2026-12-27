import type { TunnelFailure, TunnelObstacle } from '#application/ports/tunnel.ts';
import type { CliMessages } from '../../messages/cli-messages.ts';

const lines = (...text: string[]): string => text.join('\n');

const OBSTACLES: Readonly<Record<TunnelObstacle, string>> = {
  notInstalled: lines(
    'Não encontrei o Tailscale neste computador. Instale por https://tailscale.com/download e rode de novo.',
    'Enquanto isso, o jogo funciona só neste computador.',
  ),
  disconnected: lines(
    'O Tailscale está instalado, mas desconectado. Conecte com: sudo tailscale up',
    'Enquanto isso, o jogo funciona só neste computador.',
  ),
  noFreePort: lines(
    'As três portas públicas do Funnel (443, 8443 e 10000) já estão em uso por outros serviços.',
    'Veja quais são com: tailscale serve status',
  ),
};

const FAILURES: Readonly<Record<TunnelFailure['kind'], (output: string) => string>> = {
  permissionDenied: () =>
    lines(
      'O Tailscale só deixa o administrador abrir o Funnel. Libere o seu usuário uma vez:',
      '',
      '  sudo tailscale set --operator=$USER',
      '',
      'Depois rode de novo: npm run play',
    ),
  httpsDisabled: (output) =>
    lines(
      'O Funnel precisa de HTTPS ligado na sua rede do Tailscale: https://login.tailscale.com/admin/dns',
      '',
      output,
    ),
  unknown: (output) => lines('O Funnel não abriu. O Tailscale disse:', '', output || '(nada)'),
};

export const cli: CliMessages = {
  buildingScreens: 'Construindo as telas...',
  shuttingDown: 'Encerrando.',
  serverReady: (address) => `Servidor pronto em ${address}`,
  matchResumed: (round) => `Partida recuperada na rodada ${round}. Para começar do zero, use --new.`,
  portInUse: (port, alternative) =>
    lines(
      `A porta ${port} já está ocupada. O War pode já estar aberto em outra janela.`,
      `Para usar outra porta: PORT=${alternative} npm run play`,
    ),
  localAddresses: ({ players, board }) =>
    lines('', `  Jogadores  ${players}`, `  Tabuleiro  ${board}`, '', 'Ctrl+C encerra.', ''),
  publicAddresses: ({ players, board }, localBoard) =>
    lines(
      '',
      'War no ar para todo mundo.',
      '',
      `  Jogadores  ${players}`,
      `  Tabuleiro  ${board}`,
      `             neste computador: ${localBoard}`,
      '',
      'Na primeira vez, o endereço pode levar alguns minutos para abrir fora da sua rede.',
      'Deixe esta janela aberta durante o jogo. Ctrl+C encerra o jogo e fecha o link.',
      '',
    ),
  noPublicLink: (command) => `Sem link público. Para abrir pelo Tailscale: ${command}`,
  publicLink: (address) => `Convite: ${address}`,
  tunnelObstacle: (obstacle) => lines('', OBSTACLES[obstacle], ''),
  tunnelAuthorization: (link) =>
    lines(
      '',
      'O Funnel ainda não está ligado na sua conta do Tailscale.',
      `Abra este link, ligue e volte aqui: ${link}`,
      'O jogo continua sozinho assim que ligar.',
      '',
    ),
  tunnelFailure: ({ kind, output }) => lines('', FAILURES[kind](output), ''),
  tunnelReopening: 'O link público caiu. Reabrindo...',
  tunnelGaveUp: lines('', 'O Funnel caiu várias vezes seguidas. Confira a internet e rode de novo.', ''),
  botDisconnected: (name) => `${name}: conexão encerrada`,
  serverUnreachable: (address, reason) => `Não consegui falar com ${address}: ${reason}`,
};
