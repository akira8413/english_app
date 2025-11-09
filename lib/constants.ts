import { WordLevel } from '@/types';

// データベース設定
export const DB_NAME = 'english.db';
export const DB_VERSION = 1;

// 単語レベル表示名
export const WORD_LEVEL_LABELS: Record<WordLevel, string> = {
  junior_high_1: '中学1年',
  junior_high_2: '中学2年',
  junior_high_3: '中学3年',
  high_school: '高校',
  toeic: 'TOEIC',
  custom: 'カスタム',
};

// 習得判定基準
export const MASTERY_THRESHOLD = {
  MIN_CORRECT_COUNT: 3, // 最低3回正解
  MIN_QUALITY: 4, // 品質スコア4以上
};

// 同期設定
export const SYNC_INTERVAL = 30000; // 30秒ごとに同期

// SM-2アルゴリズム初期値
export const SM2_DEFAULTS = {
  INITIAL_EF: 2.5,
  MIN_EF: 1.3,
  FIRST_INTERVAL: 1, // 初回復習: 1日後
  SECOND_INTERVAL: 6, // 2回目復習: 6日後
};

// テスト設定
export const TEST_CONFIG = {
  DEFAULT_QUESTION_COUNT: 10,
  SHUFFLE: true,
};

// タイミング設定（ミリ秒）
export const TIMING = {
  WORD_DISPLAY_DELAY: 0, // 単語表示遅延（即座）
  TRANSLATION_DISPLAY_DELAY: 600, // 訳表示遅延（0.6秒）
  SPEECH_RATE: 1.2, // 音声速度（1.2倍速）
  AUTO_PLAY_INTERVAL: 1200, // 自動再生間隔（1.2秒で次の単語）
};
