import type { TunnelFailure, TunnelObstacle } from '#application/ports/tunnel.ts';
import type { CliMessages } from '../../messages/cli-messages.ts';

const lines = (...text: string[]): string => text.join('\n');

const ONLY_THIS_COMPUTER = 'Enquanto isso, só este computador abre o jogo. Para jogar no mesmo Wi-Fi, rode sem --tailscale.';

const OBSTACLES: Readonly<Record<TunnelObstacle, string>> = {
  notInstalled: lines(
    'Não encontrei o Tailscale neste computador. Instale por https://tailscale.com/download e rode de novo.',
    ONLY_THIS_COMPUTER,
  ),
  disconnected: lines(
    'O Tailscale está instalado, mas desconectado. Conecte com: sudo tailscale up',
    ONLY_THIS_COMPUTER,
  ),
  loginFailed: lines('Não consegui entrar na sua conta do Tailscale. Rode o jogo de novo.', ONLY_THIS_COMPUTER),
  noFreePort: lines(
    'As três portas públicas do Funnel (443, 8443 e 10000) já estão em uso por outros serviços.',
    'Veja quais são com: tailscale serve status',
    ONLY_THIS_COMPUTER,
  ),
};

const FAILURES: Readonly<Record<TunnelFailure['kind'], (output: string) => string>> = {
  permissionDenied: () =>
    lines(
      'O Tailscale só deixa o administrador abrir o Funnel. Libere o seu usuário uma vez:',
      '',
      '  sudo tailscale set --operator=$USER',
      '',
      'Depois rode o jogo de novo.',
    ),
  httpsDisabled: (output) =>
    lines(
      'O Funnel precisa de HTTPS ligado na sua rede do Tailscale: https://login.tailscale.com/admin/dns',
      '',
      output,
    ),
  unknown: (output) => lines('O Funnel não abriu. O Tailscale disse:', '', output || '(nada)'),
};

const addressHelp = (address: string | null, port: number): string =>
  address
    ? `O celular não abre? Libere a porta ${port} no firewall. No Ubuntu: sudo ufw allow ${port}/tcp`
    : lines(
        'O QR code aparece quando você abre o tabuleiro com o IP deste computador no lugar de localhost.',
        'Para ver o IP: hostname -I (Linux), ipconfig getifaddr en0 (Mac) ou ipconfig (Windows)',
      );

export const cli: CliMessages = {
  usage: lines(
    'Opções do jogo:',
    '',
    '  --local      joga no mesmo Wi-Fi, sem link público. É o que acontece sem nenhuma opção',
    '  --tailscale  abre um link público, para jogar com quem está longe',
    '  --new        descarta a partida salva e abre uma sala vazia',
  ),
  unknownOptions: (options) => lines(`Não conheço: ${options.join(' ')}`, ''),
  buildingScreens: 'Construindo as telas...',
  shuttingDown: 'Encerrando.',
  serverReady: (address) => `Servidor pronto em ${address}`,
  matchResumed: (round) => `Partida recuperada na rodada ${round}. Para começar do zero, use --new.`,
  portInUse: (port, alternative) =>
    lines(
      `A porta ${port} já está ocupada. O War pode já estar aberto em outra janela.`,
      `Para usar outra porta: PORT=${alternative} npm run play`,
    ),
  openToNetwork: (address, game) =>
    lines(
      '',
      'War no ar para quem está no mesmo Wi-Fi.',
      '',
      `  Tabuleiro  ${game.address}/board`,
      `  Jogadores  ${address ?? `http://IP-DESTE-COMPUTADOR:${game.port}`}`,
      '',
      addressHelp(address, game.port),
      'Para chamar quem está longe, acrescente --tailscale ao comando.',
      'Deixe esta janela aberta durante a partida. Ctrl+C encerra o jogo.',
      '',
    ),
  openToInternet: (address, game) =>
    lines(
      '',
      'War no ar para todo mundo.',
      '',
      `  Tabuleiro  ${address}/board`,
      `             neste computador: ${game.address}/board`,
      `  Jogadores  ${address}`,
      '',
      'Na primeira vez, o endereço pode levar alguns minutos para abrir fora da sua rede.',
      'Deixe esta janela aberta durante a partida. Ctrl+C encerra o jogo.',
      '',
    ),
  tunnelConnecting: 'Conectando ao Tailscale...',
  tunnelObstacle: (obstacle) => lines('', OBSTACLES[obstacle], ''),
  tunnelLogin: (link) =>
    lines(
      '',
      'Falta ligar o jogo à sua conta do Tailscale.',
      `Abra este link e entre na sua conta: ${link}`,
      'O jogo continua sozinho assim que você entrar.',
      '',
    ),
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
