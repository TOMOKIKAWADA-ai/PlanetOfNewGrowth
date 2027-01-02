# アセット生成の手順

このPCの GPU は RTX 4060 Laptop（VRAM 8GB）。**生成ツールは必ず1つずつ起動し、使い終わったら終了する。**
ゲームの開発サーバーやブラウザ確認は、生成ツールを終了してから行う。
使い方が分かった時点で、この文書に追記していく（コマンド、所要時間、失敗例）。

## ローカルアプリ一覧（D:\AI ほか）

| アプリ | 場所 | 使い道 | 状態 |
|---|---|---|---|
| Stable Diffusion WebUI Forge | `D:\AI\webui_forge_cu121_torch231` | **画像生成の本命**。SDXL・Illustrious・Pony のモデル、LoRA、ControlNet（AnyTest）、タグ付け拡張が入っている | API 起動を確認済み（2026-10-21）。`scripts/assets/start-forge-api.bat` |
| ComfyUI | `D:\AI\ComfyUI` | 細かいワークフロー（背景透過、連続生成、将来の動画生成） | 2024年末の版。起動方法を初回に確認。動かなければ更新か入れ直しで可 |
| A1111 | `D:\AI\A1111` | SD1.5 しかないので基本は使わない | 予備 |
| Tripo Studio（Web、有料のクレジット） | https://studio.tripo3d.ai（Claude in Chrome から操作） | 画像から3Dモデル（テクスチャ・四角形の面） | **3D はこれだけを使う**。生成はユーザーの承認後（下の「3Dモデル（Tripo）」） |
| ~~Hunyuan3D 2~~ | `D:\AI\3D_local` | 画像から3Dモデル | **使わない**（2026-10-29、利用条件のため。試作にも使わない） |
| Blender 5.1 | `C:\Program Files\Blender Foundation\Blender 5.1` | 3Dの整形、ポリゴン削減、ターンテーブル画像 | 使用可 |
| Stable Audio 3 Small-SFX | `D:\0001_App_Dev\audioMCP` | 効果音 | 認証済み、生成確認済み |
| Irodori-TTS 4.1 | `D:\AI\Irodori-TTS-v4_1` | キャラクター音声 | 生成確認済み。v4（`D:\AI\Irodori-TTS-v4`）は旧版なので使わない |
| Mesh Avatar Studio（Live2D_AI） | `D:\AI\Live2D_AI` | 1枚の立ち絵から、まばたき・口パク・首振りする2Dアバター。`<mesh-avatar>` 要素でWebに埋め込める（MIT） | 起動確認済み。品質は未評価（B5-1） |
| Kohya_ss | `D:\AI\Kohya` | LoRA 学習（キャラクターの見た目をそろえる） | 長時間 GPU を使うので日曜のみ |
| Bionic（LM Studio） | `D:\AI\Bionic` | ローカルLLM | 文章は自分で書くので基本は使わない |
| Magnific MCP（Web、有料のクレジット） | claude.ai のコネクタ（mcp.magnific.com、2026-11-29 接続） | BGM（`audio_music_generate`、Google Lyria 3 Pro は 1 曲 160 クレジット）。画像・動画・3D・効果音・音声の生成もある | 使用可。**クレジットを使うので、定期のサイクルでは生成しない**（ユーザーが頼んだときだけ）。BGM の後処理は asset-ledger.md の 2026-11-29 |
| FFmpeg | `D:\AI\Irodori-TTS-v4_1\tools\ffmpeg-*\bin` | 音声の後処理、動画の編集・書き出し | 使用可 |

ポートの重複に注意: Mesh Avatar Studio は 5173、Irodori の画面は 7860/7861、Stable Audio の画面は 7860、Forge は 7860。ゲームの開発サーバーは 5183 を使う。
新しいアプリを入れたら、この表に追加する。

## 共通の流れ

1. 生成の元ファイルは `assets_src/`（ゲームに同梱しない作業用。`.gitignore` 対象にするか、容量が小さいものだけコミット）に置く。
2. ゲームで使う完成品だけを `assets/` 以下に置く。
3. `asset-ledger.md` に1行追加する。
4. `src/config.js` の切り替えで、モックと新アセットを比較できるようにする。並べたスクリーンショットを devlog に貼る。

## 画像生成（イラスト、3Dモデルの元絵）

- 本命は Forge。`webui\webui-user.bat` は書き換えず、`scripts/assets/start-forge-api.bat`（`--api --nowebui --port 7865`）をバックグラウンドで起動する。PowerShell からは `Start-Process -WindowStyle Hidden cmd -ArgumentList '/c "D:\0001_App_Dev\search_survive\scripts\assets\start-forge-api.bat > D:\0001_App_Dev\search_survive\tmp\forge-api.log 2>&1"'`（2026-10-29 から main のフォルダ。準備完了まで約3分だった）。
  - API が応答するまで約2分。`curl http://127.0.0.1:7865/sdapi/v1/sd-models` が返れば準備完了。
  - 起動中に `stable-diffusion-webui-dataset-tag-editor` の `ModuleNotFoundError` が出るが、API には影響しない。
  - 起動用の .bat は CRLF・絶対パスで書く（LF のままや `cd /d` 頼りだと `environment.bat` が見つからず失敗した）。
  - 生成: `node scripts/assets/forge-txt2img.mjs <jobs.json> <出力先>`。jobs の書式はスクリプト先頭のコメント。PNG と同名の JSON（設定とシード）を保存する。
  - 所要時間（1344×768、VRAM に空きがあるとき）: softsketch 28 steps 52秒、bluePencil LCM 8 steps 40秒、juggernaut 28 steps 69秒（初回はモデル読み込みを含む）。
  - **他のプロセスが GPU を使っていると VRAM が尽き、1 step 100 秒まで遅くなる**（2026-10-21、別のチャットの TTS と重なった）。生成前に `nvidia-smi` で他の利用者がいないか確認する。Node の fetch は 5 分で `HeadersTimeoutError` になるので、遅いときは待たずに中止する。
  - **空きメモリ（RAM）が少ないと、最初の生成のモデル読み込みで Forge が黙って落ちる**（2026-11-05。ログはモデル一覧の取得で止まり「続行するには何かキーを押してください」で終わる。呼び出し側は `ECONNRESET`）。そのとき空きは 31 GB 中 2.6 GB で、ユーザーの Photoshop が 15.5 GB 使っていた。起動前に `Get-CimInstance Win32_OperatingSystem` の `FreePhysicalMemory` を見て、空きが 10 GB を切っていたら生成を翌日に回す（ユーザーのアプリは閉じない）。
  - 終了: `Get-CimInstance Win32_Process | ? { $_.ExecutablePath -like 'D:\AI\webui_forge_cu121_torch231\*' } | % { Stop-Process -Id $_.ProcessId -Force }`。
- 背景の画風（2026-10-21 の比較）: `juggernautXL_ragnarokBy`（DPM++ 2M、28 steps、CFG 5）が `assets/promo/world-awakening.png` に最も近い。暖かい逆光・厚い霧・白い花弁状の塔を明示すると良さそう（未確認）。softsketch は線画寄りで余白が多く、bluePencil は平坦でぼやける。
- モデルは `D:\AI\webui_forge_cu121_torch231\webui\models\Stable-diffusion`:
  - 3Dの元絵・背景・小物: `juggernautXL_ragnarokBy` か `sd_xl_base_1.0`
  - キャラクター・アニメ調のイラスト: `softsketchIllustrious_v125`、`bluePencilXLLCM_v200`
  - 名前に NSFW を含むモデルは使わない。
- LoRA は `webui\models\Lora`。画風に合いそうなもの（Flat_style など）を B4-1 で比較する。
- ComfyUI を使う場合は、モデルを `extra_model_paths.yaml` で Forge のフォルダから参照し、コピーしない。ワークフローは `scripts/assets/comfy/*.json` に保存する。
- 3Dにする元絵の条件: 対象1つ、正面か斜め45度、白か無地の背景、影なし、全体が画面に収まる。
- 立ち絵に近い絵が必要なときは、既存の `assets/ui/characters` を参照画像にして ControlNet（AnyTest）か img2img を使う。
- 画風の共通プロンプトは下の「画風の基準」。
- **強化アイコン（`assets/ui/upgrade-icons`）は Forge で描かない**（2026-11-11 の見比べ）。今の 12 個は 512×512 の透明な PNG に「白い形＋シアン（#01F8FE 付近）の差し色」だけの平らな絵でそろっている。足す・直すときは、この型のまま Pillow で図形を描くか、既存の絵を切り貼りする（`seeds-clean.png` はこの方法）。絵は長辺 400 px 前後で中央に置く。表示は 68 px（スマホ 58 px）なので、線は 512 px の絵で 24 px 以上にする（`speed`・`pierce` は細すぎて弱い）。見比べ用の一覧は、12 個を 180・68・58・32 px で暗い地（#0A1818）に並べると違いが分かる。
- Forge が使えない日（空きメモリ不足）の水曜は、生成の要らない手直し（アイコン、既存の絵の切り抜き・そろえ）に回す。
  - 2026-11-25（空き 4.3 GB）は、既存の宣材とフォントの文字を Pillow で組んでキービジュアルの下書きにした（`scripts/assets/compose-keyvisual.py`）。文字の位置は人物の顔を避ける（16:9 は左上の空、9:16 は上の余白）。タイトルの文字は游明朝 Demibold（`yumindb.ttf`）に、黄→緑→水色のずらした影を付けるとタイトル画面に近い。

### 画風の基準（B0-3、2026-10-28）

手本は `assets/promo` の3枚。ゲームの絵は次の3つの系統に分かれ、どれも「厚塗りの細密なデジタル画」で、線画や写真には寄せない。

| 系統 | 手本 | 色 | 光 | 形 |
|---|---|---|---|---|
| 世界（芽吹き・遺跡） | `world-awakening.png` | 白・クリーム・くすんだ青緑。暖色は空の一部だけ | 低い逆光、厚い霧、遠景ほど白く霞む | 白い花弁状の塔、卵形のガラスの殻、蔦と小さな白い花、浅い水たまり。手前は暗い草のシルエット |
| 敵（侵食・卵） | `invasive-source.png` | 灰色と黒。彩度は赤だけ | 曇天、雲の切れ目から弱い光 | 棘のある蔓に覆われた卵、**殻の筋が赤く光る**、石畳に蔓が網のように広がる |
| 人物（三人） | `three-soldiers.png` | 3人の服の色（紺・赤・白緑）以外は白っぽく明るい | 白い逆光、柔らかい | アニメ塗り（艶のあるセル調）、細い線、花の意匠つきの体にぴったりした装甲服、あおり |

共通プロンプト（`juggernautXL_ragnarokBy`、DPM++ 2M、28 steps、CFG 5、1344×768）:
- 世界: `concept art, overgrown white ruins of a futuristic city, giant white petal-shaped towers, ivy and small white flowers, shallow flooded ground reflecting light, warm golden backlight, low sun behind the towers, volumetric haze, atmospheric perspective, dark overgrown foreground silhouettes, muted cream and teal palette, cinematic composition, painterly digital illustration, highly detailed`
  - 否定: `text, watermark, signature, people, saturated blue sky, flat lighting, cartoon, photo, blurry, oversaturated`
  - 2026-10-28 の結果: 逆光と霧は手本に近づいた（10-21 の青空より良い）。ただし**黄色すぎ**、塔が**ゴシックの尖塔**になり花弁の形が出ない。次は `golden` を外して `pale cream light, cool teal shadows` にし、`gothic, spires` を否定に入れる。花弁の塔は `curved white petal-like structures, organic architecture` のように形を言い換える。
- 敵: `dark fantasy concept art, giant crimson egg covered in thorny vines with glowing red seams, ...`（全文は `assets_src/illust/2026-10-28/jobs.json`）
  - 2026-10-28 の結果: **採用しない**。卵がつるっとした写真のような赤い卵になり、光る筋も細かい棘も出ない。juggernaut は写真寄りになりやすい。次は `intricate, organic, bramble texture, emissive red cracks, highly detailed digital painting, artstation` を足し、否定に `photo, smooth, plain, minimalist` を入れる。
- 2026-11-04 の2回目（juggernaut と sd_xl_base、計10枚。Forge の起動 130 秒、1枚 29〜59 秒）:
  - 世界: `curved white petal-like structures, organic architecture, towers shaped like half-open white flower buds` で**花弁の塔が出る**。`golden` を外し否定に `gothic, spires, golden, orange, yellow tint` で黄色と尖塔は消えた。ただ `ivy` だと緑が濃くなりすぎる。`sparse ivy, pale sage moss, low saturation` と否定 `saturated green` にすると今度は**白と灰色だけ**になり、空の暖色と細密さが消えた。次は両者の中間: `ivy` は残して `muted`、空に `soft warm glow on the horizon` を足し、`low saturation` は外す。
  - 敵: `red light leaking from deep cracks, glowing red veins` で**割れ目が光る**ようになった。ただ卵が灰色の石になり、蔓が足元に寄る。次は `the egg's shell is crimson`、`crimson thorny vines covering the whole egg` のように卵の色と蔓の位置を言い切る。
  - sd_xl_base（商用 ○）は世界の絵では平たいイラスト調になり、手本の細密さが出ない。世界・敵の一枚絵は juggernaut で詰め、商用に使う前にモデルの条件を確かめる（判断待ち）。
- 人物: `softsketchIllustrious_v125`（Euler a、CFG 5.5）では**線画寄りの淡い塗り**になり、手本の艶のあるセル塗りと違う（採用しない）。キャラは手本の立ち絵（`assets/ui/characters`）を参照にした img2img か ControlNet で寄せる方が早い（B4-5）。

判断の基準: 生成した絵は手本と並べて見比べ、(1) 光の向き（逆光か）、(2) 彩度の置き方（世界は低彩度、敵は赤だけ）、(3) 塗り（厚塗り・細密）の3点が合わなければ使わない。

## 3Dモデル（Tripo）

**3D は Tripo だけを使う。Hunyuan3D（`D:\AI\3D_local`）は利用条件（EU・英国・韓国での使用・表示の禁止）のため、2026-10-29 のユーザーの判断で使わない**。起動・試作もしない。

- 進め方（定期のサイクルと、承認を受けたチャットで分ける）:
  1. **定期のサイクル（月・木）**: Tripo に渡す元絵を作る（白背景、1体1枚か、敵は三面図）。`assets_src/3d/YYYY-MM-DD-<名前>/` に置き、devlog の「判断待ち」に「どの絵を何体・設定・見込みのクレジット」を書く。**Tripo には触らない**（外部へのアップロードとクレジット消費になるため）。
  2. **ユーザーが承認したチャット**: Claude in Chrome（ユーザーのログイン済み Chrome）で Tripo Studio を操作して生成し、GLB をダウンロードする。生成前に画面の表示額を確かめ、承認された体数・クレジットを超えない。アップロードできるのはセッションのフォルダ（作業ツリーかスクラッチパッド）のファイルだけ。アプリ内ブラウザはアップロードに使えない。拡張がつながらないときは Claude アプリの再起動で直った。
  3. **整形と組み込み（どちらでも）**: Blender で骨・モーション・ポリゴン削減（下の「3Dの整形（Blender）」と `scripts/blender/enemy_anim_lib.py`）、`config.js` の切り替えでモックに戻せる形でゲームに入れる。生成物は asset-ledger.md に記録する（Tripo の設定、元絵、クレジット）。
- 設定（2026-10-26〜28 ユーザー指定）: Smart Mesh **P2.0**、面は **Quad（四角形）**（リグやモーションを付けやすい）。敵は **2000 面**（ゲームで約 3300〜4000 三角形）、小さい敵は 1500 面でも足りる、ボスは 8000 面まで。三面図があれば **Multiview**（前・左・後ろ・右に切り分けて渡す）。テクスチャあり。
- 費用: 1体 100 クレジット＋テクスチャ 20（最初の見積もり 55 は外れた）。生成前に画面の表示額を見る。
- Tripo のくせ（細かい手順は下の「3Dモデル（Tripo Studio。敵・ボス、2026-10-26）」。2つのスクリプトは 2026-11-18 に main へ入った）:
  - 絵から色を読めなかった所（細いひげ、花びらの裏など）を灰色で塗る。Blender の `enemy_anim_lib`（`is_unread_gray`・`delete_faces`・`repaint_faces`）で消すか塗り直す。
  - 細い垂れ糸がある絵は糸を壁（円柱）にしてしまう。`scripts/assets/strip-hanging-strings.py` で糸を消してから渡す。
  - テクスチャが error.11000 で通らないことがある。色なしで書き出し、Blender で塗る（`scripts/blender/paint_eye_eggs.py`）。
- 元絵の選び方（Hunyuan3D の試作で分かったこと。Tripo でも同じ）: 平たい物（葉1枚）は立体にすると薄く崩れるので、厚みのある形を選ぶ。ゲームのカメラは上から遠いので、**表面の模様（渦巻きなど）は見えない。輪郭で見分けられる形を選ぶ**。
- 元絵の商用条件: Forge の juggernautXL などは asset-ledger.md で「要確認」。商用の素材にする元絵は、条件を確かめたモデルか Codex（GPT Image）で描く。
  - 2026-11-02: 商用 ○ の **`sd_xl_base_1.0`** でも敵の元絵は描ける（DPM++ 2M、30 steps、CFG 6、832×1216 で1枚 25〜30 秒。Forge の起動は約3分）。灰色と黒に赤だけ、という敵の画風に自然に寄った。
  - 敵の体: `thorny vines` だと肩や背中から細い枝・糸が伸びる（Tripo が壁にしやすい）。`thick black vine bands wrapped tightly`・`compact silhouette` にし、否定に `antlers, horns, branches, tendrils, hair, wings, thin strands, floating strings` を入れると消えた。`A-pose, symmetrical, isolated on plain white background, no shadow` で正面の全身が出やすい（背景は薄い灰色になることが多い）。
  - SDXL base の三面図（`character turnaround sheet, front view, side view and back view`）は、向きごとに別の生き物になり Multiview には使えなかった。Multiview が要る敵は、正面の1枚を Tripo に渡すか、別の方法（Codex など）で三面図を描く。

## 3Dモデル（Tripo Studio。敵・ボス、2026-10-26）

- ブラウザの Tripo Studio を Claude in Chrome で操作する（ログインはユーザー）。拡張がつながらないときは Claude アプリを再起動すると直った。
- 設定: **Smart Mesh P2.0**、**Multiview**（三面図を前・左・後ろ・右の4枚に切り分けて入れる）、面の種類は **Quad、2000 面**（骨を入れて動かしやすい。ゲームでは約 3300〜4000 三角形）、テクスチャあり。
- 費用: 1体 100 クレジット、テクスチャ 20 クレジット。生成の前にクレジットの残りを確認する。
- 体の周りに細い糸が垂れている絵は、Tripo が糸を「壁」にしてしまう（06 茎の生えたクラゲが円柱になった）。切り分けた絵から `python scripts/assets/strip-hanging-strings.py <入力> <出力>` で糸を消してから渡す。
- Tripo のテクスチャ生成が通らない（error.11000、500 エラー）ときは、色なしで書き出して Blender で塗る。球がくっついた形なら `scripts/blender/paint_eye_eggs.py` のように、頂点の曲がり具合から球ごとの中心を出し、球ごとに平面投影の UV を張って模様を描ける。
- Tripo は絵から色を読めなかった所（細いひげ、花びらの裏など）を灰色（0.5 前後）で塗る。Blender のスクリプトで、灰色ばかりの島は消し（`enemy_anim_lib.is_unread_gray`・`delete_faces`）、残す所は色を塗り直す（`repaint_faces`。明るさの差は残す）。例: `build_bat_neck_beast_animations.py`、`build_spider_lily_animations.py`。
- 画像のアップロードは、セッションのフォルダ（作業ツリーかスクラッチパッド）にあるファイルしか使えない。`enemy_draft` の画像はコピーしてから使う。
- 三面図の切り分けは、翼が隣のコマに触れていると透明部分の切れ目で分けられない。ラベルの中心と中心の中間で切る。
- 書き出し: GLB、テクスチャ 2k → ダウンロードフォルダから `assets_src/tripo/` へ。
- 骨とモーション: `blender -b --factory-startup -P scripts/blender/build_<名前>_animations.py -- <入力.glb> <出力.glb>`。Tripo の GLB は骨なしなので、骨を線分として置き、近い骨ほど強く効くウェイトを付ける（`enemy_anim_lib.distance_weights`。L_ の骨は +X 側、R_ の骨は −X 側の頂点だけに効く）。クリップ名を idle / walk / attack / hit / die にすれば、ゲームが自動で使う。

## 3Dの整形（Blender）

- `C:\Program Files\Blender Foundation\Blender 5.1\blender.exe -b --python <script>` でバックグラウンド実行する。
- やること: 原点を接地面の中心へ、Y-up、ゲームの単位に合わせた大きさ、ポリゴン数の削減（目安: 拾うアイテム 500〜1500、敵 3000〜8000）、glTF 出力。
- スクリプトは `scripts/assets/blender/` に置く。
- 拾うアイテム: `blender -b --python scripts/assets/blender/prep-pickups.py -- <GLBのフォルダ> <出力先> <確認画像.png> [三角形の数]`。ファイル名の `-` より前（`hp-2601.glb` なら `hp`）を種類として `pickup_<種類>.glb` を書き出し、色を付けた並びの確認画像（Workbench）も出す。結晶（burst）だけ面を平らに塗る。5個で約20秒。
  - **確認画像のパスは絶対パスで渡す**。相対パス（`out/x.png`）だと Blender が `C:\out\` に書き出した（2026-10-29）。
  - 同じ種類の候補を比べるときは、候補ごとにフォルダを分けて1つずつ実行する（出力名が種類で決まるので上書きされる）。
  - 元絵の言葉: 「翼（wings）」を入れると、2回とも目のある鳥の顔が出た（10-26、10-29）。翼のある形は避けるか、`bird, eyes, face` を否定に入れる。馬蹄形（horseshoe）は正面向きの U がそのまま立体になり、上から見ても読める。
- Tripo の体に骨を入れる（2026-11-09）: `blender -b --factory-startup -P scripts/blender/build_tripo_enemies.py -- <名前> <元.glb> <assets/enemies/tripo/名前_anim.glb>`。骨の位置と各クリップの姿勢は同じファイルの `SPECS` に体ごとに書く（Tripo の GLB は高さ 1・足元が原点・正面が -Y）。**Blender の自動の重み（ヒート）は Tripo の体ではすべて失敗した**（そのまま・ボクセルの代理・10 倍に拡大のどれも）ので、`enemy_anim_lib.rig_mesh_auto`（骨までの距離＋ならし）を使う。確認画像は `blender -b --factory-startup -P scripts/blender/render_anim_sheet.py -- <anim.glb> <出力.png>`（行がクリップ、列が正面と横のコマ）。1 体 20〜40 秒。
- Tripo の体をゲームに入れたあとの見直し（2026-11-12）: **黒っぽい体に自発光（emissive）を普段から乗せると、体全体がその色に塗りつぶされる**（鳴きは 0.2 で一面の紫、割れ殻は 0.08 で薄茶になった）。黒い体の普段の光は 0.02〜0.04 までにし、光は予兆のときだけ強くする。白っぽい体（手・吸水根）は 0.08〜0.1 でも絵の色が残る。確かめ方: 開発サーバーを起動し、Playwright で `game.spawnEnemy(種類, 位置, null, { ignoreCap: true })` を追いかけ役と並べて撮る（`scripts/bot-play.mjs` と同じやり方で `main.js` の末尾に `window` への出口を足す）。鳥形態の高いカメラではどの敵も 10 px ほどの点になるので、色や模様より輪郭と大きさで見分けられるかを見る。
- 機械や建物のような**人工物は Blender のスクリプトで手作りできる**（2026-11-16 第1章のポンプ、`scripts/blender/build_chapter1_pump.py`。箱・円柱・輪の組み合わせで約 3800 三角形、1 回 15 秒）。Forge の空きメモリが足りない月・木や、元絵の商用条件が気になる小物に向く。気づいたこと: (1) Blender で中くらいの灰色（0.36）にしたコンクリートは、ゲームの光では白っぽく浮く。地面になじませるには 0.17 前後まで暗くする。(2) 回す部品は別のオブジェクトにして名前を付け（`PumpRotor`）、ゲーム側で `getObjectByName` して回す（骨やアニメーションは要らない）。(3) 回転を当てたい部品は、作るたびに選択を外してから `transform_apply` する（選んだままだと前の部品にもかかる）。
- **自然物の小物も、球・円錐を頂点ごとに曲げる手作りで足りる**（2026-11-19 拾うアイテム 6 種、`scripts/blender/build_pickups.py`。6 個で 1 回約 10 秒、154〜1036 三角形）。`blender -b --python scripts/blender/build_pickups.py -- <出力フォルダ> <確認画像.png>`（どちらも絶対パス）。上段が横から、下段が斜め上から（ゲームのカメラに近い）。気づいたこと: (1) `Matrix.LocRotScale` の回転は 3×3（`Matrix.Rotation(角, 3, 'Z')`）。4×4 を渡すとエラー。(2) glTF を読み込んだ物は回転が四元数なので、`rotation_euler` を効かせるには先に `rotation_mode = 'XYZ'`。(3) 花弁のような薄い板は、細く離して並べると「板の柵」に見える。幅を広げ、中心に寄せ、先をさらに内へ倒すと、つぼみに見えた。
- **頂点色で塗るときは、色をリニアにして書き込む**（2026-11-23 岸の石、`scripts/blender/build_shore_rocks.py`）。glTF の頂点色（COLOR_0）はリニア値として読まれるので、sRGB のつもりの 0.4 を入れるとゲームでは白っぽく飛んだ。`c ** 2.2` で変換すると見た目どおりになる。Blender の Workbench の確認画像では違いが分かりにくいので、ゲームで撮って確かめる。書き出しは `export_vertex_color='ACTIVE'` と、Color Attribute ノードを Base Color につないだマテリアル（three.js の GLTFLoader が `vertexColors` を自動で立てる）。
- **開発サーバーを起動できない日は、ゲームのカメラを Blender に写して見比べられる**（2026-12-26 経験値オーブ、`scripts/blender/build_xp_orb.py`、2 枚で約 15 秒）。`Config.camera` の高さ・距離・画角・傾きでカメラを置き、地面に `assets/floor/flr_001.png` を敷き、今の形と候補を並べる。色は View Transform を Standard にして Emission で塗ると、光を受けないマテリアルの見え方に近い。光の玉・霧・影は入らないので、最後はゲームで確かめる。気づいたこと: (1) 上向きの面を白に寄せると、鳥の姿のカメラではほぼ白い点になる。明るい面でも元の色を残す。(2) 大量に出る物は、面の明暗を頂点の色に入れれば、光の計算なしで面が見える。
- 単色で描く小物には、ゲーム側で陰影の出るマテリアル（`MeshStandardMaterial`、発光は弱め 0.16）を使う。光を受けないマテリアルだと形が影絵になる。

## 効果音（Stable Audio 3 Small-SFX）

- 場所: `D:\0001_App_Dev\audioMCP`（説明は `使い方.md`）。Hugging Face の認証は済んでいる（`.cache/huggingface/token` がある）。
- 画面を使わず、`stable-audio-3\.venv\Scripts\python.exe` から直接呼ぶ。`launch_local.py` の `--smoke` の処理が参考になる:
  ```python
  from local_runtime import configure; configure()
  from stable_audio_3 import StableAudioModel
  model = StableAudioModel.from_pretrained("small-sfx")
  audio = model.generate(prompt="..., no music, no speech", duration=1.5, steps=8, cfg_scale=1.0, seed=42)
  ```
  スクリプトは `stable-audio-3` フォルダを作業ディレクトリにして実行する。
- プロンプトは英語。末尾に `no music, no speech` を付ける。1つの音につき候補を3〜4本作り、devlog に選んだ理由を書く。
- 後処理: 無音のトリム、短いフェード、ラウドネスの正規化。FFmpeg は `D:\AI\Irodori-TTS-v4_1\tools\ffmpeg-*\bin` にある。
- 一括生成（2026-10-27 追加）: `scripts/assets/stable-audio-batch.py`。`stable-audio-3` フォルダで `.venv/Scripts/python.exe <スクリプト> <jobs.json> <出力フォルダ>`。jobs.json の書き方はスクリプトの先頭。モデルの読み込み約 20 秒、1本 1〜2 秒（3.4 秒の音でも）、GPU は最大 2.1GB。処理が終わるとプロセスごと終わるので、止める作業は要らない。
- **長さは 2 秒以上で作る**（2026-10-27）。1.2 秒を指定したら4本とも、半分以上が振り切れた白色雑音になった。2 秒・3 秒は正常。短い音は 2〜3 秒で作って後から切る。
- **プロンプトは短く、音そのものを書く**（2026-11-03）。`A strange creature's eerie warbling call, a swollen throat croak rising into ...` のような長く比喩の多いプロンプト（2.5 秒）は、8本とも最初から最後まで同じ大きさの雑音になった（振り切れはないので、0.1 秒ごとの音量が平らなこと・周波数の絵が一面同じ色なことで見分ける）。`A monster croaking call, a deep frog croak that swells and ends in a short howl, creature vocalization`（3 秒）のように短くすると正常。同じ日の手の掴み（2 秒、具体的な音の並び）は1回目で正常だった。生成は 3 音 × 4 本で約 1 分 45 秒（読み込み込み）。
- **長さは 2 秒か 3 秒にする。2.5 秒は使わない**（2026-11-17）。2.5 秒を指定した 2 つのプロンプト（長いもの・短いもの）は 8 本とも平らな雑音になり、同じ趣旨を 3 秒にしたら 4 本とも正常だった。11-03 の失敗（鳴きの声）も 2.5 秒だったので、原因はプロンプトの長さより秒数のほうらしい。2 秒・3 秒の 12 本は今回もすべて正常。
- 周波数の見比べ画像は、各候補を `showspectrumpic=s=400x200:legend=0:scale=log:fscale=log` で描き、`xstack` で並べると1枚で比べられる。
- **空きメモリが少なくても動く**（2026-11-10）。空き RAM 4.1 GB・VRAM 空き 4.7 GB（ユーザーの ComfyUI・Photoshop・Affinity が起動中）でも、3 音 × 4 本が最後まで出た。ただ全体で 4 分 11 秒かかった（ふだんは約 1 分 45 秒。読み込みが遅い）。生成そのものは 1 本 1 秒前後で変わらない。Forge の「10 GB を切ったら翌日」は効果音には当てはめなくてよい。
- **クリックのような短い音は、2 秒で作ると中に 2〜4 回鳴る**（2026-11-24、メニューのカーソル・文字送り）。0.01 秒ごとの音量を見て、立ち上がりが欠けていない 1 回分（0.13〜0.15 秒）を `atrim` で切り出し、3 ms のフェードインを付ける。0.4 秒より短い音は ebur128 で測れない（-70 LUFS）ので、`normalize-sfx.mjs` は測るときだけ 0.5 秒まで無音を足している。
- **ボットが走っている間は `assets/audio/sfx/` にファイルを書かない**（2026-11-24）。`import.meta.glob` の対象のフォルダに新しいファイルが増えると、開発サーバーがページを読み込み直して、その回のボットが落ちる。
- **金属を打つ 1 回の音は「A single ... clank, a hard object bouncing off ...」が素直に出た**（2026-12-05、殻の「カン」）。2 秒の中の 0.3 秒あたりに 1 回鳴り、4 本中 2 本は 1 回だけ。「heavy knock on a carapace, thunk」のように低い音を狙うと、4 本とも 1.08 秒あたりに 2 回目が入った。候補の選び方は 0.02 秒ごとの音量で「10 dB 以上の立ち上がり」の数を数えると早い。
- **同時に鳴る音に埋もれないかは、ゲームの音量で重ねて測る**（2027-01-02、捕食の「ごくん」）。`sfx-normalized/` の 2 つに `playSfx` の volume をかけ、500〜2000 Hz の大きさを 0.05 秒ごとに比べる。重なるなら、音を大きくするより、ファイルの頭に無音を足して（`adelay`）ずらすほうが効いた。
- **風切り・打撃のプロンプト**（2027-01-02）: 「A single fast air whoosh, a bird of prey diving past」は中音のある風切り、「large wings」と書くと 100 Hz 前後の低い音だけになる。打撃は「One punchy low impact hit, a dull deep thump」が 4 本とも頭から 1 回だけ鳴り、切り出しが要らない。どちらも 2 秒の中に風切りが 2 回入ることがあるので、1 回分を切り出す。
- 短く鋭い音（殻の割れなど）は `normalize-sfx.mjs` のリミッターで頭が削られ、目標に 5 dB ほど届かないことがある（shell_crack は -15 目標で -20.1）。ゲームで小さく聞こえたら、呼び出しの `volume` で補う。
- 候補の選び方（音を聞けない自動のサイクル用）: ffmpeg の `ebur128` でラウドネス、`silencedetect=n=-45dB:d=0.15` で途中の無音、`showspectrumpic` で周波数の絵、numpy で 0.1 秒ごとの音量の推移と主な周波数を見る。振り切れ（|x|>0.99 の割合）が出ていたら失敗。既存の効果音の大きさは -18〜-10 LUFS（xp_pickup -17.8、egg_break -12.4、mother_charge -10.3）なので、その範囲に合わせる。
- **音量のそろえ方（2026-11-01、B2-2）**: `node scripts/assets/normalize-sfx.mjs` で `assets/audio/sfx/*.wav` を役割ごとの目標（よく鳴る音・メニュー -18、操作への返事 -15、大技とボス -12 LUFS）にそろえて `assets/audio/sfx-normalized/` に書き出す（数秒で終わる）。新しい効果音を足したら、`sfx/` に置いて `FILE_ROLES` に役割を書き、このスクリプトを流し直す（役割の無いファイルは飛ばして警告が出る）。ゲームは `Config.audio.normalizedSfx` が true なら `sfx-normalized/` を使い、無いファイルは `sfx/` から読む。`--dry` で測るだけ。
  - 1 秒前後の音は loudnorm が効きにくいので、目標との差を一定の増減でかけ、`alimiter=limit=0.89:level=false:latency=1` で振り切れを止めている。大きく持ち上げる音（burst_spread +4.3 dB）はリミッターで頭が削られ、目標に 2 dB ほど届かない（-14.1）。

## 音声（Irodori-TTS v4.1）

- 場所: `D:\AI\Irodori-TTS-v4_1`（説明は `使い方.md`）。
- 画面を使わず `infer.py` を呼ぶ。`local_runtime.configure()` と同じ環境変数（HF_HOME など）を設定してから実行する:
  ```
  .venv\Scripts\python.exe infer.py --hf-checkpoint Aratako/Irodori-TTS-v4.1-Small --model-precision bf16 --codec-precision fp32 --text "..." --caption "..." --output-wav out.wav
  ```
  参照音声を使うときは `--ref-wav <既存の声>`（voice cloning 用のモデル名は README で確認する）。
- キャラクターの声は既存の `assets/audio/voice/<名前>/` に合わせたいが、既存の声は短い叫び声ばかりで参照音声に向かない。紹介動画（2026-10-20）では `--no-ref` で声質の指定文とシードを固定した。採用した指定:
  - ツキミ: 「落ち着いた若い女性の声。丁寧で知的、静かなトーンで、聞き手に語りかけるように話す。」seed 1101（紹介動画用）
    - ゲーム内の声（2026-10-23〜）は「無機質すぎる」と言われたので「柔らかく温かみのある若い女性の声。丁寧で知的だが、感情がはっきりと声に出る。息づかいがあり、人間味のある自然な話し方。」seed 1201〜1203 に変えた。さらに「すこし弱弱しく」と言われ、今は「柔らかく温かみのある若い女性の声。少し線が細く、儚げで頼りなさが残る声。丁寧で知的、感情が声ににじむ。息づかいのある自然な話し方。」seed 1301。
  - 切り出し用の librosa を Irodori の Python で起動すると、1 回の読み込みに数分かかることがあった（2026-10-23）。複数ファイルは 1 回の起動でまとめて処理するほうがよい。
  - アカメ: 「低めで落ち着いた若い女性の声。口数が少なく、短く言い切る。感情を抑えた、芯のある話し方。」seed 2202
  - キイチゴ: 「明るく元気な若い女性の声。軽い調子で、親しげに冗談まじりに話す。」seed 3303
- 一括生成と確認のスクリプト: `D:\0001_App_Dev\search_survive_promo\meibuki-intro\tools\tts_batch.py`（モデルを一度だけ読み込む）と `asr_check.py`（Whisper small で文字起こしして台本と比べる）。どちらも Irodori の `.venv` の Python で実行する。
  - 紹介動画も 2026-10-25 に下の「参照音声」の方式（手本の声＋3 シードの候補＋`voice-analyze.py` で選ぶ）で作り直した。手本は `assets_src/voice/refs/` のコピー（動画プロジェクトの `tools/voice-refs/`）。手順は `_template-yurui-trio\README.md`。
  - 手本ありの台詞は、0.7〜1 秒の無音のあとに意味のない短い音が付くことが多い（ツキミの「そんな係はありません。」は 9 シードすべて）。動画では `tools/pick_voice.py` で、最後の音のかたまりが 0.7 秒以上離れていたら切り落としている。余分な音は**台詞の前に付くこともある**（ゲームのキイチゴ「これで終わり！」は 3 シードとも先頭に「ん？」などが付いていた）し、**台詞のすぐ後の笑い声やため息**（間が 0.6 秒未満）にもなる。後処理の無音カットでは消えないので、選んだ候補は音のかたまりに分けて、かたまりごとに文字起こしして確かめる（`librosa.effects.split(y, top_db=35)`。1 秒未満のかたまりの聞き取りは「はっはっ…」「チャンネル登録…」などと崩れるので、台詞のどの語にも当たらないかたまりを余分な音とみなす）。見つけたら、候補の該当する秒より前／後ろを切ってから後処理する。
- ゲーム用の一括生成（2026-10-23）: `scripts/assets/irodori-batch.py <lines.json> <出力先>`。台詞ごとに複数シードの候補を `<キャラ>-<id>-s<シード>.wav` で出す。台詞ファイルは `scripts/assets/voices/YYYY-MM-DD-*.json`（声質指定＋台詞ごとの演技指定 `style`）。
  - 実行: `D:/AI/Irodori-TTS-v4_1/.venv/Scripts/python.exe scripts/assets/irodori-batch.py scripts/assets/voices/2026-10-23-b3-1.json assets_src/voice/2026-10-23`
  - 所要時間: 短い台詞 12 本で 2 分 16 秒（モデル読み込みを含む、VRAM に空きがあるとき）。6〜10 秒の台詞 21 本は、読み込みのあと約 2 分 10 秒。
  - **参照音声（2026-10-24〜）**: 指定文だけでは台詞ごとに声がぶれるので、キャラクターの手本の声を `--ref-wavs` で渡せるようにした。台詞ファイルのキャラクターに `"refs": ["assets_src/voice/refs/<キャラ>/a.wav", ...]` を書く（台詞ごとに `refs` を書けば上書き）。`refs` が無ければ従来どおり `--no-ref`。相対パスは実行時の作業フォルダ（リポジトリの直下）から解決する。
    - 参照音声があるとき、声質は手本から取られるので、`caption` は空か短くし、台詞ごとの `style`（演技の指定）で感情を付ける。手本の調子が出力に移りやすいので、手本には落ち着いた声と強めの声を混ぜる。
    - Irodori は参照音声を -16 LUFS にそろえてから使う（`--ref-normalize-db` の既定値）。合計 120 秒まで。短い台詞 4 本（参照 3 本）で 1 分 7 秒（読み込み込み）。
    - 手本の候補は `scripts/assets/voices/2026-10-24-ref-candidates.json`（3人×7本、各 6〜10 秒）で作った。ユーザーが選んだものを `assets_src/voice/refs/<キャラ>/` に置いてある（git 対象外。消えたら同じ台詞ファイルとシードで作り直せる）。新しい声はこの手本で作る（例: `scripts/assets/voices/2026-10-24-ref-remake.json`）。
      - 2026-10-30: main で作業するようになってから、このフォルダに手本が無かった（git 対象外のため）。以前の worktree `D:\0001_App_Dev\search_survive_daily\assets_src\voice\refs\` からコピーした。無ければ同じ場所を見る。
      - 9 台詞×3 シード（27 本）の生成は、モデルの読み込み込みで約 4 分。文字起こし（Whisper small）とアナライザーはそれぞれ 2〜3 分。
      - 前後の余分な音は「0.2 秒未満のかたまりで、隣と 0.25 秒以上離れているもの」を端から落とすと、台詞を削らずに取れた（10-30 の 9 本）。
    - 参照ありで短い掛け声 54 本: 7 分 15 秒（参照なしより遅い）。参照なしのときと違い、後ろに余計な語が付く候補はなく、長さも短くまとまった。
    - 一括の後処理を bash で書くとき、作業ファイルを `rm $tmp` で消すと安全チェックで止められる。一時ファイルは scratchpad の固定パスに上書きしていく。
  - `configure()` が作業フォルダを Irodori に変えるので、引数のパスはスクリプト側で先に絶対パスにしている。
  - **声の分析（2026-10-24〜）**: `scripts/assets/voice-analyze.py <出力先> <区分>:<キャラ>:<フォルダかファイル> ...`。区分 `ref` は手本。候補ごとに長さ・有声の割合・手本との近さ・声の高さ・抑揚・強弱・自然さを表（`report.md`／`report.json`）にし、キャラと区分ごとにスペクトログラムと声の高さの線を並べた画像（`<区分>-<キャラ>.png`）を出す。画像は Read で見られる。出力先は `tmp/voice-analysis/`（git 対象外）。
    - 実行例: `D:/AI/Irodori-TTS-v4_1/.venv/Scripts/python.exe scripts/assets/voice-analyze.py tmp/voice-analysis/2026-10-24 ref:tsukimi:assets_src/voice/refs/tsukimi game:tsukimi:assets/audio/voice/tsukimi`
    - 所要時間: 46 本で約 3 分半（初回は SQUIM の重み 360MB を pytorch.org から、WavLM を Hugging Face から自動で取る。どちらも同意不要）。
    - 使ったモデル: 話者の近さは `microsoft/wavlm-base-plus-sv`（x-vector のコサイン類似度）。声の高さは librosa の pyin。自然さは torchaudio の `SQUIM_SUBJECTIVE`（同じキャラの手本を比較用に渡す）。
    - 分かったこと（2026-10-24、今の18本・手本10本・前の声18本）:
      - **声の高さはキャラの違いがはっきり出る**。手本の中央値はアカメ 189〜210Hz（呼びかけだけ 276）、ツキミ 285〜347Hz、キイチゴ 287〜417Hz。キャラらしさの確認に使える。叫び声はどのキャラも 450〜520Hz 付近に寄る。
      - **有声の割合が 0.6 未満の台詞は、声の高さが外れやすい**（アカメの死亡の声は息まじりで、中央値が 640Hz と出た）。アカメの「くっ！」は有声 0.0（息だけ）。
      - **話者の近さは、3人の区別には使えない**。手本どうしで、別のキャラとの近さ（0.90〜0.96）が同じキャラとの近さ（0.82〜0.96）と変わらない。同じ TTS の若い女性の声で、英語中心の小さいモデルでは差が出ない。1 秒未満の短い声は、新旧どちらも 0.3〜0.7 でばらつく。ただし 0.9 秒以上の台詞 10 本では、新しい声が前の声より手本に近い（9/10）。ユーザーの「新しい声でよい」と合っている。
      - **自然さ（SQUIM）は差が出にくい**。キイチゴの新しい声はほとんど 3.97 にそろう。1.5 未満のような極端に低い値（前のキイチゴの戦闘開始 1.18・叫び 1.27・被弾 1.40）だけを目安にする。
      - スペクトログラムで、ツキミの叫び「もう……だめ……！」の途中に 0.75 秒の無音があることなど、波形の形は見て分かる。
    - **声を作るときの候補の選び方（2026-10-24 ユーザーの指示「次に声を作るときに声の高さと画像で候補を絞って」）**:
      1. `irodori-batch.py` で各台詞 3 シード以上の候補を作る（手本は `refs`）。
      2. Whisper で文字起こしし、台詞と違うもの・長すぎるもの（後ろに余計な語）を落とす。
      3. `voice-analyze.py` に手本（`ref`）と候補をまとめて渡す。声の高さの中央値が、そのキャラの手本の範囲から大きく外れる候補を落とす（叫び声は高くなるので、同じ種類の台詞の候補どうしで比べる）。有声の割合が 0.6 未満の候補は、声の高さではなく画像で判断する。
      4. 残った候補の画像を見て、声が2つに分かれている・途中に長い無音がある・語尾が伸びる・息だけ、などを落とし、1本を選ぶ。話者の近さと自然さは参考にとどめる（自然さが 1.5 未満なら落とす）。
      5. 選んだ理由（落とした候補と理由）を台帳か devlog に書く。
  - 聞いて確かめられないので、Whisper small で文字起こしして台本との一致率（句読点を除いた文字列の類似度）を見る。0.7 以上なら台詞どおり。同音の漢字違い（「ひと暴れ」→「人暴れ」）は問題なし。Python の出力は `PYTHONIOENCODING=utf-8` を付けないと文字化けする。
    - 2026-11-06: Irodori の `.venv` には `whisper`（openai-whisper）パッケージが**入っていない**。`sys.path` に `D:\AI\Irodori-TTS-v4_1` を足して `local_runtime.configure()` を呼んでから、`transformers.pipeline("automatic-speech-recognition", model="openai/whisper-small", device=0)` を使う（`search_survive_promo\meibuki-intro\tools\asr_check.py` と同じ）。9 本の生成は読み込み込みで約 4 分、文字起こしは 1 分弱。
    - 「割って」のような短い語は「終わって」と聞き取られやすい（3 シード中 2 本）。似た音の語がある台詞はシードを多めにする。
    - 2026-11-13: 上の手順をスクリプトにした。`PYTHONIOENCODING=utf-8 D:/AI/Irodori-TTS-v4_1/.venv/Scripts/python.exe scripts/assets/voice-asr.py <候補のフォルダ> <台詞ファイル.json>`。候補（`<キャラ>-<id>-s*.wav`）ごとに文字起こし・一致率・声の長さ・音のかたまり（`librosa.effects.split`、top_db 35）を JSON で出す。9 本で 1 分弱。標準エラーに読み込みの表示が多いので `2>/dev/null` で捨ててよい。
    - 「いったた」は「いっと」「いっとっと」と崩れやすかった（3 シード中 2 本）。「……」の後の間は 1 秒前後になる（ツキミ「まだ……倒れません。」で 1.1 秒）。
  - シェルの heredoc から Python に日本語を渡すと cp932 で化ける。日本語を含む置換は Edit ツールで行う。
- ゲームに入れる後処理（FFmpeg）: 前後の無音を削り、既存の声に合わせて **-15 LUFS**（真のピーク -1.5 dB）にそろえて mp3 にする。
  - 2026-11-20: `ffmpeg` は PATH に無い（Git Bash でも PowerShell でも）。Irodori に同梱の `D:\AI\Irodori-TTS-v4_1\tools\ffmpeg-n8.1-latest-win64-gpl-shared-8.1\bin\ffmpeg.exe`（ffprobe も同じ所）を使う。Bash では `export PATH="/d/AI/Irodori-TTS-v4_1/tools/ffmpeg-n8.1-latest-win64-gpl-shared-8.1/bin:$PATH"`。`D:\AI\3D_local` の中にもあるが、Hunyuan3D のフォルダなので使わない。
  - 2026-11-20: 「たまった」は 3 シードとも「黙った／止まった」と聞き取られた。た行・だ行の頭の語は一致率が下がるだけで、言い間違いとは限らない。
  - 2026-11-27: 先頭に短い雑音のかたまりがあり、そのあと 0.5 秒以上の無音が続く候補は、`ffmpeg -ss <秒> -i 候補.wav ...` で入力の頭を切ってから上の後処理に通すと簡単（キイチゴ 3901、`-ss 0.6`）。9 本（手本あり）の生成は読み込み込みで 2 分 22 秒、文字起こし約 1 分、分析約 2 分。アカメの低いつぶやきは有声 0（息だけ）になる候補が出やすいので、3 シードでは足りないこともある。
  - 2026-12-15: キイチゴの短い台詞は、4 シード中 3 本で先頭 0.3 秒に台詞でない音のかたまりが付いた（11-27 と同じ）。キイチゴは毎回、`voice-asr.py` のかたまりの最初が 0.3 秒未満で、次まで 0.2 秒以上空いていないか見て、あれば `-ss` で切る。12 本（手本あり、各 4 シード）の生成は読み込み込みで 3 分 22 秒。
  `-af "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-15:TP=-1.5:LRA=11,afade=t=in:d=0.01" -ar 44100 -ac 1 -codec:a libmp3lame -q:a 4`
  - 失敗例: `afade=t=out:st=0:d=0.001` を入れたら開始直後にフェードアウトしてほぼ無音（-60 LUFS 以下）になった。書き出したら `-af ebur128 -f null -` で音量を必ず確かめる。0.4 秒未満の短い音は ebur128 が -70 と出るが無音ではない。
  - 既存の声の音量（2026-10-23 計測）: -13.6〜-16.6 LUFS。
  - **0.5 秒前後の短い声は loudnorm が効かない**（平均音量が -11.7〜-22.5 dB にばらついた）。そのあとで `volumedetect` の平均音量を測り、`volume=<-16 − 平均>dB,alimiter=limit=0.84:level=false` で平均 -16 dB に合わせ直した（結果 -16〜-18 dB）。
  - 短い掛け声（「あっ！」など）は、後ろに意味のない語が付くことが多い。文字起こしと、`librosa.effects.trim` で測った声の長さ（被弾の声なら 1 秒未満）の両方で選ぶ。「くっ！」のような促音だけの声は Whisper が「くっっっ…」と繰り返して一致率が 0 になるが、声の長さが短ければ問題ない。
- 読み間違いやすい語は仮名で書く（例: 孵る→かえる）。**母卵の読みは「マザーエッグ」**。字幕や表示は漢字のまま。
- 台詞はキャラクターの口調（`docs/story-direction.md` の「台本上の声」）に合わせる。新しい台詞は短い掛け声に限り、物語の台詞の追加はユーザーの確認を取る。

## 動くアバター（Mesh Avatar Studio）

- 起動: `D:\AI\Live2D_AI\Start-MeshAvatar.ps1 -NoBrowser`（ポート5173）。停止: `Stop-MeshAvatar.ps1`。
- アバター作成は `D:\AI\Live2D_AI\mesh-avatar-studio\docs\agent-guide.md` の手順に従う。そのフォルダの `CLAUDE.md` / `AGENTS.md` も読む。
- 元絵は正面向き・背景透過のバストアップPNGが向いている。既存の `assets/ui/characters/faces/<名前>/normal.png` から作る。
- 目・口の描き分け画像（閉じた目、あ・い・おの口など）は、Mesh Avatar Studio の README どおり **Codex の画像生成** で作るのが本命（ユーザーは立ち絵・プロモ画像も Codex で作っており、画風がそろう）。`tools/variant-requests.py` が作る依頼文とマスクを Codex に渡す作業はユーザーに頼む（Claude からは Codex を操作しない）。Codex が使えない日は Forge の img2img / インペイントで代用する。
- 作ったプロジェクトは `mesh-avatar-studio/projects/<名前>/`。ゲームで使う場合は Export `.mavatar` を `assets/avatars/` に置き、`mesh-avatar-element` で表示する。
  - `.mavatar` はスタジオの画面を開かなくても作れる（2026-10-25）: プロジェクトの `avatar.json`・`rig.json`・`built/*` を、その相対パスのまま ZIP にまとめるだけ（Python の `zipfile`、無圧縮で可）。
  - ゲームでは `src/story-avatars.js` が `new URL('../assets/avatars/<キャラ>.mavatar', import.meta.url)` で読む。Vite に `.mavatar` を素材として扱わせるため `vite.config.js` に `assetsInclude: ['**/*.mavatar']` を入れてある（publicDir は使っていない）。
  - 表示部品はスタジオの `packages/element/dist/standalone.js` を `src/vendor/mesh-avatar-element.js` に複製したもの。スタジオを更新したら複製し直す。
  - アバターを作り直したら `.mavatar` も作り直す。元絵の切り出し（上 1024×1100）を変えた場合は、`src/story.css` の `.story-actor-avatar` の高さ（71.62%）・静止画を隠す位置（71.5%）も合わせる。
- 作成済み（2026-10-20）: `projects/meibuki-tsukimi`・`meibuki-akame`・`meibuki-kiichigo`。元絵は表情差分 `normal.png` の上 1024×1100 を切り出したもの（背景は透過）。描き分け画像なし。アカメは横顔に近く、右目は顔の輪郭（x≈750）の内側に範囲を収めないと、閉じたときに黒目や輪郭線が残る。
- 方眼図（`tools/grid.py`）の画像は左と上に目盛りの余白がある。全体図では「表示座標−(65, 40)」がほぼ元画像の座標。拡大図は太線（50px ごと）から縮尺を出して読む。
- 動画用の口パク素材: `mesh-avatar-studio/work/render-talk.mjs <jobs.json> <出力先>`。ランタイムの手動モード（`manual: true` と `advance()`）で1フレームずつ進め、台詞の音量から `mouthOpen`、決まった間隔のまばたき、小さな首振りと呼吸を付けて MP4 にする。毎回同じ結果になる。Node と Playwright は `D:\AI\Live2D_AI\.tools` のものを PATH と `PLAYWRIGHT_BROWSERS_PATH` に設定して使う。
  - 実行例（2026-10-25、Git Bash、スタジオのフォルダで）: `export PATH="/d/AI/Live2D_AI/.tools/node-v22.23.3-win-x64:$PATH" PLAYWRIGHT_BROWSERS_PATH=D:/AI/Live2D_AI/.tools/playwright` のあと `node work/render-talk.mjs jobs.json out`。スタジオのサーバー（5173）を起動しなくてよい（スクリプトが自分で vite を立てる）。GPU はほぼ使わない。3〜4 秒の動画3本で約 65 秒。
  - jobs.json の1件: `{"id","speaker":"tsukimi|akame|kiichigo","expression":"normal|smile|half|sad|angry|surprise","duration":秒,"lineOffset":声の開始秒,"wav":声のファイル（mp3 も可）,"bg":背景画像}`。出力は 768×826、30fps、**音なし**。声を付けるには FFmpeg で `-filter_complex "[1]adelay=600|600,apad[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -shortest`（600 は lineOffset のミリ秒）。
  - 背景は単色なら `ffmpeg -f lavfi -i "color=c=0x2b3a33:s=768x826" -frames:v 1 bg.png` で作れる。
  - 確認は `fps=2.5,scale=320:-1,tile=5x2` のコマ一覧と、口元の切り出し（`crop=300:240:330:170`）を Read で見る。
  - 各キャラの `built/` は約 1MB（PNG 10 枚と layers.json）。
- 会話画面のアバターの重さの計測（2026-11-08、B5-5）: 開発サーバー（5183）を起動したまま `PLAYWRIGHT_MODULE=<mesh-avatar-studio の node_modules/playwright> node scripts/check-avatar-weight.mjs --cpu 4`。390×844 のタッチ画面・CPU を 4 倍遅くして、プロローグを AUTO で進めながらフレームの間隔・長いタスク・メモリ・アバターが出そろうまでの時間を、アバターあり／なしで比べる。ビルド版は `npx vite preview --port 5184` のあと `STORY_TEST_URL=http://127.0.0.1:5184` と `--modes on,on`（ビルドでは config を書き換えられないので「なし」は測れない）。1 回 20〜40 秒。

## 動画・SNS素材

- 置き場所: `promo/YYYY-MM-DD/`。動画や大きな画像は git に入れない（`.gitignore` 済み）。投稿文の案 `post.md` だけコミットする。
- プレイ動画: Playwright の `recordVideo` か、ブラウザの画面キャプチャで撮影し、FFmpeg で切り出し・縦横比の変換（9:16 / 16:9 / 1:1）・字幕を付ける。
- **プレイ動画の自動撮影（2026-10-24、B6-1）**: 開発サーバー（5183）を起動したまま
  1. `PLAYWRIGHT_MODULE=D:/AI/Live2D_AI/mesh-avatar-studio/node_modules/playwright node scripts/bot-play.mjs --runs 1 --character tsukimi --stage 1 --seed 3 --record promo/YYYY-MM-DD/raw`
     - `--record` を付けると実時間で遊ぶ（4分ステージなら約4分）。1280×800 の WebM と、見どころの時刻を書いた `.events.json`（母卵出現、バースト、急降下、衝撃波の回避、擬態卵の硬直）が並んで出る。headless の Edge でも 60fps で録れた。
  2. `node scripts/promo/cut-highlights.mjs promo/YYYY-MM-DD/raw/page@xxx.webm --out promo/YYYY-MM-DD --seconds 28`
     - 優先度順（母卵出現 → 衝撃波の回避 → 母卵への急降下 → バースト → 擬態卵 → 急降下）に場面を選び、同じ種類は2つまで、場面どうしは3秒以上離す。字幕付きの `highlight-9x16.mp4`（中央を切り抜き）と `highlight-16x9.mp4` を書き出す。2本で約1分。
     - FFmpeg の drawtext にドライブ文字付きのフォントのパスを渡すとコロンでフィルタが壊れるので、Windows のフォントフォルダを作業フォルダにして `YuGothB.ttc` を名前だけで渡している。
     - 母卵はプレイヤーから遠くに出現するので、「出現」の場面に母卵自体は映らない。16:9 は上下を切るので HUD の上端（タイマー）が欠ける。
     - **2026-11-28（B6-6）**: ボットの録画に `bossNear`（ボスが 13 以内、5 秒に 1 回まで）・`bossDown`（群れの母の姉妹が倒れた・白蓮の花弁が割れた）・`motherKill`（勝った瞬間）の印と、各印の `form`（human / bird）が入るようになった。cut-highlights はこれを先に選び（撃破 → 倒れる → 衝撃波の回避 → 急降下 → 迫る → 出現 → バースト → 擬態卵）、ボスの印がある録画では卵への急降下（高い鳥のカメラで暗い）を外し、同じ種類の中では人の姿の場面を先にする。字幕のボスの名前は `--boss 群れの母`（既定は母卵）。ボスの場面だけを録るなら `--start 165` で 1 回 70 秒ほど。撃破はボットが鳥で急降下して終えることが多く、最後の場面は高いカメラになる。
     - **2026-12-22（B6-5、音つき）**: `--record` の `.events.json` に、ゲームが鳴らした音の記録 `audio`（ファイル・音量・速さ・時刻）と、画面を一瞬だけ紫に光らせた時刻 `flashes` が入る。cut-highlights と montage はこれを見て自動で音を付ける（`scripts/promo/reel-audio.mjs`。約 -14 LUFS）。効果音と声は場面の中で鳴り始めたものだけ、BGM は場面の切れ目で途切れず続き、曲が変わる所だけ 0.6 秒で入れ替わる。無音にするなら `--sound 0`（montage は `MONTAGE_SOUND=0`）。この日より前の録画は記録が無いので無音のまま。
     - 録画と記録の時刻のずれは約 -0.5〜-0.6 秒で、紫の合図から自動で直す。始まりの合図は読み込み中で遅れることがあるので、終わりの合図を使う（画面の残り時間の数字が変わる瞬間と比べて、差は 0.06 秒以内）。cut-highlights は場面の秒も直す。montage に渡す秒は動画の秒なので、コマを見て決めればよい。
     - バーストの印に `kills`（1.2 秒以内に倒した数）が入り、多い順に選ぶ。
     - 開発サーバーは Bash から起動する。PowerShell の `npm run dev -- --port 5183` は `--port` が落ちて 5173 で立つことがある（2026-12-22）。
  - 確認はコマを並べた一枚で: `ffmpeg -i highlight-9x16.mp4 -vf "fps=1/2.6,scale=270:480,tile=6x2" -frames:v 1 contact.png`
- **週の進捗素材（2026-10-31、B6-2）**:
  - 並べ画像: `python scripts/promo/weekly-grid.py promo/YYYY-MM-DD/weekly-grid.png "見出し" <画像> "名前|一言" ...`（devlog のスクリーンショットを 16:10 に切って2列に並べる。確認用に HP を 9999 にした画面は HUD に値が写るので注意）。
  - ボスの場面の録画: `bot-play.mjs --runs 1 --stage N --start 172 --seed 3 --record promo/YYYY-MM-DD/raw/chN`（ボスが出る 180 秒の少し前から実時間で録る。1章あたり約1分）。ボットは新種から逃げることが多いので、新種の場面は確認用の台本（敵と卵を置く）で録る方が早い。
  - 縦動画: `MONTAGE_TITLE="見出し" node scripts/promo/montage.mjs out.mp4 "録画.webm|開始秒|終了秒|一言" ...`。16:9 を縦の真ん中に置く形（中央を縦に切り取ると、画面の端にいるボスが切れる）。一言に半角の `:` と `'` は使えない（消される）。区切りは全角の空白で。場面を選ぶ前に `ffmpeg -ss 15 -i x.webm -t 24 -vf "fps=1,scale=320:200,tile=6x4" -frames:v 1 contact.png` でコマを並べて見る。
  - ボットが近寄らない場面（2026-11-07 の影法師など）は、bot-play.mjs と同じく `**/src/main.js*` の応答に `window.__botTest` を足す台本を書き、`browser.newContext({ recordVideo })` で録る。動画の何秒目かは `newContext` 直後からの経過時間で印を付けておくと、montage の開始秒がすぐ決まる。プレイヤーの HP を上げると HUD に写るので、代わりに `player.damageTakenMultiplier = 0` にする。
- 構成のある動画（トレーラー、紹介動画）は、HyperFrames のスキル（hyperframes、product-launch-video、general-video など）が使えれば使う。
- **紹介動画の型「ゆるい3人の掛け合い」**（ユーザーが気に入った形）: HyperFrames レシピ `yurui-trio-howto` と、`D:\0001_App_Dev\search_survive_promo\_template-yurui-trio\README.md` の手順で作る。新しい紹介・SNS動画は、まずこのトーン（遊び方の説明中心、物語は一言だけ）で作る。
- **アバターが話す縦の短い動画（2026-12-29、B5-3）**: 台本 1 ファイル（`scripts/promo/shorts/*.json`）から、口パク・字幕・プレイ映像・BGM・効果音まで組み立てる。**ゲームの開発サーバーは要らない**（撮り済みの映像を使う）。
  1. 台本に台詞（`text`）・話し方（`style`）・字幕（`cap`。`【】` 橙、`《》` 桃、`/` 改行）・映像の場所（`shot.at` 秒、`zoom`）を書く。手本の声の `refs` は台本ファイルからの相対パス。
  2. 声の候補: 上の「ゆるい3人」の型の `tools/tts_batch.py <台本> tmp/short/cand` → `tools/asr_check.py <台本> tmp/short/cand`。選んだ候補を台本の `pick`（`seed`、余分な音を切るなら `start`・`end`）に書く。
  3. `node scripts/promo/talk-short.mjs <台本> tmp/short/cand promo/YYYY-MM-DD/<名前>.mp4 --stage plan` で時間割だけを見る（数秒）。`--stage` なしで口パクから書き出しまで。口パクは、声か長さが変わった行だけ撮り直す。映像や字幕だけの直しは `--stage video`。
  4. 口パクはリグのサーバー（8000 番、`obs_server.py`）を起動したまま残すので、終わったら止める。
  - 画面のカウントダウンは本物の秒数。`pin` は「残り何秒で言い始めるか」、`cut` は次の台詞で声を切る。`plan` の `overlaps` の警告と、`left` の列で間に合うかを見る。
  - 声ができる前に、別の動画の声と口パクを同じ名前で置いて `--stage video` を回すと、画面だけ先に直せる。
- 投稿文の案は日本語で、短い本文、ハッシュタグ候補、添付する素材の一覧を書く。**投稿はしない。**
