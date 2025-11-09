// 単語データ型
export interface Word {
  id: string;
  english: string;
  japanese: string;
  level: WordLevel;
  audioPath?: string;
  synced?: number;
}

// 単語レベル
export type WordLevel =
  | 'junior_high_1'
  | 'junior_high_2'
  | 'junior_high_3'
  | 'high_school'
  | 'toeic'
  | 'custom';

// ユーザー学習進捗
export interface UserProgress {
  id: string;
  wordId: string;
  mastered: number; // 0 or 1 (SQLite boolean)
  correctCount: number;
  incorrectCount: number;
  lastReviewed?: number; // Unix timestamp
  nextReview?: number; // Unix timestamp
  easinessFactor: number;
  repetitionCount: number;
  synced?: number;
}

// 同期キュー
export interface SyncQueueItem {
  id?: number;
  tableName: string;
  recordId: string;
  operation: 'INSERT' | 'UPDATE' | 'DELETE';
  data: string; // JSON
  createdAt?: number;
}

// テスト結果
export interface TestResult {
  wordId: string;
  userAnswer: string;
  correct: boolean;
}

// 学習セッション統計
export interface StudyStats {
  totalWords: number;
  masteredWords: number;
  todayStudied: number;
  streak: number; // 連続学習日数
}

// SM-2アルゴリズム結果
export interface SpacedRepetitionResult {
  nextInterval: number; // 日数
  newEasinessFactor: number;
}
