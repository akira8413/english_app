import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Alert,
} from 'react-native';
import { TestQuestion } from '@/components/TestQuestion';
import { useDatabase } from '@/hooks/useDatabase';
import { useSpacedRepetition } from '@/hooks/useSpacedRepetition';
import { Word, TestResult } from '@/types';
import { TEST_CONFIG } from '@/lib/constants';

export default function TestScreen() {
  const { initialized, getUnmasteredWords, updateProgress } = useDatabase();
  const { calculateQuality, calculateNextReview, isMastered, getNextReviewTimestamp } =
    useSpacedRepetition();

  const [loading, setLoading] = useState(true);
  const [testWords, setTestWords] = useState<Word[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [results, setResults] = useState<Record<string, TestResult>>({});
  const [testComplete, setTestComplete] = useState(false);

  useEffect(() => {
    if (initialized) {
      loadTest();
    }
  }, [initialized]);

  const loadTest = async () => {
    try {
      setLoading(true);
      const words = await getUnmasteredWords();

      // ランダムにシャッフル
      const shuffled = [...words].sort(() => Math.random() - 0.5);
      const selected = shuffled.slice(0, TEST_CONFIG.DEFAULT_QUESTION_COUNT);

      setTestWords(selected);
      setCurrentIndex(0);
      setResults({});
      setTestComplete(false);
    } catch (error) {
      console.error('Error loading test:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (answer: string) => {
    const currentWord = testWords[currentIndex];
    const correct = answer === currentWord.japanese;
    const quality = calculateQuality(correct);

    // 結果を保存
    setResults((prev) => ({
      ...prev,
      [currentWord.id]: {
        wordId: currentWord.id,
        userAnswer: answer,
        correct,
      },
    }));

    // 学習進捗を更新
    const { nextInterval, newEasinessFactor } = calculateNextReview(2.5, 0, quality);
    const masteredStatus = isMastered(correct ? 1 : 0, quality);

    await updateProgress(currentWord.id, {
      correctCount: correct ? 1 : 0,
      incorrectCount: correct ? 0 : 1,
      mastered: masteredStatus ? 1 : 0,
      lastReviewed: Math.floor(Date.now() / 1000),
      nextReview: getNextReviewTimestamp(nextInterval),
      easinessFactor: newEasinessFactor,
      repetitionCount: 1,
    });

    // 次の問題へ
    setTimeout(() => {
      if (currentIndex < testWords.length - 1) {
        setCurrentIndex(currentIndex + 1);
      } else {
        setTestComplete(true);
      }
    }, 1500);
  };

  const getAccuracy = () => {
    const total = Object.keys(results).length;
    if (total === 0) return 0;
    const correct = Object.values(results).filter((r) => r.correct).length;
    return Math.round((correct / total) * 100);
  };

  if (!initialized || loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>読み込み中...</Text>
      </View>
    );
  }

  if (testWords.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.emptyText}>テストする単語がありません</Text>
        <TouchableOpacity style={styles.button} onPress={loadTest}>
          <Text style={styles.buttonText}>再読み込み</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (testComplete) {
    const accuracy = getAccuracy();
    const total = testWords.length;
    const correct = Object.values(results).filter((r) => r.correct).length;

    return (
      <View style={styles.centerContainer}>
        <View style={styles.resultContainer}>
          <Text style={styles.resultTitle}>テスト完了!</Text>
          <Text style={styles.resultScore}>{accuracy}%</Text>
          <Text style={styles.resultDetail}>
            {correct} / {total} 問正解
          </Text>

          <TouchableOpacity style={styles.button} onPress={loadTest}>
            <Text style={styles.buttonText}>もう一度テスト</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const currentWord = testWords[currentIndex];
  const currentResult = results[currentWord.id];

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={styles.progress}>
          問題 {currentIndex + 1} / {testWords.length}
        </Text>
        <Text style={styles.accuracy}>正解率: {getAccuracy()}%</Text>
      </View>

      <TestQuestion
        word={currentWord}
        onSubmit={handleSubmit}
        submitted={!!currentResult}
        correct={currentResult?.correct}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#f5f5f5',
    padding: 16,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 8,
  },
  progress: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  accuracy: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
  },
  button: {
    backgroundColor: '#007AFF',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 32,
    marginTop: 24,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    textAlign: 'center',
  },
  resultContainer: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 48,
    margin: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  resultTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  resultScore: {
    fontSize: 72,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 8,
  },
  resultDetail: {
    fontSize: 20,
    color: '#666',
    marginBottom: 32,
  },
});
