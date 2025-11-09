# 英単語学習アプリ

React Native + Expo で構築された、科学的な学習理論に基づく英単語学習アプリです。

## 特徴

- 📚 **学習モード**: 単語と訳を表示し、音声で発音を確認
- ✍️ **テストモード**: ランダム出題で理解度チェック
- 🔄 **復習モード**: SM-2アルゴリズムによる間隔反復学習
- 📊 **学習統計**: 進捗状況を可視化
- 🔒 **オフライン対応**: SQLiteによるローカルデータ保存

## 技術スタック

- **フレームワーク**: React Native + Expo
- **言語**: TypeScript
- **状態管理**: Zustand
- **データベース**: SQLite (expo-sqlite)
- **音声**: expo-speech
- **バックエンド**: Supabase (予定)

## セットアップ

### 必要要件

- Node.js 18+
- npm または yarn
- Expo CLI

### インストール

```bash
# 依存関係のインストール
npm install

# 開発サーバーの起動
npx expo start
```

### 環境変数

`.env.example` を `.env` にコピーして、必要な環境変数を設定してください。

```bash
cp .env.example .env
```

## 開発

### iOSシミュレータで実行

```bash
npx expo start --ios
```

### Androidエミュレータで実行

```bash
npx expo start --android
```

### Web で実行

```bash
npx expo start --web
```

## プロジェクト構成

```
english-app/
├── app/                    # 画面ファイル (Expo Router)
│   └── (tabs)/            # タブナビゲーション
│       ├── index.tsx      # 学習モード
│       ├── test.tsx       # テストモード
│       ├── review.tsx     # 復習モード
│       └── profile.tsx    # プロフィール
├── components/            # 再利用可能なコンポーネント
├── hooks/                 # カスタムフック
├── lib/                   # ライブラリとユーティリティ
├── store/                 # 状態管理 (Zustand)
├── types/                 # TypeScript型定義
└── DESIGN.md             # 詳細設計ドキュメント
```

## 機能詳細

### 学習モード (Function1)

1. スタートボタンを押す
2. 0.5秒後に単語(英語)を表示 + 音声出力
3. 1秒後に訳(日本語)を表示
4. 次の単語へ進む

### テストモード (Function2)

1. ランダムに単語を出題
2. 日本語訳を入力
3. 正解/不正解を判定
4. 正解率を表示
5. 正解した単語は学習モードから除外

### 復習モード

- SM-2アルゴリズムに基づく間隔反復学習
- 記憶の定着度を5段階で評価
- 次回復習日を自動計算

## データベース

### テーブル構成

- **words**: 単語マスタ
- **user_progress**: 学習進捗
- **sync_queue**: 同期キュー (Supabase連携用)

詳細は `DESIGN.md` を参照してください。

## ビルド

### 開発ビルド

```bash
npx eas build --profile development --platform ios
npx eas build --profile development --platform android
```

### プロダクションビルド

```bash
npx eas build --profile production --platform ios
npx eas build --profile production --platform android
```

## 今後の予定

- [ ] Supabase統合 (クラウド同期)
- [ ] プッシュ通知
- [ ] RevenueCat統合 (課金機能)
- [ ] カスタム単語追加機能
- [ ] 学習曲線の可視化
- [ ] App Store / Google Play 申請

## ライセンス

MIT

## 作者

Claude Code
