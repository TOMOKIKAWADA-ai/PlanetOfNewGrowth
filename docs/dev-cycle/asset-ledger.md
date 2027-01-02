# 生成アセットの台帳

生成したアセットは必ずここに1行追加する。差し替えて使わなくなったものも、行を消さずに状態を「不採用」「置換済み」にする。

## ライセンス（2026-10-21 調査。法的助言ではない。公開・販売の前に原文を再確認する）

| アプリ・モデル | ライセンス | 商用 | 注意点 |
|---|---|---|---|
| Irodori-TTS 4.1（コード・モデル） | MIT | ○ | モデルカードの禁止事項: 本人の同意なく実在の人の声を複製しない、人を欺く音声に使わない。出力には Sony silentcipher の透かしが入る（MIT） |
| Semantic-DACVAE-Japanese（Irodori の音声コーデック） | MIT | ○ | 元の facebook/dacvae-watermarked は SAM License（使用料なし、商用の禁止なし。軍事・諜報用途の禁止、輸出規制の順守、再配布時はライセンス同梱） |
| Mesh Avatar Studio（エディタ・ランタイム） | MIT | ○ | 同梱のサンプル絵（Miko）は対象外。今回のアバターは自前の立ち絵から作成 |
| Anime2.5DRig（2.5D アバターツール。表示部分をゲームに移植） | MIT（Copyright (c) 2026 hakoniwa） | ○ | 同梱のサンプル PSD は使っていない。移植したコードのライセンス文は `src/vendor/anime25d-player.LICENSE` |
| See-through（立ち絵のパーツ分け。ComfyUI-See-through、重み layerdifforg/seethroughv0.0.2_layerdiff3d・24yearsold/seethroughv0.0.1_marigold） | 重みは商用可（Open RAIL 系の利用制限つき） | ○ | 制作用の道具。有害用途の禁止などの利用制限を守る。分けたパーツは自前の立ち絵の画素そのもの |
| HyperFrames（CLI・core） | Apache-2.0 | ○ | — |
| GSAP（動画のアニメーション） | GSAP Standard License（無料） | ○ | Webflow と競合するノーコードのアニメーション制作ツールへの組み込みは不可 |
| しっぽり明朝／Zen角ゴシック New | SIL OFL 1.1 | ○ | 動画への使用は自由。フォント単体の販売は不可 |
| Playwright / FFmpeg / Whisper small | Apache-2.0 / LGPL・GPL / MIT | ○ | 制作用の道具で、出力物には影響しない（Whisper は読み確認だけに使用） |
| Stable Audio 3 Small-SFX | Stability AI Community License（コードは MIT） | △ | 年間売上100万ドル未満なら商用可。**商用で使うなら Stability AI への登録が必要**。出力は自分のもの。出力を他の生成AIの学習に使わない。文章処理に使う T5Gemma は Gemma 利用規約にも従う |
| Hunyuan3D 2.0 | Tencent Hunyuan 3D 2.0 Community License | × **使わない** | **EU・英国・韓国は対象外。生成物をその地域で使用・配布・表示することも禁止**。世界向けに公開するゲームに生成物を入れると条件に触れるおそれがある。月間利用者100万人超は別途許諾が必要。**2026-10-29 ユーザーの判断で使用をやめ、生成物はゲームとリポジトリから外した** |
| Tripo（Tripo Studio、有料のクレジット） | Tripo の利用規約 | ○（要再確認） | 3D はこれだけを使う。敵の3D化で使用中。商用の条件（プランごとの権利）は、公開前に Tripo の規約の原文で再確認する |
| SDXL base 1.0 | CreativeML Open RAIL++-M | ○ | 利用制限（有害用途の禁止）を守る |
| juggernautXL_ragnarokBy | CreativeML Open RAIL 系＋RunDiffusion の追加条件 | 要確認 | 有料のAPIやサービスでモデルを動かすのは要許諾。生成画像の商用利用は版ごとに表記が違うため、Ragnarok 版のモデルページを確認する |
| softsketchIllustrious_v125 | Illustrious XL 由来（Fair AI Public License 1.0-SD） | 要確認 | 生成画像の商用利用は可とする説明が多いが、原文で未確認。派生モデルの公開条件がある |
| bluePencilXLLCM_v200 | 未確認 | 要確認 | モデルページで確認する |

**運用ルール**
- 3D は Tripo で作る。Hunyuan3D は使わない（試作も含めて。2026-10-29 ユーザー「Hunyuan3D はライセンスの問題があるのでやめておこう。Tripo にして」）。
- Stable Audio で作った効果音を入れたゲームを商用で公開する前に、ユーザーが Stability AI に登録する（アカウント操作なので自動では行わない）。
- 画像生成のモデルは、この表で「要確認」のものを商用の素材に使わない。使った場合は台帳に記録し、公開前にモデルページを確認する。
- ゲーム内の既存素材の出どころ（2026-10-21 ユーザー回答）: BGM `assets/audio/bgm.mp3` は **Magnific（旧 Freepik）の AI Music Generator**、立ち絵とプロモ画像（`assets/ui/characters`、`assets/promo`、タイトル画）は **GPT Image**、効果音 `assets/audio/sfx` は **Adobe Firefly**、キャラクター音声 `assets/audio/voice` は **Irodori-TTS**。ゲーム内の既存素材の出どころは、これですべて記録済み。

| 既存素材の生成元 | 条件 | 商用 | 注意点 |
|---|---|---|---|
| Magnific AI Music Generator（BGM） | Magnific の FAQ「生成した曲の権利は利用者が持つ。有料プランなら完全な商用ライセンス付き」。**有料プランで生成（ユーザー確認済み）** | ○ | これから作る曲も有料プランで生成する |
| GPT Image（立ち絵・プロモ画像。**Codex の画像生成で作成**、ユーザー確認済み） | OpenAI 利用規約「お客様はアウトプットを所有。権利を譲渡する」 | ○ | 生成物は唯一ではなく、他の人が似た画像を得ることがある。著作権の保護までは保証されない |
| Adobe Firefly（効果音） | Adobe 公式「Firefly のモデルで作ったコンテンツは商用利用しても安全」「ロイヤリティフリー、クレジット表記不要」 | ○ | 対象は Adobe 自社の Firefly モデル。Firefly アプリ内で他社のパートナーモデルを選んだ場合は、そのモデルの条件になる |
| Irodori-TTS（キャラクター音声） | MIT（v4-Small・v4.1-Small とも） | ○ | 本人の同意なく実在の人の声を複製しない。参照音声に他人の声を使っていないこと（声質の指定文だけで作った声なら問題なし） |

紹介動画（`D:\0001_App_Dev\search_survive_promo\meibuki-intro`、2026-10-21 書き出し）の素材は、すべて商用利用できることを確認済み。

## 置き換え候補（B0-1 で埋める）

2026-10-26 に棚卸し。優先度は「プレイ中に目に入る頻度 × 今の見た目の弱さ」で付けた（高: 毎回何度も見る、中: 場面による、低: ほぼ見えない・予備）。

| 対象 | 今の状態 | 場所 | 優先度 | 状態 |
|---|---|---|---|---|
| 拾うアイテム6種（HP・MP・バースト・磁石・シールド・スピード） | 単色の多面体・球・輪・円柱・円錐 | `src/entities.js` `PICKUP_GEOMETRIES` | 高 | B1-1。2026-10-26 に HP・MP・バースト・シールドを置き換え。磁石・スピードは作り直し |
| 水没ステージの装飾（葦・草・岩） | 円錐と十二面体のインスタンス | `src/main.js` 671〜679 行付近 | 高（第2・3・5・6章で常に画面にある） | B1-6 |
| 渇きの母の吸い上げの管・しずく | 円柱と球（2026-10-26 追加。効果なので当面このまま） | `src/main.js` `spawnThirstTether` | 低 | 見た目の調整候補 |
| 経験値オーブ | 八面体（`usePrimitiveXp: true`。`assets/xp/blue_crystal.glb` は使っていない） | `src/entities.js` `ExperienceOrb` | 中（数が多いので軽さ優先） | B1-2。2026-12-26 結晶を作成、ゲームで見るまで既定はオフ |
| 卵の遠景表示 | 十二面体1つ | `src/entities.js` `EGG_LOD_GEOMETRY` | 低（遠くて小さい） | B1-5 |
| 魚形態の体 | 球＋三角錐（魚のモデルが無い時の予備） | `src/entities.js` `createFishModel` | 中（第2・3・5・6章の水中で見る。モデルの有無を要確認） | 未着手 |
| プレイヤーの予備の体 | 円柱＋十二面体＋円錐 | `src/entities.js` `createFallbackBody` | 低（モデルの読み込み失敗時だけ） | 対象外 |
| 卵・母卵の予備の体 | 十二面体 | `src/entities.js` `Egg.createFallback` | 低（読み込み失敗時だけ） | 対象外 |
| 予備の装飾（草・岩・木） | 円錐・十二面体（`usePrimitiveDecor: false` で普段は不使用） | `src/main.js` `createPrimitiveDecor` | 低 | 対象外 |
| 硬直の印 | 紫の八面体3つ | `src/main.js` `spawnStunMarker` | 低（目印として形は単純でよい） | 対象外 |
| 第1章のポンプ | 無い（台本のみ） | — | 中 | B1-7 |
| 効果音: アイテム取得、卵の孵化、母卵出現の警告、残り1分、メニューのカーソル移動、文字送り、渇きの母の吸い上げ（2026-10-27 アイテム取得と吸い上げは作成済み） | 無い（吸い上げは `motherCharge` を小さく流用） | `assets/audio/sfx`（今あるのは20種） | 中 | B2-1 に追加 |
| 声: 母卵出現・レベルアップ・残り1分の一言 | 無い | `assets/audio/voice` | 中 | B3-2 |

## 生成済み

| 日付 | 種類 | ファイル | ツール・モデル | プロンプト / 台詞 | シード | 元ファイル | 状態 |
|---|---|---|---|---|---|---|---|
| 2026-10-21 | イラスト（画風比較） | `assets_src/illust/2026-10-21/bg-softsketch.png` | Forge / softsketchIllustrious_v125（Euler a 28 steps CFG 5.5） | 白い廃墟都市・花弁状の塔・冠水・朝の光（全文は同名 JSON） | 2101 | jobs.json | 不採用（比較用） |
| 2026-10-21 | イラスト（画風比較） | `assets_src/illust/2026-10-21/bg-bluepencil.png` | Forge / bluePencilXLLCM_v200（LCM 8 steps CFG 2） | 同上 | 2101 | jobs.json | 不採用（比較用） |
| 2026-10-21 | イラスト（画風比較） | `assets_src/illust/2026-10-21/bg-juggernaut.png` | Forge / juggernautXL_ragnarokBy（DPM++ 2M 28 steps CFG 5） | 同上（concept art 向けに調整） | 2101 | jobs.json | 不採用（比較用、背景の候補モデル） |
| 2026-10-23 | 音声（戦闘開始） | `assets/audio/voice/akame/battle_start_01.mp3` | Irodori-TTS 4.1 Small（`--no-ref`、bf16） | 「前は、私が引き受ける。」＋アカメの声質指定＋「戦いの直前、静かに気合いを入れて短く言い切る。」 | 2202 | `scripts/assets/voices/2026-10-23-b3-1.json`、`assets_src/voice/2026-10-23/` | 採用（候補 2211・2212 は不採用） |
| 2026-10-23 | 音声（死亡） | `assets/audio/voice/akame/death_01.mp3` | 同上 | 「……まだ、終わって……ない……」＋「深い傷を負って倒れる。苦しそうに息を切らし、かすれた声で途切れ途切れに。」 | 2202 | 同上 | 採用（候補 2221・2222 は不採用） |
| 2026-10-23 | 音声（戦闘開始） | `assets/audio/voice/kiichigo/battle_start_01.mp3` | 同上 | 「さーて、ひと暴れしよっか！」＋キイチゴの声質指定＋「戦いの直前、楽しそうに張りのある声で。」 | 3303 | 同上 | 採用（候補 3311・3312 は不採用） |
| 2026-10-23 | 音声（死亡） | `assets/audio/voice/kiichigo/death_01.mp3` | 同上 | 「うそ……ここまで、かぁ……」＋「深い傷を負って倒れる。苦しそうに息を切らし、力なく笑うように途切れ途切れに。」 | 3303 | 同上 | 採用（候補 3321・3322 は不採用） |
| 2026-10-23 | 音声（変換のみ） | `assets/audio/voice/tsukimi/battle_start_01.mp3`、`death_01.mp3` | 既存の同名 .wav（Irodori-TTS、生成日不明）を FFmpeg で -15 LUFS の mp3 に | 「倒してやる！」「もうダメ」（Whisper の聞き取り） | — | 同名の .wav | 置換済み（同日、下の作り直しで差し替え） |

### 2026-10-23 既存の声の作り直し（ユーザーの指示「前の音声と今の音声で結構違うので作り直して」）
ツール・モデル・声質の指定は上の行と同じ（Irodori-TTS 4.1 Small、`--no-ref`、ツキミ 1101／アカメ 2202／キイチゴ 3303 の声質指定）。台詞ファイル `scripts/assets/voices/2026-10-23-remake.json`、候補は `assets_src/voice/2026-10-23-remake/`（各3シード、計42本）。台詞は前の声を Whisper で聞き取った内容に合わせた。音量は平均 -16 dB にそろえた。前の声（出どころは Irodori-TTS、生成日不明）はすべて置換済み。ツキミの .wav（`battle_start_01.wav`、`death_0*.wav`、`dying.wav`、`hit_0*.wav`、`burst_01.wav`）はゲームで使っていない古い声。

| ファイル | 台詞 | 演技の指定 | 採用シード | 備考 |
|---|---|---|---|---|
| `tsukimi/hit_01.mp3` | ああっ！ | 攻撃を受けて、短く痛みの声を上げる。 | 1141 | 「あっ！」の3本はどれも余計な語が付いたので不採用、「ああっ！」の別シードで代用 |
| `tsukimi/hit_02.mp3` | ああっ！ | 同上 | 1101 | |
| `tsukimi/dying.mp3` | もう……だめ……！ | 致命傷を受けて、苦しそうに悲鳴まじりに。 | 1101 | |
| `tsukimi/burst_01.mp3` | 行けっ！ | 必殺技を放つ瞬間、力強く短く叫ぶ。 | 1161 | 1101・1162 は後ろに余計な声 |
| `tsukimi/battle_start_01.mp3` | 倒してみせます。 | 戦いの直前、静かに決意を込めて言う。 | 1112 | 前は「倒してやる！」。丁寧語の口調に合わせて変更 |
| `tsukimi/death_01.mp3` | ……どうして…… | 深い傷を負って倒れる。苦しそうに息を切らし、かすれた声で途切れ途切れに。 | 1101 | 前は「もうダメ」（叫びと重複）。「どうして」で止まる癖に合わせて変更 |
| `akame/hit_01.mp3` | くっ！ | 攻撃を受けて、短く痛みの声を上げる。 | 2202 | |
| `akame/hit_02.mp3` | いたっ！ | 同上 | 2202 | |
| `akame/dying.mp3` | ああああっ！ | 致命傷を受けて、苦しそうに悲鳴を上げる。 | 2252 | 2202 は弱い |
| `akame/burst_01.mp3` | 行けっ！ | 必殺技を放つ瞬間、力強く短く叫ぶ。 | 2202 | |
| `kiichigo/hit_01.mp3` | いたっ！ | 攻撃を受けて、短く痛みの声を上げる。 | 3331 | |
| `kiichigo/hit_02.mp3` | んっ！ | 同上 | 3303 | |
| `kiichigo/dying.mp3` | うそっ、だめっ！ | 致命傷を受けて、苦しそうに悲鳴まじりに。 | 3351 | |
| `kiichigo/burst_01.mp3` | これで終わり！ | 必殺技を放つ瞬間、力強く楽しそうに叫ぶ。 | 3303 | |

上の表のツキミの6本は、同日に下の版で置き換えた（置換済み）。

### 2026-10-23 ツキミの声を温かく（ユーザーの指示「ツキミの声は無機質すぎるかな」）
声質の指定を「柔らかく温かみのある若い女性の声。丁寧で知的だが、感情がはっきりと声に出る。息づかいがあり、人間味のある自然な話し方。」に変更（前は「落ち着いた…静かなトーンで…」）。台詞ファイル `scripts/assets/voices/2026-10-23-tsukimi-warm.json`、候補は `assets_src/voice/2026-10-23-tsukimi-warm/`（各3シード 1201〜1203）。ツール・後処理は上と同じ。

| ファイル | 台詞 | 演技の指定 | 採用シード | 備考 |
|---|---|---|---|---|
| `tsukimi/hit_01.mp3` | うっ！ | 攻撃を受けて、思わず痛みの声が漏れる。 | 1202 | 3本とも声が2つ続いたので、最初のひと声だけを切り出した（`cut-` 付きのファイル） |
| `tsukimi/hit_02.mp3` | ああっ！ | 同上 | 1201 | 長く伸びたので先頭 0.8 秒を切り出し、フェードアウト |
| `tsukimi/dying.mp3` | もう……だめ……！ | 致命傷を受けて、苦しそうに悲鳴まじりに。 | 1201 | |
| `tsukimi/burst_01.mp3` | 行けっ！ | 必殺技を放つ瞬間、気持ちを込めて力強く叫ぶ。 | 1203 | |
| `tsukimi/battle_start_01.mp3` | 倒してみせます。 | 戦いの直前、少し緊張しながらも、自分を奮い立たせるように決意を込めて言う。 | 1203 | 1201・1202 は後ろに余計な語 |
| `tsukimi/death_01.mp3` | ……どうして…… | 深い傷を負って倒れる。悔しさと悲しさのにじむ、かすれた声で途切れ途切れに。 | 1203 | |

上の表の6本は、同日に下の版で置き換えた（置換済み）。

### 2026-10-23 ツキミの声を少し弱々しく（ユーザーの指示「ツキミの声はすこし弱弱しく」）
声質の指定を「柔らかく温かみのある若い女性の声。少し線が細く、儚げで頼りなさが残る声。丁寧で知的、感情が声ににじむ。息づかいのある自然な話し方。」に変更。台詞ファイル `scripts/assets/voices/2026-10-23-tsukimi-soft.json`、候補は `assets_src/voice/2026-10-23-tsukimi-soft/`（各3シード 1301〜1303）。後処理は上と同じ。

| ファイル | 台詞 | 演技の指定 | 採用シード | 備考 |
|---|---|---|---|---|
| `tsukimi/hit_01.mp3` | うっ！ | 攻撃を受けて、思わず小さく痛みの声が漏れる。 | 1302 | 最初のひと声を切り出し |
| `tsukimi/hit_02.mp3` | ああっ！ | 同上 | 1301 | 先頭 0.8 秒を切り出し |
| `tsukimi/dying.mp3` | もう……だめ……！ | 致命傷を受けて、か細く苦しそうに悲鳴まじりに。 | 1301 | |
| `tsukimi/burst_01.mp3` | 行けっ！ | 必殺技を放つ瞬間、精一杯の力を込めて叫ぶ。 | 1301 | |
| `tsukimi/battle_start_01.mp3` | 倒してみせます。 | 戦いの直前、不安を押し込めて、自分に言い聞かせるように小さく決意を言う。 | 1301 | |
| `tsukimi/death_01.mp3` | ……どうして…… | 深い傷を負って倒れる。悔しさと悲しさのにじむ、消え入りそうなかすれた声で途切れ途切れに。 | 1301 | |

## 2026-10-24 プレイ動画のハイライト（B6-1）
| ファイル | ツール | 元 | 設定 | 備考 |
|---|---|---|---|---|
| `promo/2026-10-24/raw/page@a369062f….webm` | Playwright `recordVideo`（`scripts/bot-play.mjs --record`） | 第1章・ツキミ、自動プレイボット | seed 3、実時間、1280×800 | 233 秒で敗北まで。git 対象外 |
| `promo/2026-10-24/highlight-9x16.mp4` | FFmpeg 8.1（`scripts/promo/cut-highlights.mjs`） | 上の録画 | 28 秒目標、7 場面、字幕は游ゴシック Bold | 1080×1920、29.8 秒、音なし。git 対象外 |
| `promo/2026-10-24/highlight-16x9.mp4` | 同上 | 同上 | 同上 | 1280×720。git 対象外 |

ゲームの画面をそのまま録ったもので、生成モデルは使っていない。投稿文の案は `promo/2026-10-24/post.md`。

## 2026-10-24 手本の声の候補（B3-3、ユーザーの指示「指定文では安定しないので、手本の声を参照させたい」）
ツール: Irodori-TTS v4.1（`Aratako/Irodori-TTS-v4.1-Small`、bf16、`--no-ref`）、`scripts/assets/irodori-batch.py`。台詞ファイル `scripts/assets/voices/2026-10-24-ref-candidates.json`。声質の指定文とシードは今のゲーム内の声と同じ（ツキミ 1301、アカメ 2202、キイチゴ 3303）。台詞は手本用に私が書いた普通の会話（ゲームには入れない）。

| 置き場所 | 内容 | 確認 |
|---|---|---|
| `assets_src/voice/2026-10-24-ref-candidates/<キャラ>-ref_0N_<調子>-s<シード>.wav` | 3人×7本（落ち着いた説明・丁寧／報告・小声・考え込む／拒む・安堵／気遣い・仲間への呼びかけ・疲れ）、各 6.1〜10.2 秒、48kHz WAV。git 対象外 | Whisper small の一致率 0.86〜1.00（全21本が台詞どおり） |

採用: ユーザーが合わない候補を消し、残ったものを手本にした（ツキミ 04・06、アカメ 02・04・05・06、キイチゴ 01・04・06・07）。`assets_src/voice/refs/<キャラ>/` にコピー済み。動作確認として、ツキミの手本 3 本（01・02・06）を参照して「倒してみせます。」「もう……だめ……！」を作れることを確かめた（`assets_src/voice/2026-10-24-ref-smoke/`、採用しない）。

## 2026-10-24 手本の声を参照したゲーム内の声（B3-3）
ツール: Irodori-TTS v4.1（`Aratako/Irodori-TTS-v4.1-Small`、bf16）、`scripts/assets/irodori-batch.py` に `refs` を指定（`--ref-wavs`、手本は上の表で採用したもの）。指定文（caption）は空にし、台詞ごとの演技の指定だけを渡した。台詞と演技の指定は前の声と同じ。台詞ファイル `scripts/assets/voices/2026-10-24-ref-remake.json`、候補は `assets_src/voice/2026-10-24-ref-remake/`（各3シード、54 本を 7 分 15 秒）。
後処理: 前後の無音を削り loudnorm -15 LUFS のあと、平均音量を -16 dB に合わせて mp3（結果 -16.0〜-18.1 dB）。置き場所は `assets/audio/voice/<キャラ>/`（最初は `voice_ref/` に置いて前の声と切り替えられるようにしたが、ユーザーが「新しい声でよい」としたので、同日に前の声とツキミの古い .wav を消して `voice/` に移した。前の声は git の履歴にある）。
選び方: 最初のシードを基本にし、文字起こしが違う・声が2つに分かれたものだけ別のシードにした（前回と違い、後ろに余計な語が付いた候補はなかった）。

| キャラ | ファイル（hit_01 / hit_02 / dying / burst_01 / battle_start_01 / death_01） | 採用シード | 長さ（秒） |
|---|---|---|---|
| ツキミ | うっ！／ああっ！／もう……だめ……！／行けっ！／倒してみせます。／……どうして…… | 1403／1401／1401／1401／1401／1401 | 0.52／0.77／1.62／0.74／1.22／0.97 |
| アカメ | くっ！／いたっ！／ああああっ！／行けっ！／前は、私が引き受ける。／……まだ、終わって……ない…… | 2401（全部） | 0.34／0.30／1.09／0.32／1.74／3.36 |
| キイチゴ | いたっ！／んっ！／うそっ、だめっ！／これで終わり！／さーて、ひと暴れしよっか！／うそ……ここまで、かぁ…… | 3402／3401／3401／3401／3401／3401 | 0.60／0.20／1.45／2.09→1.19／2.51／3.61 |

2026-10-25 余分な音の検証（ユーザーの指示「余分な音は検証して削除して」）: 18 本を音のかたまりに分け、かたまりごとに Whisper で聞き取った。キイチゴの「これで終わり！」だけ、台詞の 0.54 秒前に 0.32 秒の「ん？」が付いていた（3 シードとも先頭に「ん？」「バイバーイ！」「へっ」があった）。候補 s3401 の 0.78 秒より前を切り、同じ後処理（無音カット、loudnorm -15 LUFS、平均 -16.0 dB）で作り直した。ほかの 17 本の途切れは台詞の「……」や読点の間、語尾の息で、台詞の外の音はなかった。手本（`assets_src/voice/refs/`）も台詞の外の語はなかった（キイチゴの手本の 0.2 秒ほどの息を Whisper が「チャンネル登録をお願いいたします」と聞き違えるが、音は息）。

## 2026-10-25 アバターの口パク動画（B5-1 の評価用）
ツール: Mesh Avatar Studio（`D:\AI\Live2D_AI\mesh-avatar-studio`、MIT）の `work/render-talk.mjs`。アバターは 2026-10-20 に作った `projects/meibuki-tsukimi`・`meibuki-akame`・`meibuki-kiichigo`（元絵は `assets/ui/characters/faces/<キャラ>/normal.png`）。声は `assets/audio/voice/<キャラ>/battle_start_01.mp3`。新しい生成モデルは使っていない（乱数はスクリプト内で固定、毎回同じ結果）。
後処理: FFmpeg で声を 0.6 秒遅らせて重ねた。背景は単色 #2b3a33。

| ファイル | 内容 |
|---|---|
| `promo/2026-10-25/avatar-<キャラ>-talk.mp4` | 768×826、30fps、3.0〜4.0 秒、声つき。git 対象外 |
| `docs/devlog/img/2026-10-25-avatar-talk.png` | 3人のコマ一覧（0.4 秒ごと） |

採用: 評価用。ゲームにはまだ組み込んでいない（B5-2 で判断）。

## 2026-10-25 会話画面の動く立ち絵（B5-2）
ツール: Mesh Avatar Studio（MIT）。2026-10-20 に作ったプロジェクト `projects/meibuki-<キャラ>` の `avatar.json`・`rig.json`・`built/` を、そのまま ZIP（無圧縮）にまとめて `.mavatar` にした（形式は `mesh-avatar-studio/docs/format.md`）。新しい生成はしていない。表示には `packages/element/dist/standalone.js`（mesh-avatar-element 0.1.1、MIT、スタジオのコミット 15d3d60）を `src/vendor/mesh-avatar-element.js` に複製し、ライセンス文を `src/vendor/mesh-avatar-element.LICENSE` に置いた。

| ファイル | 内容 |
|---|---|
| `assets/avatars/tsukimi.mavatar` | 1.09MB。元絵は `assets/ui/characters/faces/tsukimi/normal.png` の上 1024×1100 |
| `assets/avatars/akame.mavatar` | 1.18MB。同上（アカメ） |
| `assets/avatars/kiichigo.mavatar` | 1.04MB。同上（キイチゴ） |

採用: ゲームの会話画面で使用。`Config.story.avatarPortraits: false` で元の静止画に戻る。

## 2026-10-26 拾うアイテムの3Dモデル（B1-1）
ツール: Forge（`juggernautXL_ragnarokBy`、DPM++ 2M、28 steps、CFG 5、1024×1024）で元絵 → Hunyuan3D-2mini turbo（形状のみ、octree 256、5 steps、seed 1234）→ Blender 5.1（`scripts/assets/blender/prep-pickups.py`、約 1200 三角形に削減、中心を原点、最長辺 1、マテリアルなし）。色はゲーム側（`PICKUP_SPECS` の色で陰影つきのマテリアル）。
元絵・途中の GLB: `assets_src/3d/2026-10-26-pickups/`（jobs.json にプロンプト全文。git 対象外）。
共通プロンプト（後半）: `, single small game item, centered, three-quarter view, whole object in frame, isolated on plain pure white background, no shadow, stylized hand-painted 3d game asset, soft natural colors, clean simple silhouette, chunky readable shape`
ネガティブ: `text, watermark, logo, multiple objects, hands, person, background scenery, ground, cast shadow, frame, border, cropped, blurry, photo of a table`

| ファイル | 元絵（シード） | プロンプト（前半） | 採用 |
|---|---|---|---|
| `assets/pickups/pickup_hp.glb`（22KB） | hp-2601 | a plump glossy red berry with a small curled green leaf on top, organic healing fruit | 採用 |
| `assets/pickups/pickup_mp.glb`（22KB） | mp-2601 | a clear teardrop-shaped seed capsule filled with glowing blue water | 採用 |
| `assets/pickups/pickup_burst.glb`（94KB、面を平らに塗るため頂点が多い） | burst-2601 | a jagged golden amber crystal shard glowing from inside, warm yellow | 採用 |
| `assets/pickups/pickup_shield.glb`（21KB） | shield-2602 | a closed pale mint translucent flower bud shell, layered petals like armor | 採用 |
| （`assets_src` のみ）pickup_magnet.glb | magnet-2601 | a smooth violet river stone with a carved spiral groove, faint lavender glow | 不採用: ゲームのカメラからは渦巻きが見えず、ただの球に見えた。元の輪の形のまま |
| — | speed-2601 / 2602 | a lime-yellow winged maple seed (samara) with a single swept wing | 不採用: 2601 は鳥の顔が出た、2602 は薄い葉で立体に向かない |

採用: ~~ゲームで使用~~ → **2026-10-29 に撤去**（下の「2026-10-29 Hunyuan3D をやめる」）。表の `assets/pickups/` のファイルはもう無い（git の履歴にだけある）。
ライセンス: juggernautXL（CreativeML Open RAIL++-M 系）と Hunyuan3D-2mini（Tencent Hunyuan Community License。地域の制限あり）。

## 2026-10-27 効果音: アイテム取得と渇きの母の吸い上げ（B2-1）
ツール: Stable Audio 3 Small-SFX（`D:\0001_App_Dev\audioMCP`、steps 8、CFG 1.0）。`scripts/assets/stable-audio-batch.py` で一括生成（プロンプトの末尾に `, no music, no speech` を自動で付ける）。
候補と jobs: `assets_src/sfx/2026-10-27/`（git 対象外）。後処理は FFmpeg（先頭の無音を削る → 長さを切る → フェード → ラウドネスを合わせる → 0.89 でリミッター）。

| ファイル | 元（シード、長さ） | プロンプト | 後処理 | 採用 |
|---|---|---|---|---|
| `assets/audio/sfx/item_pickup.wav`（0.9 秒、-15.9 LUFS） | item_pickup3_s11（3 秒） | A short bright magical pickup chime, two quick rising glassy notes with a soft sparkle tail, video game item collect sound | 0.9 秒に切り、0.6 秒から 0.3 秒のフェードアウト | 採用: 1046 Hz → 2093 Hz（ド→上のド）の2音がはっきりしていて、ノイズ寄りの `xp_pickup`（中心周波数 8.5 kHz）と聞き分けやすい |
| — | item_pickup3_s23 / s37 / s51、item_pickup2_s11 | 同上 | — | 不採用: どれも同じ 2093 Hz の音で、s11 より2音目の立ち上がりが弱い（候補として残す） |
| — | item_pickup_s11〜s51（**1.2 秒**） | 同上 | — | 失敗: 半分以上の標本が振り切れた白色雑音。短すぎる長さを指定すると壊れる（asset-pipeline.md に記録） |
| `assets/audio/sfx/thirst_drain.wav`（2.9 秒、-15.6 LUFS） | thirst_drain_s11（3.4 秒） | A deep wet sucking sound of water being drawn up through a hollow plant stem, gurgling liquid suction slowly rising in pitch, creature draining fluid | 先頭の無音 0.4 秒を削り、2.8 秒から 0.4 秒のフェードアウト | 採用: 途切れずに続き、低い成分（156 Hz）が一番強い。吸い上げの 3.4 秒にほぼ重なる |
| — | thirst_drain_s37 | 同上 | — | 次点: 途切れないが高め（556 Hz） |
| — | thirst_drain_s23 / s51 | 同上 | — | 不採用: 途中に 0.8〜1.3 秒の無音がある |

使い方: アイテム（xp 以外）を拾うと `itemPickup`、渇きの母が吸い始めると `thirstDrain`。`Config.audio.newSfx: false` で元の `xp_pickup` / `mother_charge` の流用に戻る。
ライセンス: Stable Audio 3（Stability AI Community License）。商用で公開する前の登録は上の「ライセンス」の節のとおり。
**耳での確認はまだ**（自動のサイクルでは音を聞けないので、波形・周波数・ラウドネスで選んだ）。

## 2026-10-28 画風の基準づくりの試し描き（B0-3 / B4-1）

すべて**不採用（比較用）**。手本との違いと次の手は `asset-pipeline.md` の「画風の基準」。設定とプロンプトの全文は `assets_src/illust/2026-10-28/jobs.json` と各 PNG と同名の JSON。

| ファイル | ツール・モデル | 内容 | シード | 判定 |
|---|---|---|---|---|
| `assets_src/illust/2026-10-28/world-a.png` | Forge / juggernautXL_ragnarokBy（DPM++ 2M 28 steps CFG 5） | 世界の系統。白い廃墟・花弁状の塔・逆光・霧 | 2801 | 不採用: 逆光と霧は近いが黄色すぎ、塔がゴシックの尖塔 |
| `assets_src/illust/2026-10-28/world-b.png` | 同上 | 同上 | 2802 | 不採用: 同上 |
| `assets_src/illust/2026-10-28/enemy-a.png` | 同上 | 敵の系統。棘の蔓に覆われた赤い卵・石畳・曇天 | 2811 | 不採用: 写真調でつるっとした卵、光る筋がない |
| `assets_src/illust/2026-10-28/enemy-b.png` | 同上 | 同上 | 2812 | 不採用: 同上 |
| `assets_src/illust/2026-10-28/chara-a.png` | Forge / softsketchIllustrious_v125（Euler a 28 steps CFG 5.5） | 人物の系統。青い髪のポニーテール・紺の装甲服・あおり | 2821 | 不採用: 線画寄りの淡い塗りで、手本のセル塗りと違う |

## 2026-10-29 縛り蔓に捕まったときの声（ユーザーの指示「ツタにつかまっているときのボイスも作って」）

ツール: Irodori-TTS v4.1（`Aratako/Irodori-TTS-v4.1-Small`、bf16）、`scripts/assets/irodori-batch.py`。手本は今のゲーム内の声と同じ `assets_src/voice/refs/<キャラ>/`（`--ref-wavs`、caption は空、台詞ごとの演技の指定だけ）。台詞ファイル `scripts/assets/voices/2026-10-29-vine-bind.json`、候補は `assets_src/voice/2026-10-29-vine/`（各3シード、48 本。git 対象外）。
選び方: 候補ごとに全体と音のかたまり（`top_db=35`）を Whisper small で聞き取り、台詞どおりで、台詞の前後に余分な音がないものを選んだ。キイチゴの「ちょっ、ツタ！？」は3シードとも「スター」と聞き取られたので、「ちょっと、はなしてってば！」（`bound_02b`）で作り直した。
後処理: 前後の無音を削り loudnorm -15 LUFS のあと、平均音量を -16 dB に合わせて mp3（結果 -15.5〜-16.1 dB、44.1kHz モノラル）。置き場所は `assets/audio/voice/<キャラ>/`。

| ファイル | 台詞 | 演技の指定（要約） | 採用シード | 不採用の理由（ほかのシード） |
|---|---|---|---|---|
| `tsukimi/bound_01.mp3` | きゃっ！？ | 急に巻き付かれて短い悲鳴 | 1401 | 1402 は「ギャッ」と濁る、1403 は伸びる |
| `tsukimi/bound_02.mp3` | やっ、はなして……！ | 怯えて声を上げる | 1401 | 3本とも同等 |
| `tsukimi/struggle_01.mp3` | んっ……ほどけない……！ | 振りほどこうと力む | 1403 | 1401・1402 は「届けない」と聞こえる |
| `tsukimi/struggle_02.mp3` | う、うぅっ……！ | 身をよじって力む | 1403 | 3本とも同等（うめき声） |
| `tsukimi/escape_01.mp3` | はぁ……ほどけた…… | 息を切らしてほっとする | 1403 | 1401・1402 は最後に余分な息（0.3 秒） |
| `akame/bound_01.mp3` | なっ……！ | 短く驚く | 2403 | 2401 は「うわっ」と聞こえる |
| `akame/bound_02.mp3` | からみつく……！ | 歯を食いしばって低く | 2403 | 3本とも同等 |
| `akame/struggle_01.mp3` | このっ……！ | 力ずくで短く力む | 2402 | 3本とも同等 |
| `akame/struggle_02.mp3` | ぐっ……はなれろ……！ | 苛立ちを抑えて低く力む | 2402 | 2401 は最後に余分な息、2403 は最後に余分な音 |
| `akame/escape_01.mp3` | ……抜けた。 | 息を整えて短く | 2401 | 2402 は語がやや崩れる |
| `kiichigo/bound_01.mp3` | うわっ！？ なにこれ！ | 驚いて大きな声 | 3402 | 3本とも同等 |
| `kiichigo/bound_02.mp3` | ちょっと、はなしてってば！ | 慌ててじたばた | 3401（`bound_02b`） | 3402・3403 は「ちょっと」が別の語に聞こえる |
| `kiichigo/struggle_01.mp3` | んぎぎ……っ！ | 歯を食いしばって全力で | 3403 | 3401・3402 は長い（1.4〜1.8 秒） |
| `kiichigo/struggle_02.mp3` | もうっ、しつこい！ | じたばたして文句 | 3401 | 3402・3403 は長く、語の間に余分な音 |
| `kiichigo/escape_01.mp3` | よしっ、脱出！ | 得意げに明るく | 3403 | 3401・3402 は「よしっ」が崩れて聞こえる |

使い方: 捕まった瞬間に `bound`、連打中は前の声が終わってから `struggle`（2.2 秒に1回まで）、振りほどいたら `escape`（再生中の声は止める）。捕まっている間は被弾の声を出さない。捕まったまま倒れたら声を止めて死亡の叫びへ。`Config.audio.vineVoices: false` で出さない。
**耳での確認はまだ**（音を聞けないので、文字起こしと音のかたまりで選んだ）。
## 2026-10-29 拾うアイテムの3Dモデル: 吸引石と加速の作り直し（B1-1 の続き）
ツール: 2026-10-26 と同じ（Forge `juggernautXL_ragnarokBy`、DPM++ 2M、28 steps、CFG 5、1024×1024 → Hunyuan3D-2mini turbo 形状のみ、octree 256、5 steps、seed 1234 → Blender 5.1 `prep-pickups.py`、1200 三角形）。
元絵・途中の GLB・確認画像: `assets_src/3d/2026-10-29-pickups/`（jobs.json にプロンプト全文、`sheet.jpg` が元絵8枚、`renders.jpg` が整形後5個）。
共通プロンプト（後半）は 10-26 と同じ。ネガティブに `thin, flat, paper` を足した。

| ファイル | 元絵（シード） | プロンプト（前半） | 採用 |
|---|---|---|---|
| `assets/pickups/pickup_magnet.glb`（22KB） | magnet-horseshoe-2902 | a chunky violet horseshoe-shaped magnet carved from smooth purple stone, thick U shape with two rounded prongs | 採用: ゲームのカメラから U の字に見える |
| — | magnet-horseshoe-2901 | 同上 | 不採用: 斜めから見た形で、立体にすると口が狭い |
| — | magnet-ring-2902 | a thick chunky donut-shaped violet stone ring with a large round hole in the center, smooth polished amethyst torus | 不採用: きれいな輪だが、元の輪の多面体と見分けが付かない |
| — | magnet-ring-2901 | 同上 | 不採用: ドーナツ（パンの断面）が出た |
| `assets/pickups/pickup_speed.glb`（22KB） | speed-arrow-2901 | a thick chunky lime-yellow arrowhead-shaped seed pod, plump pointed triangular nut with a rounded back | 採用: 尖った紡錘形。ゲームでは横に寝かせて速く回す |
| — | speed-arrow-2902 | 同上 | 不採用: 立体にするといびつな塊 |
| — | speed-wingseed-2901 / 2902 | a plump lime-yellow seed with two thick short swept-back wings, chunky winged nut shaped like a dart | 不採用: 2枚とも目のある鳥になった（10-26 に続き2回目。「翼」は鳥を呼ぶ） |

採用: ~~ゲームで使用~~ → **同日に撤去**（下の節）。
ライセンス: 10-26 と同じ（Hunyuan3D の地域の制限あり）。

## 2026-10-29 Hunyuan3D をやめる（ユーザーの判断「Hunyuan3D はライセンスの問題があるのでやめておこう。Tripo にして」）
- ゲームから外したもの: `assets/pickups/pickup_{hp,mp,burst,shield,magnet,speed}.glb`（10-26・10-29 の6種）。`PICKUP_MODELS`（`src/main.js`）を空にし、`Config.pickups.models.enabled: false`。拾うアイテムは元の多面体に戻った。
- リポジトリから外したもの: Hunyuan3D の出力が写った devlog の画像3枚（`2026-10-26-pickup-shapes.png`・`2026-10-26-pickups-compare.png`・`2026-10-29-pickups-compare.png`）、`scripts/assets/start-hunyuan-api.bat`・`hunyuan-img2glb.mjs`。git の履歴には残っている（履歴の書き換えはしていない）。
- 手元に残っているもの（git 対象外）: `assets_src/3d/2026-10-26-pickups/`・`2026-10-29-pickups/` の Hunyuan3D の GLB。ゲームには使わない。元絵（Forge 製）は Tripo の入力に使える。
- 2026-10-27 に試した敵（03 黒い棘の鎧）の Hunyuan3D 版は、もともとゲームに入れていない。
- 作り直しは backlog B1-1（Tripo、ユーザーがクレジットの量を決めてから）。

## 2026-10-30 ボス出現・レベルアップ・残り1分の一言（B3-2）
ツール: Irodori-TTS v4.1（`Aratako/Irodori-TTS-v4.1-Small`、bf16）、`scripts/assets/irodori-batch.py` に手本（`assets_src/voice/refs/<キャラ>/`、10-24 にユーザーが選んだもの）を `refs` で指定。指定文は空、台詞ごとの演技の指定だけ。台詞ファイル `scripts/assets/voices/2026-10-30-b3-2.json`（演技の指定の全文はここ）、候補は `assets_src/voice/2026-10-30/`（各3シード、27 本、git 対象外）。手本は以前の worktree（`search_survive_daily`）からこのフォルダの `assets_src/voice/refs/` にコピーした。
選び方（asset-pipeline.md の手順どおり）: Whisper small の文字起こし（全候補 0.75 以上。「一分→1分」「がんばろっ→頑張ろう」の表記違いは問題なし。アカメ s2502「お敷」は落とした）→ `voice-analyze.py` の声の高さと画像。後処理: 前後の 0.2 秒未満で 0.25 秒以上離れた音のかたまりを切る → loudnorm -15 LUFS → mp3（結果 -15.0〜-17.3 LUFS）。置き場所 `assets/audio/voice/<キャラ>/`。`Config.audio.cueVoices: false` で鳴らなくなる。

| キャラ | ファイル | 台詞 | 採用シード | 長さ（秒） | 選んだ理由・落とした候補 |
|---|---|---|---|---|---|
| ツキミ | `boss_appear_01.mp3` | 来ました……大きいのが。 | 1501 | 2.37 | 3本とも同じ形。1502 は末尾に短い音、自然さも 2.33 と低い |
| ツキミ | `level_up_01.mp3` | まだ、強くなれる。 | 1502 | 2.04 | 1501 は手本との近さ 0.85、1503 は高さ 237Hz で手本（285〜347）より低い |
| ツキミ | `last_minute_01.mp3` | あと一分。落ち着いて。 | 1501 | 2.20 | 高さ 327Hz が手本の範囲内。1502 は 374Hz で高め |
| アカメ | `boss_appear_01.mp3` | 大物だ。私が行く。 | 2501 | 1.87 | 低く言い切る（195Hz、手本 189〜210）。2502 は語の間に別の声、2503 は 264Hz で高め |
| アカメ | `level_up_01.mp3` | 体が軽い。 | 2502 | 0.95 | 有声 0.74 で最もはっきり。2501・2503 は息が多い |
| アカメ | `last_minute_01.mp3` | あと一分。押し切る。 | 2503 | 1.65 | 文字起こしが最も正確（0.88）。2501 は末尾に短い音、2502 は「お敷」 |
| キイチゴ | `boss_appear_01.mp3` | うわ、でっかいの来た！ | 3501 | 2.63 | 3502・3503 は 0.8 秒後ろに余分な音 |
| キイチゴ | `level_up_01.mp3` | いいね、いいね！ | 3503 | 1.94 | 3501・3502 は先頭に短い音。手本との近さも 0.83 で最も高い |
| キイチゴ | `last_minute_01.mp3` | ラスト一分、がんばろっ！ | 3502 | 1.83 | 3501・3503 は前後に余分な音がいくつも付き 3.2 秒 |

ツキミの3シードはどの台詞もほぼ同じ波形になった（手本が2本だけで、手本の調子が強く移る）。声色を変えたいときは、シードより演技の指定を変えるほうが効く。

## 2026-11-01 効果音の音量そろえ（B2-2）
ツール: FFmpeg 8.1（`D:\AI\Irodori-TTS-v4_1\tools\ffmpeg-*\bin`）、`scripts/assets/normalize-sfx.mjs`。生成ではなく既存の音の加工（元の音の出どころとライセンスは各音の元の記録のまま）。
元: `assets/audio/sfx/*.wav`（変えていない）。出力: `assets/audio/sfx-normalized/*.wav`（22 個、16bit）。`Config.audio.normalizedSfx: false` で元の音に戻る。
処理: 目標との差だけ音量を上げ下げ（`volume`）→ リミッター（-1 dB）。目標は役割ごと（よく鳴る音・メニュー -18、操作への返事 -15、大技とボス -12 LUFS）。

| ファイル | 役割 | 前 LUFS（ピーク dBFS） | 増減 dB | 後 LUFS（ピーク dBFS） |
|---|---|---|---|---|
| bird_feed | 操作 | -18.2 (0) | +3.2 | -16.4 (-0.8) |
| burst_fire | 大技 | -10.1 (0) | -1.9 | -12.0 (-1.9) |
| burst_pre | 大技 | -12.6 (0) | +0.6 | -12.3 (-0.8) |
| burst_spread | 大技 | -16.3 (-0.6) | +4.3 | -14.1 (-0.4) |
| button_cancel | メニュー | -18.5 (-10.8) | +0.5 | -18.0 (-10.3) |
| button_confirm | メニュー | -18.5 (-4.0) | +0.5 | -18.0 (-3.5) |
| egg_break | 操作 | -12.4 (0) | -2.6 | -15.0 (-2.6) |
| enemy_die | よく鳴る | -14.9 (0) | -3.1 | -18.0 (-3.1) |
| item_pickup | 操作 | -15.9 (-6.9) | +0.9 | -15.0 (-6.0) |
| kiichigo_burst | 大技 | -10.7 (0) | -1.3 | -12.0 (-1.3) |
| level_up | 大技 | -13.9 (0) | +1.9 | -12.6 (-0.7) |
| mother_charge | ボス | -10.3 (-0.3) | -1.7 | -12.0 (-2.0) |
| mother_impact | ボス | -13.7 (-0.7) | +1.7 | -12.7 (-1.0) |
| mother_release | ボス | -8.1 (0) | -3.9 | -12.0 (-3.9) |
| player_hit | 操作 | -15.6 (0) | +0.6 | -15.2 (-0.8) |
| player_shot | よく鳴る | -16.4 (-2.2) | -1.6 | -18.0 (-3.8) |
| projectile_hit | よく鳴る | -20.8 (0) | +2.8 | -19.1 (-0.9) |
| thirst_drain | 操作 | -15.6 (-1.0) | +0.6 | -15.2 (-1.0) |
| transform_bird | 操作 | -10.3 (0) | -4.7 | -15.0 (-4.7) |
| transform_human | 操作 | -11.7 (0.1) | -3.3 | -15.0 (-3.2) |
| tsukimi_burst | 大技 | -9.9 (0) | -2.1 | -12.0 (-2.1) |
| xp_pickup | よく鳴る | -17.8 (-1.7) | -0.2 | -18.0 (-1.9) |

耳での確認はまだ（ユーザーの試聴待ち）。

## 2026-11-02 手（第4章の新種）の Tripo 用の元絵（B1、E11 の専用の見た目）

- ツール: Forge（API、`scripts/assets/forge-txt2img.mjs`）。モデル **`sd_xl_base_1.0`**（CreativeML Open RAIL++-M、商用 ○。「要確認」の juggernaut は使っていない）。DPM++ 2M、30 steps、CFG 6。
- 置き場所: `assets_src/3d/2026-11-02-hand/`（`.gitignore` 対象。設定とシードは各 PNG と同名の JSON、ジョブは `jobs.json`・`jobs-v2.json`）。見比べ画像は `docs/devlog/img/2026-11-02-hand-source.jpg`。
- 1回目（`jobs.json`）: 正面 832×1216 をシード 101〜104、三面図 1344×768 をシード 201・202。プロンプトの要点は `gaunt hunched humanoid creature with extremely long thin arms hanging down to its ankles, oversized long-fingered clawed hands, ashen grey skin, black thorny vines, glowing red cracks, faceless smooth egg-shaped head split by a glowing red seam, A-pose, symmetrical, isolated on plain white background, no shadow`。
- 2回目（`jobs-v2.json`）: 細い枝が出たので `thick black vine bands`・`compact silhouette`・腕は膝まで、否定に `antlers, horns, branches, tendrils, hair, wings, thin strands, floating strings` を足し、シード 103・105・106・107。
- 候補: **`hand-front-v2-103.png`**（第一候補。輪郭がすっきりして細い部品がない。少し機械っぽい）、`hand-front-103.png`（第二候補。いちばん生き物らしく腕が長いが、肩の上に細い枝があり Tripo が壁にしやすい）。
- 不採用: 101（台座と地面つき）、102（細い蔓が多い）、104（斜め向きで影つき）、三面図 201・202（向きごとに別の生き物になり Multiview に使えない）、v2-105（脚が4本）、v2-106（右下に署名のような印、尾が2本）、v2-107（赤が出ない）。
- Tripo での生成はまだ（ユーザーの承認待ち）。

## 2026-11-03 効果音: 鳴きの声・手の掴み・吸水根の根張り（B2-1）
ツール: Stable Audio 3 Small-SFX（`D:\0001_App_Dev\audioMCP`、steps 8、CFG 1.0）。`scripts/assets/stable-audio-batch.py` で一括生成（末尾に `, no music, no speech` を自動で付ける）。
候補と jobs、周波数の見比べ画像（`grid.png`・`grid2.png`）: `assets_src/sfx/2026-11-03/`（git 対象外）。後処理は FFmpeg（先頭を切る → 長さを切る → フェード）のあと `normalize-sfx.mjs` で役割ごとの大きさにそろえた。耳での確認はまだ。

| ファイル | 元（シード、長さ） | プロンプト | 後処理 | 採用 |
|---|---|---|---|---|
| `assets/audio/sfx/crier_cry.wav`（1.8 秒、そろえた後 -18.0 LUFS、よく鳴る） | crier_cry2_s23（3 秒） | A monster croaking call, a deep frog croak that swells and ends in a short howl, creature vocalization | 0.15〜1.95 秒を切り出し、1.4 秒から 0.4 秒のフェードアウト | 採用: 途中で途切れず（ほかの3本は 1.5 秒前後で一度切れる）、倍音のある声が少しずつ上がる。主な周波数 177 Hz |
| `assets/audio/sfx/hand_grab.wav`（0.9 秒、-15.9 LUFS、操作） | hand_grab_s23（2 秒） | A fleshy creature hand suddenly grabbing and clamping, a wet slap followed by a tight leathery squeeze and creak, monster grab | 0.15〜1.05 秒、0.65 秒から 0.25 秒のフェードアウト | 採用: 4本とも「叩く音＋締める音」の2つの山。s23 がいちばん低く（主な周波数 334 Hz）肉っぽい。元が小さい（-32 LUFS）ので +17 dB 上げている |
| `assets/audio/sfx/root_dry.wav`（1.3 秒、-16.5 LUFS、操作） | root_dry2_s37（3 秒） | Dry earth cracking and crumbling, wooden roots creaking, ground splitting | 0.15〜1.45 秒、1.0 秒から 0.3 秒のフェードアウト | 採用: ひび割れの細かい粒が並ぶ。4本のうち出だしがいちばん強い |
| — | crier_cry2_s11 / s37 / s51、hand_grab_s11 / s37 / s51、root_dry2_s11 / s23 / s51 | 同上 | — | 次点（候補として残す） |
| — | crier_cry_s11〜s51、root_dry_s11〜s51（**2.5 秒**、長く説明的なプロンプト） | `A strange creature's eerie warbling call, ...`、`Roots burrowing into dry soil, ...` | — | 失敗: 8本とも最初から最後まで同じ大きさ（-30 dB 前後）の広い帯域の雑音。短いプロンプト・3 秒で作り直したら正常（asset-pipeline.md に記録） |

## 2026-11-04 画風の基準づくりの試し描き 2回目（B4-1 の続き）

すべて**不採用（比較用）**。設定とプロンプトの全文は `assets_src/illust/2026-11-04/jobs.json`（1巡目）・`jobs2.json`（2巡目）と各 PNG と同名の JSON。見比べ画像は `docs/devlog/img/2026-11-04-style-compare.jpg`・`-compare2.jpg`。
ライセンスの注意: juggernautXL_ragnarokBy は商用の条件が「要確認」、sd_xl_base_1.0 は商用 ○。

| ファイル | ツール・モデル | 内容 | シード | 判定 |
|---|---|---|---|---|
| `assets_src/illust/2026-11-04/world-jugg-a.png` / `-b.png` | Forge / juggernautXL_ragnarokBy（DPM++ 2M 28 steps CFG 5、1344×768） | 世界。`golden` を外し `pale cream light, cool teal shadows`、塔を `curved white petal-like structures` に言い換え、否定に `gothic, spires` | 110401 / 110402 | 不採用: 花弁の形は出た（a）。黄色と尖塔は消えた。ただ**蔦の緑が濃すぎ**、逆光と奥の霞が弱い |
| `assets_src/illust/2026-11-04/world-base-a.png` / `-b.png` | Forge / sd_xl_base_1.0（DPM++ 2M 30 steps CFG 6） | 同上 | 110401 / 110402 | 不採用: 平たいイラスト調で緑一色。細密さがない |
| `assets_src/illust/2026-11-04/enemy-jugg-a.png` | juggernautXL（1巡目と同じ設定） | 敵。`dense bramble of black thorny vines, emissive red cracks`、否定に `photo, smooth, plain` | 110411 | 不採用: 黒い棘の巣に包まれた赤い卵は近いが、筋が光らない。写真寄り |
| `assets_src/illust/2026-11-04/enemy-base-a.png` | sd_xl_base_1.0 | 同上 | 110411 | 不採用: 木の根に絡んだ赤い卵。光る筋なし |
| `assets_src/illust/2026-11-04/world2-a.png` / `-b.png` | juggernautXL | 世界。`sparse ivy, pale sage moss, bright hazy white sky, thick white mist, low saturation`、否定に `lush green jungle, saturated green` | 110421 / 110422 | 不採用: 色は手本の白・クリームに近づき、水の映り込みと霧も出た。ただ**白と灰色だけになり、空の暖色・奥行き・細密さが消えた**（3D の描画のよう） |
| `assets_src/illust/2026-11-04/enemy2-a.png` / `-b.png` | juggernautXL | 敵。`crimson thorn vines, glowing red veins, red light leaking from deep cracks`、否定に `bare branches, tree` | 110431 / 110432 | 不採用: 割れ目から赤い光が漏れるようになった。ただ卵が**灰色の石**になり、赤い蔓は足元だけ。手本の「赤い棘の蔓に覆われた卵」とは違う |

## 2026-11-05 群れ鳥・割れ殻の Tripo 用の元絵（B1-8、失敗）

生成できず、ファイルはない。ジョブ（sd_xl_base_1.0、DPM++ 2M 30 steps CFG 6、群れ鳥 1024×1024 シード 501〜503、割れ殻 832×1216 シード 511〜513、プロンプト全文つき）は `assets_src/3d/2026-11-05-swarmbird-splitshell/jobs.json`。Forge が最初のモデル読み込みで落ちた（空きメモリ 2.6 GB。asset-pipeline.md に記録）。

## 2026-11-06 ボスを倒したときの一言（B3-8）
ツール: Irodori-TTS v4.1（`Aratako/Irodori-TTS-v4.1-Small`、bf16）、`scripts/assets/irodori-batch.py`、手本は `assets_src/voice/refs/<キャラ>/`（10-30 と同じ組み合わせ）。指定文は空、台詞ごとの演技の指定だけ。台詞ファイル `scripts/assets/voices/2026-11-06-boss-down.json`（演技の指定の全文）、候補は `assets_src/voice/2026-11-06/`（各3シード、9 本、git 対象外）。
選び方: Whisper small（transformers の pipeline）の文字起こし → `voice-analyze.py` の声の高さと画像（`tmp/voice-analysis/2026-11-06/`）。後処理: 前後の無音カット → loudnorm -15 LUFS → mp3（結果 -15.0〜-16.9 LUFS）。置き場所 `assets/audio/voice/<キャラ>/boss_down_01.mp3`。`Config.audio.bossDownVoice: false` で鳴らなくなる。

| キャラ | ファイル | 台詞 | 採用シード | 長さ（秒） | 選んだ理由・落とした候補 |
|---|---|---|---|---|---|
| ツキミ | `boss_down_01.mp3` | ……止まった。終わった、の？ | 1601 | 2.96 | 3本とも文字起こし一致。1601 だけ語尾が上がり「？」と聞き取られた（問いかけになっている）。「止まった」と「終わった」の間に約 1 秒の間（「……」の間として残した）。高さ 303Hz（手本 285〜347） |
| アカメ | `boss_down_01.mp3` | 片付いた。次。 | 2602 | 1.50 | 3本とも一致。2602 は手本との近さ 0.966 で最も近く、高さ 215Hz（手本 189〜210 に近い）。2601 は 233Hz・有声 0.45 |
| キイチゴ | `boss_down_01.mp3` | よっしゃ、割ってやった！ | 3603 | 2.35 | 3601・3602 は「割って」が「終わって」と聞き取られた。3603 は「わってやったー」。高さ 507Hz は叫び声の範囲（450〜520） |

## 2026-11-08〜09 新種とボスの 3D モデル 8 体（Tripo、受け取り用のチャットで生成）
ユーザーの指示「`enemy_draft` から作られていない敵の造形を選んで Tripo で作って」→ 候補を見せて「第一候補で作って」（2026-11-08）。
ツール: Tripo Studio の Smart Mesh **P2.0**、**Multiview**（前・左・右・後ろ）、**Quad**、テクスチャ 2k、GLB で書き出し。費用は 1 体あたり生成 100＋テクスチャ 20 クレジット（8 体で 960）。書き出し後の残りは 1200。
元絵: `enemy_draft/turnarounds/` の三面図（Forge 製、ユーザーが用意したもの）を、絵と絵のすき間で前・横・後ろに切り分け、正方形 1024 にした。左は右の左右反転。手は細い垂れ糸を消してから渡した（Tripo が糸を壁にするため）。切り分けた絵は `assets_src/tripo/2026-11-09-enemies/views/<名前>/`（手の消す前は `hand_raw/`）、一覧は `views/views_sheet.jpg`。
GLB の置き場所: `assets_src/tripo/2026-11-09-enemies/<名前>.glb`（git 対象外。Tripo から書き出したままの元）。

| 敵（設定の名前） | GLB | 元絵 | 面数の指定 → 結果 | メモ |
|---|---|---|---|---|
| 足跡 `footprint`（第2章） | `footprint.glb` | `46_00068-4113397219_rose_hood_coat_tail_3view.png` | 2000 → 2244 | 頭に薔薇のフードの外套、長い尾 |
| 群れ鳥 `swarmbird`（第2章） | `swarmbird.glb` | `92_00230-4113397646_ivory_redwing_crawler_3view.png` | 1500 → 1698 | 白い体に赤い翼。翼の付け根に赤い花 |
| 割れ殻 `splitshell`（第3章） | `splitshell.glb` | `89_00224-4113397640_black_hunched_moth_bat_beast_3view.png` | 2000 → 2231 | 黒い背の丸い獣、背に赤い花の帯 |
| 鳴き `crier`（第4章） | `crier.glb` | `87_00219-4113397370_black_redvein_skull_quadruped_3view.png` | 2000 → 2241 | 頭蓋骨の顔、黒い体に赤い筋 |
| 手 `hand`（第4章） | `hand.glb` | `40_00060-4113397476_ivory_black_drooping_root_moth_3view.png`（糸を消した版） | 2000 → 2121 | 垂れた腕と翅、足元に赤い花 |
| 吸水根 `rootsucker`（第5章） | `rootsucker.glb` | `75_00177-4113397328_ivory_skull_thorn_tree_totem_3view.png` | 2000 → 2106 | 頭蓋骨の顔の幹、頭に赤い花と棘 |
| 白蓮の核 `whiteLotusCore`（第6章ボス） | `lotus_core.glb` | `84_00206-4113397357_ivory_eye_flower_stilt_hunter_3view.png` | 8000 → 10000 | 目のある花の頭、細長い脚 4 本。いちばんきれいに出た |
| 白蓮の花弁（核が産む） | `lotus_petal.glb` | `24_00038-4113397189_floating_flower_blades_3view.png` | 2000 → 1868 | 赤い花と刃の葉。下の細い根は少し崩れている |

**骨とモーション（2026-11-09、受け取り用のチャット。ユーザー「ボーンとゲームへの組み込みをお願いします」）**
- `scripts/blender/build_tripo_enemies.py <名前> <元.glb> <出力.glb>` で、体ごとの骨（`SPECS`）を入れ、idle・walk・attack・hit・die の 5 つを付けた。テクスチャは 2k → 1k に縮小。確認は `scripts/blender/render_anim_sheet.py`（クリップ×コマを正面と横から並べる）。
- 骨の重みは Blender の自動（ヒート）が Tripo の体では 3 通り試してすべて失敗したので、`enemy_anim_lib.rig_mesh_auto`（骨の線分までの距離で重みを付け、辺に沿ってならし、小さな破片は 1 本の骨に固定）を使った。
- 灰色の読み残しは目立たなかったので塗り直していない。花弁の崩れた根はそのまま揺らしている。白蓮の核は 1 万面のまま（1 体だけなので減らしていない）。
- 出力: `assets/enemies/tripo/<名前>_anim.glb`（足跡 416 KB・鳴き 364 KB・群れ鳥 392 KB・割れ殻 404 KB・手 468 KB・吸水根 404 KB・白蓮の核 1.3 MB・白蓮の花弁 384 KB）。
- ゲーム: `src/main.js` の `GAMEPLAY_MODELS`（`*Tripo`、高さは足跡 1.8・鳴き 1.75・群れ鳥 0.75・割れ殻 1.7・手 2.0・吸水根 1.9・核 4.6・花弁 5.6×0.5）。`Config.visuals.tripoEnemyModels: false` か URL の `?tripoEnemies=0` で元の仮の体（色違いの体・母卵）に戻る。各種の光（膨らむ・腕・根・群れ鳥が気づいたとき）は絵の色を残したまま自発光で出す。核と花弁は回らずにプレイヤーを向き、核は衝撃波・吸い込みの予告、花弁は産んだときに attack を流す。画面: `docs/devlog/img/2026-11-09-tripo-enemies.png`・`2026-11-09-tripo-lotus.png`。
- 2026-11-12 見直し: ゲームの中で 6 種を並べて見たところ、鳴きが一面の紫、割れ殻が薄茶に見えた（普段から乗せる自発光が黒い体を塗りつぶす）。普段の光を鳴き 0.2 → 0.04、割れ殻 0.08 → 0.02 に下げ、絵の色（黒に赤い筋・花）が出るようにした（`src/entities.js` の `TRIPO_ENEMY_MODELS`）。鳴きが膨らむときの紫はそのまま。GLB は変えていない。大きさと動きは直す所なし。比較: `docs/devlog/img/2026-11-12-tripo-glow-before-after.png`。

## 2026-11-10 効果音: 魚の噛みつき・割れ殻の割れ・群れの母の起き上がり（B2-1 の続き）
ツール: Stable Audio 3 Small-SFX（steps 8、CFG 1.0）。`scripts/assets/stable-audio-batch.py` で 3 音 × 4 シード（11・23・37・51）。候補と jobs、周波数の見比べ画像 `grid.png`: `assets_src/sfx/2026-11-10/`（git 対象外。画像は `docs/devlog/img/2026-11-10-sfx-spectrum.png` にも置いた）。12 本とも振り切れ・一面の雑音はなかった。後処理は FFmpeg（先頭の無音を切る → 長さを切る → フェード）のあと `normalize-sfx.mjs`。`Config.audio.newSfx: false` で元の流用に戻る。耳での確認はまだ。

| ファイル | 元（シード、長さ） | プロンプト | 後処理 | 採用 |
|---|---|---|---|---|
| `assets/audio/sfx/fish_bite.wav`（0.75 秒、そろえた後 -15.4 LUFS、操作） | fish_bite_s37（2 秒） | An underwater bite, a sharp wet chomp of teeth with a bubbly splash, creature biting under water | 先頭の無音を切り 0.75 秒、0.55 秒から 0.2 秒のフェードアウト | 採用: 水泡の細かい音が並ぶ。4 本のうち山がいちばん早く（0.3 秒）短い。水門の母を魚形態で噛んだとき（`onFloodgateBite`、元は `birdFeed`） |
| `assets/audio/sfx/shell_crack.wav`（0.9 秒、-20.1 LUFS、操作） | shell_crack_s37（2 秒） | A hard eggshell cracking and splitting in two, sharp brittle crack with small fragments falling | 先頭の無音を切り 0.9 秒、0.65 秒から 0.25 秒のフェードアウト | 採用: 鋭い割れの音が数回続く（主な周波数が高い、重心 8.8 kHz）。4 本のうち最初の割れがいちばん強い。割れ殻がバーストで割れたとき（`onSplitshellBurst`、元は撃破音だけ）。尖った音なのでリミッターで目標（-15）に届かず -20 |
| `assets/audio/sfx/swarm_rise.wav`（2.6 秒、-12.4 LUFS、大技・ボス） | swarm_rise_s11（3 秒） | A monster rising again, a low rumbling groan swelling up with a creaking shell and a short roar | 先頭の無音を切り 2.6 秒、2.1 秒から 0.5 秒のフェードアウト | 採用: 低いうなり（重心 317 Hz）が 1.3 秒にかけて膨らんで引く。4 本のうち膨らみの形がいちばんはっきり。群れの母の姉妹が起き上がったとき（`onSwarmMemberRevive`、元は `motherCharge`） |
| — | fish_bite・shell_crack・swarm_rise の s11 / s23 / s51（採用以外） | 同上 | — | 次点（候補として残す） |

## 2026-11-11 強化アイコンの見直し（B4-2、生成なし）
空きメモリ 5.8 GB のため Forge は起動せず、今ある 12 個（`assets/ui/upgrade-icons/*.png`、512×512、白とシアンの平らな絵）を実際の表示の大きさ（68・58・32 px）で見比べた。見比べ画像: `docs/devlog/img/2026-11-11-upgrade-icons-review.png`。

| ファイル | 元 | 処理 | 採用 |
|---|---|---|---|
| `assets/ui/upgrade-icons/seeds-clean.png` | `seeds.png`（最初からある絵。作ったツールの記録なし） | Pillow で右側の切り残しのかけら（x 418〜456、y 210〜286）を消し、種3つを中央に寄せて長辺 400 px に拡大。生成はしていない | 採用。`Config.visuals.cleanedUpgradeIcons: false` で元の `seeds.png` に戻る |

見比べで分かったこと（直すのは次回以降、backlog B4-2）:
- 画風は 12 個でそろっている（白い形＋シアンの差し色）。Forge の絵に替えるより、この型のまま足りない分を足すほうがそろう。
- 細くて小さく見える: `speed`（絵が占める割合 10%）、`pierce`（9%）。58 px では線が 2〜3 px。
- 意味が伝わりにくい: `damage` は剣（このゲームの攻撃は種の射撃）、`dive` は葉か矢印に見える、`speed`（攻撃速度）と `move`（移動速度）が言葉でも絵でも紛らわしい。
- 絵が無い: 章をまたぐ引き継ぎ強化 15 個（`ChapterRewards`）は文字だけ。

## 2026-11-16 第1章の給水ポンプ（B1-7、Blender で手作り、生成なし）
生成ツールは使っていない。Blender 5.1 のスクリプトで基本の形（箱・円柱・輪）を組み合わせて作った。元絵も外部サービスも無いので、商用の条件の心配はない。
作り方: `"C:\Program Files\Blender Foundation\Blender 5.1\blender.exe" -b --factory-startup -P scripts/blender/build_chapter1_pump.py -- <出力.glb> [<確認画像.png>]`（約 15 秒。確認画像は斜めと真上の 2 枚）。

| ファイル | 中身 | 採用 |
|---|---|---|
| `assets/background/chapter1_pump.glb`（135 KB、3848 三角形） | コンクリートの台（苔の板 4 枚）、青緑の塗装が剥げたポンプの胴、黒いモーター（冷却のひだ）、灰色の送水管（上に立ち上がって奥の地面へ）、地面沿いの取水管、上から見える赤い弁ハンドル、シアンに光る水の窓。ノードは `PumpBody`・`PumpRotor`（はずみ車。ゲームが X 軸で回す）・`PumpGlow`（光を 1.0〜2.2 で脈打たせる） | 採用。第1章だけ、出発点の北東（x 6.5、z -5.5）に 1.2 倍で置く。見た目だけで当たり判定・耐久値は無い。`Config.visuals.chapterPump: false` か URL の `?pump=0` で置かない |

## 2026-11-15 強化アイコン `speed`・`pierce` の描き直し（B4-2 の続き、生成なし）
11-11 の見比べで「細くて小さい」（絵の占める割合 9〜10%、58 px で線が 2〜3 px）とした 2 つを、今の型（白い形＋シアンの差し色、透明背景 512×512）のまま Pillow で描き直した。生成ツールは使っていない。スクリプト: `scripts/assets/redraw-upgrade-icons.py`（4 倍の大きさで描いて縮める）。

| ファイル | 元 | 中身 | 採用 |
|---|---|---|---|
| `assets/ui/upgrade-icons/speed-bold.png` | `speed.png` | 種（尾に V の切れ込み）を高さ約 1.5 倍に。後ろの速さの線 3 本をシアンで太さ 28 px | 採用。`Config.visuals.cleanedUpgradeIcons: false` で元の `speed.png` に戻る |
| `assets/ui/upgrade-icons/pierce-bold.png` | `pierce.png` | 矢の軸を 32 px に、貫かれる 2 体の楕円を高さ 176 px に、矢じりをシアンの大きな三角に。楕円と軸の境に透明の細い隙間 | 採用。同上で元の `pierce.png` に戻る |

## 2026-11-13 HP が 3 割を切ったときの一言（B3-9）
ツール: Irodori-TTS v4.1（`Aratako/Irodori-TTS-v4.1-Small`、bf16）、`scripts/assets/irodori-batch.py`、手本は `assets_src/voice/refs/<キャラ>/`（11-06 と同じ組み合わせ）。指定文は空、台詞ごとの演技の指定だけ。台詞ファイル `scripts/assets/voices/2026-11-13-low-hp.json`（演技の指定の全文）、候補は `assets_src/voice/2026-11-13/`（各 3 シード、9 本、git 対象外）。生成は読み込み込みで 2 分 8 秒。
選び方: Whisper small（transformers の pipeline）の文字起こし → `voice-analyze.py` の声の高さと画像（`tmp/voice-analysis/2026-11-13/`）。後処理: 前後の無音カット → loudnorm -15 LUFS → mp3。置き場所 `assets/audio/voice/<キャラ>/low_hp_01.mp3`。`Config.audio.lowHpVoice: false` で鳴らなくなる（その被弾では普段の被弾の声）。

| キャラ | ファイル | 台詞 | シード | 長さ（秒） | 選んだ理由 |
|---|---|---|---|---|---|
| ツキミ | `low_hp_01.mp3`（-14.9 LUFS） | まだ……倒れません。 | 1703 | 2.43 | 3 本とも文字起こし一致。1701・1702 は「まだ」のあとに 0.2 秒ほどの息の音が残る。1703 だけきれい。高さ 302Hz（手本 285〜347）。「まだ」と「倒れません」の間に約 1.1 秒の間（「……」として残した） |
| アカメ | `low_hp_01.mp3`（-15.0 LUFS） | ……かすり傷だ。 | 2701 | 0.78 | 2701 だけ「かすりキズだ」と聞き取られた（2702「かすりキズナー」、2703「かすりキスだ」）。高さ 216Hz（手本 189〜210 に近い） |
| キイチゴ | `low_hp_01.mp3`（-13.5 LUFS） | いったた……まだまだ！ | 3703 | 3.33 | 一致率 0.94 で最も高い（3701「いっと、まだまだ」、3702「いっとっと」で「いったた」が崩れた）。高さ 347Hz（手本 287〜417） |

## 2026-11-17 効果音: 卵の孵化・ボス出現の警告・残り1分の警告（B2-1 の続き）
ツール: Stable Audio 3 Small-SFX（steps 8、CFG 1.0）。`scripts/assets/stable-audio-batch.py` で 3 音 × 4 シード（11・23・37・51）、残り1分だけ作り直して計 20 本。候補・jobs（`jobs.json`、`jobs-retry.json`）・周波数の見比べ画像: `assets_src/sfx/2026-11-17/`（git 対象外。画像は `docs/devlog/img/2026-11-17-sfx-spectrum.png`）。後処理は FFmpeg（前後の無音を切る → 0.04 秒のフェードアウト）のあと `normalize-sfx.mjs`。`Config.audio.newSfx: false` で鳴らない（3 つとも元は無音）。耳での確認はまだ。

| ファイル | 元（シード、長さ） | プロンプト | 採用 |
|---|---|---|---|
| `assets/audio/sfx/egg_hatch.wav`（0.9 秒、そろえた後 -18.3 LUFS、よく鳴る音） | egg_hatch_s23（2 秒） | A small egg hatching, a soft wet shell crack followed by a short slimy squelch, small creature emerging | 採用: 割れの音（0.3 秒ぶん）のあとに湿った音が 0.3 秒続き、4 本のうち後半がいちばん残る。重心 7.9 kHz の軽い音。プレイヤーから 24 以内の卵が孵ったとき（`spawnEnemyFromEgg`、0.6 秒に 1 回まで、音量 0.5、距離は `Config.audio.eggHatchSfxRange`） |
| `assets/audio/sfx/boss_warning.wav`（2.6 秒、-12.2 LUFS、大技・ボス） | boss_warning_s23（3 秒） | A deep ominous warning horn, one long low alarm blast with a heavy sub rumble, giant monster approaching | 採用: 低い響き（重心 198 Hz、200 Hz 未満が 88%）が 0.3 秒で山になり 1.1 秒まで保ってから引く。4 本のうち保つ時間がいちばん長い。ボスが出たとき（`spawnMotherEgg`、声の `bossAppear` と同時） |
| `assets/audio/sfx/time_warning.wav`（2.2 秒、-15.8 LUFS、操作） | last_minute_c_s37（3 秒） | A clock ticking fast four times then a single low gong hit | 採用: 鐘のような打音が 5 回（0・0.3・0.9・1.3・1.6 秒）鳴って引く。4 本のうち打音の間隔がそろい、頭に無音がない。**残り 30 秒**でボスがまだ立っているとき（`Config.audio.timeWarningSeconds`、0 で鳴らない。音量 0.7）。残り 1 分はボスの出現（180 秒）と同じ瞬間で、角笛と声 2 本に重なるので 30 秒に移した |
| — | last_minute_s11〜51・last_minute_b_s11〜51（どちらも 2.5 秒） | An urgent alert signal, three quick tense metallic ticks then a short rising warning tone, countdown alarm ／ Three quick warning bell strikes, a small metal alarm bell ringing three times | **不採用: 8 本とも最初から最後まで同じ大きさの雑音**（0.1 秒ごとの音量が -20〜-27 dB で平ら）。プロンプトを短くしても直らず、長さを 3 秒にしたら直った |
| — | ほかの候補（egg_hatch・boss_warning・last_minute_c の採用以外） | 同上 | 次点（候補として残す） |

## 2026-11-18 引き継ぎ強化のアイコン（B4-2 の続き、生成なし）
章のクリア後に選ぶ引き継ぎ強化 15 個（`ChapterRewards`）に、今は文字しか無かったのでアイコンを付けた。11-11 の方針どおり Forge では描かず、強化アイコンと同じ型（白い形＋シアンの差し色、透明背景 512×512）を Pillow で描いた。スクリプト: `scripts/assets/draw-reward-icons.py`（4 倍の大きさで描いて縮める）。見比べ: `docs/devlog/img/2026-11-18-reward-icons.png`（上段が既存の強化アイコン、下段が今回の 6 個）。
表示は `Config.visuals.carryOverIcons`（false で元の文字だけ）。「この章で取った強化」の側は、その強化のアイコン（`cleanedUpgradeIcons` の差し替えも反映）を出す。

| 引き継ぎ強化 | アイコン | 中身 |
|---|---|---|
| ポンプの守り（第1章） | `assets/ui/reward-icons/pumpGuard.png`（新） | 白い盾の中にシアンの水滴 |
| 給水の列（第1章） | 既存 `hp.png` | 最大 HP |
| 見回りの足（第1章） | 既存 `move.png` | 移動速度 |
| シラユリの記録（第2章） | `reward-icons/shirayuriRecord.png`（新） | 開いた帳面とシアンのしおり |
| 残された手順（第2章） | `reward-icons/leftProcedure.png`（新） | 砂時計（シアンの砂）。バーストの再使用時間 |
| 研いだ種（第2章） | 既存 `damage.png` | 自動攻撃の威力 |
| 水底の息（第3章） | 既存 `birdCost.png` | 変身の MP 消費 |
| 深い呼吸（第3章） | 既存 `mp.png` | 最大 MP |
| 水面を割る（第3章） | 既存 `dive.png` | 急降下 |
| 根の誓い（第4章） | 既存 `regen.png` | 卵を食べたときの回復 |
| 夜の鼓動（第4章） | 既存 `pulse.png` | 範囲パルス |
| 芽吹く種（第4章） | 既存 `seeds.png`（掃除した版） | 種が 1 つ増える |
| 運ばれた水（第5章） | `reward-icons/carriedWater.png`（新） | 白い卵にシアンのひび。母卵へのダメージ |
| 踏みしめる足（第5章） | `reward-icons/firmSteps.png`（新） | 地面を踏むブーツと、かかとで止まるシアンの衝撃波 |
| 見分ける目（第5章） | `reward-icons/seeingEye.png`（新） | 白い目とシアンの瞳。擬態卵の硬直 |

## 2026-10-26 敵とボスの3Dモデル（Tripo）
ユーザーの指示「enemy_draft/turnarounds の敵を Tripo で3D化し、今のゲームに合うか判断して適材適所で実装する」。三面図10枚から4体を選んで生成。
ツール: Tripo Studio（Smart Mesh **P2.0**、Multiview: 三面図を前・左・後ろ・右の4枚に切り分けて入力、**Quad 2000 面**＝ゲームでは約 3300〜4000 三角形、テクスチャあり）→ GLB（テクスチャ 2k）で書き出し → Blender 5.1 で骨とモーションを付ける（`scripts/blender/build_<名前>_animations.py`）。
費用: 1体 100 クレジット＋テクスチャ 20 クレジット。4体で 480（残り 2720）。
元の三面図: `enemy_draft/turnarounds/`、切り分けた4枚: `enemy_draft/tripo_views/<番号>/`、書き出したままの GLB: `assets_src/tripo/`（git 対象外）。

| ファイル | 元の三面図 | ゲームでの役 | 三角形 | 採用 |
|---|---|---|---|---|
| `assets/enemies/ivory_dragonfly_rtp.glb` → `ivory_dragonfly_anim.glb` | 04 白骨のトンボ人形 | スナイパー（`sniper`。今までは射撃の敵の色違い） | 3497 | 採用。モーション5種（attack は右腕を突き出す狙撃） |
| `assets/enemies/bat_rat_rtp.glb` → `bat_rat_anim.glb` | 10 赤い翼の獣 | 水辺の飛ぶ敵（`dragonfly`。今までは円錐） | 3972 | 採用。宙に浮かせ（`hoverHeight` 0.85）、idle・walk は羽ばたき。死ぬと地面に落ちる |
| `assets/enemies/armored_beetle_rtp.glb` → `armored_beetle_anim.glb` | 01 葉を背負った甲殻獣 | 水辺の跳ねる敵（`frog`。今までは円錐） | 3303 | 採用。attack はゲームの跳躍 0.75 秒に合わせた跳びかかり |
| `assets/mother/rose_cocoon_rtp.glb` | 05 薔薇の繭 | 第5章のボス「渇きの母」の体（今までは母卵と同じ） | 3194 | 採用。動かないので骨なし |
| — | 02・03・06・07・08・09 | — | — | 未生成。07 は細い脚が上からの視点で見えにくいので不採用。02・06・08・09・03 はまだ無い敵（鳴き・吸水根・水門の母・手・影法師・守護者の別形）の候補として保留 |

元に戻すには `src/main.js` の `GAMEPLAY_MODELS` から該当の行を消す（スナイパーは射撃の敵の色違い、飛ぶ敵・跳ねる敵は円錐、渇きの母は母卵に戻る）。

### 2026-10-27 追加: 第2章・第4章のボス
ユーザーの指示「一枚目を群れの母に　２枚目を追い手に　tripoとblenderで作って実装して」。設定は上と同じ（P2.0・Multiview・Quad 2000 面・テクスチャあり）。2体で 240 クレジット（残り 2480）。

| ファイル | 元の三面図 | ゲームでの役 | 三角形 | 採用 |
|---|---|---|---|---|
| `assets/mother/bat_neck_beast_rtp.glb` → `bat_neck_beast_anim.glb` | 20 黒衣の長首翼獣 | 第2章のボス「追い手」（`pursuerBody`） | 3562 | 採用。Tripo が色を読めず灰色の板になった頭の左右のひげ（155 面）は消した。モーション5種（attack は 2.6 秒の産卵: 首と翼を持ち上げて胸を開く） |
| `assets/mother/spider_lily_rtp.glb` → `spider_lily_anim.glb` | 16 浮遊する彼岸花 | 第4章のボス「群れの母」の体（`swarmMotherBody`、3体） | 2466 | 採用。灰色になった所を塗り直した（花の高さは赤、触手は骨の白）。モーション6種（die は倒れて復活を待つ姿、revive で起き上がる） |
| `assets/enemies/tadpole_rtp.glb` → `tadpole_anim.glb` | 水の生き物の三面図（2026-10-28）オタマジャクシ | 水の敵 tadpole（`tadpoleEnemy`。水門の母が流す列もこれ） | 3028 | 採用。Quad 1500 面（約 3000 三角形）。尾を振って泳ぐ idle / walk、突っ込む attack、腹を上にする die（`build_tadpole_animations.py`） |
| `assets/enemies/dragonfly_nymph_rtp.glb` → `dragonfly_nymph_anim.glb` | 同 ヤゴ | 水の敵 dragonflyLarva（`larvaEnemy`） | 3130 | 採用。Quad 1500 面。三脚歩行の walk、下あごを突き出す attack、ひっくり返る die（`build_dragonfly_nymph_animations.py`）。三面図の横の絵の尾毛が後ろの絵に重なっていたので、切り分けは手で範囲を決めた |
| `assets/eggs/eye_eggs.glb` | 同 水中の目玉卵 | 水中の卵（`aquaticEgg`） | 3177 | 採用。Quad 1500 面。Tripo のテクスチャ生成がサーバーエラー（error.11000）で2回通らなかったので、色なしで書き出し、目の模様を Blender で描いた（`scripts/blender/paint_eye_eggs.py`）。骨なし |
| `assets/mother/jellyfish_stalk_rtp.glb` → `jellyfish_stalk_anim.glb` | 06 茎の生えたクラゲ | 第3章のボス「水門の母」（`floodgateMotherBody`） | 3247 | 採用。最初は垂れ糸が円柱の壁になったので、糸を消した絵（`scripts/assets/strip-hanging-strings.py`）で作り直した（2回で 220 クレジット、残り 2260）。モーション6種（surface は浮上、stun は気絶のループ）。根は動かさない |

元に戻すには `GAMEPLAY_MODELS` の `pursuerBody`・`swarmMotherBody`・`floodgateMotherBody` を消す。水の敵と水中の卵は `tadpoleEnemy`・`larvaEnemy`・`aquaticEgg` を消すと元の円錐と黒い種の卵に戻る（3体で 340 クレジット、残り 1920）（母卵の見た目に戻る。動きは第2章・第4章の `boss` を `motherEgg` にすると母卵に戻る）。

## 2026-10-29 鳥形態の3Dモデル（キャラごと3体）
ツール: Tripo Studio の Smart Mesh、AI Model P2.0、Multiview（前・左・右・後ろ）、Topology Quad 3000 面、テクスチャ 2k、GLB で書き出し。1体 100＋テクスチャ 20 クレジット、3体で 360（残り 1920 → 1560）。
元絵: ユーザーがくれた三面図3枚（後ろ・右横・前）を切り分けたもの（`enemy_draft/tripo_views/<名前>/`、左は右の左右反転）。キャラとの対応は人型モデルの色から判断し、キャラ選択画面の立ち絵の色で確かめた。
生の書き出し: `assets_src/tripo/2026-10-29-birds/`（git 対象外。リポジトリのものと同じファイル）。
形: 3体とも立った姿で前が glTF の +Z、足元が y=0。幅 1 : 高さ 0.75 : 厚み 0.21（旧 `tsukimi_bird.glb` は幅 1.49 : 高さ 1.90 で、翼の比率がずっと小さい）。

| ファイル | 元絵 | 三角形 | 採用 |
|---|---|---|---|
| `assets/player/birds/kiichigo_bird.glb`（1.26MB） | 赤（キイチゴ） | 6,496 | 採用: キイチゴの鳥形態 |
| `assets/player/birds/tsukimi_bird.glb`（1.24MB） | 紺に桜（ツキミ） | 6,564 | 採用: ツキミの鳥形態。旧 `assets/player/tsukimi_bird.glb`（197,320 三角形・9MB、生成元の記録なし）は置換済みで、リポジトリから外した（git の履歴にはある） |
| `assets/player/birds/akame_bird.glb`（1.32MB） | 白と緑（アカメ） | 6,562 | 採用: アカメの鳥形態 |

ゲームへの組み込み（2026-10-29 ユーザー「差し替える」）: `PLAYER_VISUALS` の各キャラに `birdUrl` を持たせ、`loadBirdVisual` が選んだキャラの鳥を読む。`Config.visuals.birdModelHeight` を 3.44 → 2.05 にして、翼の幅を旧モデルと同じ約 2.7 にそろえた。
ライセンス: Tripo の利用規約（上の表。公開前に商用の条件を再確認）。

## 2026-10-31 魚形態の3Dモデル（キャラごと3体、水中潜航形態・オヒルギ型）
ツール: 鳥形態と同じ（Tripo Studio の Smart Mesh、P2.0、Multiview、Quad 3000 面、テクスチャ 2k、GLB）。1体 120 クレジット、3体で 360（残り 2560 → 2200。10-29 の 1560 から、生成前にクレジットが足されていた）。
元絵: ユーザーがくれた三面図3枚（正面・側面・背面、1536×1024）。側面は顔が右を向くので右横とし、左横はその左右反転。題字とラベルを消し、3枚を同じ縮尺で 1024 四方に切り出した（切り出しの道具はスクラッチパッドのみ）。
生の書き出し: `assets_src/tripo/2026-10-31-fish/`（git 対象外）。
形: 3体とも立った姿で前が glTF の +Z、足元が y=0。幅 0.16 : 高さ 1 : 厚み 0.15 の細長い形。ゲームでは前へ倒し（`fishModelPitch` π/2）、頭を進む向きに、長さ 2.4（`fishModelLength`）にする。

| ファイル | 元絵 | 三角形 | 採用 |
|---|---|---|---|
| `assets/player/fish/kiichigo_fish.glb`（0.84MB） | 赤に白い花（キイチゴ） | 6,143 | 採用: キイチゴの魚形態。背面の白い花は一部しか出ていない |
| `assets/player/fish/tsukimi_fish.glb`（0.97MB） | 紺に桜（ツキミ） | 6,399 | 採用: ツキミの魚形態。背面の桜は出ていない |
| `assets/player/fish/akame_fish.glb`（1.02MB） | 白と緑（アカメ） | 6,260 | 採用: アカメの魚形態 |

ゲームへの組み込み（2026-10-31 ユーザー「魚形態のグラフィックとしてほしい。tripoで作って、実装して」）: `PLAYER_VISUALS` の各キャラに `fishUrl` を持たせ、`loadFishVisual` が読めたら元の多面体の魚と入れ替える（読めなければ多面体のまま）。同時に、鳥も魚も「倒してから長さで合わせ、プレイヤーの位置を中心にする」（`fitLoadedModelLength`）ように直した。10-29 の鳥は高さで合わせてから倒していたため、体の中心がプレイヤーより約 1 前に出ていた。`birdModelHeight` は `birdModelLength`（2.05、くちばしから尾まで）に名前を変えた。
ライセンス: Tripo の利用規約。

## 2026-10-31 キイチゴとツキミのドローン
ツール: Tripo Studio の Smart Mesh、P2.0、Quad 3000 面、テクスチャ 2k、GLB。1体 120 クレジット、2体で 240（残り 2200 → 1960）。
元絵: ユーザーがくれた絵。キイチゴは赤い球体の2案のうち「上に白い花のほう」（ユーザー指定）の1枚から、正面1枚で生成。ツキミは設定画（1448×1086）の側面と正面を切り出し、側面は鼻先が左を向くので左横、右横はその左右反転にして Multiview（正面・左・右）で生成。設定画の背面には正面と同じコアが描かれていたので使わなかった（切り出しの道具はスクラッチパッドのみ）。
生の書き出し: `assets_src/tripo/2026-10-31-drones/`（git 対象外）。
形: 前が glTF の +Z、足元が y=0。アカメのドローン（`drone3dmodel.glb`、幅 0.98 : 高さ 0.54）とほぼ同じ比率なので、同じ `droneModelHeight`（0.28）で合わせる。

| ファイル | 元絵 | 三角形 | 採用 |
|---|---|---|---|
| `assets/drones/kiichigo_drone.glb`（1.27MB） | 赤い球体、上に白い花（キイチゴ） | 6,055 | 採用: キイチゴのドローン。背面は絵がないので Tripo の推測（模様なし） |
| `assets/drones/tsukimi_drone.glb`（1.11MB） | 紺の羽つき、桜（ツキミ） | 6,318 | 採用: ツキミのドローン |

ゲームへの組み込み（2026-10-31 ユーザー「キイチゴとツキミのドローンを作ってほしい。今は言っているものはアカメ用」）: `GAMEPLAY_MODELS` に `tsukimiDrone`・`kiichigoDrone` を足し、`PLAYER_VISUALS` の各キャラの `droneModel` で選ぶ。アカメは `droneModel` を持たないので、これまでの `drone`（`drone3dmodel.glb`）のまま。
ライセンス: Tripo の利用規約。

## 2026-11-06 会話画面の動く立ち絵を Anime2.5DRig に（ユーザーの指示「ゲームに実装している横向きのキャラクターも作ってほしい」「それをゲームにも実装してほしい」）

紹介動画の口パクを Anime2.5DRig に作り直したところ Mesh Avatar Studio より出来がよかったので、会話画面の斜め向きの立ち絵（`assets/ui/characters/faces/<キャラ>/normal.png`）も同じ方法で作った。

手順（作業ファイルは `D:\0001_App_Dev\search_survive_promo\meibuki-intro\.work\rig-test\`、git 対象外）:
1. See-through（ComfyUI-See-through をコマンドで実行。`seethrough_run.py`、seed 42、解像度 1280、30 steps、LayerDiff は group_offload）で立ち絵をパーツに分ける。1人 1〜2 時間。出力は `side/<キャラ>/`。
2. 足りない絵（閉じた目・「あ」の口）を Codex の画像生成で描く（`codex exec --sandbox read-only`、元の絵とマスクを渡す）。依頼一式は `D:\0001_App_Dev\search_survive_promo\codex-requests-side\<キャラ>\`（source.png、mask.png、prompt.md、results/）。Codex はマスクの外もわずかに描き変えるので、マスクの範囲だけを元の絵に貼り込む（`check_codex.py`）。
3. 目・口の差分を元の絵から切り出して足す（`build_variants.py`）。あわせて、重ねたパーツが元の絵と食い違うところを直す: 顔のパーツに塗り込まれた頭の地肌（ツキミの後頭部が灰色になっていた）を消し、拾い損ねた部分（アカメの肩の葉、ツキミの髪留め）を元の絵から切り出して足す。腕・耳の左右は重なり順を保つため別レイヤーのまま（`make_psd.cjs`）。
4. PSD を `scripts/assets/bake-rig.mjs` で、ゲームが読む形（パーツの位置・アンカー・髪の束の JSON と、全パーツを詰めた1枚の PNG）に変換する。

| ファイル | 内容 | 状態 |
|---|---|---|
| `assets/avatars/rig/akame.json`・`.png` | 17 パーツ、PNG 2.5MB。目閉じ・口開きは Codex（閉じ目は「まぶたに点を描かない」と頼み直した2回目） | 採用 |
| `assets/avatars/rig/kiichigo.json`・`.png` | 23 パーツ、PNG 1.6MB。目閉じ・口開きは Codex | 採用 |
| `assets/avatars/rig/tsukimi.json`・`.png` | 22 パーツ、PNG 1.9MB。目閉じ・口開きは Codex（2026-11-08） | 採用 |

表示: `src/vendor/anime25d-player.js`（Anime2.5DRig v2.0.0 の変形・髪の揺れ・まばたきを移植、MIT）。`Config.story.avatarEngine: 'mesh'` で前の Mesh Avatar Studio に、`avatarPortraits: false` で静止画に戻る。
表情: アバターは通常の表情だけ。笑顔・怒り・悲しみ・驚きは描き分けた静止画を出す（眉は前髪に隠れ、目は元の絵のパーツが上にあるので、変形ではほとんど表情が変わらなかった）。
ライセンス: 上の表の Anime2.5DRig・See-through・GPT Image（Codex）。

## 2026-11-19 拾うアイテム 6 種（B1-1、Blender で手作り、生成なし）
2026-10-29 に Hunyuan3D の利用条件で外してから、拾うアイテムは元の多面体だった。空きメモリが 5.6 GB で Forge（元絵）が使えない日だったので、10-26・10-29 に選んだ形の案（赤い実・水滴の種・琥珀の欠片・つぼみ・馬蹄の石・矢じりの実）を、Blender のスクリプトで球・円錐・管から手作りした。画像生成も 3D 生成も使っていないので、利用条件の心配はない。
スクリプト: `scripts/blender/build_pickups.py`（6 個で約 10 秒）。書き出しの約束は `prep-pickups.py` と同じ（1 つのメッシュ、中心が原点、最長辺 1、マテリアルなし。色はゲーム側の `PICKUP_SPECS`）。確認画像: `docs/devlog/img/2026-11-19-pickups-blender.png`（上段が横から、下段が斜め上から）。
組み込み: `PICKUP_MODELS`（`src/main.js`）に 6 つの URL、`Config.pickups.models.enabled: true`。false か URL の `?pickupModels=0` で元の多面体に戻る。

| ファイル | 種類 | 形 | 三角形 |
|---|---|---|---|
| `assets/pickups/pickup_hp.glb` | HP回復 | 少しつぶれた丸い実。上にくぼみ、短い軸と葉 1 枚 | 488 |
| `assets/pickups/pickup_mp.glb` | MP回復 | 上がとがった水滴の種。腹に細い継ぎ目の輪 | 704 |
| `assets/pickups/pickup_burst.glb` | Burst欠片 | 六角の結晶 1 本と、斜めの小さな結晶 2 本（面を平らに塗る） | 154 |
| `assets/pickups/pickup_shield.glb` | 防護膜 | 厚い花弁 5 枚で包んだ閉じたつぼみと短い茎 | 1036 |
| `assets/pickups/pickup_magnet.glb` | 吸引石 | 太い馬蹄形の石。立てて作り、ゲームが寝かせて上から U に見せる | 884 |
| `assets/pickups/pickup_speed.glb` | 加速 | 三つの稜のある矢じり形の実。ゲームが横に寝かせて速く回す | 468 |

Tripo で作り直す案（B1-1）は残す。手作りで足りるかは、遊んで見てから決める（判断待ち）。

## 2026-11-20 バーストを撃てるようになったときの一言（B3-10、3人分）
ツール: Irodori-TTS 4.1 Small（`scripts/assets/irodori-batch.py`）。手本の声 `assets_src/voice/refs/<キャラ>/` を `refs` に指定（指定文は空、演技の指定だけ）。台詞ファイル `scripts/assets/voices/2026-11-20-burst-ready.json`、候補は `assets_src/voice/2026-11-20-burst-ready/`（各 3 シード、計 9 本）。文字起こし（`voice-asr.py`）と声の分析（`voice-analyze.py`、出力 `tmp/voice-analysis/2026-11-20/`）で選んだ。後処理は FFmpeg（前後の無音を削り、平均 -16 dB にそろえて mp3）。

| ファイル | 台詞（仮） | 演技の指定 | シード | 選んだ理由・落とした候補 |
|---|---|---|---|---|
| `assets/audio/voice/tsukimi/burst_ready_01.mp3` | 準備、できました。 | 落ち着いて短く仲間に知らせる | 1801 | 3 本とも聞き取りは一致。声の高さ 309Hz（手本 285〜347）、有声の割合がいちばん高い。1.97 秒 |
| `assets/audio/voice/akame/burst_ready_01.mp3` | ……いける。 | 低く短く、自分に言うようにつぶやく | 2801 | 1802 は「生きる」、1803 は「行けよ」と聞き取られた。192Hz（手本 189〜276）。0.42 秒 |
| `assets/audio/voice/kiichigo/burst_ready_01.mp3` | よーし、たまった！ | 軽い調子で明るく短く | 3802 | 3 本とも「たまった」が「黙った／止まった」と聞き取られる（音が近い）。3801・3803 は後ろに短い余分な音のかたまり。3802 は音のかたまりが 2 つだけ。548Hz で高め（はしゃいだ声）。1.92 秒 |

組み込み: `src/main.js` の `voices` に `burstReady`、`updateBurstReadyVoice()`（ゲージが満タンで再使用の待ちが無くなった瞬間、戦闘時間 30 秒に 1 回まで）。**台詞の承認待ちなので `Config.audio.burstReadyVoice: false`（鳴らない）**。URL の `?burstReadyVoice=1` で鳴らして試せる。→ 2026-12-01 サイクルの判断で true（鳴る）に。`?burstReadyVoice=0` で鳴らない。
ライセンス: Irodori-TTS（手本の声も Irodori で作ったもの）。

## 2026-11-23 水の章の岸と島の石（B1-6、Blender で手作り、生成なし）
水の章（第3・5・6章）の岸と島に置く岩は、茶色に緑の斑の `obj_008_rtp.glb` を使っていて、地面から浮いて見えた。Blender のスクリプトで、ノイズで曲げた球 3 個を寄せた低い石の塊を作った。画像生成も 3D 生成も使っていないので、利用条件の心配はない。
スクリプト: `scripts/blender/build_shore_rocks.py`（1 回 10 秒ほど。ノイズの種は固定なので毎回同じ形）。色は頂点色（水際の濡れた暗い帯、灰緑の石、上面の少しの苔、乾いた白っぽい頂）。確認画像: `docs/devlog/img/2026-11-23-shore-rocks-blender.png`、ゲーム内 `docs/devlog/img/2026-11-23-shore-rocks-new.png`（元の岩は `-old.png`）。

| ファイル | 形 | 三角形 |
|---|---|---|
| `assets/background/water_shore_rocks.glb` | 大・中・小の丸い石 3 個の寄せ集め。底は平ら | 960 |

組み込み: `src/main.js` の `WATER_STAGE_SHORE_ROCKS_URL`（岸 18 か所・島 8 か所に置く。高さ 0.38〜0.85）。`Config.visuals.handmadeShoreRocks: true`。false か URL の `?shoreRocks=0` で元の岩に戻る。

## 2026-12-11 水の章の睡蓮の葉と浅瀬の小石（B1-6 の続き、Three.js の形だけ、生成なし）
画像・3D の生成ツールは使っていない（ファイルも無い）。形と色は `src/waterShoreDecor.js` のコードだけで作る。
- 睡蓮の葉: 切れ込みのある円盤（2 重の輪、20 分割、頂点色で中心が明るく縁が暗い。放射状に明暗を交互にして葉脈に見せる）。岸から 2.2〜7.5 離れた水面に 14 群（1 群 3〜6 枚、計 60 枚前後）、水面のすぐ上（y 0.075）。葉ごとに色を少し変え、ゆっくり左右に回る。
- 小石: 20 面体を一段細かくして平たく潰した形（位置で決まる歪み）。水際（岸から -0.3〜1.8）に 90 個、少し沈めて頭だけ水面から出す。色は灰緑・灰褐の 4 色。
- 確認画像: `docs/devlog/img/2026-12-11-b1-6-lily-pads.png`（左が `?lilyPads=0`、右が新）。
- 切り替え: `Config.visuals.waterLilyPads: true`。false か URL の `?lilyPads=0` で置かない。

## 2026-11-24 効果音: メニューのカーソル移動・会話の文字送り・群れ鳥が気づいたとき（B2-1 の続き）
ツール: Stable Audio 3 Small-SFX（steps 8、CFG 1.0）。`scripts/assets/stable-audio-batch.py` で 3 音 × 4 シード（11・23・37・51）、計 12 本（読み込み込み 1 分 42 秒、GPU 最大 2.1 GB）。候補・`jobs.json`・群れ鳥の周波数の見比べ（`grid_swarmbird_alert.png`）: `assets_src/sfx/2026-11-24/`（git 対象外）。採用した 3 つの周波数の絵: `docs/devlog/img/2026-11-24-sfx-spectrum.png`。後処理は FFmpeg（1 回分のクリックだけを切り出す → 3 ms のフェードイン・短いフェードアウト）のあと `normalize-sfx.mjs`。12 本とも振り切れ・平らな雑音はなし。耳での確認はまだ。

| ファイル | 元（シード、切り出し） | プロンプト | 採用 |
|---|---|---|---|
| `assets/audio/sfx/menu_cursor.wav`（0.145 秒、メニュー） | menu_cursor_s23（2 秒、0.015〜0.16 秒） | A soft short user interface click, one gentle wooden tick, menu cursor blip | 採用: 4 本とも 2 秒の中にクリックが 2〜4 回入っていた。s23 は 1 回目のクリックの立ち上がり（0.02 秒）が欠けずに入っている（s37 は 0 秒から始まり頭が切れている）。重心 3.0 kHz の柔らかい音。メニューでカーソルが動いたとき |
| `assets/audio/sfx/text_advance.wav`（0.135 秒、メニュー） | text_advance_s51（2 秒、0.845〜0.98 秒） | One tiny quiet typewriter key tap, a small soft click | 採用: 4 本のうち、クリックが 1 回だけで前後が静か（ほかは 2 回鳴るか、前に小さな雑音）。重心 7.4 kHz の軽い音。会話で次のページへ進んだとき |
| `assets/audio/sfx/swarmbird_alert.wav`（1.65 秒、操作） | swarmbird_alert_s23（3 秒、0.10〜1.75 秒） | A flock of small birds suddenly taking off, sharp alarmed chirps and fast wing flapping | 採用: 周波数の絵で、鳴き声の横線（2〜4 kHz）と羽ばたきの縦線がどちらもはっきりしている。s37 は低い唸りが下にずっと残る。群れ鳥が鳥形態のプレイヤーに気づいたとき |
| — | ほかの 9 本 | 同上 | 次点（候補として残す） |

`normalize-sfx.mjs` は、0.4 秒より短い音を測れない（-70 LUFS と出て +50 dB かけてしまう）ので、測るときだけ 0.5 秒まで無音を足すようにした（それより長い既存のファイルの値は変わらないことを確かめた）。

## 2026-11-25 キービジュアルの下書き（B4-3、生成なし）
空き RAM 4.3 GB で Forge の基準（10 GB）を下回ったため生成はせず、今ある絵の組み合わせで下書きを作った。スクリプト: `scripts/assets/compose-keyvisual.py <出力先>`（Pillow、1 秒ほど）。置き場所は `promo/2026-11-25/`（jpg は git 対象外）。縮小版は `docs/devlog/img/2026-11-25-keyvisual-drafts.jpg`。

| ファイル | 元 | 中身 | 採用 |
|---|---|---|---|
| `promo/2026-11-25/keyvisual-16x9-draft.jpg`（1920×1080） | `assets/promo/three-soldiers.png` | 三人の絵を全面に、左上の空に「芽吹きの惑星」（游明朝 Demibold `yumindb.ttf`、白い文字に、タイトル画面から拾った黄→緑→水色のずらした影）と「Planet of New Growth」（游明朝、両側に細い線）。下に「見下ろし型サバイバル　開発中」。空を少し白く霞ませて文字を読みやすくした | 下書き（判断待ち）。最初は中央に置いたが、真ん中の人物の顔に重なったので左上へ移した |
| `promo/2026-11-25/keyvisual-9x16-draft.jpg`（1080×1920） | `three-soldiers.png`（x 300〜1500 を切り出し）、`world-awakening.png`（ぼかして背景） | 上にタイトル、中央に三人（上下をぼかしてなじませた）、下に同じ一行 | 下書き（判断待ち）。人物の下の霧の部分が広く間延びしている |

注意: タイトルの文字はタイトル画面（`assets/ui/title/title-main.png`）の絵の中に描き込まれていて、ロゴだけのデータが無いので、フォントで描き直した（似せてあるが同じではない）。游明朝は Windows 付属のフォントで、画像に使うことはできるが、ストアや広告に出す前に条件をユーザーが確かめること。元の絵（three-soldiers など）の作り方と商用条件は、この台帳に記録がない（ユーザーが作った絵）。

## 2026-11-27 被弾が続いたときの一言（B3-10、3人分）
ツール: Irodori-TTS 4.1 Small（`scripts/assets/irodori-batch.py`）。手本の声 `assets_src/voice/refs/<キャラ>/` を `refs` に指定（指定文は空、演技の指定だけ。手本は 11-20 と同じ）。台詞ファイル `scripts/assets/voices/2026-11-27-hurt-streak.json`、候補は `assets_src/voice/2026-11-27-hurt-streak/`（各 3 シード、計 9 本、生成 2 分 22 秒）。文字起こし（`voice-asr.py`）と声の分析（`voice-analyze.py`、出力 `tmp/voice-analysis/2026-11-27/`）で選んだ。後処理は FFmpeg（前後の無音を削り、平均 -16 dB にそろえて mp3）。

| ファイル | 台詞（仮） | 演技の指定 | シード | 選んだ理由・落とした候補 |
|---|---|---|---|---|
| `assets/audio/voice/tsukimi/hurt_streak_01.mp3` | いけない、離れないと……！ | 痛みをこらえ、あせって自分に言い聞かせるように | 1901 | 3 本とも聞き取りは一致（「行けない」の漢字違いだけ）。声の高さ 361Hz で 3 本のうち手本（285〜347）にいちばん近く、手本との近さも最高。1903 は後ろに小さな音のかたまり。2.04 秒 |
| `assets/audio/voice/akame/hurt_streak_01.mp3` | ……しつこい。 | 痛みを顔に出さず、低くいら立ったように吐き捨てる | 2901 | 2902 は有声 0（息だけのささやき）。2903 は手本との近さが低い（0.68）。2901 は 218Hz（手本 189〜276）、有声 0.47 で画像も声が 2 つの山にまとまっている。0.73 秒 |
| `assets/audio/voice/kiichigo/hurt_streak_01.mp3` | ちょっと、痛いってば！ | 痛いのに冗談めかして、文句を言うように明るく | 3901 | 3902 は「言いたいってば」と聞き取られた。3903 は 285Hz と低め（手本 287〜417）で抑揚も小さい。3901 は 376Hz で抑揚が大きくキイチゴらしいが、先頭 0.1 秒に雑音があるので 0.6 秒目から切り出した。2.30 秒 |

組み込み: `src/main.js` の `voices` に `hurtStreak`、`tryHurtStreakVoice()`（3 秒以内に 4 回の被弾で、その回の被弾の声の代わりに鳴る。戦闘時間 30 秒に 1 回まで。HP 3 割の一言が先）。**台詞の承認待ちなので `Config.audio.hurtStreakVoice: false`（鳴らない）**。URL の `?hurtStreakVoice=1` で鳴らして試せる。→ 2026-12-01 サイクルの判断で true（鳴る）に。`?hurtStreakVoice=0` で鳴らない。
ライセンス: Irodori-TTS（手本の声も Irodori で作ったもの）。

## 2026-11-28 第4章のハイライト（B6-6、場面選びの改良）
| ファイル | ツール | 元 | 設定 | 備考 |
|---|---|---|---|---|
| `promo/2026-11-28/raw/page@64d3c64c….webm`・`page@78aae1df….webm` | Playwright `recordVideo`（`scripts/bot-play.mjs --record`） | 第4章・ツキミ、自動プレイボット | `--start 165 --seed 1 --runs 2`、実時間、1280×800 | 2 回とも勝ち（232 秒・210 秒）。git 対象外 |
| `promo/2026-11-28/b/highlight-9x16.mp4`・`highlight-16x9.mp4` | FFmpeg 8.1（`scripts/promo/cut-highlights.mjs --boss 群れの母 --seconds 26`） | `page@64d3c64c….webm` | 新しい場面の順（撃破 → 姉妹が倒れる → 衝撃波 → 急降下 → ボスに迫る → 出現 → バースト）、ボスの場面がある録画では卵への急降下を外す | 6 場面、約 26 秒、音なし。採用候補。git 対象外 |
| `promo/2026-11-28/highlight-9x16.mp4`・`highlight-16x9.mp4` | 同上（急降下を外す前の版） | `page@78aae1df….webm` | 同上 | 最初の 8 秒が暗い鳥のカメラ。不採用。git 対象外 |

ゲームの画面をそのまま録ったもので、生成モデルは使っていない。投稿文の案は `promo/2026-11-28/post.md`。

## 2026-11-29 場面ごとの BGM 6 曲（受け取り用のチャット、ユーザー「magnificMCPにはつなげられる？これでBGMも作ってもらいたい」）
ツール: **Magnific MCP**（claude.ai のコネクタ、mcp.magnific.com）の `audio_music_generate`、モデル **Google Lyria 3 Pro**（長さはモデルが決める。1 曲 160 クレジット）。Premium（有料）プラン。生成物は Magnific の Personal プロジェクトにも残る。
1 回目（ゲーム音楽らしい版）→ 2 回目（ユーザー「ちょっとゲーム音楽的すぎるかな？AOR・ブルーアイドソウル的な雰囲気を加えたい」）→ 3 回目（ユーザー「やっぱり、BGMはテクノとスムースジャズっぽい感じで。」）と作り直し、**3 回目（テクノ＋スムースジャズ版）を採用**。3 回で 18 曲＋規制で止まった 1 回、2,880 クレジット。
元のファイル: `D:/0001_App_Dev/search_survive/assets_src/magnific/2026-11-29-bgm/v3-techno-jazz/`（採用）、`v2-aor/`・`v1-game/`（不採用）。assets_src は git に入らない。
会話の曲は 1 本目の指示（"downtempo smooth jazz with a light minimal techno pulse… for quiet story dialogue scenes"）が Magnific の規制チェックで止まったので、言い方を変えて作り直した（クレジットは止まった分もかかった可能性あり）。

| ファイル | 場面 | Magnific の曲名 | 指示の要点（英語で指定） |
|---|---|---|---|
| `assets/audio/bgm/title.mp3` | タイトル・キャラクター選択 | Dancing Through Dusk Shadows | ディープテクノ＋スムースジャズ、118 BPM、柔らかい 4 つ打ち、ローズのテンションコード、サックスの旋律 |
| `assets/audio/bgm/story.mp3` | 会話（プロローグ・出撃前・帰還後） | Saxilence | 落ち着いたスムースジャズに柔らかい電子のビート、90 BPM、エレピ、サックス |
| `assets/audio/bgm/battle-land.mp3` | 草原の章の戦闘 | Meadow Mayhem at High Noon | ドライブするテクノ、128 BPM、アシッドのベース、ローズのセブンスのスタブ、アルトサックスのリフ |
| `assets/audio/bgm/battle-water.mp3` | 水の章の戦闘 | Glass Storm | ダブテクノ、124 BPM、こだまする和音、水っぽいディレイ、ミュートトランペットかサックス |
| `assets/audio/bgm/boss.mp3` | ボスが出てから | Eggstravaganza | ピークタイムのテクノ＋ジャズフュージョン、134 BPM、歪んだアシッドベース、激しいサックス |
| `assets/audio/bgm/ending.mp3` | 最終章の帰還後（エンディング） | Lotus Dreams | スムースジャズ＋穏やかなディープハウス、100 BPM、ストリングス、サックスのソロ |

後処理（FFmpeg 8.1）: ループの切れ目が聞こえないよう、曲の終わりの消えていく部分（2〜7 秒）を切り、最後の 3 秒を曲の頭の 3 秒と重ねた（`atrim` ＋ `acrossfade`。ファイルは元の 3 秒目から始まる）。ラウドネスは前の `bgm.mp3`（-13.5 LUFS）に合わせて -14 LUFS、会話の曲だけ -16 LUFS、真のピーク -1.5 dB。エンディングはループさせず、終わりの無音を切って 2 秒で消えるようにした。
組み込み: `src/music.js`（`MusicPlayer`、場面が変わると 1.2 秒で入れ替わる）、`Config.audio.bgmSet`（false か URL の `?bgmSet=0` で、前の `bgm.mp3` を戦闘中だけ鳴らす元の形に戻る）。
ライセンス: Magnific の有料プランで生成（前の `bgm.mp3` と同じ扱い。FAQ では生成した曲の権利は利用者が持ち、有料プランは商用利用可）。

## 2026-11-29 敵の鳴き声 10 種（受け取り用のチャット、ユーザー「magnific で　elevenslabで敵の鳴き声を作って」）
ツール: Magnific の効果音生成（ElevenLabs、`audio_sfx_generate`）。1 種類につき 3 本（`variations: 3`）、長さ 2 秒（産卵獣だけ 3 秒）。30 本で 315 クレジット（2 秒 1 本 10、3 秒 1 本 15）。残り約 236,800。
元のファイル 30 本と周波数の絵（`spec/grid.png`）: `assets_src/magnific/2026-11-29-enemy-cries/`（git 対象外。Magnific の Personal プロジェクトにも残る）。
選び方: 耳では聞いていない。周波数の絵と長さで、終わりが切れずに一声で収まるもの・音の芯がはっきりしたものを選んだ。

| ファイル | 鳴く敵 | 採用した本 | プロンプト（要約） | 長さ |
|---|---|---|---|---|
| `enemy_cry_chaser.wav` | 突進（`chaser`） | 3 本目 | 小さな肉の生き物の、湿った高い悲鳴が詰まって途切れる | 0.9 秒 |
| `enemy_cry_shooter.wav` | 射撃（`shooter`） | 3 本目 | 膨らんだ吐き出す生き物の、泡立つ喉のゲコッという声 | 1.3 秒 |
| `enemy_cry_guardian.wav` | 守護者（`guardian`）・割れ殻（`splitshell`） | 2 本目 | 大きな甲殻獣の低いうめきと、最後に殻の割れる音 | 1.5 秒 |
| `enemy_cry_spawner.wav` | 産卵獣（`spawner`）・鳴き（`crier`） | 3 本目 | 大きな卵を産む生き物の、沈んで泡になる長いうめき | 2.4 秒 |
| `enemy_cry_sniper.wav` | スナイパー（`sniper`、白骨のトンボ人形） | 2 本目 | 大きな虫の、乾いたガラガラとカチカチ鳴る断末魔 | 1.3 秒 |
| `enemy_cry_flyer.wav` | 飛ぶ敵（`dragonfly`）・群れ鳥（`swarmbird`） | 3 本目 | コウモリのような翼の獣の鋭い悲鳴と、最後の羽ばたき | 1.15 秒 |
| `enemy_cry_frog.wav` | 跳ねる敵（`frog`、葉を背負った甲殻獣） | 2 本目 | カエルのような低い鳴き声と、硬い殻がつぶれる音 | 1.4 秒 |
| `enemy_cry_water.wav` | オタマジャクシ（`tadpole`）・ヤゴ（`dragonflyLarva`） | 2 本目 | 小さな水の生き物の、泡の混じった短いキュッという声 | 1.1 秒 |
| `enemy_cry_plant.wav` | 縛り蔓（`vine`）・吸水根（`rootsucker`） | 2 本目 | トゲのツタの植物がしおれる、木のきしみと乾いたシュー | 1.3 秒 |
| `enemy_cry_ghost.wav` | 手（`hand`）・足跡（`footprint`）・影法師（`shadow`） | 1 本目 | 影の生き物の、うつろな息のうめきがささやきに消える | 1.5 秒 |

後処理（FFmpeg 8.1）: 頭の無音を切り、無音が始まる所か上の長さで切って、終わりに 0.22 秒のフェードアウト。44.1 kHz ステレオの wav にして `assets/audio/sfx/` に置き、`normalize-sfx.mjs` で `sfx-normalized/` にそろえた（産卵獣は action の -15 LUFS、ほかは frequent の -18 LUFS）。
組み込み: `src/enemyCries.js`（敵の種類 → 鳴き声）。敵が倒れたとき、いつもの `enemy_die` に重ねて鳴る（音量 `Config.audio.enemyCryVolume` 0.6、同じ種類の鳴き声は `enemyCryCooldown` 0.22 秒あけて、バーストでまとめて倒しても重なりすぎないようにした）。`Config.audio.enemyCries`（false か URL の `?enemyCries=0`）で前のとおり鳴き声なしに戻る。
ライセンス: Magnific の有料プランで生成（BGM と同じ扱い）。

## 2026-12-05 追い手の閉じた殻の「カン」（B2-1、A50 の専用の音）
ツール: Stable Audio 3 Small-SFX（steps 8、CFG 1.0）。`scripts/assets/stable-audio-batch.py` で 2 つのプロンプト × 4 シード（11・23・37・51）、各 2 秒、計 8 本（読み込み込み 1 分 44 秒、GPU 最大 2.13 GB）。候補・`jobs.json`・見比べ `grid_shell_clank.png`: `assets_src/sfx/2026-12-05/`（git 対象外）。採用した音の周波数の絵: `docs/devlog/img/2026-12-05-shell-clank-spectrum.png`。8 本とも振り切れ・平らな雑音はなし。耳での確認はまだ。

| ファイル | 元（シード、切り出し） | プロンプト | 採用 |
|---|---|---|---|
| `assets/audio/sfx/shell_clank.wav`（0.56 秒、frequent） | shell_clank_a_s11（2 秒、0.29〜0.85 秒） | A single dull metallic clank, a hard object bouncing off a thick armored shell | 採用: 打つ音が 1 回だけで、0.3 秒から鳴り 0.5 秒で -50 dB まで素早く消える（0.2 秒ごとに鳴っても濁りにくい）。周波数の絵に金属の響きの横線が 2 本はっきり出る。a_s37 は後ろに小さな 2 回目、a_s51 と a_s23 は 2 回鳴る |
| — | shell_clank_b（甲殻を叩く低い音）4 本 | One short heavy knock on a hard beetle carapace, dull ringing thunk | 不採用: 重心 0.6〜1.4 kHz と低く「殻」らしいが、4 本とも 1.08 秒あたりに 2 回目の音があり、尾も長い。次点として残す |

後処理: FFmpeg で 0.29〜0.85 秒を切り出し、3 ms のフェードイン・終わり 0.18 秒のフェードアウト、44.1 kHz の wav。`normalize-sfx.mjs` に `shell_clank: 'frequent'` を足して流した（-18 目標で -21.4。短く鋭い音なのでリミッターで届かない。呼び出しの音量を 0.9 にして補った）。
組み込み: `src/main.js` の `onBossResistedHit`。`Config.boss.pursuer.dedicatedClankSfx: true`。false か `?shellClankSfx=0`（または `Config.audio.newSfx: false`）で、12-04 の仮の音（`projectile_hit` を 0.55 倍の速さで低く）に戻る。

## 2026-12-07 キービジュアルの仕上げ（B4-3、生成なし）
スクリプト: `scripts/assets/compose-keyvisual.py <出力先>`（Pillow）。置き場所は `promo/2026-12-07/`（jpg は git 対象外）。縮小版は `docs/devlog/img/2026-12-07-keyvisuals.jpg`。

| ファイル | 元 | 中身 | 採用 |
|---|---|---|---|
| `promo/2026-12-07/keyvisual-16x9.jpg`（1920×1080） | `assets/promo/three-soldiers.png` | 11-25 の構図のまま、副題を濃い青緑に、一行を右下へ | 採用 |
| `promo/2026-12-07/keyvisual-9x16.jpg`（1080×1920） | `three-soldiers.png`（x 385〜1335）、`world-awakening.png`（ぼかし 3） | 三人を下端まで大きく置き、背景は白い霧に溶かした。文字は上に集めた | 採用 |

文字: Noto Serif JP（`NotoSerifJP-VF.ttf`、太さ 600 と 500）。フォント内の記載は SIL Open Font License 1.1。元の絵 2 枚の作り方と商用条件は、この台帳に記録がない（ストアや広告に出す前にユーザーが確かめる）。

## 2026-12-07 水彩のキービジュアル（ユーザーの指示、新しい画像生成なし）
GraphicMCP の「白を生かした水彩」（w01_nest v36 でユーザーが承認した技法）で描いた。白い紙 × 水彩シミュレータ（`D:/0001_App_Dev/WaterColor`）× 鉛筆のような線画。クレジットの消費なし。
1 版目は `three-soldiers.png` が下絵、2 版目は設定画 3 枚が下絵。2 版目を一度採用したあと、2026-12-08 にユーザーが「やっぱり前のほうがよかったかも。全面的に描きなおさず、少し目を小さくする感じで」と言ったので、**1 版目の目だけを縮めた 3 版目**にした（横 90%・縦 86%。キイチゴの目のまわりの茶色いにじみも肌色に戻した。ほかの塗りと線は 1 版目のまま）。
作業フォルダと手順: `D:/0001_App_Dev/GraphicMCP/output/kv01_three/`（`README.md`、目は `07_eyes.py`。2 版目は `kv02_ref/`）。文字入れ: `python scripts/assets/compose-keyvisual-watercolor.py <出力先>`。縮小版は `docs/devlog/img/2026-12-07-keyvisual-watercolor.jpg`。

| ファイル | 中身 | 採用 |
|---|---|---|
| `assets/promo/three-soldiers-watercolor.jpg`（3344×1882） | 3 版目、文字なし。ゲームからは読み込まない | 採用（2026-12-08、ユーザー「これでよい」） |
| `promo/2026-12-07/keyvisual-watercolor-16x9.jpg`（1920×1080） | 3 版目、左上にタイトル | 採用（2026-12-08、ユーザー「これでよい」） |
| `promo/2026-12-07/keyvisual-watercolor-9x16.jpg`（1080×1920） | 3 版目、上にタイトル | 採用（2026-12-08、ユーザー「これでよい」） |
| `promo/2026-12-07/keyvisual-watercolor-v1-*.jpg` | 1 版目（目を縮める前） | 不採用 |
| `promo/2026-12-07/keyvisual-watercolor-v2-*.jpg` | 2 版目（設定画が下絵。文字なしの原画は b9ac068 にある） | 取り下げ |

下絵の `three-soldiers.png` は、本体の `assets/promo/PROMPTS.md`（git に入れていない手元のメモ）によると、3 人の設定画を参照して ImageGen（`gpt-image-2`）で作ったもの。商用条件そのものの記録はない。

## 2026-12-08 ゲーム内の一枚絵を水彩＋鉛筆線に（ユーザーの指示、新しい画像生成なし）
ユーザー「ゲーム内の一枚絵も描き変えていって欲しい」「まだ水彩風ではない。gptimageでつくったもの」。12 枚を 2026-12-07 のキービジュアルと同じ水彩シミュレータ（`D:/0001_App_Dev/WaterColor`）で塗り直し、線を鉛筆シミュレータ（`D:/0001_App_Dev/GraphicMCP/pencil_pen`）で描き直した（光側は薄く細く、影側は濃く太く）。そのあとユーザー「背景の白をグレーに、オブジェクトに白いハイライトをいれて」で、紙の白をグレーにし、光側に白いハイライトを入れた。採用はユーザー「これでいいんじゃない」（2026-12-08）。
主役 3 人の会話画面はアニメーションがついているので差し替えない（ユーザーの指示）。`three-soldiers.png` もそのまま。
作業フォルダ: `D:/0001_App_Dev/GraphicMCP/output/game_stills/`（各絵の `base.png`・`ln.png`・`subject.png`、鉛筆線は `pencil/`、グレー版は `pencil_gray/`）。クレジットの消費なし。

| ファイル | 中身 | 採用 |
|---|---|---|
| `assets/promo/world-awakening.png`（1672×941） | 水彩＋鉛筆線、全体をグレーに、白いハイライト | 採用（2026-12-08） |
| `assets/promo/invasive-source.png`（1672×941） | 同上 | 採用（2026-12-08） |
| `assets/story/civilian-*-rooted.png`（10 枚、元と同じ大きさ） | 水彩＋鉛筆線、背景をグレーに、殻の白はごく薄いグレー、光側に白いハイライト | 採用（2026-12-08） |

## 2026-12-15 鳥の姿に変わったときの一言（B3-11、3人分）
ツール: Irodori-TTS 4.1 Small（`scripts/assets/irodori-batch.py`）。手本の声 `assets_src/voice/refs/<キャラ>/` を `refs` に指定（指定文は空、演技の指定だけ。手本は 11-27 と同じ）。台詞ファイル `scripts/assets/voices/2026-12-15-bird-form.json`、候補は `assets_src/voice/2026-12-15/`（各 4 シード、計 12 本、生成 3 分 22 秒）。文字起こし（`voice-asr.py`）と声の分析（`voice-analyze.py`、出力 `tmp/voice-analysis/2026-12-15/`）で選んだ。後処理は FFmpeg（前後の無音を削り、平均 -16 dB にそろえて mp3。結果 -14.2〜-16.6 LUFS）。台詞は台本の鳥の場面（アカメ「鳥になれば、卵は一撃で落とせる」、キイチゴ「鳥になってつついたら」）に寄せた。

| ファイル | 台詞 | 演技の指定 | シード | 選んだ理由・落とした候補 |
|---|---|---|---|---|
| `assets/audio/voice/tsukimi/bird_form_01.mp3` | 上から探します。 | 飛び立つ瞬間、落ち着いて少し張りつめ、仲間に知らせるように | 1954 | 4 本とも聞き取りは一致。1951 は途中に小さな音のかたまり、1952 は「上から」と「探します」の間に 0.45 秒の無音、1953 は 372Hz と手本（285〜347）より高め。1954 は 331Hz で手本の範囲、声が一続き。1.56 秒 |
| `assets/audio/voice/akame/bird_form_01.mp3` | 一撃で落とす。 | 飛び立つ瞬間、低く静かに迷いなく言い切る | 2953 | 4 本とも一致。2951・2954 は語尾のあとに高い音（声の高さの上限 666〜670Hz）が残る。2952 は手本との近さ 0.80。2953 は 209Hz（手本 189〜276）、手本との近さ 0.92 で最高。0.98 秒 |
| `assets/audio/voice/kiichigo/bird_form_01.mp3` | つつきに行こっか！ | 飛び立つ瞬間、楽しそうに軽い調子で弾むように | 3953 | 4 本とも「つつきにいこうか」と聞き取り（仮名の違いだけ）。3951〜3953 は先頭 0.3 秒に台詞でない音のかたまり。3951・3952 は後ろが長い（2.3 秒）、3954 は手本との近さ 0.72。3953 は 420Hz（手本 287〜417 の上端）で抑揚が大きく、0.45 秒目から切り出した。1.23 秒 |

組み込み: `src/main.js` の `voices` に `birdForm`、`tryBirdFormVoice()`（人から鳥に変わったときだけ。水の中の魚の姿では鳴らない。戦闘時間 40 秒に 1 回まで、ほかの台詞から 1.6 秒以内なら鳴らさない）。呼び出しは `src/entities.js` の `toggleForm()`。`Config.audio.birdFormVoice: false` か URL の `?birdFormVoice=0` で鳴らない。
ライセンス: Irodori-TTS（手本の声も Irodori で作ったもの）。

## 2026-12-22 音つきハイライト動画（B6-5、生成なし）
ボットのプレイ録画（アカメ、第4章、`--style human --seed 5`、勝ち）に、ゲーム内の音源をそのまま重ねた。新しい生成はなく、クレジットの消費もない。作り方は asset-pipeline.md の「動画・SNS素材」。

| ファイル（git には入れない） | 中身 | 採用 |
|---|---|---|
| `promo/2026-12-22/highlight-sound-9x16.mp4`（1080×1920、17.8 秒） | 手で選んだ 6 場面。バースト 2 回 → ボス出現 → 三つ子 → ボスへのバースト → 撃破 | 採用候補（投稿するかはユーザー） |
| `promo/2026-12-22/ch4/highlight-16x9.mp4`・`highlight-9x16.mp4`（25.4 秒） | 自動の切り出し。ボスの場面が暗い | 予備 |

使っている音: BGM `battle-land.mp3`・`boss.mp3`（2026-11-29 の Magnific / Lyria 3 Pro）、敵の鳴き声（同日の Magnific / ElevenLabs）、効果音、アカメの声（Irodori-TTS）。条件はそれぞれの節を参照。

## 2026-12-26 経験値オーブの結晶（B1-2、生成なし）
Blender 5.1 で手作り（`scripts/blender/build_xp_orb.py`）。画像や3Dの生成は使っていないので、モデル・プロンプト・シードは無し。クレジットの消費なし、ライセンスの注意なし。

| ファイル | 中身 | 採用 |
|---|---|---|
| `assets/pickups/pickup_xp.glb`（24 三角形、3.4 KB） | 六角の結晶。水色と面の明暗を頂点の色に入れてある（ゲーム側の `PICKUP_SPECS.xp` の色は使わない） | 採用。ゲーム画面で見るまで既定はオフ（`Config.pickups.models.xpEnabled`、`?xpModel=1`） |
| 芽つきの種（36 三角形、スクリプトの `sprout`） | 種に双葉 | 不採用。上から見ると向きごとに形が変わる |

比較の絵: `docs/devlog/img/2026-12-26-xp-crystal.png`

## 2026-12-29 アバターが話す縦の短い動画「20秒でご説明します」（B5-3）
3 人の正面の絵のアバターが、本物の 20 秒のカウントダウンの中で遊び方を説明し、最後のボスの話の途中で時間切れになる。作り方は asset-pipeline.md の「動画・SNS素材」。クレジットの消費なし。

| ファイル（git には入れない） | 中身 | 採用 |
|---|---|---|
| `promo/2026-12-29/20sec-9x16.mp4`（1080×1920、28.3 秒、声・BGM つき） | 台本 `scripts/promo/shorts/2026-12-29-20sec.json`、組み立て `scripts/promo/talk-short.mjs` | 採用候補（投稿するかはユーザー。先にプレイ映像を今のゲームで撮り直したい） |

- 口パク: Anime2.5DRig（MIT）。リグは型の `assets/rig/<名前>.psd`（正面の絵 `front_hands/normal.png` から作ったもの）。新しい絵は作っていない。
- 映像: `gameplay-tsukimi.mp4`（2026-10-20 に撮った第1章のプレイ）。BGM `assets/audio/bgm/title.mp3`（2026-11-29 の Magnific / Lyria 3 Pro）、効果音はゲーム内のもの。フォントは Zen丸ゴシック・しっぽり明朝（どちらも OFL）。
- 声: Irodori-TTS 4.1 Small、手本の声つき。候補は `assets_src/voice/2026-12-29-20sec/`（ツキミ 3 シード・ほかの 2 人 4 シード、計 39 本）。文字起こしと、声の高さ・音のかたまりで選んだ。耳では確かめていない。

| 台詞 | 話者・シード | 選んだ理由 |
|---|---|---|
| このゲームを、二十秒でご説明します。 | ツキミ 1603 | 326Hz。1601・1602 は 273・279Hz で手本（285〜347）より低い |
| えっ、みじかい！ | キイチゴ 3602 | 余分な音なし。3604 は「えっ」が聞き取られない。3603 は後ろに余分な音 |
| 動くだけで、攻撃は自動です。 | ツキミ 1601 | 3 本とも一致。332Hz |
| 卵は、かえる前に壊す。 | アカメ 2601 | 「帰る」と聞き取られるが同じ音。208Hz |
| 鳥になって、食べちゃってもいいよ！ | キイチゴ 3604 | ほかの 3 本は台詞の前に短い音が付く |
| 囲まれたら、バーストです。 | ツキミ 1602 | 3 本とも一致。309Hz |
| どっかーん！ | キイチゴ 3602 | 伸ばす音で文字起こしが崩れ、「ん」は確かめられていない。長さと高さ（452Hz、いちばん低い）で選んだ |
| ……あと、五秒。 | アカメ 2602 | 4 本とも「あと5秒」。209Hz |
| えっ、あの、最後に、大きなマザーエッグが出てきて、それを…… | ツキミ 1601 | 3 本とも一致。371Hz で手本に最も近い（慌てた声）。動画では時間切れで切れる |
| 時間切れ。 | アカメ 2602 | 正しく聞き取られたのはこの 1 本だけ |
| 続きは、ゲームで！ | キイチゴ 3603 | 一致。ほかは前後に余分な音か、声が低い |

## 2027-01-02 鳥の急降下の音（B2-3）
ツール: Stable Audio 3 Small-SFX（steps 8、CFG 1.0）。`scripts/assets/stable-audio-batch.py` で 6 つのプロンプト × 4 シード（11・23・37・51）、各 2 秒、計 24 本（読み込み込み 1 分 44 秒、GPU 最大 2.13 GB）。候補・`jobs.json`・見比べ `grid.png`: `assets_src/sfx/2027-01-02/`（git 対象外）。ゲームの音量で重ねた絵: `docs/devlog/img/2027-01-02-dive-sfx-spectrum.png`。耳での確認はまだ。

| ファイル | 元（シード、切り出し） | プロンプト | 採用 |
|---|---|---|---|
| `assets/audio/sfx/bird_dive.wav`（0.4 秒） | bird_dive_a_s37（0.13〜0.53 秒） | A single fast air whoosh, a bird of prey diving past | 採用: 風の山が 1 回で、着地（0.28 秒後）の少し前に来る。a_s23 は山が 2 回 |
| — | bird_dive_b 4 本 | One quick swoosh, large wings cutting through the wind | 不採用: 重心 72〜114 Hz と低く、小さいスピーカーでは聞こえにくい |
| `assets/audio/sfx/bird_gulp.wav`（0.63 秒、うち頭の 0.2 秒は無音） | bird_feed_b_s11（0.17〜0.60 秒） | A creature swallowing, one short wet gulp | 採用: 音程が上がる「ごくん」が 1 回。割れる音のあとに聞こえるよう頭に無音を足した |
| — | bird_feed_a 4 本 | A single wet crunchy bite, a beak cracking a soft egg and a quick gulp | 不採用: 小さく、割れる音と同じ性質 |
| `assets/audio/sfx/dive_hit.wav`（0.45 秒） | dive_hit_b_s23（0〜0.45 秒） | One punchy low impact hit, a dull deep thump | 採用: 1 回だけで振り切れなし。b の 4 本で中音（150〜500 Hz）が最も多い |
| — | dive_hit_a 4 本 | A single heavy thud, a body slamming into a thick organic shell | 不採用: 4 本とも振り切れが少しある（0.02〜0.15%） |

後処理: FFmpeg で切り出し、短いフェード。`normalize-sfx.mjs` に 3 つとも `action` で足して流した（-15・-15・-16.7 LUFS）。ほかの音のファイルは変わっていない。
組み込み: `src/entities.js` の `playDiveSfx`。`Config.audio.diveSfx: true`。false か `?diveSfx=0`（または `Config.audio.newSfx: false`）で前の無音に戻る。
