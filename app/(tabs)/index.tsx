import React, { useEffect, useState, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, ScrollView } from 'react-native';
import { WordCard } from '@/components/WordCard';
import { useDatabase } from '@/hooks/useDatabase';
import { useSpeech } from '@/hooks/useSpeech';
import { useStore } from '@/store/useStore';
import { TIMING, WORD_LEVEL_LABELS } from '@/lib/constants';
import { WordLevel } from '@/types';

export default function LearnScreen() {
  const { initialized, getUnmasteredWords } = useDatabase();
  const { speak } = useSpeech();
  const { currentWords, currentIndex, setCurrentWords, setCurrentIndex } = useStore();
  const [loading, setLoading] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedLevel, setSelectedLevel] = useState<WordLevel | null>(null);
  const [showCourseSelection, setShowCourseSelection] = useState(true);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (initialized) {
      loadWords();
    }
  }, [initialized]);

  // 英語表示時の音声再生
  const handleEnglishDisplay = () => {
    if (currentWords[currentIndex]) {
      speak(currentWords[currentIndex].english);
    }
  };

  // 日本語表示時の音声再生
  const handleJapaneseDisplay = () => {
    if (currentWords[currentIndex]) {
      speak(currentWords[currentIndex].japanese, 'ja-JP');
    }
  };

  // 自動再生ループ
  useEffect(() => {
    if (isPlaying && currentWords.length > 0) {
      // 設定した間隔で次の単語へ
      timerRef.current = setTimeout(() => {
        if (currentIndex < currentWords.length - 1) {
          setCurrentIndex(currentIndex + 1);
        } else {
          // 最後まで到達したらループ
          setCurrentIndex(0);
        }
      }, TIMING.AUTO_PLAY_INTERVAL);
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [isPlaying, currentIndex, currentWords]);

  const loadWords = async (level?: WordLevel) => {
    try {
      setLoading(true);
      const words = await getUnmasteredWords();
      // Filter by level if specified
      const filteredWords = level
        ? words.filter(word => word.level === level)
        : words;
      setCurrentWords(filteredWords);
      setCurrentIndex(0);
    } catch (error) {
      console.error('Error loading words:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStartCourse = async (level: WordLevel) => {
    setSelectedLevel(level);
    setShowCourseSelection(false);
    await loadWords(level);
    // すぐに自動再生を開始
    setIsPlaying(true);
  };

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleStop = () => {
    setIsPlaying(false);
    setCurrentIndex(0);
  };

  if (!initialized || loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>読み込み中...</Text>
      </View>
    );
  }

  // Course selection screen
  if (showCourseSelection) {
    return (
      <ScrollView contentContainerStyle={styles.courseSelectionContainer}>
        <Text style={styles.courseTitle}>コースを選択してください</Text>
        <Text style={styles.courseSubtitle}>学習したいレベルを選んで、スタートを押してください</Text>

        <View style={styles.coursesGrid}>
          {Object.entries(WORD_LEVEL_LABELS).map(([level, label]) => (
            <TouchableOpacity
              key={level}
              style={styles.courseCard}
              onPress={() => handleStartCourse(level as WordLevel)}
              activeOpacity={0.8}
            >
              <Text style={styles.courseLabel}>{label}</Text>
              <Text style={styles.courseSubLabel}>コース</Text>
              <View style={styles.startButton}>
                <Text style={styles.startButtonText}>▶ スタート</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    );
  }

  if (currentWords.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.emptyText}>学習する単語がありません</Text>
        <TouchableOpacity
          style={styles.button}
          onPress={() => {
            setShowCourseSelection(true);
            setSelectedLevel(null);
          }}
        >
          <Text style={styles.buttonText}>コース選択に戻る</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const currentWord = currentWords[currentIndex];

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => {
            setIsPlaying(false);
            setShowCourseSelection(true);
            setSelectedLevel(null);
          }}
        >
          <Text style={styles.backButton}>← コース選択</Text>
        </TouchableOpacity>
        <Text style={styles.progress}>
          {currentIndex + 1} / {currentWords.length}
        </Text>
        <Text style={styles.status}>{isPlaying ? '再生中' : '一時停止'}</Text>
      </View>

      <WordCard
        word={currentWord}
        showJapanese={true}
        onEnglishDisplay={handleEnglishDisplay}
        onJapaneseDisplay={handleJapaneseDisplay}
      />

      <View style={styles.controls}>
        <TouchableOpacity
          style={[styles.primaryButton, isPlaying ? styles.pauseButton : styles.playButton]}
          onPress={handlePlayPause}
          activeOpacity={0.8}
        >
          <View style={styles.buttonContent}>
            <Text style={styles.buttonIcon}>
              {isPlaying ? '⏸' : '▶'}
            </Text>
            <Text style={styles.buttonText}>
              {isPlaying ? '一時停止' : '再生開始'}
            </Text>
          </View>
        </TouchableOpacity>

        {isPlaying && (
          <TouchableOpacity
            style={styles.stopButton}
            onPress={handleStop}
            activeOpacity={0.8}
          >
            <Text style={styles.stopButtonText}>⏹ 停止</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.info}>
        <Text style={styles.infoText}>📺 動画のように自動で単語が流れます</Text>
        <Text style={styles.infoSubtext}>
          apple → りんご (3秒) → book → 本 → ...
        </Text>
      </View>

      <TouchableOpacity
        style={styles.reloadButton}
        onPress={() => loadWords(selectedLevel || undefined)}
      >
        <Text style={styles.reloadButtonText}>単語を再読み込み</Text>
      </TouchableOpacity>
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
  courseSelectionContainer: {
    flexGrow: 1,
    backgroundColor: '#f5f5f5',
    padding: 24,
    alignItems: 'center',
  },
  courseTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginTop: 40,
    marginBottom: 12,
    textAlign: 'center',
  },
  courseSubtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 40,
    textAlign: 'center',
  },
  coursesGrid: {
    width: '100%',
    gap: 16,
  },
  courseCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  courseLabel: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  courseSubLabel: {
    fontSize: 16,
    color: '#666',
    marginBottom: 16,
  },
  startButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 32,
  },
  startButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 8,
  },
  backButton: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '600',
  },
  progress: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
  },
  status: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
  },
  controls: {
    flexDirection: 'column',
    alignItems: 'center',
    marginTop: 32,
    gap: 16,
  },
  primaryButton: {
    width: '100%',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  playButton: {
    backgroundColor: '#4CAF50',
  },
  pauseButton: {
    backgroundColor: '#FF9800',
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  buttonIcon: {
    fontSize: 32,
    color: '#fff',
  },
  buttonText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  stopButton: {
    width: '100%',
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#F44336',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  stopButtonText: {
    color: '#F44336',
    fontSize: 18,
    fontWeight: '600',
  },
  info: {
    marginTop: 24,
    padding: 16,
    backgroundColor: '#E3F2FD',
    borderRadius: 12,
    alignItems: 'center',
  },
  infoText: {
    fontSize: 16,
    color: '#1976D2',
    fontWeight: '600',
    marginBottom: 4,
  },
  infoSubtext: {
    fontSize: 14,
    color: '#1976D2',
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
  reloadButton: {
    marginTop: 24,
    alignItems: 'center',
    padding: 12,
  },
  reloadButtonText: {
    color: '#007AFF',
    fontSize: 16,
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
});
