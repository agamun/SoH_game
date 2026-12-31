// Shade of Twilight — run once in your own standalone Google Apps Script project.
// This creates two unpublished Google Forms in your account. No external network,
// spreadsheet, contact access, or collection of email addresses is requested here.
function createShadeOfTwilightForms() {
  const props = PropertiesService.getScriptProperties();
  const specs = [
    {
      key: 'feedback',
      title: 'Shade of Twilight — ご意見番',
      description: 'ご意見・不具合の報告を募集しています。個人情報・パスワード等は記入しないでください。返信や対応を保証するものではありません。',
      populate: function(f) {
        f.addMultipleChoiceItem().setTitle('ご意見の種類').setChoiceValues(['不具合・バグ','UI・操作性','ゲームバランス','グラフィック・演出','音楽・効果音','要望・その他']).setRequired(true);
        f.addParagraphTextItem().setTitle('ご意見・不具合の内容').setRequired(true);
        f.addParagraphTextItem().setTitle('不具合の再現手順（任意）').setHelpText('どの画面で、何をした時に起きましたか？');
        f.addTextItem().setTitle('ゲームのバージョン・ブラウザ・端末（任意）').setHelpText('例：0.2.3 Beta / Edge / PC');
        f.addTextItem().setTitle('ニックネーム（任意）');
      }
    },
    {
      key: 'cards',
      title: 'Shade of Twilight — カード案投稿',
      description: 'カードのアイデアを募集しています。採用を保証するものではなく、採用時には名称・数値・効果等を変更することがあります。個人情報・他作品の素材は投稿しないでください。',
      populate: function(f) {
        f.addTextItem().setTitle('カード名（仮称可）').setRequired(true);
        f.addMultipleChoiceItem().setTitle('分類').setChoiceValues(['攻撃','防御','特殊','未定']).setRequired(true);
        f.addCheckboxItem().setTitle('コンセプト（複数選択可）').setChoiceValues(['汎用','唯一','エーテル','振動','破裂','火傷','操作','要塞','その他・未定']).setRequired(true);
        f.addTextItem().setTitle('基礎コスト').setHelpText('数値、または未定').setRequired(true);
        f.addTextItem().setTitle('基礎威力').setHelpText('例：8×3、防御15、未定').setRequired(true);
        f.addParagraphTextItem().setTitle('カード効果').setHelpText('使用時・的中時・ターン開始時など、発動条件も分かる範囲で記入。').setRequired(true);
        f.addParagraphTextItem().setTitle('コンセプト・想定する使い方、シナジー').setRequired(true);
        f.addMultipleChoiceItem().setTitle('採用上限（任意）').setChoiceValues(['1枚','2枚','3枚','未定']);
        f.addParagraphTextItem().setTitle('フレーバーテキスト・イラストの案（任意）');
        f.addTextItem().setTitle('ニックネーム（任意）');
      }
    }
  ];
  for (const spec of specs) {
    const key = 'SOT_FORM_' + spec.key;
    const existing = props.getProperty(key);
    if (existing) {
      console.log(spec.title + '（既存）: ' + FormApp.openById(existing).getEditUrl());
      continue;
    }
    const form = FormApp.create(spec.title, false);
    // Save the ID before adding questions; running again never duplicates an
    // existing form or overwrites manually edited questions.
    props.setProperty(key, form.getId());
    form.setDescription(spec.description)
        .setCollectEmail(false)
        .setLimitOneResponsePerUser(false)
        .setPublishingSummary(false)
        .setConfirmationMessage('投稿ありがとうございます。今後の開発の参考にさせていただきます。');
    spec.populate(form);
    console.log(spec.title + '（編集用・公開設定はこちら）: ' + form.getEditUrl());
  }
  console.log('2つのフォームを確認し、公開設定を行ってください。公開後は showShadeOfTwilightFormLinks を実行できます。');
}

// Run after manually publishing both forms and confirming responder access.
function showShadeOfTwilightFormLinks() {
  const props = PropertiesService.getScriptProperties();
  const config = {};
  for (const key of ['feedback','cards']) {
    const id = props.getProperty('SOT_FORM_' + key);
    if (!id) throw Error('先に createShadeOfTwilightForms を実行してください。');
    const form = FormApp.openById(id);
    if (form.supportsAdvancedResponderPermissions() && !form.isPublished()) {
      throw Error(form.getTitle() + ' は未公開です。フォーム編集画面で公開してください。');
    }
    config[key] = form.getPublishedUrl();
  }
  console.log(JSON.stringify(config,null,2));
}
