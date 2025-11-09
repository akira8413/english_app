# クイックスタートガイド

このアプリは **iOS/Android専用** のネイティブアプリです。Webブラウザでは動作しません。

## ⚠️ 重要

**Web版は非対応です！** 以下のいずれかの方法で実行してください：

## 🍎 iOSシミュレータで実行

### 前提条件
- macOS
- Xcode がインストール済み

### 起動手順

```bash
# 1. プロジェクトディレクトリへ移動
cd /Users/takuma/Desktop/MyPrivate/project/english-app

# 2. iOSシミュレータで起動
npx expo start --ios
```

アプリが自動的にiOSシミュレータで起動します。

## 🤖 Androidエミュレータで実行

### 前提条件
- Android Studio がインストール済み
- AVD (Android Virtual Device) が設定済み

### 起動手順

```bash
# 1. プロジェクトディレクトリへ移動
cd /Users/takuma/Desktop/MyPrivate/project/english-app

# 2. Androidエミュレータで起動
npx expo start --android
```

## 📱 実機で実行

### Expo Go アプリを使用

1. スマホに「Expo Go」アプリをインストール
   - iOS: App Store
   - Android: Google Play

2. 開発サーバーを起動
```bash
npx expo start
```

3. 表示されたQRコードをスマホでスキャン
   - iOS: カメラアプリ
   - Android: Expo Goアプリ

## ❌ よくあるエラー

### "Unable to resolve module ./wa-sqlite/wa-sqlite.wasm"

このエラーは **Webブラウザで実行しようとした時** に発生します。

**解決方法**: iOSまたはAndroidで実行してください。

### "Port 8081 is already in use"

すでにExpoサーバーが起動しています。

**解決方法**:
```bash
# 既存のプロセスを終了
lsof -ti:8081 | xargs kill -9

# 再起動
npx expo start --ios
```

## 🎯 初回起動時

アプリ起動時に以下が自動実行されます：

1. SQLiteデータベース作成
2. サンプル単語15個の挿入
3. 学習画面の表示

## 📊 機能確認

### 学習モード（タブ1）
1. 単語が0.5秒後に表示される
2. 音声が自動再生される
3. 訳が1秒後に表示される

### テストモード（タブ2）
1. ランダムに10問出題
2. 日本語訳を入力
3. 正解率が表示される

### 復習モード（タブ3）
- 初回は「復習する単語がありません」と表示されます
- テストモードで回答後、復習対象が追加されます

### プロフィール（タブ4）
- 学習統計が表示されます

## 🐛 トラブルシューティング

### データベースエラー

```bash
# キャッシュクリア
npx expo start --clear
```

### ビルドエラー

```bash
# node_modules を再インストール
rm -rf node_modules
npm install
```

## 📚 詳細情報

- `DESIGN.md` - 技術設計書
- `README.md` - プロジェクト概要
- `IMPLEMENTATION_SUMMARY.md` - 実装サマリー

---

**このアプリはモバイルネイティブアプリです。必ずiOSまたはAndroidで実行してください！**
