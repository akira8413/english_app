import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { WordCard } from '@/components/WordCard';
import { useDatabase } from '@/hooks/useDatabase';
import { useSpeech } from '@/hooks/useSpeech';
import { useSpacedRepetition } from '@/hooks/useSpacedRepetition';
import { Word } from '@/types';

export default function ReviewScreen() {
  const { initialized, getDueWords, updateProgress, getProgress } = useDatabase();
  const { speak } = useSpeech();
  const { calculateNextReview, getNextReviewTimestamp } = useSpacedRepetition();

  const [loading, setLoading] = useState(true);
  const [dueWords, setDueWords] = useState<Word[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [reviewed, setReviewed] = useState(0);

  useEffect(() => {
    if (initialized) {
      loadDueWords();
    }
  }, [initialized]);

  const loadDueWords = async () => {
    try {
      setLoading(true);
      const words = await getDueWords();
      setDueWords(words);
      setCurrentIndex(0);
      setReviewed(0);
    } catch (error) {
      console.error('Error loading due words:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSpeakComplete = () => {
    if (dueWords[currentIndex]) {
      speak(dueWords[currentIndex].english);
    }
  };

  const handleQuality = async (quality: number) => {
    const currentWord = dueWords[currentIndex];

    // 現在の進捗を取得
    const progress = await getProgress(currentWord.id);
    const currentEF = progress?.easinessFactor || 2.5;
    const currentRepetition = progress?.repetitionCount || 0;

    // 次回復習を計算
    const { nextInterval, newEasinessFactor } = calculateNextReview(
      currentEF,
      currentRepetition,
      quality
    );

    // 進捗を更新
    await updateProgress(currentWord.id, {
      correctCount: quality >= 3 ? (progress?.correctCount || 0) + 1 : progress?.correctCount || 0,
      incorrectCount:
        quality < 3 ? (progress?.incorrectCount || 0) + 1 : progress?.incorrectCount || 0,
      mastered: quality >= 4 && (progress?.correctCount || 0) >= 2 ? 1 : 0,
      lastReviewed: Math.floor(Date.now() / 1000),
      nextReview: getNextReviewTimestamp(nextInterval),
      easinessFactor: newEasinessFactor,
      repetitionCount: quality >= 3 ? currentRepetition + 1 : 0,
    });

    setReviewed(reviewed + 1);

    // 次の単語へ
    if (currentIndex < dueWords.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      // 復習完了
      loadDueWords();
    }
  };

  if (!initialized || loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>読み込み中...</Text>
      </View>
    );
  }

  if (dueWords.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.emptyTitle}>🎉</Text>
        <Text style={styles.emptyText}>今日の復習はありません!</Text>
        <Text style={styles.emptySubtext}>また明日チェックしてください</Text>
        <TouchableOpacity style={styles.button} onPress={loadDueWords}>
          <Text style={styles.buttonText}>再確認</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const currentWord = dueWords[currentIndex];

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={styles.progress}>
          {currentIndex + 1} / {dueWords.length}
        </Text>
        <Text style={styles.reviewedText}>復習済み: {reviewed}</Text>
      </View>

      <WordCard word={currentWord} showJapanese={true} onSpeakComplete={handleSpeakComplete} />

      <View style={styles.qualityContainer}>
        <Text style={styles.qualityTitle}>記憶の定着度を評価</Text>

        <View style={styles.qualityButtons}>
          <TouchableOpacity
            style={[styles.qualityButton, styles.qualityButton0]}
            onPress={() => handleQuality(0)}
          >
            <Text style={styles.qualityButtonText}>完全忘却</Text>
            <Text style={styles.qualityButtonSubtext}>0</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.qualityButton, styles.qualityButton3]}
            onPress={() => handleQuality(3)}
          >
            <Text style={styles.qualityButtonText}>思い出せた</Text>
            <Text style={styles.qualityButtonSubtext}>3</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.qualityButton, styles.qualityButton4]}
            onPress={() => handleQuality(4)}
          >
            <Text style={styles.qualityButtonText}>簡単</Text>
            <Text style={styles.qualityButtonSubtext}>4</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.qualityButton, styles.qualityButton5]}
            onPress={() => handleQuality(5)}
          >
            <Text style={styles.qualityButtonText}>完璧</Text>
            <Text style={styles.qualityButtonSubtext}>5</Text>
          </TouchableOpacity>
        </View>
      </View>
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
    padding: 32,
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
  reviewedText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
  },
  qualityContainer: {
    marginTop: 24,
  },
  qualityTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
    marginBottom: 16,
  },
  qualityButtons: {
    gap: 12,
  },
  qualityButton: {
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  qualityButton0: {
    backgroundColor: '#F44336',
  },
  qualityButton3: {
    backgroundColor: '#FF9800',
  },
  qualityButton4: {
    backgroundColor: '#4CAF50',
  },
  qualityButton5: {
    backgroundColor: '#2196F3',
  },
  qualityButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  qualityButtonSubtext: {
    color: '#fff',
    fontSize: 14,
    opacity: 0.8,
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
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  emptyTitle: {
    fontSize: 72,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
});
