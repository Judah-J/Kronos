(() => {
  'use strict';
  const figures = {
    kronos: {name: 'Kronos', role: 'Son of Gaia', sign: 'sickle'},
    rhea: {name: 'Rhea', role: 'Mother of the Olympians', sign: 'weave'},
    zeus: {name: 'Zeus', role: 'Bearer of thunder', sign: 'bolt'},
    poseidon: {name: 'Poseidon', role: 'The earth-shaker', sign: 'trident'},
    hades: {name: 'Hades', role: 'Keeper of the unseen', sign: 'bident'}
  };
  const family = ['Hestia', 'Demeter', 'Hera', 'Hades', 'Poseidon'];
  const chapter = (title, land, art, cast, opening, lore, stones, beats) =>
    ({title, land, art, cast, opening, lore, stones, beats});
  const beat = (x, prop, label, text, options = {}) =>
    ({x, prop, label, text, action: 'interact', ...options});
  const chapters = [
    chapter('The Sickle', 'Earth & Sky', 'earth', ['kronos'],
      'The sky presses low over Gaia. Among her Titan children, only the youngest answers when she calls.',
      'Gaia fashions a sickle and asks her children to act against Ouranos, who confines their kin within the earth. Kronos steps forward.',
      [[.88,.072,.059]], [
        beat(.56,'gaia','Listen to Gaia','“When night comes, the Sky will lean upon me again.” Gaia uncurls her hand. A sickle glints in the earth.'),
        beat(1.18,'sickle','Take the sickle','The blade is light in your palm. Above you, stars catch on the rim of the hills.'),
        beat(1.68,'sky','Lift the sickle','The blade flashes. Ouranos draws away, and for the first time the mountains stand beneath an open sky.',{action:'power'})
      ]),
    chapter('The Golden Age', 'The Titan Court', 'harvest', ['kronos'],
      'Grain ripens in the fields of Kronos. Beyond the furrows stands the house he shares with Rhea.',
      'Hesiod places the golden race of mortals in Kronos’s reign. Gaia and Ouranos foretell that one of his children will overcome him, just as he overcame his father.',
      [[.87,.08,.058]], [
        beat(.53,'wheat','Gather the first sheaf','The stalks bend heavy with grain. From the palace, a spindle knocks three times. Someone has come to speak.'),
        beat(1.16,'oracle','Hear the prophecy','“A child of yours will take your throne.” Kronos looks across the household frieze. Five small figures are painted beside Rhea.'),
        ...family.map((name,i) => beat(1.68,'throne','Turn the frieze · '+name,
          ['Hestia disappears from the clay. A little hearth still burns where her feet were painted.',
           'Demeter vanishes. The stalk of barley in her hand falls loose.',
           'Hera is gone. Rhea stands motionless beneath the painted crown.',
           'Hades disappears into the dark. Only the outline of his helmet remains.',
           'Poseidon vanishes with the others. Kronos has swallowed five children. Rhea folds a strip of linen for the sixth.'][i]))
      ]),
    chapter('The Swaddled Stone', 'Crete', 'aegean', ['rhea'],
      'Rhea carries her youngest child to Crete. The waves cover the sound of his breathing.',
      'Rhea entrusts the infant Zeus to a hiding place on Crete. She gives Kronos a stone wrapped in swaddling clothes, and he swallows it.',
      [[.78,.072,.055],[1.55,.074,.068]], [
        beat(.52,'cave','Hide Zeus in the cave','Rhea lays Zeus against the warm earth. She comes out carrying only the linen.'),
        beat(1.13,'looseStone','Wrap the stone','Fold by fold, a stone takes the shape of a sleeping child. Rhea draws it close for the journey home.'),
        beat(1.92,'king','Give Kronos the bundle','Kronos swallows the weight in his hands. Far across the water, the child opens his eyes.')
      ]),
    chapter('The Children Return', 'The Titan Palace', 'olympus', ['zeus'],
      'Zeus returns full-grown. His father’s palace holds a family frieze with five empty places.',
      'As Zeus grows strong, Kronos is made to release his children. The stone he swallowed last comes up first.',
      [[.8,.086,.060]], [
        beat(.52,'gaia','Seek Gaia’s counsel','“Count the stone first,” says Gaia. “Then count the living.” Zeus takes the road to his father.'),
        beat(1.18,'king','Confront Kronos','Kronos doubles over. The swaddling opens, and a stone rolls across the palace floor.'),
        beat(1.77,'looseStone','Call your siblings home','One by one the five children return. Their silhouettes fill the clay, then lift free to stand beside Zeus.')
      ]),
    chapter('The War of the Titans', 'Othrys & Olympus', 'olympus', ['zeus','poseidon','hades'],
      'Ten years of war have passed. Three brothers descend to free the Hundred-Handed Ones, allies whose strength could turn the battle.',
      'In the Theogony, Zeus frees the Hundred-Handed Ones. Their volleys help defeat the Titans. In the Iliad, Poseidon recalls how he and his brothers then drew lots for their realms.',
      [[.89,.08,.075],[1.97,.074,.078]], [
        beat(.60,'boltSeal','Break the stone seal','Zeus’s thunder splits the seal. Cold water pours into the passage.',{action:'power',actor:'zeus'}),
        beat(1.33,'tideSeal','Part the current','Poseidon strikes the riverbed. Water curls back from a stairway black with mist.',{action:'power',actor:'poseidon'}),
        beat(1.74,'shadeSeal','Lift the shadow','Hidden by his helm, Hades slips behind the shadow and draws it aside. Many hands reach through.',{action:'power',actor:'hades'}),
        beat(2.28,'hands','Free the Hundred-Handed Ones','The last chain falls. A storm of stones rises from a hundred hands, and the Titans give ground.'),
        beat(2.77,'lots','Draw the three lots','Zeus draws the sky, Poseidon the sea, and Hades the world below. Earth and Olympus remain common to all.')
      ]),
    chapter('The Bronze Gates', 'Tartarus', 'underworld', ['kronos'],
      'The war is over. Walk with Kronos down the last stretch of road. The sickle is gone.',
      'The defeated Titans are confined beyond the bronze gates of Tartarus. The game’s final walk returns to Kronos and the sliver of sky he once opened.',
      [], [
        beat(.75,'gate','Cross the bronze threshold','The bronze leaves turn on their hinges. A single thread of light falls across the floor.'),
        beat(1.41,'sky','Look up','Through the bronze, Kronos sees a strip of sky as narrow as a sickle’s edge.')
      ])
  ];
  window.KronosStory = Object.freeze({figures, family, chapters, numerals:['I','II','III','IV','V','VI']});
})();