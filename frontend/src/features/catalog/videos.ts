// COMBAT shows only the fight, STORY is longer and tells who the character is, LIBERATION is a clip of the ultimate
export type VideoKind = 'COMBAT' | 'STORY' | 'LIBERATION'

export interface CharacterVideo {
  youtubeId: string
  seconds: number
  kind: VideoKind
}

// The videos of the official YouTube channel (@WutheringWaves), by id of the character (D155). Read on 30/12/2026.
// A character without an official video of its skills is not here, and its page shows no video.
const VIDEOS: Readonly<Record<string, CharacterVideo | undefined>> = {
  aalto: { youtubeId: 'DKIcH6N-QVU', seconds: 111, kind: 'STORY' },
  aemeath: { youtubeId: 'psq5Izh9GHM', seconds: 107, kind: 'COMBAT' },
  anna: { youtubeId: 'AQkuWYyymQQ', seconds: 100, kind: 'COMBAT' },
  augusta: { youtubeId: 'HKzgVf8lNAE', seconds: 98, kind: 'COMBAT' },
  brant: { youtubeId: 'Chm2vZz3gTQ', seconds: 62, kind: 'COMBAT' },
  camellya: { youtubeId: 'Llksg9T670A', seconds: 46, kind: 'COMBAT' },
  cantarella: { youtubeId: 'UcBPzBWCNW8', seconds: 73, kind: 'COMBAT' },
  carlotta: { youtubeId: 'gsEQoQ7srBs', seconds: 69, kind: 'COMBAT' },
  cartethyia: { youtubeId: 'P9dUQPIEdFs', seconds: 102, kind: 'COMBAT' },
  changli: { youtubeId: 'jYjxjy1l6Co', seconds: 201, kind: 'STORY' },
  chisa: { youtubeId: '99Gb873nmQ4', seconds: 94, kind: 'COMBAT' },
  ciaccona: { youtubeId: '-7Y4xnrE56A', seconds: 78, kind: 'COMBAT' },
  danjin: { youtubeId: '3bwJOl-ChME', seconds: 135, kind: 'STORY' },
  denia: { youtubeId: 'aKWE-ON3XSM', seconds: 95, kind: 'COMBAT' },
  encore: { youtubeId: 'u_hHNpp6qs0', seconds: 239, kind: 'STORY' },
  galbrena: { youtubeId: 'tERNdAYgoAI', seconds: 95, kind: 'COMBAT' },
  hiyuki: { youtubeId: 'NaTVmLivE8U', seconds: 102, kind: 'COMBAT' },
  hsin: { youtubeId: 'CXiEM43zR6M', seconds: 98, kind: 'COMBAT' },
  iuno: { youtubeId: 'jkQKtP6oW04', seconds: 112, kind: 'COMBAT' },
  jianxin: { youtubeId: 'CmsxifCqkPY', seconds: 187, kind: 'STORY' },
  jingran: { youtubeId: 'AYOqDVuCKMk', seconds: 96, kind: 'COMBAT' },
  jinhsi: { youtubeId: '0caRWqAQFMc', seconds: 220, kind: 'STORY' },
  jiyan: { youtubeId: 'wnxtQsHOy1k', seconds: 232, kind: 'STORY' },
  lily: { youtubeId: 'CbCcufCA_5Y', seconds: 110, kind: 'COMBAT' },
  lingyang: { youtubeId: 'ptSvUTfGmNI', seconds: 235, kind: 'STORY' },
  lucilla: { youtubeId: 'gVGjr7grrnI', seconds: 88, kind: 'COMBAT' },
  lucy: { youtubeId: 'ielA0599YUk', seconds: 69, kind: 'COMBAT' },
  lumi: { youtubeId: 'MD7kjVlp8Hs', seconds: 11, kind: 'LIBERATION' },
  lupa: { youtubeId: 'OKa0cOVOVm8', seconds: 75, kind: 'COMBAT' },
  'luuk-herssen': { youtubeId: 'qx4fh8tWje0', seconds: 97, kind: 'COMBAT' },
  lynae: { youtubeId: '2GKG7N262zY', seconds: 95, kind: 'COMBAT' },
  mornye: { youtubeId: 'Hr6ltK-p4pg', seconds: 90, kind: 'COMBAT' },
  phoebe: { youtubeId: 'dHsB18XWojs', seconds: 67, kind: 'COMBAT' },
  phrolova: { youtubeId: '2peOFpq4Ths', seconds: 118, kind: 'COMBAT' },
  qingxiao: { youtubeId: 'op22gIZneCk', seconds: 110, kind: 'COMBAT' },
  qiuyuan: { youtubeId: 'eBv-3F8GiWk', seconds: 97, kind: 'COMBAT' },
  rebecca: { youtubeId: 'I9jh84dADfo', seconds: 72, kind: 'COMBAT' },
  roccia: { youtubeId: 'O7HlY1ZpOik', seconds: 72, kind: 'COMBAT' },
  sanhua: { youtubeId: 'gwdzo-6dTyY', seconds: 92, kind: 'STORY' },
  shorekeeper: { youtubeId: 'FQEyNpQnK60', seconds: 243, kind: 'STORY' },
  sigrika: { youtubeId: 'Wh3HrtMYKFk', seconds: 100, kind: 'COMBAT' },
  suisui: { youtubeId: 'prTbk_McKqk', seconds: 90, kind: 'COMBAT' },
  suoming: { youtubeId: 'UBnxmZINwic', seconds: 96, kind: 'COMBAT' },
  'xiangli-yao': { youtubeId: 'eTkkBkUvi0Q', seconds: 240, kind: 'STORY' },
  'yangyang-xuanling': { youtubeId: 'LczEBLHeu24', seconds: 103, kind: 'COMBAT' },
  yinlin: { youtubeId: 'TImtNKeNk78', seconds: 246, kind: 'STORY' },
  zani: { youtubeId: 'XC5Ak4oSGc0', seconds: 97, kind: 'COMBAT' },
  zhezhi: { youtubeId: 'GPaHYat18DI', seconds: 241, kind: 'STORY' },
}

export function videoOf(characterId: string): CharacterVideo | null {
  return Object.hasOwn(VIDEOS, characterId) ? (VIDEOS[characterId] ?? null) : null
}
