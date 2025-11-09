# React Native デバッグガイド

## 🔍 デベロッパーツールの使い方

### 1️⃣ **React Native Debugger を開く**

#### iOSシミュレータの場合

```bash
# シミュレータでアプリを起動中に
⌘ + D  # Command + D を押す
```

表示されるメニュー：
```
┌────────────────────────────┐
│ • Reload                   │
│ • Debug                    │ ← これを選択
│ • Element Inspector        │ ← 要素を調べる
│ • Performance Monitor      │
│ • Toggle Inspector         │
└────────────────────────────┘
```

#### Androidエミュレータの場合

```bash
# エミュレータでアプリを起動中に
⌘ + M  # Command + M (Mac)
Ctrl + M  # (Windows/Linux)
```

---

## 🛠️ デバッグツール一覧

### **1. Element Inspector（要素インスペクター）**

**使い方:**
```bash
1. シミュレータで ⌘ + D
2. "Toggle Element Inspector" を選択
3. 画面の要素をタップ
```

**できること:**
- ✅ 要素の位置・サイズ確認
- ✅ スタイル（色、フォント）確認
- ✅ コンポーネント階層確認

**実際の表示:**
```
タップした要素 → 青い枠で表示
右側に詳細情報:
  - Component: Text
  - Style: { color: '#1a1a1a', fontSize: 48 }
  - Props: { children: 'apple' }
```

---

### **2. React DevTools（推奨）**

**インストール:**
```bash
# グローバルインストール
npm install -g react-devtools

# 起動
react-devtools
```

**使い方:**
```bash
1. ターミナルで react-devtools 実行
2. 別ウィンドウが開く
3. アプリを起動すると自動接続
```

**機能:**
- 🔍 コンポーネントツリー表示
- 📊 Props/State のリアルタイム確認
- 🎨 スタイルのライブ編集
- ⚡ パフォーマンス測定

---

### **3. Flipper（Meta公式）**

**インストール:**
```bash
brew install --cask flipper
```

**機能:**
- 📱 レイアウトインスペクター
- 🗄️ データベース閲覧（SQLite）
- 📡 ネットワーク監視
- 📝 ログ表示

---

## 🐛 あなたの問題の調査方法

### **WordCardが表示されない原因を調べる**

#### 方法1: Element Inspector

```bash
1. ⌘ + D → "Toggle Element Inspector"
2. 空白のカードをタップ
3. 右側のパネルで確認:
   - Text コンポーネントが存在するか？
   - color プロパティの値は？
   - opacity の値は？（0なら非表示）
```

#### 方法2: Console.log でデバッグ

WordCard.tsx に追加:

```typescript
export function WordCard({ word, showJapanese = true }: WordCardProps) {
  const [showEnglish, setShowEnglish] = useState(false);
  const [showTranslation, setShowTranslation] = useState(false);

  useEffect(() => {
    console.log('🔍 WordCard mounted:', word);
    console.log('🔍 showEnglish:', showEnglish);
    console.log('🔍 showTranslation:', showTranslation);
  }, [showEnglish, showTranslation]);

  return (
    <View style={styles.container}>
      <View style={styles.englishArea}>
        {console.log('📍 Rendering english area, showEnglish:', showEnglish)}
        {showEnglish && (
          <Animated.View>
            <Text style={styles.english}>
              {console.log('📝 Rendering text:', word.english)}
              {word.english}
            </Text>
          </Animated.View>
        )}
      </View>
    </View>
  );
}
```

#### 方法3: スタイルを一時的に変更してテスト

```typescript
// 一時的にこうして確認
english: {
  fontSize: 48,
  fontWeight: 'bold',
  color: '#FF0000',  // 真っ赤にして見えるか確認
  backgroundColor: '#FFFF00',  // 黄色背景
  textAlign: 'center',
},
```

---

## 📊 現在のフォントカラーを確認する方法

### **React DevTools で確認**

```bash
1. react-devtools を起動
2. WordCard コンポーネントを選択
3. 右パネルの "Props" タブ
4. style → english → color を確認
```

### **Element Inspector で確認**

```bash
1. ⌘ + D → Element Inspector
2. テキストをタップ
3. 右側に表示される Style を確認
```

---

## 🚨 よくある問題と解決策

### **問題: テキストが表示されない**

**原因候補:**
1. ✅ `showEnglish` が `false` のまま
2. ✅ `opacity` が `0`
3. ✅ `color` が背景色と同じ
4. ✅ `fontSize` が `0`
5. ✅ テキストが空文字

**確認方法:**
```typescript
useEffect(() => {
  console.log('DEBUG:', {
    showEnglish,
    word: word.english,
    opacity: englishFadeAnim,
  });
}, [showEnglish]);
```

---

## 🎯 今すぐできる調査

### **ステップ1: ログを追加**

`components/WordCard.tsx` に追加:

```typescript
useEffect(() => {
  console.log('=== WordCard Debug ===');
  console.log('Word:', word.english, '/', word.japanese);
  console.log('Show English:', showEnglish);
  console.log('Show Translation:', showTranslation);
  console.log('=====================');
}, [showEnglish, showTranslation, word.id]);
```

### **ステップ2: アプリを起動してログ確認**

```bash
# ログはターミナルに表示される
npx expo start --ios
```

### **ステップ3: Element Inspector を使う**

```bash
⌘ + D → Toggle Element Inspector
カードをタップ → スタイル確認
```

---

## 💡 おすすめデバッグフロー

```
1. console.log で変数の値確認
   ↓
2. Element Inspector で実際の描画確認
   ↓
3. React DevTools でコンポーネント階層確認
   ↓
4. 必要に応じてスタイルを一時的に極端な値に変更
   （例: color: 'red', backgroundColor: 'yellow'）
```

---

実際にログを追加して、何が表示されるか確認してみましょう！
