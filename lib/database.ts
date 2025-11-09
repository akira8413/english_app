import * as SQLite from 'expo-sqlite';
import { DB_NAME } from './constants';

let db: SQLite.SQLiteDatabase | null = null;

// データベース初期化
export async function initDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (db) return db;

  db = await SQLite.openDatabaseAsync(DB_NAME);

  // テーブル作成
  await db.execAsync(`
    PRAGMA journal_mode = WAL;

    -- 単語マスタ
    CREATE TABLE IF NOT EXISTS words (
      id TEXT PRIMARY KEY,
      english TEXT NOT NULL,
      japanese TEXT NOT NULL,
      level TEXT NOT NULL,
      audio_path TEXT,
      synced INTEGER DEFAULT 0
    );

    -- ユーザー学習履歴
    CREATE TABLE IF NOT EXISTS user_progress (
      id TEXT PRIMARY KEY,
      word_id TEXT NOT NULL,
      mastered INTEGER DEFAULT 0,
      correct_count INTEGER DEFAULT 0,
      incorrect_count INTEGER DEFAULT 0,
      last_reviewed INTEGER,
      next_review INTEGER,
      easiness_factor REAL DEFAULT 2.5,
      repetition_count INTEGER DEFAULT 0,
      synced INTEGER DEFAULT 0,
      FOREIGN KEY (word_id) REFERENCES words(id)
    );

    -- 同期キュー
    CREATE TABLE IF NOT EXISTS sync_queue (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      table_name TEXT NOT NULL,
      record_id TEXT NOT NULL,
      operation TEXT NOT NULL,
      data TEXT NOT NULL,
      created_at INTEGER DEFAULT (strftime('%s', 'now'))
    );

    -- インデックス作成
    CREATE INDEX IF NOT EXISTS idx_user_progress_word_id ON user_progress(word_id);
    CREATE INDEX IF NOT EXISTS idx_user_progress_next_review ON user_progress(next_review);
    CREATE INDEX IF NOT EXISTS idx_user_progress_mastered ON user_progress(mastered);
    CREATE INDEX IF NOT EXISTS idx_words_level ON words(level);
  `);

  console.log('Database initialized successfully');
  return db;
}

// データベース取得
export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!db) {
    return await initDatabase();
  }
  return db;
}

// サンプルデータ挿入（開発用）
export async function seedSampleData() {
  const database = await getDatabase();

  // 既存データ確認
  const existingWords = await database.getAllAsync('SELECT COUNT(*) as count FROM words');
  if (existingWords[0].count > 0) {
    console.log('Sample data already exists');
    return;
  }

  // サンプル単語データ
  const sampleWords = [
    { id: '1', english: 'apple', japanese: 'りんご', level: 'junior_high_1' },
    { id: '2', english: 'book', japanese: '本', level: 'junior_high_1' },
    { id: '3', english: 'cat', japanese: '猫', level: 'junior_high_1' },
    { id: '4', english: 'dog', japanese: '犬', level: 'junior_high_1' },
    { id: '5', english: 'elephant', japanese: '象', level: 'junior_high_1' },
    { id: '6', english: 'friend', japanese: '友達', level: 'junior_high_1' },
    { id: '7', english: 'house', japanese: '家', level: 'junior_high_1' },
    { id: '8', english: 'school', japanese: '学校', level: 'junior_high_1' },
    { id: '9', english: 'teacher', japanese: '先生', level: 'junior_high_1' },
    { id: '10', english: 'water', japanese: '水', level: 'junior_high_1' },
    { id: '11', english: 'beautiful', japanese: '美しい', level: 'junior_high_2' },
    { id: '12', english: 'important', japanese: '重要な', level: 'junior_high_2' },
    { id: '13', english: 'difficult', japanese: '難しい', level: 'junior_high_2' },
    { id: '14', english: 'necessary', japanese: '必要な', level: 'junior_high_3' },
    { id: '15', english: 'environment', japanese: '環境', level: 'high_school' },
  ];

  for (const word of sampleWords) {
    await database.runAsync(
      'INSERT INTO words (id, english, japanese, level, synced) VALUES (?, ?, ?, ?, 0)',
      [word.id, word.english, word.japanese, word.level]
    );
  }

  console.log('Sample data inserted successfully');
}
