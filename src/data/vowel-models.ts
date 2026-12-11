// Use Piper's phoneme notation for the German pronunciation examples.
export const vowelModels = [
  {letters:'EI',word:'Eis',sound:'aɪ̯',phonemes:'ˈaɪs'},
  {letters:'IE',word:'Lied',sound:'iː',phonemes:'lˈiːt'},
  {letters:'EU',word:'neu',sound:'ɔɪ̯',phonemes:'nˈɔɪ'},
  {letters:'ÄU',word:'Häuser',sound:'ɔɪ̯',phonemes:'hˈɔɪzɐ'},
  {letters:'AU',word:'Auto',sound:'aʊ̯',phonemes:'ˈaʊto'},
] as const

export const vowelPhonemes = new Map<string,string>(vowelModels.map(({word,phonemes})=>[word,phonemes]))
