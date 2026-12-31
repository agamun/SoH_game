# Shade of Twilight 0.2.2 Beta
クローズドテスト用。0.2.0からグラフィック更新。ブラウザ・日本語・横画面推奨。
## Windowsで起動
1. ZIPを展開する。展開先の直下に package.json / START_DEV.bat があることを確認する。
2. Node.js 18以上を使用し、START_DEV.batをダブルクリックする。
3. ブラウザで http://localhost:5173/ を開く。
   またはVS Codeで**package.jsonが存在するフォルダ**を開き、ターミナルで `npm run dev`。
依存パッケージはなく、npm install不要。ネット公開はされない。
## 遊ぶ
探索開始 → 名前・苦難の有無 → デッキA/B編成 → 地点選択 → 戦闘準備。
手札クリック→対象クリック、またはドラッグ。敵予告をクリックしてパッシブ確認。
ターン終了で、使用/破棄済みカードと残りの山札がシャッフルされる。手札は持ち越し。
章ごとにショップ、書庫、ボス前の休憩所を通る。第1章終了時にHP全快とコアカード選択。第2章終了でクリア。
データはブラウザのlocalStorageに保存。旧alphaランとは別キー。閉じた戦闘は同じシード・保存デッキで準備画面から再開。戦闘途中のHP/手札/操作の完全保存は未実装。
## 開発
- カードエディター：/editor.html
- 敵エディター：/enemy-editor.html
- 検証ラボ：/qa.html
- 図鑑：/codex.html
- `npm test`：自動テスト
- 新カードのファイルは cards/Cxxx/card.json + effects.json + workspace.json。既存データと同じ形式。
- 新ボス E101–E106。基本行動データは敵エディターで編集可、固有パッシブと行動条件は src/beta-combat.js に実装（行動名で分岐するため名前変更時はJS側も変更）。
## 公開用ビルド
`npm run build` で dist/ を生成する。Cloudflare Pagesの静的アップロードに使用可能。
dist はファイル書き込みAPIやエディターを含まない。公開する前に、実ブラウザ上のプレイテスト、アクセス制御、フィードバック先を確認する。
現時点では外部公開・広告・寄付・Google Forms・リモート統計送信は行っていない。
## BGM（既存の完成済み制作素材）
assets/audio/ のOGGを使用。ブラウザの自動再生制限のため、最初のクリック後に再生される。
- タイトル：Twilight_Title_Piano_Solo_Game.ogg（残照）
- ロビー：Twilight_Lobby_Jazz_Ballad_Game.ogg（黄昏のひととき）
- 通常戦闘：Twilight_Battle_Shadow_Pulse_Game.ogg（影の脈動）
- ボス戦：Nightfall_Verdict_Game.ogg（Nightfall Verdict、マスタリング版WAVをOGG変換）
BGMは新規作曲なし。効果音は以前のローカル合成音を継承。ボスBGMは全ボス共通、動的BGMは保留。
## 収録状況
- 93カード定義（生成専用を含む）、敵定義24（開発用試験体を含む）、エネミーカード30、エンチャント20。
- 2章の探索、各章ボス3種、苦難12種、デッキA/B、単品/パック販売、書庫、無料休憩。
- 葬奏者の本編実装は保留。旧ギミックは検証環境に残した。
- 追加8カードの専用一枚絵、現行6ボスの専用待機・攻撃差分を収録。既存カード・戦闘仕様・BGMは0.2.0を維持。
- 今回のグラフィック差分は docs/ART_UPDATE_0.2.1.md。ゲーム仕様と暫定判断は docs/BETA_IMPLEMENTATION.md（0.2.0時点）。

## 0.2.2 Beta
戦闘報酬のコンセプトをランダム化。敵の行動予告、チュートリアル、画像付きデッキ編成・分析、革製エネミーカードポケット、図鑑のタイトルBGMを更新。
更新方法と判断した仕様は docs/UPDATE_0.2.2.md を参照。
