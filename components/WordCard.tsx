import { Word } from '@/types';
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface WordCardProps {
  word: Word;
  showJapanese?: boolean;
  onEnglishDisplay?: () => void;
  onJapaneseDisplay?: () => void;
}

export function WordCard({ word, showJapanese = true, onEnglishDisplay, onJapaneseDisplay }: WordCardProps) {
  const [showEnglish, setShowEnglish] = useState(false);
  const [showTranslation, setShowTranslation] = useState(false);

  useEffect(() => {
    console.log('=== WordCard ===');
    console.log('📝 Word:', word.english, '/', word.japanese);

    // リセット
    setShowEnglish(false);
    setShowTranslation(false);

    // 英語を即座に表示
    setShowEnglish(true);
    if (onEnglishDisplay) {
      onEnglishDisplay();
    }

    // 日本語を1秒後に表示
    const translationTimer = setTimeout(() => {
      if (showJapanese) {
        console.log('✅ Showing Japanese:', word.japanese);
        setShowTranslation(true);
        if (onJapaneseDisplay) {
          onJapaneseDisplay();
        }
      }
    }, 300);

    return () => {
      clearTimeout(translationTimer);
    };
  }, [word.id]);

  return (
    <View style={styles.container}>
      {/* 英語表示エリア（固定高さ） */}
      <View style={styles.englishArea}>
        {showEnglish && (
          <Text style={styles.english}>{word.english}</Text>
        )}
      </View>

      {/* 日本語表示エリア（固定高さ） */}
      <View style={styles.japaneseArea}>
        {showTranslation && showJapanese && (
          <Text style={styles.japanese}>{word.japanese}</Text>
        )}
      </View>

      <View style={styles.levelBadge}>
        <Text style={styles.levelText}>{word.level}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 32,
    margin: 16,
    alignItems: 'center',
    justifyContent: 'center',
    height: 300, // 固定高さ
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  englishArea: {
    height: 80, // 英語表示エリアの固定高さ
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  english: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#1a1a1a', // より濃い黒
    textAlign: 'center',
  },
  japaneseArea: {
    height: 100, // 日本語表示エリアの固定高さ
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    width: '100%',
  },
  japanese: {
    fontSize: 36,
    fontWeight: '600',
    color: '#424242', // より濃いグレー
    textAlign: 'center',
  },
  levelBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: '#007AFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  levelText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
});
