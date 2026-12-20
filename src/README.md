# Wendell & Gus: source files

The show is one web page, `../index.html`. It is built by joining these files together, in the order listed in `build.sh`:

    sh src/build.sh

`p1.html` is the page itself (HTML, styles, settings panel). The rest is the show's code, a part per file:

- `p2.js`–`p6.js`: the engine (rooms, puppets, speech, stories, episodes, the director's camera)
- `kitchenx.js`, `bath.js`, `lair*.js`, `sky.js`: rooms and places
- `art*.js`, `refbooks.js`: the Art Corner, the Magic Frame talk, and the books with pages
- `records.js`, `xmas.js`, `holst.js`: the record shelf and the music on it
- `sing.js`, `autotune.js`, `kokoro.js`: the voices and singing
- `storyart.js`, `storybooks.js`, `storyread.js`: Reading Time
- `dance.js`, `stage.js`: dancing and the staging tools
- `tree.js`: the Christmas tree (putting it up in December, packing it away after January 6) and Gus's present on Christmas morning
- `vcr.js`: recording the show to video files (the ⏺ button, and Settings > Save videos)
- the rest: one feature each, named for what it is

After changing any of these, run the build and commit both the source file and `index.html`.
