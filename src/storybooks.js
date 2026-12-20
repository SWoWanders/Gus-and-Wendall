
// ============================================================================
// WENDELL'S STORYBOOKS: three real picture books on the living-room shelf. The tales are old ones (public domain):
// fables from Aesop, retold; poems by Robert Louis Stevenson (1885) and Jane Taylor (1806), word for
// word; and two old folk tales, retold. Each page is a picture and the words Wendell reads aloud. Gus's remarks are
// written for each picture, so what he says always matches what is on the page.
//   pic: a function that paints the 460 x 300 picture.  t: the words on the page.  moral: a fable's lesson, in italics.
//   gus: [page, [one remark], [another remark], ...] where a remark is ['Gus line', 'Wendell reply'?, 'Gus again'?]
// ============================================================================
const SB_BOOKS = [
  { id: 'aesop', title: "Aesop's Fables", sub: 'Old fables, retold for little folk', cloth: '#2F5D3A', clothDark: '#22452B', gold: '#D9B45A',
    cover: c => { sbSky(c, 'warm'); sbGround(c, '#9DBB66', 236); sbAt(c, 230, 262, 1.5, false, () => SBC.lion(c, 'sleep')); sbAt(c, 150, 262, 1.6, false, () => SBC.mouse(c, 'beg')); },
    spine: 'AESOP\'S FABLES',
    stories: [
      { id: 'lion', title: 'The Lion and the Mouse', credit: 'A fable of Aesop',
        pages: [
          { pic: c => { sbSky(c, 'warm'); sbAt(c, 60, 238, .7, false, () => SBC.tree(c)); sbGround(c, '#A9BE6A', 236); sbAt(c, 220, 268, 1.6, false, () => SBC.lion(c, 'sleep')); sbAt(c, 302, 206, 1.3, false, () => SBC.mouse(c)); sbZ(c, 330, 150, .9); },
            t: 'A great Lion lay asleep in the warm sun. A little Mouse came scampering by, and, not looking where she was going, she ran right across the Lion\'s nose.' },
          { pic: c => { sbSky(c, 'warm'); sbGround(c, '#A9BE6A', 236); sbAt(c, 274, 262, 1.5, false, () => SBC.mouse(c, 'beg')); sbAt(c, 170, 262, 1.75, false, () => SBC.lion(c, 'roar')); },
            t: 'Up woke the Lion with a roar, and he caught her under his enormous paw. "Oh, please let me go!" squeaked the Mouse. "One day, I might help you." The Lion laughed. "You? Help ME?" But he lifted his paw, and let her go.' },
          { pic: c => { sbSky(c, 'day'); sbAt(c, 70, 238, .8, false, () => SBC.tree(c, 1, '#4E7A3A')); sbAt(c, 400, 238, .7, false, () => SBC.tree(c, 1, '#4E7A3A')); sbGround(c, '#8DAE5E', 236); sbAt(c, 230, 262, 1.6, false, () => { SBC.lion(c, 'net'); SBC.net(c, 220, 140); }); },
            t: 'Not long after, the Lion was caught in a hunter\'s net. He pulled, and he tugged, and he roared, but the ropes only held him tighter.' },
          { pic: c => { sbSky(c, 'day'); sbGround(c, '#8DAE5E', 236); sbAt(c, 200, 262, 1.6, false, () => SBC.lion(c, 'smile')); sbAt(c, 120, 262, 1.1, false, () => SBC.net(c, 120, 40)); sbAt(c, 104, 252, 1.4, false, () => SBC.mouse(c, 'chew')); },
            t: 'The little Mouse heard him, and came running. She gnawed and she gnawed at the ropes until, snap, the Lion was free. "You laughed at me," said the Mouse, "but you see, even a little friend can be a great help."',
            moral: 'Little friends may prove great friends.' }],
        gus: [[0, ['That lion has the fluffiest hair I have ever seen.', "It's called a mane, Gus."], ['If a mouse ran across MY nose, I would sneeze her right into next week.'], ['Look at his big sleepy face. He is SO comfy.']],
          [1, ['I would let her go too. She asked so politely.', 'Manners matter, even to lions.'], ['Look at her little paws! She is saying please with her whole body.']],
          [2, ['Oh no. Oh no no no. Who puts a net there?', 'A hunter, Gus. Keep listening.'], ['He looks like a lion in a hammock.', 'A very unhappy lion in a hammock.']],
          [3, ['Go, mouse, go! Chomp, chomp, chomp!'], ['See? Small friends are the best friends. Like me.', 'Like you, Gus.'], ['Look, the lion is smiling now.']]],
        end: [['Gus', 'Can mice really chew through rope?'], ['Wendell', 'Mice can chew through almost anything. That is why we keep the crackers in a tin.']] },
      { id: 'hare', title: 'The Hare and the Tortoise', credit: 'A fable of Aesop',
        pages: [
          { pic: c => { sbSky(c, 'day'); sbCloud(c, 340, 60); sbHills(c); sbGround(c, '#94B861', 240); sbAt(c, 160, 262, 1.6, false, () => SBC.hare(c, 'stand')); sbAt(c, 300, 262, 1.6, true, () => SBC.tortoise(c)); },
            t: 'A Hare was always boasting about how fast he could run. One day, he laughed at the Tortoise. "You are so slow! Do you ever get anywhere at all?" "Let us have a race," said the Tortoise calmly, "and we shall see."' },
          { pic: c => { sbSky(c, 'day'); sbCloud(c, 120, 50, .8); sbHills(c); sbRoad(c, 248); sbAt(c, 340, 250, 1.3, false, () => SBC.hare(c, 'run')); sbAt(c, 90, 270, 1.3, false, () => SBC.tortoise(c)); },
            t: 'Off went the Hare, as quick as a whistle, and soon he was far down the road. The Tortoise did not hurry. Plod, plod, plod, he went, one steady step after another.' },
          { pic: c => { sbSky(c, 'day'); sbHills(c); sbRoad(c, 250); sbAt(c, 130, 236, .9, false, () => SBC.tree(c)); sbAt(c, 140, 246, 1.3, false, () => SBC.hare(c, 'sleep')); sbZ(c, 170, 190, .8); sbAt(c, 330, 274, 1.3, false, () => SBC.tortoise(c)); },
            t: 'The Hare looked back. The Tortoise was so far behind! "I have time for a little nap," he yawned, and he lay down in the shade. And plod, plod, plod, the Tortoise went right past him.' },
          { pic: c => { sbSky(c, 'day'); sbHills(c); sbGround(c, '#94B861', 244);
              sbLine(c, [[300, 270], [300, 170]], 4, '#7A5230', false); sbLine(c, [[420, 270], [420, 170]], 4, '#7A5230', false); sbShape(c, sbP([[300, 172], [420, 172], [420, 196], [300, 196]]), '#F4EAD0', { lw: 1.6 }); c.save(); c.fillStyle = '#B4443A'; c.font = '700 15px Georgia'; c.textAlign = 'center'; c.fillText('FINISH', 360, 190); c.restore();
              sbAt(c, 350, 276, 1.4, false, () => SBC.tortoise(c, 'win')); sbAt(c, 110, 262, 1.2, false, () => SBC.hare(c, 'late')); },
            t: 'When the Hare woke up, he ran as fast as he could go. But it was too late. The Tortoise had already crossed the finish line.', moral: 'Slow and steady wins the race.' }],
        gus: [[0, ['That hare is a big show-off.', 'He certainly is.'], ['The tortoise has his house on his back. He can nap anywhere!']],
          [1, ['Plod, plod, plod. Wendell, that is how you walk to the kitchen.', 'I walk at a sensible pace, thank you.'], ['The hare is going so fast his ears are flying backwards!']],
          [2, ['He is napping in the middle of a RACE?', 'Some people never learn.'], ['Wake up, Mister Hare! ...He can\'t hear me, can he?', 'He is in a book, Gus.']],
          [3, ['Yay, tortoise! Slow and steady!'], ['Look at the hare. He is all sweaty. Too late, mister.']]],
        end: [['Gus', 'Wendell, are you a hare or a tortoise?'], ['Wendell', 'A tortoise, I think. Sensible, and steady.'], ['Gus', "Then I'm a hare. But I won't nap. Probably."]] },
      { id: 'crow', title: 'The Crow and the Pitcher', credit: 'A fable of Aesop',
        pages: [
          { pic: c => { sbSky(c, 'warm'); sbAt(c, 360, 70, .7, false, () => SBC.sun(c)); sbGround(c, '#D8C08E', 238); sbAt(c, 220, 268, 1.7, false, () => SBC.pitcher(c)); sbAt(c, 222, 132, 1.5, false, () => SBC.crow(c, 'peek')); sbAt(c, 330, 266, 1.4, false, () => SBC.pebbles(c, 7)); },
            t: 'It had not rained for a long, long time, and a Crow was very thirsty. At last she found a pitcher with a little water at the bottom. But her beak could not reach it.' },
          { pic: c => { sbSky(c, 'warm'); sbGround(c, '#D8C08E', 238); sbAt(c, 180, 268, 1.7, false, () => SBC.pitcher(c)); sbAt(c, 290, 262, 1.6, true, () => SBC.crow(c, 'drop')); sbAt(c, 330, 268, 1.4, false, () => SBC.pebbles(c, 4, 7)); for (const [x, y] of [[176, 118], [190, 108], [166, 112]]) sbShape(c, sbE(x, y, 3, 5), '#9FD0F0', { lw: 1 }); },
            t: 'The Crow thought, and she thought. Then she picked up a pebble, and dropped it in. Plink! Then another, and another. Little by little, the water rose, until at last she could drink.', moral: 'Little by little does the trick.' }],
        gus: [[0, ['Why doesn\'t she just tip it over?', 'Then all the water would spill out onto the ground.'], ['Poor crow. I would share my juice with her.']],
          [1, ['Ohh! Clever crow! The pebbles push the water up!', 'Exactly. Very clever.'], ['Plink, plink, plink! Can we try that in the bath?', 'Absolutely not.']]],
        end: [['Gus', 'I am going to remember that. In case I am ever a thirsty crow.']] },
      { id: 'wind', title: 'The North Wind and the Sun', credit: 'A fable of Aesop',
        pages: [
          { pic: c => { sbSky(c, 'day'); sbAt(c, 110, 80, 1.1, false, () => SBC.wind(c, 'talk')); sbAt(c, 350, 76, 1, false, () => SBC.sun(c)); sbHills(c); sbRoad(c, 252); sbAt(c, 230, 266, .8, false, () => SBC.traveller(c)); },
            t: 'The North Wind and the Sun were arguing about which of them was the stronger. Just then, a traveller came walking down the road, wrapped in a warm cloak. "Whoever can make him take off his cloak," said the Sun, "is the stronger."' },
          { pic: c => { sbSky(c, 'winter'); sbAt(c, 100, 90, 1.3, false, () => SBC.wind(c, 'blow')); sbHills(c, '#A9BE8A', '#93AA74'); sbRoad(c, 252); sbAt(c, 330, 268, 1.25, false, () => SBC.traveller(c, 'wrapped')); },
            t: 'The North Wind went first. He blew, and he blew, and he BLEW. But the harder he blew, the more tightly the traveller wrapped his cloak around him.' },
          { pic: c => { sbSky(c, 'warm'); sbAt(c, 360, 70, 1, false, () => SBC.sun(c, 'shine')); sbHills(c); sbGround(c, '#94B861', 244); sbAt(c, 120, 250, 1, false, () => SBC.tree(c)); sbAt(c, 150, 270, 1.3, false, () => SBC.traveller(c, 'sit')); },
            t: 'Then it was the Sun\'s turn. He came out and shone, warm and kind. Soon the traveller grew so warm that he took off his cloak, and sat down to rest in the shade.', moral: 'Gentleness often wins where force cannot.' }],
        gus: [[0, ['The wind has puffy cheeks. Like me when I am grumpy.', 'You are never grumpy, Gus.', 'I am a LITTLE grumpy before breakfast.'], ['The sun looks so friendly. I like his rosy cheeks.']],
          [1, ['Whoosh! Hold on to your hat, mister!'], ['That looks like Ottawa in January.', 'Very like Ottawa in January.']],
          [2, ['The sun wins! Being nice wins!'], ['Now he can have a little picnic. I hope he brought jam.']]],
        end: [['Gus', 'So kindness works better than pushing and shoving. I will remember that.'], ['Wendell', 'That is the whole lesson, Gus.']] },
      { id: 'ant', title: 'The Ant and the Grasshopper', credit: 'A fable of Aesop, kindly retold',
        pages: [
          { pic: c => { sbSky(c, 'warm'); sbAt(c, 380, 60, .7, false, () => SBC.sun(c)); sbGround(c, '#9DBB66', 232); sbAt(c, 150, 268, 1.5, false, () => SBC.grasshopper(c)); sbAt(c, 330, 268, 1.6, false, () => SBC.ant(c, 'carry')); sbAt(c, 300, 278, .9, false, () => SBC.wheat(c, 4, 40)); },
            t: 'All summer long, the Grasshopper sang and fiddled in the sunny fields, while the Ant worked hard, carrying grain to her nest. "Why work so hard?" laughed the Grasshopper. "Come and play!" "I am getting ready for winter," said the Ant.' },
          { pic: c => { sbSky(c, 'winter'); sbGround(c, '#F2F4F6', 226); sbAt(c, 300, 258, 1.4, false, () => SBC.anthill(c)); sbAt(c, 170, 270, 1.4, false, () => SBC.grasshopper(c, 'cold')); SBC.snow(c); },
            t: 'Then winter came, and snow covered the fields. The Grasshopper was cold, and very hungry, and he knocked at the Ant\'s little door.' },
          { pic: c => { sbRoom(c, '#E9D2A8', '#9B6B3E'); sbAt(c, 360, 230, 1.2, false, () => SBC.fire(c)); sbAt(c, 150, 260, 1.5, false, () => SBC.grasshopper(c)); sbAt(c, 270, 262, 1.6, true, () => SBC.ant(c, 'bowl')); },
            t: 'The Ant gave him a bowl of grain and a warm place by the fire. "Thank you," said the Grasshopper. "Next summer, I will help you work, and you can help me play." And they were friends ever after.', moral: 'Work first, then play, and share what you have.' }],
        gus: [[0, ['I like the grasshopper. He has a fiddle!', 'He does play beautifully.'], ['Ants can carry things way bigger than they are. That is SO strong.']],
          [1, ['Brrr. I am cold just looking at him.'], ['Let him in! Let him in!']],
          [2, ['Yay! She shared!', 'In the very oldest version, she didn\'t. I like this one better.'], ['Work first, then play. That is like tidying up before ukuleles.', 'Precisely like that.']]],
        end: [['Gus', 'Now they can play AND work. Like us.']] }
    ] },
  { id: 'rhymes', title: 'Rhymes & Verses', sub: 'Old poems for little listeners', cloth: '#2B4C7E', clothDark: '#1E385E', gold: '#E2C46A',
    cover: c => { sbSky(c, 'night'); sbStars(c, 30, 4); sbAt(c, 350, 80, 1, false, () => SBC.moon(c, 'face', 36)); sbStar(c, 120, 70, 16); sbHills(c, '#3E5A4A', '#2E4A3E', 228); sbAt(c, 230, 262, .85, false, () => SBC.house(c)); sbAt(c, 110, 274, 1.1, false, () => SBC.cat(c, 'sit', '#E09A4B')); },
    spine: 'RHYMES & VERSES',
    stories: [
      { id: 'shadow', title: 'My Shadow', credit: 'by Robert Louis Stevenson, 1885', poem: true,
        pages: [
          { pic: c => { sbRoom(c, '#E6D3AE', '#A07048'); sbAt(c, 300, 230, 1.3, false, () => SBC.bed(c)); sbAt(c, 70, 194, 1.1, false, () => SBC.candle(c)); sbAt(c, 230, 186, 2.1, false, () => SBC.child(c, 'stand', { shadow: '#5A4A6A' })); sbAt(c, 160, 236, 1.6, false, () => SBC.child(c, 'jump')); sbShape(c, sbP([[30, 196], [110, 196], [110, 230], [30, 230]]), '#9B6B3E', { lw: 1.4 }); },
            t: 'I have a little shadow that goes in and out with me,\nAnd what can be the use of him is more than I can see.\nHe is very, very like me from the heels up to the head;\nAnd I see him jump before me, when I jump into my bed.' },
          { pic: c => { sbSky(c, 'dusk'); sbGround(c, '#94B861', 236); sbAt(c, 140, 254, 3.2, false, () => SBC.child(c, 'stand', { shadow: '#4A3A5A' })); sbAt(c, 330, 254, .55, false, () => SBC.child(c, 'stand', { shadow: '#4A3A5A' })); sbAt(c, 240, 256, 1.5, false, () => SBC.child(c, 'stand')); },
            t: 'The funniest thing about him is the way he likes to grow,\nNot at all like proper children, which is always very slow;\nFor he sometimes shoots up taller like an india-rubber ball,\nAnd he sometimes gets so little that there\'s none of him at all.' },
          { pic: c => { sbSky(c, 'day'); sbGround(c, '#94B861', 236); sbAt(c, 180, 258, 1.6, false, () => SBC.child(c, 'play')); sbAt(c, 290, 262, 1.6, false, () => SBC.child(c, 'play', { shadow: '#4A3A5A' })); sbShape(c, sbC(232, 150, 10), '#C2352E', { lw: 1.6 }); },
            t: 'He hasn\'t got a notion of how children ought to play,\nAnd can only make a fool of me in every sort of way.\nHe stays so close beside me, he\'s a coward you can see;\nI\'d think shame to stick to nursie as that shadow sticks to me!' },
          { pic: c => { sbSky(c, 'dusk'); sbAt(c, 380, 230, 1, false, () => SBC.sun(c, 'shine')); sbGround(c, '#94B861', 226); sbAt(c, 160, 270, 1.4, false, () => SBC.buttercups(c, 9)); sbAt(c, 300, 262, 1.4, false, () => SBC.child(c, 'stand')); },
            t: 'One morning, very early, before the sun was up,\nI rose and found the shining dew on every buttercup;\nBut my lazy little shadow, like an arrant sleepy-head,\nHad stayed at home behind me and was fast asleep in bed.' }],
        gus: [[0, ['I have a shadow too! He is very short.', 'He matches you nicely.'], ['Is the shadow scary?', 'Not at all. He just copies everything you do.']],
          [1, ['India-rubber ball! Boing!'], ['Look, one shadow is a giant and one is teeny tiny!']],
          [2, ['He is a copycat shadow.'], ['Gus is a copycat too. Gus is a copycat too.', 'Very funny.']],
          [3, ['The shadow is still in bed! What a sleepyhead!', 'Shadows can\'t come out until the sun does.']]],
        end: [['Wendell', 'Robert Louis Stevenson wrote that more than a hundred years ago, about being a child.'], ['Gus', 'He must have had a really good shadow.']] },
      { id: 'moon', title: 'The Moon', credit: 'by Robert Louis Stevenson, 1885', poem: true,
        pages: [
          { pic: c => { sbSky(c, 'night'); sbStars(c, 20, 6); sbAt(c, 330, 90, 1, false, () => SBC.moon(c, 'face', 40)); sbAt(c, 90, 240, .9, false, () => SBC.tree(c, 1, '#3E5E4A')); sbAt(c, 70, 136, 1, false, () => SBC.bird(c)); sbAt(c, 180, 250, 1, false, () => SBC.wall(c, 280, 64)); sbGround(c, '#4E6E4A', 248); },
            t: 'The moon has a face like the clock in the hall;\nShe shines on thieves on the garden wall,\nOn streets and fields and harbour quays,\nAnd birdies asleep in the forks of the trees.' },
          { pic: c => { sbSky(c, 'night'); sbStars(c, 16, 12); sbAt(c, 230, 70, 1, false, () => SBC.moon(c, 'face', 30)); sbAt(c, 360, 130, 1.3, false, () => SBC.bat(c)); sbAt(c, 360, 236, .8, false, () => SBC.house(c)); sbGround(c, '#4E6E4A', 236); sbAt(c, 300, 266, 1.2, false, () => SBC.dog(c, 'howl')); sbAt(c, 110, 262, 1.2, false, () => SBC.cat(c, 'sit', '#E09A4B')); sbAt(c, 190, 266, 1.4, false, () => SBC.mouse(c)); },
            t: 'The squalling cat and the squeaking mouse,\nThe howling dog by the door of the house,\nThe bat that lies in bed at noon,\nAll love to be out by the light of the moon.' },
          { pic: c => { sbRoom(c, '#D9CBB0', '#8C6440'); sbAt(c, 330, 110, 1, false, () => sbWindow(c, 0, 0, 110, 90)); sbAt(c, 190, 238, 1.4, false, () => SBC.bed(c, { child: true })); sbAt(c, 60, 236, 1, false, () => { SBC.tulip(c); sbAt(c, 16, 0, .9, false, () => SBC.tulip(c)); }); },
            t: 'But all of the things that belong to the day\nCuddle to sleep to be out of her way;\nAnd flowers and children close their eyes\nTill up in the morning the sun shall arise.' }],
        gus: [[0, ['The moon has a face like a clock? I think it looks more like a pancake.', 'A very round, silver pancake.'], ['Thieves on the garden wall! Wendell, lock the door!', 'It is only a poem, Gus.']],
          [1, ['A squalling cat, a squeaking mouse AND a howling dog. That is a noisy night.'], ['A bat that lies in bed at noon. Like you on a Sunday.', 'I have never slept until noon in my life.']],
          [2, ['Cuddle to sleep. I like that bit.'], ['The flowers are closed up too. Goodnight, flowers.']]],
        end: [['Gus', 'The moon is out tonight. I am going to check if she has a face.'], ['Wendell', 'Let me know what you find.']] },
      { id: 'star', title: 'The Star', credit: 'by Jane Taylor, 1806', poem: true,
        pages: [
          { pic: c => { sbSky(c, 'night'); sbStars(c, 24, 21); sbHills(c, '#3E5A4A', '#2E4A3E', 230); sbStar(c, 230, 110, 46); sbEye(c, 220, 108, 3, false); sbEye(c, 240, 108, 3, false); sbLine(c, [[222, 122], [230, 127], [238, 122]], 1.8); },
            t: 'Twinkle, twinkle, little star,\nHow I wonder what you are!\nUp above the world so high,\nLike a diamond in the sky.\n\nWhen the blazing sun is gone,\nWhen he nothing shines upon,\nThen you show your little light,\nTwinkle, twinkle, all the night.' },
          { pic: c => { sbSky(c, 'night'); sbStars(c, 18, 31); sbStar(c, 360, 64, 18); sbHills(c, '#3E5A4A', '#2E4A3E', 226); sbRoad(c, 256); sbAt(c, 180, 268, 1.1, false, () => { SBC.traveller(c); SBC.candle && sbAt(c, 30, -40, .5, false, () => SBC.candle(c)); }); },
            t: 'Then the traveller in the dark\nThanks you for your tiny spark;\nHe could not see which way to go,\nIf you did not twinkle so.\n\nIn the dark blue sky you keep,\nAnd often through my curtains peep,\nFor you never shut your eye,\nTill the sun is in the sky.' },
          { pic: c => { sbRoom(c, '#D9CBB0', '#8C6440'); sbWindow(c, 160, 40, 140, 120); sbStar(c, 230, 84, 16); sbAt(c, 230, 262, 1.5, false, () => SBC.child(c, 'stand')); },
            t: '\'Tis your bright and tiny spark\nLights the traveller in the dark,\nThough I know not what you are,\nTwinkle, twinkle, little star.' }],
        gus: [[0, ['Hey, I know this one! It is a song!', 'It was a poem first. Then it became a song.'], ['The star has a face! Hello, star!']],
          [1, ['The star helps the traveller find his way. That is a good job for a star.'], ['The star peeks in my curtains too. I wave at it.', 'I have seen you do it.']],
          [2, ['That child is waving at the star. Just like me!']]],
        end: [['Wendell', 'Jane Taylor wrote that poem more than two hundred years ago. Children still say it every night.'], ['Gus', 'Twinkle, twinkle, little star. I know EXACTLY what you are. You are a big ball of hot gas.'], ['Wendell', 'Spoken like a true astronomer.']] },
      { id: 'bed', title: 'Bed in Summer', credit: 'by Robert Louis Stevenson, 1885', poem: true,
        pages: [
          { pic: c => { sbRoom(c, '#E6D3AE', '#A07048'); sbAt(c, 110, 180, 1, false, () => SBC.candle(c)); sbShape(c, sbP([[70, 182], [150, 182], [150, 230], [70, 230]]), '#9B6B3E', { lw: 1.4 }); sbWindow(c, 250, 40, 150, 110, 'day'); sbAt(c, 300, 84, .9, false, () => SBC.bird(c)); sbAt(c, 330, 280, 1.4, false, () => SBC.bed(c, { child: true })); },
            t: 'In winter I get up at night\nAnd dress by yellow candle-light.\nIn summer, quite the other way,\nI have to go to bed by day.\n\nI have to go to bed and see\nThe birds still hopping on the tree,\nOr hear the grown-up people\'s feet\nStill going past me in the street.' },
          { pic: c => { sbRoom(c, '#E6D3AE', '#A07048'); sbWindow(c, 120, 30, 220, 150, 'day'); sbAt(c, 230, 262, 1.6, false, () => SBC.child(c, 'stand')); sbAt(c, 180, 100, .9, false, () => SBC.bird(c)); },
            t: 'And does it not seem hard to you,\nWhen all the sky is clear and blue,\nAnd I should like so much to play,\nTo have to go to bed by day?' }],
        gus: [[0, ['Going to bed when it is still light out is the WORST.', 'Summer bedtimes are hard. It\'s true.']],
          [1, ['Exactly! I agree with this poem completely.'], ['Wendell, can our bedtime be in winter all year?', 'That is not how seasons work, Gus.']]],
        end: [['Wendell', 'Even poets had to go to bed on time.'], ['Gus', 'Even poets. Huh.']] }
    ] },
  { id: 'fairy', title: 'Old Fairy Tales', sub: 'Told by the fireside', cloth: '#8E2C2C', clothDark: '#6C1F20', gold: '#E3C36A',
    cover: c => { sbSky(c, 'day'); sbHills(c); sbAt(c, 230, 236, 1, false, () => SBC.bridge(c, 320, 46)); SBC.river(c, 246, 54); sbAt(c, 200, 192, 1, false, () => SBC.goat(c, 'walk')); sbAt(c, 320, 262, .9, false, () => SBC.troll(c)); },
    spine: 'OLD FAIRY TALES',
    stories: [
      { id: 'goats', title: 'The Three Billy Goats Gruff', credit: 'An old tale from Norway, retold',
        pages: [
          { pic: c => { sbSky(c, 'day'); sbCloud(c, 100, 60); sbHills(c, '#A9C97A', '#8FBA5E', 206); SBC.river(c, 250, 50); sbAt(c, 230, 252, 1, false, () => SBC.bridge(c, 260, 40)); sbAt(c, 60, 252, .7, false, () => SBC.goat(c, 'walk')); sbAt(c, 110, 254, .95, false, () => SBC.goat(c, 'walk')); sbAt(c, 40, 274, 1.2, false, () => SBC.goat(c, 'walk', '#D9D0C0')); },
            t: 'Once upon a time there were three billy goats, and the name of all three was Gruff. They wanted to cross the bridge and go up the hillside, to eat the sweet green grass there and grow fat.' },
          { pic: c => { sbSky(c, 'dusk'); SBC.river(c, 236, 70); sbAt(c, 230, 160, 1.4, false, () => SBC.bridge(c, 420, 70)); sbAt(c, 230, 272, 1.7, false, () => SBC.troll(c)); },
            t: 'But under the bridge lived a great ugly Troll, with eyes as big as saucers, and a nose as long as a poker.' },
          { pic: c => { sbSky(c, 'day'); SBC.river(c, 244, 60); sbAt(c, 230, 250, 1.4, false, () => SBC.bridge(c, 420, 70)); sbAt(c, 250, 174, 1, false, () => SBC.goat(c, 'walk')); sbAt(c, 100, 258, 1.2, false, () => SBC.troll(c)); for (const x of [210, 240]) { c.save(); c.fillStyle = SB_INK; c.font = 'italic 700 14px Georgia'; c.fillText(x === 210 ? 'trip' : 'trap', x, 120); c.restore(); } },
            t: 'First came the littlest Billy Goat Gruff. Trip, trap! went the bridge. "Who\'s that tripping over my bridge?" roared the Troll. "Don\'t eat me!" said the little goat. "Wait for the second Billy Goat Gruff. He\'s much bigger." "Very well," said the Troll. "Be off with you!"' },
          { pic: c => { sbSky(c, 'day'); SBC.river(c, 244, 60); sbAt(c, 230, 250, 1.4, false, () => SBC.bridge(c, 420, 70)); sbAt(c, 250, 176, 1.3, false, () => SBC.goat(c, 'walk')); sbAt(c, 100, 258, 1.2, false, () => SBC.troll(c)); },
            t: 'Next came the second Billy Goat Gruff. Trip, trap! Trip, trap! "Who\'s that tripping over my bridge?" roared the Troll. "Wait for the big Billy Goat Gruff," said the second goat. "He\'s bigger still!" And the Troll let him pass.' },
          { pic: c => { sbSky(c, 'day'); SBC.river(c, 236, 70); sbAt(c, 160, 246, 1.4, false, () => SBC.bridge(c, 420, 70)); sbAt(c, 150, 174, 1.6, false, () => SBC.goat(c, 'butt', '#D9D0C0')); sbAt(c, 340, 262, 1.1, false, () => { SBC.splash(c); SBC.troll(c, 'fall'); }); },
            t: 'Then came the big Billy Goat Gruff. TRIP, TRAP! TRIP, TRAP! went the bridge. Up jumped the Troll. But the big goat put down his horns, and butted that Troll right off the bridge and into the river, splash! And he was never seen again.' },
          { pic: c => { sbSky(c, 'day'); sbCloud(c, 330, 50); sbShape(c, sbS([[-20, 320], [-20, 160], [200, 120], [480, 180], [480, 320]], false), '#9DC56A', { lw: 1.6 }); sbAt(c, 120, 200, 1, false, () => SBC.goat(c, 'eat')); sbAt(c, 250, 210, 1.3, false, () => SBC.goat(c, 'eat', '#D9D0C0')); sbAt(c, 370, 236, .8, true, () => SBC.goat(c, 'walk')); sbAt(c, 200, 290, 1, false, () => SBC.buttercups(c, 8, 9)); },
            t: 'Then the three Billy Goats Gruff went up the hillside, and they ate the sweet green grass until they were so fat they could hardly walk home. And snip, snap, snout, this tale\'s told out.' }],
        gus: [[0, ['Why are they ALL called Gruff?', 'It\'s their family name. Like the Thimblewhistles.'], ['The littlest one is so cute. I want a little goat beard.']],
          [1, ['Eyes as big as saucers! Is the troll scary?', 'Only a little. And only in the book.'], ['His nose is so long, he could smell a pie in Montreal.']],
          [2, ['Trip, trap! Trip, trap! Wendell, I am a goat!', 'A very good goat.'], ['Clever little goat! Send the troll to your brother!']],
          [3, ['That troll is not very good at counting goats.']],
          [4, ['Splash! Bye-bye, troll!'], ['The big one is SO brave. Look at those horns!']],
          [5, ['Snip, snap, snout! Can I say that at the end of every story?', 'I don\'t see why not.'], ['Look at their round tummies. Too much grass.']]],
        end: [['Gus', 'Snip, snap, snout, this tale\'s told out!'], ['Wendell', 'Very nicely said.']] },
      { id: 'hen', title: 'The Little Red Hen', credit: 'An old farmyard tale, retold',
        pages: [
          { pic: c => { sbSky(c, 'day'); sbAt(c, 390, 236, .9, false, () => SBC.house(c)); sbGround(c, '#A9BE6A', 232); sbAt(c, 110, 262, 1.5, false, () => SBC.hen(c, 'seeds')); sbAt(c, 230, 258, 1.1, false, () => SBC.cat(c, 'lie', '#E09A4B')); sbAt(c, 320, 268, 1.1, false, () => SBC.dog(c, 'lie')); sbAt(c, 410, 280, 1.1, true, () => SBC.duck(c, 'lie')); },
            t: 'A Little Red Hen lived on a farm with a Cat, a Dog and a Duck. One day, she found some grains of wheat. "Who will help me plant this wheat?" she asked. "Not I," said the Cat. "Not I," said the Dog. "Not I," said the Duck. "Then I will do it myself," said the Little Red Hen. And she did.' },
          { pic: c => { sbSky(c, 'warm'); sbGround(c, '#B8C470', 240); sbAt(c, 130, 270, 1.3, false, () => SBC.wheat(c, 12, 90)); sbAt(c, 330, 270, 1.3, false, () => SBC.wheat(c, 10, 90, 3)); sbAt(c, 230, 268, 1.5, false, () => SBC.hen(c, 'scythe')); },
            t: 'The wheat grew tall and golden. "Who will help me cut the wheat?" "Not I," said the Cat, the Dog and the Duck. So the Little Red Hen cut it herself.' },
          { pic: c => { sbSky(c, 'day'); sbCloud(c, 90, 50, .8); sbHills(c); sbAt(c, 330, 250, 1.4, false, () => SBC.windmill(c)); sbAt(c, 150, 262, 1.5, false, () => SBC.hen(c, 'sack')); },
            t: '"Who will help me take the wheat to the mill, to be ground into flour?" "Not I," said the Cat, the Dog and the Duck. So the Little Red Hen took it to the mill herself.' },
          { pic: c => { sbRoom(c, '#EBD9B4', '#9B6B3E'); sbAt(c, 230, 262, 1.3, false, () => SBC.table(c, 160)); SBC.loaf(c, 230, 204, 1.4); sbAt(c, 110, 262, 1.4, false, () => SBC.hen(c)); sbAt(c, 320, 262, 1, false, () => SBC.cat(c, 'sit', '#E09A4B')); sbAt(c, 380, 262, 1, false, () => SBC.dog(c, 'sit')); sbAt(c, 430, 266, 1, true, () => SBC.duck(c)); },
            t: 'Then she baked the flour into a lovely loaf of bread. "Who will help me EAT this bread?" "I will!" said the Cat. "I will!" said the Dog. "I will!" said the Duck.' },
          { pic: c => { sbRoom(c, '#EBD9B4', '#9B6B3E'); sbAt(c, 200, 262, 1.3, false, () => SBC.table(c, 180)); SBC.loaf(c, 200, 204, 1.2); sbAt(c, 90, 262, 1.4, false, () => SBC.hen(c)); for (const x of [150, 180, 250]) sbAt(c, x, 206, 1, x > 200, () => SBC.chick(c)); sbAt(c, 370, 262, .9, true, () => SBC.cat(c, 'sit', '#E09A4B')); sbAt(c, 420, 262, .9, true, () => SBC.dog(c, 'sit')); },
            t: '"No," said the Little Red Hen. "You did not help me plant it, or cut it, or grind it, or bake it. My chicks and I will eat it ourselves." And they did, every crumb. And the next time, the Cat, the Dog and the Duck were the very first to help.' }],
        gus: [[0, ['Not I, not I, not I. Those three are SO lazy!'], ['The duck is lying down! On a weekday!']],
          [1, ['I would help. I would help SO much.', 'I know you would, Gus.'], ['That wheat is taller than she is!']],
          [2, ['A windmill! The wind turns it round and round, and it makes flour. That is amazing.']],
          [3, ['Oh, NOW they want to help. Ha!'], ['That bread looks so good. I can almost smell it.']],
          [4, ['Fair is fair. But I would have given them one little crumb.', 'That is because you have a kind heart.'], ['Next time, I am helping with the baking. Then I get bread.', 'That is the lesson exactly.']]],
        end: [['Gus', 'Wendell, can we bake bread sometime?'], ['Wendell', 'Only if everyone helps.'], ['Gus', 'I will! I will!']] }
    ] }
];
// remarks Gus might make on any page, now and then
const SB_ANY = [['Turn the page! Turn the page!', 'Patience.'], ['Wait, wait. I am still looking at the picture.', 'Take your time.'], ['I love this part.', 'You have never heard it before.', 'I love it already.'], ['Can you do the voices?', 'I am doing the voices.'], ['Ooh. What happens next?', 'Let us find out.']];
const SB_READING_INTROS = [
  [['Wendell', 'I think it is time for a story. A good book and a comfy chair.', 'happy'], ['Gus', 'Can I listen? Please? I will be quiet.', 'excited'], ['Wendell', 'Mostly quiet will do.', 'happy']],
  [['Gus', 'Wendell, will you read me a story?', 'excited'], ['Wendell', 'What a splendid idea. Reading Time it is.', 'happy']],
  [['Wendell', 'Reading Time, I think. There is nothing like a good book.', 'happy'], ['Gus', 'With pictures?', 'thinking'], ['Wendell', 'With lots of pictures.', 'happy'], ['Gus', 'Yay!', 'excited']]
];

// ---------------- the pages ----------------
const SBP = { W: 512, H: 640 };
function sbPaper(c, side, tint = '#F4EBD3') {
  const { W, H } = SBP; c.fillStyle = tint; c.fillRect(0, 0, W, H);
  c.save(); c.globalAlpha = .16; c.globalCompositeOperation = 'multiply'; c.fillStyle = c.createPattern(sbGrain(), 'repeat'); c.fillRect(0, 0, W, H); c.restore();
  // the gutter: a soft shadow where the page curves into the spine
  const gx = side > 0 ? 0 : W, g = c.createLinearGradient(gx, 0, gx + (side > 0 ? 60 : -60), 0); g.addColorStop(0, 'rgba(90,60,30,.32)'); g.addColorStop(1, 'rgba(90,60,30,0)');
  c.fillStyle = g; c.fillRect(side > 0 ? 0 : W - 60, 0, 60, H);
  const v = c.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * .75); v.addColorStop(0, 'rgba(120,90,50,0)'); v.addColorStop(1, 'rgba(120,90,50,.18)'); c.fillStyle = v; c.fillRect(0, 0, W, H);
}
function sbWrap(c, text, maxW, hang = '') {
  const out = [];
  for (const para of String(text).split('\n')) {
    if (!para.trim()) { out.push(''); continue; }
    const lead = (para.match(/^ +/) || [''])[0], words = para.trim().split(/\s+/); let line = lead;
    for (const w of words) { const t = line.trim() ? line + ' ' + w : line + w; if (c.measureText(t).width > maxW && line.trim()) { out.push(line); line = hang + w; } else line = t; }
    out.push(line);
  }
  return out;
}
// one side of one page. P: { kind, story, page, n (page number), book }
function sbDrawPage(c, P) {
  const { W, H } = SBP, side = P.n % 2 ? 1 : -1, bk = P.book, outer = side > 0 ? 34 : 48, inner = side > 0 ? 48 : 34, L = side > 0 ? inner : outer, R = W - (side > 0 ? outer : inner), TW = R - L;
  sbPaper(c, side);
  c.textBaseline = 'alphabetic';
  if (P.kind === 'custom') { c.textAlign = 'left'; P.draw(c, P, side); return; }      // a reference book's own page (refbooks.js)
  if (P.kind === 'endpaper') {
    c.fillStyle = bk.cloth; c.globalAlpha = .82; c.fillRect(0, 0, W, H); c.globalAlpha = 1;
    c.save(); c.globalAlpha = .25; for (let y = 20; y < H; y += 46) for (let x = 20 + ((y / 46) % 2) * 23; x < W; x += 46) sbStar(c, x, y, 7, bk.gold, false); c.restore();
    // a bookplate: "This book belongs to Wendell", and Gus has added his name in crayon
    sbShape(c, sbP([[106, 190], [406, 190], [406, 430], [106, 430]]), '#F4EBD3', { lw: 2 }); c.strokeStyle = bk.cloth; c.lineWidth = 3; c.strokeRect(118, 202, 276, 216);
    c.fillStyle = '#3B2A1E'; c.textAlign = 'center'; c.font = 'italic 22px Georgia, serif'; c.fillText('This book belongs to', 256, 256);
    c.font = '700 40px Georgia, serif'; c.fillText('Wendell', 256, 310); sbSprig(c, 256, 344, 1.1);
    c.save(); c.translate(262, 400); c.rotate(-.1); c.fillStyle = '#D9532E'; c.font = `48px ${SB_CRAYON}`; c.fillText('and GUS', 0, 0); c.restore();   // (the font's & is too small to read, so Gus writes it out)
    c.textAlign = 'left'; return;
  }
  if (P.kind === 'title') {
    c.textAlign = 'center'; c.fillStyle = bk.cloth; c.font = '700 44px Georgia, serif';
    const tl = sbWrap(c, bk.title, TW); tl.forEach((l, i) => c.fillText(l.trim(), (L + R) / 2, 120 + i * 50));
    c.fillStyle = '#5A4A3A'; c.font = 'italic 22px Georgia, serif'; c.fillText(bk.sub, (L + R) / 2, 120 + tl.length * 50 + 6);
    sbSprig(c, (L + R) / 2, 200 + tl.length * 50, 1.4, '#8A7A5A');
    const ph = 260, pw = TW, py = 250 + tl.length * 40; sbFramedPic(c, bk.cover, L, py, pw, ph);
    c.fillStyle = '#5A4A3A'; c.font = '18px Georgia, serif'; c.fillText('With pictures', (L + R) / 2, H - 46);
    c.textAlign = 'left'; return;
  }
  if (P.kind === 'blank' || P.kind === 'end') {
    if (P.kind === 'end') { c.textAlign = 'center'; c.fillStyle = '#3B2A1E'; c.font = 'italic 40px Georgia, serif'; c.fillText('The End', W / 2, H / 2); sbSprig(c, W / 2, H / 2 + 36, 1.6); c.textAlign = 'left'; }
    else { const st = P.story; sbSprig(c, W / 2, H / 2, 2, '#9A8A6A'); if (st && st.pages[0]) sbFramedPic(c, st.pages[0].pic, W / 2 - 90, H / 2 - 190, 180, 118, true); }
    return;
  }
  // a story page: title (on the first page), the picture, then the words
  const st = P.story, pg = st.pages[P.page], first = P.page === 0, poem = !!st.poem;
  let y = 46;
  if (first) {
    c.textAlign = 'center'; c.fillStyle = bk.cloth; c.font = '700 30px Georgia, serif';
    const tl = sbWrap(c, st.title, TW); tl.forEach((l, i) => c.fillText(l.trim(), (L + R) / 2, y + 28 + i * 34)); y += 28 + (tl.length - 1) * 34 + 8;
    c.fillStyle = '#6A5A48'; c.font = 'italic 17px Georgia, serif'; c.fillText(st.credit || '', (L + R) / 2, y + 18); y += 30; c.textAlign = 'left';
  }
  // fit the words: try the biggest type that still leaves room for a good picture
  let fs = poem ? 23 : 25, lines, lh;
  for (;;) {
    c.font = `${fs}px Georgia, serif`; lines = sbWrap(c, pg.t, TW - (poem ? 10 : 0), poem ? '    ' : ''); lh = fs * (poem ? 1.22 : 1.34);
    const textH = lines.length * lh + (pg.moral ? 52 : 0), picH = H - 52 - y - 18 - textH;
    const wraps = poem && lines.length > pg.t.split('\n').length;          // a line of a poem should stay one line
    if ((picH >= 210 && !wraps) || fs <= 16) break; fs--;
  }
  const textH = lines.length * lh + (pg.moral ? 52 : 0), picH = Math.min(300 * TW / 460, H - 52 - y - 18 - textH);
  sbFramedPic(c, pg.pic, L, y, TW, picH);
  y += picH + 18 + fs;
  c.fillStyle = '#2E2218'; c.font = `${fs}px Georgia, serif`;
  lines.forEach((l, i) => c.fillText(l, L + (poem ? 10 : 0), y + i * lh));
  if (pg.moral) { c.textAlign = 'center'; c.fillStyle = bk.cloth; c.font = `italic 700 ${Math.min(22, fs)}px Georgia, serif`; c.fillText(pg.moral, (L + R) / 2, y + lines.length * lh + 26); c.textAlign = 'left'; }
  c.fillStyle = '#7A6A58'; c.font = 'italic 16px Georgia, serif'; c.textAlign = 'center'; c.fillText(String(P.n), side > 0 ? R - 10 : L + 10, H - 24); c.textAlign = 'left';
}
// a picture in a thin double-ruled frame, scaled to fit (keeping its shape)
function sbFramedPic(c, pic, x, y, w, h, small) {
  const k = Math.min(w / 460, h / 300), pw = 460 * k, ph = 300 * k, px = x + (w - pw) / 2, py = y + (h - ph) / 2;
  c.save(); c.beginPath(); c.rect(px, py, pw, ph); c.clip(); c.translate(px, py); c.scale(k, k); const k0 = sbK; sbK = k; try { pic(c); } catch (e) { console.warn('storybook picture', e); } sbK = k0; c.restore();
  c.strokeStyle = '#3B2A1E'; c.lineWidth = small ? 1.5 : 2; c.strokeRect(px, py, pw, ph); c.lineWidth = 1; c.strokeRect(px - 5, py - 5, pw + 10, ph + 10);
}
// the cover: book cloth, gold rules and lettering, and a coloured picture pasted on (like old books had)
function sbDrawCover(c, bk) {
  const { W, H } = SBP; c.fillStyle = bk.cloth; c.fillRect(0, 0, W, H);
  c.save(); c.globalAlpha = .3; for (let y = 0; y < H; y += 3) { c.fillStyle = y % 6 ? 'rgba(0,0,0,.25)' : 'rgba(255,255,255,.12)'; c.fillRect(0, y, W, 1); } c.restore();
  c.save(); c.globalAlpha = .2; c.globalCompositeOperation = 'multiply'; c.fillStyle = c.createPattern(sbGrain(), 'repeat'); c.fillRect(0, 0, W, H); c.restore();
  c.strokeStyle = bk.gold; c.lineWidth = 4; c.strokeRect(26, 26, W - 52, H - 52); c.lineWidth = 1.5; c.strokeRect(38, 38, W - 76, H - 76);
  for (const [x, y] of [[38, 38], [W - 38, 38], [38, H - 38], [W - 38, H - 38]]) sbStar(c, x, y, 10, bk.gold, false);
  c.textAlign = 'center'; c.fillStyle = bk.gold; c.font = '700 46px Georgia, serif';
  const tl = sbWrap(c, bk.title.toUpperCase(), W - 110); tl.forEach((l, i) => c.fillText(l.trim(), W / 2, 112 + i * 52));
  c.font = 'italic 20px Georgia, serif'; c.fillText(bk.sub, W / 2, 112 + tl.length * 52);
  const py = 160 + tl.length * 52; c.fillStyle = '#F4EBD3'; c.fillRect(76, py - 8, W - 152, (W - 136) * .65 + 0);
  sbFramedPic(c, bk.cover, 84, py, W - 168, (W - 168) * 300 / 460);
  c.fillStyle = bk.gold; c.font = 'italic 18px Georgia, serif'; c.fillText('~ With Pictures ~', W / 2, H - 62); c.textAlign = 'left';
}
function sbDrawSpine(c, bk, w, h) {
  c.fillStyle = bk.cloth; c.fillRect(0, 0, w, h); c.save(); c.globalAlpha = .2; c.globalCompositeOperation = 'multiply'; c.fillStyle = c.createPattern(sbGrain(), 'repeat'); c.fillRect(0, 0, w, h); c.restore();
  c.fillStyle = bk.gold; c.fillRect(0, 18, w, 4); c.fillRect(0, h - 22, w, 4); c.fillRect(0, 30, w, 2); c.fillRect(0, h - 32, w, 2);
  c.save(); c.translate(w / 2 + 7, h / 2); c.rotate(-Math.PI / 2); c.textAlign = 'center'; c.font = `700 ${Math.round(w * .42)}px Georgia, serif`; c.fillText(bk.spine, 0, 0); c.restore();
}
// the order of pages in a book: endpaper, title, then each story (starting on a left-hand page), and The End
function sbLayout(bk) {
  if (bk.layout) return bk.layout;
  const L = [{ kind: 'endpaper' }, { kind: 'title' }];
  for (const st of bk.stories) { st.start = L.length; st.pages.forEach((p, i) => L.push({ kind: 'page', story: st, page: i })); if (L.length % 2) L.push({ kind: 'blank', story: st }); }
  L.push({ kind: 'end' }); if (L.length % 2) L.push({ kind: 'blank' });
  L.forEach((p, i) => { p.n = i; p.book = bk; });
  return (bk.layout = L);
}
// what Wendell says for a page: the words, as spoken (no line breaks; shouted words said normally)
function sbSpeech(pg) { return pg.t.replace(/\n+/g, ' ').replace(/\s+/g, ' ').replace(/\b([A-Z]{2,})\b/g, w => w === 'I' ? w : w[0] + w.slice(1).toLowerCase()).replace(/'Tis/g, 'Tis').trim(); }
