import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { Word } from '@/types';

interface TestQuestionProps {
  word: Word;
  onSubmit: (answer: string) => void;
  submitted?: boolean;
  correct?: boolean;
}

export function TestQuestion({ word, onSubmit, submitted, correct }: TestQuestionProps) {
  const [answer, setAnswer] = useState('');

  const handleSubmit = () => {
    if (answer.trim()) {
      onSubmit(answer.trim());
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.question}>{word.english}</Text>

      <TextInput
        style={[
          styles.input,
          submitted && (correct ? styles.inputCorrect : styles.inputIncorrect),
        ]}
        value={answer}
        onChangeText={setAnswer}
        placeholder="日本語訳を入力"
        placeholderTextColor="#999"
        editable={!submitted}
        autoCapitalize="none"
        autoCorrect={false}
      />

      {submitted && (
        <View style={styles.feedbackContainer}>
          {correct ? (
            <Text style={styles.feedbackCorrect}>正解!</Text>
          ) : (
            <>
              <Text style={styles.feedbackIncorrect}>不正解</Text>
              <Text style={styles.correctAnswer}>正解: {word.japanese}</Text>
            </>
          )}
        </View>
      )}

      {!submitted && (
        <TouchableOpacity
          style={[styles.button, !answer.trim() && styles.buttonDisabled]}
          onPress={handleSubmit}
          disabled={!answer.trim()}
        >
          <Text style={styles.buttonText}>回答</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    marginVertical: 8,
    marginHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  question: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
    textAlign: 'center',
  },
  input: {
    borderWidth: 2,
    borderColor: '#e0e0e0',
    borderRadius: 12,
    padding: 16,
    fontSize: 20,
    color: '#333',
    backgroundColor: '#f9f9f9',
  },
  inputCorrect: {
    borderColor: '#4CAF50',
    backgroundColor: '#E8F5E9',
  },
  inputIncorrect: {
    borderColor: '#F44336',
    backgroundColor: '#FFEBEE',
  },
  button: {
    backgroundColor: '#007AFF',
    borderRadius: 12,
    padding: 16,
    marginTop: 16,
    alignItems: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  feedbackContainer: {
    marginTop: 16,
    alignItems: 'center',
  },
  feedbackCorrect: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  feedbackIncorrect: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#F44336',
    marginBottom: 8,
  },
  correctAnswer: {
    fontSize: 18,
    color: '#666',
  },
});
