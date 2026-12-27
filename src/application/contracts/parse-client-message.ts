import type { Order, OrderOf, OrderType } from '#domain/match/orders/order.ts';
import type { ClientMessage, ClientMessageOf, ClientMessageType, ClientRole } from './client-message.ts';
import { MalformedMessageError, MessageFields } from './message-fields.ts';

type OrderParsers = { readonly [Type in OrderType]: (fields: MessageFields) => OrderOf<Type> };
type MessageParsers = { readonly [Type in ClientMessageType]: (fields: MessageFields) => ClientMessageOf<Type> };

const ORDER_PARSERS: OrderParsers = {
  tradeCards: (fields) => ({ type: 'tradeCards', cards: fields.cards('cards') }),
  placeArmies: (fields) => ({
    type: 'placeArmies',
    territory: fields.territory('territory'),
    armies: fields.number('armies'),
  }),
  withdrawArmies: (fields) => ({
    type: 'withdrawArmies',
    territory: fields.territory('territory'),
    armies: fields.number('armies'),
  }),
  finishReinforcement: () => ({ type: 'finishReinforcement' }),
  attack: (fields) => ({
    type: 'attack',
    from: fields.territory('from'),
    to: fields.territory('to'),
    dice: fields.number('dice'),
  }),
  occupy: (fields) => ({ type: 'occupy', armies: fields.number('armies') }),
  finishAttack: () => ({ type: 'finishAttack' }),
  moveArmies: (fields) => ({
    type: 'moveArmies',
    from: fields.territory('from'),
    to: fields.territory('to'),
    armies: fields.number('armies'),
  }),
  undoMovement: () => ({ type: 'undoMovement' }),
  endTurn: () => ({ type: 'endTurn' }),
};

function parseRole(role: string): ClientRole {
  if (role === 'board' || role === 'player') return role;
  throw new MalformedMessageError(`Unknown role "${role}"`);
}

const MESSAGE_PARSERS: MessageParsers = {
  hello: (fields) => ({
    type: 'hello',
    role: parseRole(fields.text('role')),
    token: fields.optionalText('token'),
  }),
  ping: (fields) => ({ type: 'ping', sentAt: fields.number('sentAt') }),
  join: (fields) => ({ type: 'join', name: fields.text('name'), color: fields.optionalColor('color') }),
  changeColor: (fields) => ({ type: 'changeColor', color: fields.color('color') }),
  leave: () => ({ type: 'leave' }),
  reclaimSeat: (fields) => ({ type: 'reclaimSeat', player: fields.text('player') }),
  addComputer: () => ({ type: 'addComputer' }),
  removeComputer: () => ({ type: 'removeComputer' }),
  changeLevel: (fields) => ({ type: 'changeLevel', level: fields.level('level') }),
  start: () => ({ type: 'start' }),
  order: (fields) => ({ type: 'order', number: fields.number('number'), order: parseOrder(fields.nested('order')) }),
};

function parseWith<Parsed>(
  parsers: Readonly<Record<string, (fields: MessageFields) => Parsed>>,
  fields: MessageFields,
): Parsed {
  const type = fields.text('type');
  if (!Object.hasOwn(parsers, type)) throw new MalformedMessageError(`Unknown type "${type}"`);
  return parsers[type](fields);
}

const parseOrder = (fields: MessageFields): Order => parseWith<Order>(ORDER_PARSERS, fields);

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    throw new MalformedMessageError('Unreadable JSON');
  }
}

export const parseClientMessage = (text: string): ClientMessage =>
  parseWith<ClientMessage>(MESSAGE_PARSERS, new MessageFields(parseJson(text)));
