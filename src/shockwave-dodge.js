import { Config } from './config.js';

// ボスの地面を走る衝撃波を、どの姿なら避けられるか（A13、2027-01-01 自分で決めた）。
// 陸では鳥で飛び越え、水の中では魚で潜ってやり過ごす。「警告を見たら変身」の1つだけ覚えればよい。
// Config.egg.fishDodgesShockwave が false（URL ?fishDodge=0）なら、前のとおり鳥だけが避けられる。
export function dodgesShockwave(form) {
  return form === 'bird' || (form === 'fish' && Config.egg.fishDodgesShockwave);
}

// 警告の3行目。いまの姿と足元（水の中か）で、次にすることを1つだけ出す。
export function shockwaveHint(form, inWater = false) {
  if (form === 'bird') return '飛んでいれば地を這う波は届かない';
  if (form === 'fish' && Config.egg.fishDodgesShockwave) return '潜っていれば地を這う波は届かない';
  if (inWater && Config.egg.fishDodgesShockwave) return '今すぐ変身！ 魚形態で潜ればかわせる';
  return '鳥形態で飛べばかわせる';
}

// 避けたときの一言。ボット（scripts/bot-play.mjs）は「衝撃波無効」の文字で避けた回数を数える。
export function shockwaveDodgedText(form) {
  return `${form === 'fish' ? '魚形態' : '鳥形態'}：衝撃波無効`;
}

// 水の章のボスの説明に使う、避け方の呼び名
export function shockwaveDodgeWord() {
  return Config.egg.fishDodgesShockwave ? '変身' : '鳥';
}
