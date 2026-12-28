import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { linkPreview } from '#presentation/sharing/link-preview.ts';
import { linkTagsIn } from '../support/link-tags.ts';

const ADDRESS = 'https://pc.example.ts.net';
const PUBLIC_DIRECTORY = new URL('../../src/presentation/web/public/', import.meta.url);
const START_OF_FRAME = Buffer.from([0xff, 0xc0]);

test('the link says what it opens and shows a picture, by the address it was shared with', () => {
  const tags = linkTagsIn(linkPreview('/', ADDRESS));
  assert.equal(tags['og:title'], 'War');
  assert.equal(tags['og:description'], 'Join the room and play from your phone.');
  assert.equal(tags['og:url'], `${ADDRESS}/`);
  assert.equal(tags['og:image'], `${ADDRESS}/link-preview.jpg`);
  assert.equal(tags['twitter:card'], 'summary_large_image');
});

test('the link of the board does not invite anyone to play on it', () => {
  const tags = linkTagsIn(linkPreview('/board', ADDRESS));
  assert.equal(tags['og:url'], `${ADDRESS}/board`);
  assert.equal(tags['og:description'], 'The board of the match, to open on the TV.');
});

test('without an address to trust, the link has words and no picture', () => {
  for (const origin of [null, 'pc.example.ts.net']) {
    const tags = linkTagsIn(linkPreview('/', origin));
    assert.equal(tags['og:title'], 'War');
    assert.equal(tags['og:image'], undefined);
    assert.equal(tags['og:url'], undefined);
  }
});

test('nothing in the address escapes from its tag', () => {
  assert.ok(!linkPreview('/', 'https://a"><script>alert(1)</script>').includes('<script>'));
});

test('the picture exists, in the size the link promises', () => {
  const tags = linkTagsIn(linkPreview('/', ADDRESS));
  const picture = readFileSync(new URL(`.${new URL(tags['og:image']).pathname}`, PUBLIC_DIRECTORY));
  const frame = picture.indexOf(START_OF_FRAME);
  assert.equal(String(picture.readUInt16BE(frame + 7)), tags['og:image:width']);
  assert.equal(String(picture.readUInt16BE(frame + 5)), tags['og:image:height']);
});
