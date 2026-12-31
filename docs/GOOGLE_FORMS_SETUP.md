# 現行版（0.2.4）
開発者が作成した公開回答用フォームを、ご意見番・カード案投稿の両方に設定済み。新たなフォーム作成は不要。以下はフォームを差し替える場合の旧版手順。

# ご意見番・カード案投稿を開設する
Ver.0.2.3 Betaの新設ページはGoogleフォームへの案内ページです。
フォーム作成・公開前には「受付準備中」と表示し、未設定のリンクには遷移しません。

## 1. 自動作成（推奨）
1. ゲームの `tools/create_google_forms.gs` をVS Codeで開き、全文コピー。
2. 自分のGoogleアカウントで https://script.google.com/ を開き、「新しいプロジェクト」を作成。
3. エディタの既存コードを消して貼り付け、保存。「createShadeOfTwilightForms」を選んで実行。
4. 自分で作成したスクリプトへの権限要求を確認・許可する。実行ログにフォームの編集用リンクが2つ出る。
5. 2つのフォームの質問を確認し、それぞれGoogleフォームの公開画面で回答者のアクセスを「リンクを知っている全員」に設定して公開する。組織アカウントでは管理者の制限がある場合がある。
6. Apps Scriptに戻り、「showShadeOfTwilightFormLinks」を実行する。実行ログに回答用URLを含むJSONが出る。
7. JSON部分だけをコピーして `src/community-config.json` の中身を置き換える。
8. `npm run dev` で確認し、Googleに未ログインのブラウザ／InPrivateモードから回答用リンクを開けるかテストする。

スクリプトは同じプロジェクト内で再実行しても、保存済みIDのフォームを重複作成・質問上書きしない。途中でエラーになった場合は既存フォームの質問を確認すること。
回答を収集するGoogleフォームは、ゲームのWebサーバーとは独立している。
フォームの質問は `tools/create_google_forms.gs` に定義。メール収集・回答の公開集計は無効に設定。フォームの編集権限は公開しない。

## 2. 手動作成でも可能
https://forms.google.com/ で「ご意見番」「カード案投稿」の2つを作成して公開。
`src/community-config.json` の feedback と cards に対応する **回答用URL** を設定する。
編集用URL（末尾 /edit）は不可。回答用の docs.google.com/forms/.../viewform または forms.gle の短縮URLを使用。
例示URLを実際のURLに置き換えること。

## 3. GitHub更新
0.2.2の既存git管理フォルダにZIPの中身を上書きコピーする（.gitや既存wrangler設定は保持）。
設定を済ませてから次を実行。

    npm test
    npm run build
    git status
    git add .
    git commit -m "Update Beta 0.2.3"
    git push origin main

Cloudflareの既存Workerで自動ビルド・デプロイを確認。タイトル画面から2つの投稿ページを開く。
先にゲームを公開してもリンクを設定するまで「受付準備中」になる。

## Googleの公式情報
Apps ScriptのFormApp: https://developers.google.com/apps-script/reference/forms/form-app?hl=ja
Formの公開・回答用URL: https://developers.google.com/apps-script/reference/forms/form?hl=ja
