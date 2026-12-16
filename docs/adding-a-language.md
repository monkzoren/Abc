# How to add a language

A language is one file in `js/lang/`. Do these steps.

## 1. Copy a pack

Copy `js/lang/en.js` to a new file, for example `js/lang/sv.js` for Swedish.

## 2. Change the fields

| Field | Description |
|-------|-------------|
| `code` | A short code for the language, for example `sv`. |
| `name` | The name of the language in that language, for example `Svenska`. |
| `speechLangs` | The speech voices to try, in sequence, for example `['sv-SE', 'sv']`. |
| `alphabet` | All letters, in the correct sequence. Use upper case. |
| `letterNames` | How to say each letter. The speech voice reads this text. |
| `words` | A list of `{ word, art }`. `art` is a picture id from `js/art.js`. The first word for a letter is the example word for that letter. |
| `say` | Texts that the mascot says. Some are functions that get a letter or a word. |
| `ui` | Texts on the screen. |
| `audio` | Optional. Recorded audio files. See step 5. |

Write the words in lower case. The game makes them upper case with the rules of the language.

## 3. Add missing letter shapes

All letters in `alphabet` must have a stroke template in `js/letters/strokes.js`.
For example, Swedish needs `Ä` and `Ö`, and German needs `Ä`, `Ö` and `Ü`.

A template is a list of strokes. Each stroke is a list of `[x, y]` points in a box
from 0 to 1. Y goes down. Use the helpers `line()`, `arc()` and `path()`.
Write each stroke in the direction and the sequence that children learn at school,
because the tracing guide shows them.

## 4. Register the pack

Open `js/i18n.js` and add the pack to `LANGS`:

```js
import sv from './lang/sv.js';
export const LANGS = { no, en, sv };
```

## 5. Optional: recorded audio

Speech voices are not the same on all devices. Recorded audio gives a better result.
Add an `audio` map to the pack. The game plays a file if a key is in the map.

```js
audio: {
  'letter:A': 'audio/sv/letter-a.mp3',
  'word:apa': 'audio/sv/word-apa.mp3',
  'find:A':   'audio/sv/find-a.mp3',
}
```

The keys are:

| Key | When the game uses it |
|-----|-----------------------|
| `letter:<L>` | Says the name of a letter. |
| `word:<word>` | Says a word. |
| `as:<L>:<word>` | "A, as in apple". |
| `find:<L>` | Balloon hunt prompt. |
| `trace:<L>` | Tracing prompt. |
| `draw:<L>` | Drawing prompt. |
| `first:<word>` | First-letter prompt. |
| `spell:<word>` | Build-the-word prompt. |

## 6. Test

Run `npm test`. The tests check all packs. They find missing fields,
letters with no stroke template, words with letters that are not in the
alphabet, and unknown picture ids.
