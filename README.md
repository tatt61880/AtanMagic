# AtanMagicの性質の図示

TokusiNさんの16×16の魔方陣では、横16行・縦16列・対角線2本のどれを選んでも、並んだ16個の分数の逆正接（`atan`）の和が360度（2πラジアン）になります。
この性質を、16個の直角三角形がちょうど1周する様子で確かめられます。

[AtanMagicの性質の図示を開く](https://tatt61880.github.io/AtanMagic/)

## 図の見方

たとえば左上の分数は `5/168` です。横の辺を168、縦の辺を5とする直角三角形を作ると、横の辺と斜辺のなす角は `atan(5/168)` になります。

1. 行・列・対角線を選び、「再生」を押します。青枠は選んだ並び、黄色のマスは現在の分数です。
2. 「回転省略」をオフにすると、分母と分子が三角形の辺になり、三角形が回転して並ぶ様子を確認できます。
3. 「1つ進む」「1つ戻る」やスライダーで位置を変え、「選択中の16個の分数と角度」で各分数の角度と累計を確認できます。

## 出典

魔方陣のデータはTokusiNさんが公開されたものです。

- [元の投稿](https://x.com/toku51n/status/1533401499983749121)
- [関連する投稿](https://x.com/toku51n/status/1533631580450615297)
- [公開されている生データ](https://github.com/TokusiN/AtanMagic/blob/main/data.txt)

## 開発と確認

[index.html](index.html) をブラウザで開くと動作します。
魔方陣のデータと角度の計算は [src/math.js](src/math.js)、SVGの描画と再生は [src/main.js](src/main.js) にあります。

```
npm ci
npm run lint
npm test
```

`npm run lint` は静的検査に加えて自動修正と整形も行います。
`npm run lint:check` はファイルを書き換えずに検査します。GitHub Pages には、整形チェックを含む検査に合格したコミットだけを公開します。
[テスト](tests/math.test.cjs) では、分子と分母に1〜512を1回ずつ使い、各分数が既約真分数になっていることを確認します。

画面の角度は浮動小数点で計算します。テストではさらに、分数 `a/b` に対応する複素数 `b + ai` を順に掛け、積が原点の周りをちょうど1周して正の実軸に戻ることを、全34本について整数演算で確かめます。

公開版のヘッダーには、配信用のHTMLを生成した日付を日本時間で表示します。日付にマウスを合わせるかタップすると、時刻も確認できます。ローカル版は `LOCAL` と表示します。

## 作者欄のロゴ

[X](https://about.x.com/ja/who-we-are/brand-toolkit)、[Bluesky](https://bsky.social/about/support/icons)、[GitHub](https://brand.github.com/foundations/logo) のロゴの権利は各社に帰属します。
