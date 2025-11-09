import { SM2_DEFAULTS, MASTERY_THRESHOLD } from '@/lib/constants';
import { SpacedRepetitionResult } from '@/types';

/**
 * SM-2アルゴリズムを使用した間隔反復学習
 * @param currentEF 現在の難易度係数
 * @param repetition 繰り返し回数
 * @param quality 回答品質 (0-5: 0=完全忘却, 5=完璧)
 * @returns 次回復習間隔と新しい難易度係数
 */
export function useSpacedRepetition() {
  const calculateNextReview = (
    currentEF: number,
    repetition: number,
    quality: number
  ): SpacedRepetitionResult => {
    // EF更新（最小1.3）
    const newEF = Math.max(
      SM2_DEFAULTS.MIN_EF,
      currentEF + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))
    );

    // 次回復習間隔（日数）
    let interval: number;
    if (quality < 3) {
      // 品質3未満は最初からやり直し
      interval = SM2_DEFAULTS.FIRST_INTERVAL;
    } else if (repetition === 0) {
      interval = SM2_DEFAULTS.FIRST_INTERVAL;
    } else if (repetition === 1) {
      interval = SM2_DEFAULTS.SECOND_INTERVAL;
    } else {
      interval = Math.round(repetition * newEF);
    }

    return {
      nextInterval: interval,
      newEasinessFactor: newEF,
    };
  };

  /**
   * 回答結果から品質スコアを計算
   * @param correct 正解かどうか
   * @param timeSpent 回答時間（秒）
   * @returns 品質スコア (0-5)
   */
  const calculateQuality = (correct: boolean, timeSpent?: number): number => {
    if (!correct) return 0;

    // 正解の場合、回答時間に応じてスコアを調整
    if (!timeSpent) return 4; // デフォルト

    if (timeSpent < 3) return 5; // 3秒未満: 完璧
    if (timeSpent < 5) return 4; // 5秒未満: 良好
    if (timeSpent < 10) return 3; // 10秒未満: 合格
    return 2; // それ以上: ギリギリ合格
  };

  /**
   * 習得判定
   * @param correctCount 正解回数
   * @param quality 品質スコア
   * @returns 習得済みかどうか
   */
  const isMastered = (correctCount: number, quality: number): boolean => {
    return (
      correctCount >= MASTERY_THRESHOLD.MIN_CORRECT_COUNT &&
      quality >= MASTERY_THRESHOLD.MIN_QUALITY
    );
  };

  /**
   * 次回復習日時を計算（Unix timestamp）
   * @param intervalDays 間隔（日数）
   * @returns Unix timestamp
   */
  const getNextReviewTimestamp = (intervalDays: number): number => {
    const now = Date.now();
    const nextReview = now + intervalDays * 24 * 60 * 60 * 1000;
    return Math.floor(nextReview / 1000);
  };

  return {
    calculateNextReview,
    calculateQuality,
    isMastered,
    getNextReviewTimestamp,
  };
}
