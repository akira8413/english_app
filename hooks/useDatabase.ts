import { useEffect, useState } from 'react';
import { getDatabase, initDatabase, seedSampleData } from '@/lib/database';
import { Word, UserProgress } from '@/types';

export function useDatabase() {
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    const init = async () => {
      try {
        await initDatabase();
        await seedSampleData();
        setInitialized(true);
      } catch (error) {
        console.error('Database initialization error:', error);
      }
    };

    init();
  }, []);

  // 単語を取得
  const getWords = async (level?: string): Promise<Word[]> => {
    const db = await getDatabase();
    const query = level
      ? 'SELECT * FROM words WHERE level = ? ORDER BY english'
      : 'SELECT * FROM words ORDER BY english';
    const params = level ? [level] : [];
    const rows = await db.getAllAsync(query, params);
    return rows.map((row: any) => ({
      id: row.id,
      english: row.english,
      japanese: row.japanese,
      level: row.level,
      audioPath: row.audio_path,
      synced: row.synced,
    }));
  };

  // 未習得単語を取得
  const getUnmasteredWords = async (level?: string): Promise<Word[]> => {
    const db = await getDatabase();
    const query = level
      ? `SELECT w.* FROM words w
         LEFT JOIN user_progress up ON w.id = up.word_id
         WHERE w.level = ? AND (up.mastered IS NULL OR up.mastered = 0)
         ORDER BY RANDOM()`
      : `SELECT w.* FROM words w
         LEFT JOIN user_progress up ON w.id = up.word_id
         WHERE (up.mastered IS NULL OR up.mastered = 0)
         ORDER BY RANDOM()`;
    const params = level ? [level] : [];
    const rows = await db.getAllAsync(query, params);
    return rows.map((row: any) => ({
      id: row.id,
      english: row.english,
      japanese: row.japanese,
      level: row.level,
      audioPath: row.audio_path,
      synced: row.synced,
    }));
  };

  // 復習対象の単語を取得
  const getDueWords = async (): Promise<Word[]> => {
    const db = await getDatabase();
    const now = Math.floor(Date.now() / 1000);
    const query = `
      SELECT w.* FROM words w
      JOIN user_progress up ON w.id = up.word_id
      WHERE up.mastered = 0 AND up.next_review <= ?
      ORDER BY up.next_review ASC
    `;
    const rows = await db.getAllAsync(query, [now]);
    return rows.map((row: any) => ({
      id: row.id,
      english: row.english,
      japanese: row.japanese,
      level: row.level,
      audioPath: row.audio_path,
      synced: row.synced,
    }));
  };

  // 学習進捗を取得
  const getProgress = async (wordId: string): Promise<UserProgress | null> => {
    const db = await getDatabase();
    const rows = await db.getAllAsync('SELECT * FROM user_progress WHERE word_id = ?', [wordId]);
    if (rows.length === 0) return null;

    const row: any = rows[0];
    return {
      id: row.id,
      wordId: row.word_id,
      mastered: row.mastered,
      correctCount: row.correct_count,
      incorrectCount: row.incorrect_count,
      lastReviewed: row.last_reviewed,
      nextReview: row.next_review,
      easinessFactor: row.easiness_factor,
      repetitionCount: row.repetition_count,
      synced: row.synced,
    };
  };

  // 学習進捗を更新
  const updateProgress = async (
    wordId: string,
    updates: Partial<Omit<UserProgress, 'id' | 'wordId'>>
  ) => {
    const db = await getDatabase();
    const existing = await getProgress(wordId);

    if (existing) {
      // 更新
      const fields = Object.keys(updates)
        .map((key) => `${key.replace(/[A-Z]/g, (m) => '_' + m.toLowerCase())} = ?`)
        .join(', ');
      const values = Object.values(updates);
      await db.runAsync(
        `UPDATE user_progress SET ${fields} WHERE word_id = ?`,
        [...values, wordId]
      );
    } else {
      // 新規作成
      const id = `progress_${wordId}_${Date.now()}`;
      await db.runAsync(
        `INSERT INTO user_progress
         (id, word_id, mastered, correct_count, incorrect_count, easiness_factor, repetition_count)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          id,
          wordId,
          updates.mastered || 0,
          updates.correctCount || 0,
          updates.incorrectCount || 0,
          updates.easinessFactor || 2.5,
          updates.repetitionCount || 0,
        ]
      );
    }
  };

  // 統計情報を取得
  const getStats = async () => {
    const db = await getDatabase();

    const totalWords = await db.getAllAsync('SELECT COUNT(*) as count FROM words');
    const masteredWords = await db.getAllAsync(
      'SELECT COUNT(*) as count FROM user_progress WHERE mastered = 1'
    );

    return {
      totalWords: totalWords[0].count,
      masteredWords: masteredWords[0].count,
      todayStudied: 0, // TODO: 実装
      streak: 0, // TODO: 実装
    };
  };

  return {
    initialized,
    getWords,
    getUnmasteredWords,
    getDueWords,
    getProgress,
    updateProgress,
    getStats,
  };
}
