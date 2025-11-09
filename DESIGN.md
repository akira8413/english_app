# 英単語学習アプリ - 初期設計ドキュメント

作成日: 2025-11-09

---

## 📋 プロジェクト概要

### 目的
短期記憶から長期記憶への定着を支援する英単語学習アプリ

### コア機能
1. **学習モード (Function1)**: 単語表示 + 音声出力 + 訳表示（タイミング制御）
2. **テストモード (Function2)**: ランダム出題 + 正解判定 + 正解率表示
3. **復習モード**: 間隔反復学習（SM-2アルゴリズム）
4. **単語管理**: レベル別管理 + カスタム単語追加（有料会員限定）

---

## 🛠️ 技術スタック

### フロントエンド
- **フレームワーク**: React Native + Expo (SDK 51+)
- **言語**: TypeScript
- **ルーティング**: Expo Router (File-based routing)
- **状態管理**: Zustand
- **UI**: React Native Paper / NativeWind (Tailwind CSS)

### バックエンド
- **BaaS**: Supabase
  - PostgreSQL (クラウドデータベース)
  - Auth (認証)
  - Storage (音声ファイル)
- **ローカルDB**: expo-sqlite (オフライン対応)

### その他
- **音声合成**: expo-speech
- **課金**: RevenueCat
- **プッシュ通知**: Expo Notifications
- **ビルド**: EAS Build

---

## 🗄️ データベース設計

### ローカルデータベース (SQLite)

```sql
-- 単語マスタ（ローカルキャッシュ）
CREATE TABLE words (
  id TEXT PRIMARY KEY,
  english TEXT NOT NULL,
  japanese TEXT NOT NULL,
  level TEXT NOT NULL,  -- 'junior_high_1', 'junior_high_2', 'junior_high_3', 'high_school', 'toeic', 'custom'
  audio_path TEXT,      -- ローカル音声ファイルパス
  synced INTEGER DEFAULT 0
);

-- ユーザー学習履歴
CREATE TABLE user_progress (
  id TEXT PRIMARY KEY,
  word_id TEXT REFERENCES words(id),
  mastered INTEGER DEFAULT 0,          -- 0 or 1 (Boolean)
  correct_count INTEGER DEFAULT 0,
  incorrect_count INTEGER DEFAULT 0,
  last_reviewed INTEGER,               -- Unix timestamp
  next_review INTEGER,                 -- Unix timestamp
  easiness_factor REAL DEFAULT 2.5,    -- SM-2アルゴリズム用
  repetition_count INTEGER DEFAULT 0,
  synced INTEGER DEFAULT 0
);

-- 同期キュー
CREATE TABLE sync_queue (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  table_name TEXT NOT NULL,
  record_id TEXT NOT NULL,
  operation TEXT NOT NULL,  -- 'INSERT', 'UPDATE', 'DELETE'
  data TEXT NOT NULL,       -- JSON形式
  created_at INTEGER DEFAULT (strftime('%s', 'now'))
);
```

### クラウドデータベース (Supabase PostgreSQL)

```sql
-- 単語マスタ（管理者が登録）
CREATE TABLE words (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  english TEXT NOT NULL,
  japanese TEXT NOT NULL,
  level VARCHAR(20) NOT NULL,
  audio_url TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- ユーザー学習履歴（クラウド同期）
CREATE TABLE user_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  word_id UUID REFERENCES words(id),
  mastered BOOLEAN DEFAULT FALSE,
  correct_count INT DEFAULT 0,
  incorrect_count INT DEFAULT 0,
  last_reviewed TIMESTAMP,
  next_review TIMESTAMP,
  easiness_factor FLOAT DEFAULT 2.5,
  repetition_count INT DEFAULT 0,
  updated_at TIMESTAMP DEFAULT NOW()
);

-- ユーザープラン
CREATE TABLE user_subscriptions (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id),
  plan VARCHAR(20) DEFAULT 'free',  -- 'free' | 'premium'
  revenuecat_customer_id TEXT,
  subscription_end TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

-- カスタム単語（有料会員限定）
CREATE TABLE custom_words (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  english TEXT NOT NULL,
  japanese TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);
```

---

## 📁 プロジェクト構成

```
english-app/
├── app/
│   ├── (tabs)/
│   │   ├── learn.tsx        # 学習モード
│   │   ├── test.tsx         # テストモード
│   │   ├── review.tsx       # 復習モード
│   │   └── profile.tsx      # 設定・課金
│   ├── _layout.tsx          # ルートレイアウト
│   └── index.tsx            # エントリーポイント
├── components/
│   ├── WordCard.tsx         # 単語表示カード
│   ├── TestQuestion.tsx     # テスト問題UI
│   ├── ProgressChart.tsx    # 学習進捗グラフ
│   └── PremiumBadge.tsx     # 有料会員バッジ
├── hooks/
│   ├── useDatabase.ts       # SQLite操作
│   ├── useSync.ts           # Supabase同期
│   ├── useSpeech.ts         # 音声合成
│   ├── useSpacedRepetition.ts  # SM-2アルゴリズム
│   └── useWordQueue.ts      # 単語キュー管理
├── lib/
│   ├── database.ts          # SQLite初期化
│   ├── supabase.ts          # Supabase設定
│   ├── revenueCat.ts        # 課金管理
│   └── constants.ts         # 定数定義
├── store/
│   └── useStore.ts          # Zustand状態管理
├── types/
│   └── index.ts             # 型定義
├── assets/
│   └── audio/               # 音声ファイル（オプション）
├── DESIGN.md                # このファイル
├── package.json
├── tsconfig.json
├── app.json
└── .env.example
```

---

## 🧠 長期記憶サポート設計

### SM-2アルゴリズム実装

```typescript
interface ReviewResult {
  quality: 0 | 1 | 2 | 3 | 4 | 5;  // 0=完全忘却, 5=完璧
}

function calculateNextReview(
  currentEF: number,      // Easiness Factor (難易度係数)
  repetition: number,     // 繰り返し回数
  quality: number         // 回答品質 (0-5)
): { nextInterval: number; newEF: number } {
  // EF更新（最小1.3）
  const newEF = Math.max(
    1.3,
    currentEF + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))
  );

  // 次回復習間隔（日数）
  let interval: number;
  if (repetition === 0) {
    interval = 1;      // 初回: 1日後
  } else if (repetition === 1) {
    interval = 6;      // 2回目: 6日後
  } else {
    interval = Math.round(repetition * newEF);
  }

  return { nextInterval: interval, newEF };
}
```

### 実装機能

| 機能 | 説明 | 根拠 |
|------|------|------|
| **間隔反復** | 忘却曲線に基づき最適タイミングで復習 | Ebbinghaus忘却曲線理論 |
| **難易度適応** | 苦手な単語は頻出、得意な単語は間隔を広げる | SM-2アルゴリズム |
| **習得判定** | 連続3回正解で「習得済み」 | 認知心理学の定着基準 |
| **プッシュ通知** | 復習タイミングで通知 | 学習継続率向上 |
| **学習曲線可視化** | 日別習得単語数グラフ | モチベーション維持 |

---

## 🎨 UI/UX フロー

### 学習モード (Function1) - 自動再生

```
[再生ボタンを押す]
    ↓
[単語1表示 (英語)] ← 0.5秒後に表示
    ↓
[音声再生 (自動)]
    ↓
[訳表示 (日本語)] ← 1秒後に表示
    ↓
[3秒後に自動で次へ] → 単語2へ
    ↓
[単語2表示 (英語)] ← 0.5秒後に表示
    ↓
... 動画のように自動で流れ続ける ...

※ ユーザー操作: 再生/一時停止/停止のみ
※ 最後まで到達すると最初に戻ってループ
```

**コンセプト**:
動画を見るように受動的に学習。ユーザーは単語を可変にできるが、
再生中は動画と同じく自動で流れる。短期記憶への高速アプローチ。

### テストモード (Function2)

```
[テスト開始]
    ↓
[ランダムに単語出題 (英語)]
    ↓
[回答入力 (テキスト入力)]
    ↓
[正解判定 + フィードバック]
    ↓
[次の問題] → 繰り返し
    ↓
[結果表示: 正解率○○%]
```

---

## 💰 収益モデル

### プラン比較

| 機能 | 無料プラン | プレミアムプラン |
|------|-----------|----------------|
| 基本単語 (500語) | ✅ | ✅ |
| 学習モード | ✅ | ✅ |
| テストモード | ✅ | ✅ |
| 復習モード | ✅ | ✅ |
| カスタム単語追加 | ❌ | ✅ 無制限 |
| 広告 | あり | なし |
| 価格 | 無料 | ¥480/月 |

### コスト試算

| 項目 | 初期費用 | 月額（1000ユーザー想定） |
|------|---------|------------------------|
| Apple Developer | $99/年 | - |
| Google Play Console | $25（買い切り） | - |
| Supabase | - | $25 |
| RevenueCat | - | 無料（$2500以下/月） |
| EAS Build | - | $29（Hobby） |
| **合計** | **$124** | **$54** |

---

## 🚀 開発ロードマップ

### フェーズ1: MVP開発 (2週間)
- [ ] Expoプロジェクト初期化
- [ ] SQLite + Supabase統合
- [ ] 学習モード実装
- [ ] テストモード実装
- [ ] 基本単語500語インポート

### フェーズ2: 長期記憶機能 (1週間)
- [ ] SM-2アルゴリズム実装
- [ ] 復習スケジューラ
- [ ] プッシュ通知実装
- [ ] 学習履歴グラフ

### フェーズ3: 収益化 (1週間)
- [ ] RevenueCat統合
- [ ] カスタム単語CRUD
- [ ] プレミアム機能制限
- [ ] 広告実装（無料プラン）

### フェーズ4: ストア申請 (1週間)
- [ ] App Store申請
- [ ] Google Play申請
- [ ] プライバシーポリシー作成
- [ ] 利用規約作成

---

## 🔐 セキュリティ考慮事項

1. **認証**: Supabase Authでメール認証 + OAuth (Google/Apple)
2. **データ暗号化**: SQLiteデータはデバイス暗号化に依存
3. **API保護**: SupabaseのRow Level Security (RLS) 適用
4. **課金検証**: RevenueCatのサーバーサイド検証

---

## 📝 環境変数

```.env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
EXPO_PUBLIC_REVENUECAT_API_KEY_IOS=your_revenuecat_ios_key
EXPO_PUBLIC_REVENUECAT_API_KEY_ANDROID=your_revenuecat_android_key
```

---

## 🎯 今後の拡張案

1. **AI例文生成**: GPT-4 APIで文脈付き学習
2. **音声認識**: expo-avで発音チェック
3. **ソーシャル機能**: 友達と学習競争
4. **オフライン音声**: 事前ダウンロード対応
5. **Web版展開**: Next.jsで同じコードベース活用

---

## 📚 参考資料

- [Expo Documentation](https://docs.expo.dev/)
- [Supabase Documentation](https://supabase.com/docs)
- [RevenueCat Documentation](https://www.revenuecat.com/docs)
- [SM-2 Algorithm](https://www.supermemo.com/en/blog/application-of-a-computer-to-improve-the-results-obtained-in-working-with-the-supermemo-method)
- [Ebbinghaus Forgetting Curve](https://en.wikipedia.org/wiki/Forgetting_curve)

---

**最終更新**: 2025-11-09
**担当**: Claude Code
**ステータス**: 設計完了・実装開始予定
