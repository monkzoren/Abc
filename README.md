# Bokstavlek – a letter and word game for children

Bokstavlek is a playful web game. It helps children learn the alphabet and their first words.
The first language is Norwegian (bokmål), with Æ, Ø and Å. English is the second language.
It is easy to add more languages.

The game works on tablets, phones and computers. Touch screens give the best result.

## Games

| Game | What the child does | Skill |
|------|---------------------|-------|
| **Bokstavene** (The letters) | Taps a letter to hear it and see a word that starts with it. | Explore |
| **Ballongjakt** (Balloon hunt) | Hears a letter and pops the balloon with that letter. | Recognize |
| **Spor bokstaven** (Trace the letter) | Follows a guide with a finger. Numbers and arrows show the stroke order. | Trace |
| **Tegn selv** (Draw it yourself) | Draws a letter with no guide. The game recognizes the shape. | Write |
| **Første bokstav** (First letter) | Sees a picture, hears the word, and finds the first letter. | Sounds and words |
| **Bygg ordet** (Build the word) | Taps letters in the correct sequence to spell a word. | Spell |

The game picks letters that the child needs to practise more (adaptive practice).
Each letter can get three stars: one for recognition, one for tracing and one for free drawing.

## Shape recognition

The game has two checks. Both are in `js/recognizer.js` and have no dependencies.

- **Tracing check** (`scoreTrace`): measures how much of the guide the ink covers
  and how much of the ink stays near the guide.
- **Free-drawing recognizer** (`PointCloudRecognizer`): the "$P point-cloud recognizer"
  (Vatavu, Anthony and Wobbrock, 2012). It does not use stroke order or direction,
  so it accepts the different ways that children write.

The letter shapes are stroke templates in `js/letters/strokes.js`.
The same templates draw all letters in the game, the tracing guides and the recognizer templates.

## Sound

- **Speech**: the game uses the speech voices of the device (Web Speech API).
  Most iPads, Android tablets and Macs have a Norwegian voice.
  If the device has no voice for the language, the game shows the text only.
  The parent page tells you about this problem.
- **Recorded audio** (optional): a language pack can give audio files.
  See [docs/adding-a-language.md](docs/adding-a-language.md).
- **Sound effects**: the game makes them with the Web Audio API. No sound files are necessary.

## Page for parents

Tap **For voksne** on the home screen. Answer the addition question to open the page.
The page shows:

- play time, sessions, days with play and the percentage of correct answers
- play time for the last 7 days
- the stars and the accuracy for each letter
- letters to practise more, and letters that the child often mixes up
- the results for each game
- buttons to download the data (JSON) and to delete the progress

All data stays on the device (`localStorage`). The game sends no data to a server.

## Run the game

The game is static files with no build step. Use a local web server, because
browsers do not load JavaScript modules from `file://`.

```sh
npm start          # Starts a server on http://localhost:8080
# or
python3 -m http.server 8080
```

To put the game on the internet, copy all files to a static host (for example GitHub Pages).

## Tests

You need Node.js 20 or later.

```sh
npm test
```

The tests check the recognizer (also with "wobbly" child-like letters), the language packs and the progress data.

## Add a language

See [docs/adding-a-language.md](docs/adding-a-language.md).

## Files

```
index.html             Start page
css/style.css          All styles
js/main.js             Home screen and screen router
js/i18n.js             Language system
js/lang/no.js          Norwegian language pack
js/lang/en.js          English language pack
js/letters/strokes.js  Letter stroke templates
js/recognizer.js       Shape recognition
js/pad.js              Drawing pad (touch, pen and mouse)
js/audio.js            Speech and sound effects
js/progress.js         Progress data and statistics
js/art.js              Picture art (SVG)
js/ui.js               Shared interface parts (mascot, confetti, buttons)
js/games/*.js          One file for each game and for the parent page
tests/*.test.js        Tests
```
