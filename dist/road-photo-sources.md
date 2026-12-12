# 自転車旅の写真

|街道|撮影日|掲載枚数|元アルバム|
|---|---|---:|---|
|東海道|2024年2月14日〜19日|94枚（初回43枚＋追加51枚）|[共有アルバム](https://photos.app.goo.gl/T938bzhp82bHQz6a6)|
|日光街道|2024年5月4日〜5日|39枚|[共有アルバム](https://photos.app.goo.gl/U1qXkynwnjBj8dtr5)|
|甲州街道|2024年11月の旅|36枚|非公開|

街並み・道標・石畳・社寺・川や海の景観・旅先の食事を中心に169枚を選んで掲載。同じ構図の連写は絞り、街道や旅の様子が伝わる写真を選んでいます。

- 撮影位置や、写っている史跡・同じ場所の別カットとの照合結果をもとに、付近の街道に表示しています。撮影地点そのものを正確に示すナビゲーションではありません。街道を離れた景観写真もあるため、写真の題名と撮影地点付近の宿場は一致しない場合があります。
- 写真に埋め込まれたEXIF・位置情報は公開用画像から除去。原寸を置かず、地図用サムネイルと閲覧用のWebPに分けて軽量化しています。
- 動画の表示を優先し、写真は動画に重ならない場所に配置。近接した写真はまとめ、スマホは最大2か所、広い画面は最大3か所です。宿場を選び、下の引き出しを開いても付近の写真を見られます。
- 同じ場所で撮影日時がある写真は日時順に閲覧できます。別アルバムの写真がまとまった場合も、選択中の写真の元アルバムへ移動できます。
- 甲州街道はお気に入り12枚を含む36枚を掲載しています。宿場や史跡を照合できた写真は地図に置き、前後のカットから推定した区間は写真に「撮影地は推定」と表示し、場所を絞れない写真は「甲州街道の写真を見る」から閲覧できます。撮影日が記録されていない写真は日付を省略しています。
- 宿場名が見える縮尺まで拡大すると、写真の小窓を地図上の位置と線で結びます。写真の拡大表示は枠外をタップすると閉じます。

## 更新

手選別した元ファイル名・照合用ハッシュ・写真の題名は `tools/road-data/tokaido-photo-selection.json` 、`tools/road-data/nikko-photo-selection.json`、`tools/road-data/koshu-photo-selection.json` に記録しています。

Pillowとpillow-heifを導入後、次のコマンドで公開用画像と `dist/road-photos.json` を再生成できます。対象アルバムの登録だけを置き換え、他のアルバムと既存の公開画像を保持します。

```
python tools/import-road-photos.py /path/to/tokaido.zip
python tools/import-road-photos.py /path/to/nikko.zip --selection tools/road-data/nikko-photo-selection.json
python tools/import-road-photos.py /path/to/koshu.zip --selection tools/road-data/koshu-photo-selection.json
```

元のアルバムや原寸写真は変更しません。
