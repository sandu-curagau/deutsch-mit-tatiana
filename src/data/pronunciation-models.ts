export type PronunciationExample = {word:string; focus:string; sound?:string; phonemes?:string}

// The sound is shown to the learner. The phonemes use Piper's input notation.
export const pronunciationModels = {
  spelling:[
    {word:'Wasser',focus:'W',sound:'v',phonemes:'vˈasɐ'},
    {word:'Vater',focus:'V',sound:'f',phonemes:'fˈaːtɐ'},
    {word:'Vase',focus:'V',sound:'v',phonemes:'vˈaːzə'},
    {word:'ja',focus:'J',sound:'j',phonemes:'jˈaː'},
    {word:'Yoga',focus:'Y',sound:'j',phonemes:'jˈoːɡa'},
    {word:'typisch',focus:'Y',sound:'yː',phonemes:'tˈyːpɪʃ'},
  ],
  sibilants:[
    {word:'Zug',focus:'Z',sound:'t͡s',phonemes:'tsˈuːk'},
    {word:'Schule',focus:'SCH',sound:'ʃ',phonemes:'ʃˈuːlə'},
    {word:'spielen',focus:'SP',sound:'ʃp',phonemes:'ʃpˈiːlən'},
    {word:'Straße',focus:'ST',sound:'ʃt',phonemes:'ʃtʁˈaːsə'},
  ],
  ch:[
    {word:'ich',focus:'CH',sound:'ç',phonemes:'ɪç'},
    {word:'Bach',focus:'CH',sound:'x',phonemes:'bˈax'},
    {word:'Licht',focus:'CH',sound:'ç',phonemes:'lˈɪçt'},
    {word:'Nacht',focus:'CH',sound:'x',phonemes:'nˈaxt'},
  ],
  vowelCombinations:[
    {word:'Eis',focus:'EI',sound:'aɪ̯',phonemes:'ˈaɪs'},
    {word:'Lied',focus:'IE',sound:'iː',phonemes:'lˈiːt'},
    {word:'neu',focus:'EU',sound:'ɔɪ̯',phonemes:'nˈɔɪ'},
    {word:'Häuser',focus:'ÄU',sound:'ɔɪ̯',phonemes:'hˈɔɪzɐ'},
    {word:'Auto',focus:'AU',sound:'aʊ̯',phonemes:'ˈaʊto'},
  ],
  umlauts:[
    {word:'Äpfel',focus:'Ä',sound:'ɛ',phonemes:'ˈɛpfəl'},
    {word:'schön',focus:'Ö',sound:'øː',phonemes:'ʃˈøːn'},
    {word:'Tür',focus:'Ü',sound:'yː',phonemes:'tˈyːɐ'},
  ],
  vowelLength:[
    {word:'Bett',focus:'E breve',sound:'ɛ',phonemes:'bˈɛt'},
    {word:'Beet',focus:'E longo',sound:'eː',phonemes:'bˈeːt'},
    {word:'bitten',focus:'I breve',sound:'ɪ',phonemes:'bˈɪtən'},
    {word:'bieten',focus:'IE longo',sound:'iː',phonemes:'bˈiːtən'},
  ],
  finalConsonants:[
    {word:'Rad',focus:'D final',sound:'t',phonemes:'ʁˈaːt'},
    {word:'Rat',focus:'T final',sound:'t',phonemes:'ʁˈaːt'},
    {word:'Räder',focus:'D antes de vogal',sound:'d',phonemes:'ʁˈɛːdɐ'},
    {word:'Tag',focus:'G final',sound:'k',phonemes:'tˈaːk'},
    {word:'Tage',focus:'G antes de vogal',sound:'ɡ',phonemes:'tˈaːɡə'},
    {word:'Lob',focus:'B final',sound:'p',phonemes:'lˈoːp'},
    {word:'loben',focus:'B antes de vogal',sound:'b',phonemes:'lˈoːbən'},
    {word:'Straße',focus:'ß',sound:'s',phonemes:'ʃtʁˈaːsə'},
    {word:'Fuß',focus:'ß',sound:'s',phonemes:'fˈuːs'},
  ],
  intonation:[
    {word:'Entschuldigung',focus:'Acento em «schul»',phonemes:'ɛntʃˈʊldɪɡʊŋ'},
    {word:'Guten Morgen!',focus:'Cumprimento'},
    {word:'Die Tasche ist blau.',focus:'Afirmação'},
    {word:'Ist die Tasche blau?',focus:'Pergunta de sim ou não'},
    {word:'Welche Farbe hat die Tasche?',focus:'Pergunta com «Welche»'},
  ],
  clusters:[
    {word:'Hotel',focus:'H inicial',sound:'h',phonemes:'hotˈɛl'},
    {word:'Regen',focus:'R inicial',sound:'ʁ',phonemes:'ʁˈeːɡən'},
    {word:'Apfel',focus:'PF',sound:'p͡f',phonemes:'ˈapfəl'},
    {word:'Taxi',focus:'X',sound:'ks',phonemes:'tˈaksi'},
    {word:'Station',focus:'ST',sound:'ʃt',phonemes:'ʃtatsjˈoːn'},
    {word:'Bäckerei',focus:'CK',sound:'k',phonemes:'bɛkəʁˈaɪ'},
    {word:'verstehen',focus:'ST',sound:'ʃt',phonemes:'fɛɐʃtˈeːən'},
  ],
} satisfies Record<string,readonly PronunciationExample[]>

const examples:PronunciationExample[]=Object.values(pronunciationModels).flat()
export const pronunciationPhonemes = new Map<string,string>(examples.flatMap(({word,phonemes})=>phonemes?[[word,phonemes]]:[]))
