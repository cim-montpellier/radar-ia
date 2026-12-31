import test from 'node:test';
import assert from 'node:assert/strict';
import { canonicalizeUrl, dedupeProjects, slugify } from './dedupe.mjs';

test('canonicalizeUrl strips tracking query params, www, hash, and trailing slash', () => {
  assert.equal(
    canonicalizeUrl('https://www.github.com/ggml-org/llama.cpp/?utm_source=hn#readme'),
    'https://github.com/ggml-org/llama.cpp'
  );
});

test('dedupeProjects merges duplicate canonical URLs and fuzzy titles', () => {
  const input = [
    {
      title: 'Open WebUI Local Studio',
      url: 'https://github.com/open-webui/open-webui/',
      stars: 1000,
    },
    {
      title: 'Open WebUI Local Studio',
      url: 'https://www.github.com/open-webui/open-webui?utm_medium=feed',
      stars: 1500,
    },
    {
      title: 'Open WebUI Local Studio App',
      url: 'https://example.org/open-webui',
      repoUrl: 'https://github.com/open-webui/open-webui',
      stars: 10,
    },
    {
      title: 'Whisper Local Transcription Engine',
      url: 'https://github.com/ggml-org/whisper.cpp',
      stars: 4000,
    },
  ];

  const deduped = dedupeProjects(input);
  assert.equal(deduped.length, 2);
  assert.equal(deduped[0].stars, 1500);
  assert.equal(slugify('Éditeur IA Moderne!'), 'editeur-ia-moderne');
});
