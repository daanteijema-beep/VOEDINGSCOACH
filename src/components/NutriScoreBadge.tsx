import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const COLORS: Record<string, string> = {
  a: '#038141',
  b: '#85BB2F',
  c: '#FECB02',
  d: '#EE8100',
  e: '#E63312',
};

interface Props {
  grade?: 'a' | 'b' | 'c' | 'd' | 'e';
  size?: 'small' | 'large';
}

export function NutriScoreBadge({ grade, size = 'large' }: Props) {
  const grades = ['a', 'b', 'c', 'd', 'e'];
  const isSmall = size === 'small';

  if (!grade) {
    return (
      <View style={[styles.unknownContainer, isSmall && styles.unknownSmall]}>
        <Text style={[styles.unknownText, isSmall && styles.textSmall]}>NutriScore onbekend</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, isSmall && styles.containerSmall]}>
      {grades.map((g) => {
        const isActive = g === grade;
        const color = COLORS[g];
        return (
          <View
            key={g}
            style={[
              styles.box,
              isSmall && styles.boxSmall,
              { backgroundColor: color },
              isActive && styles.activeBox,
              isActive && isSmall && styles.activeBoxSmall,
            ]}
          >
            <Text style={[styles.letter, isSmall && styles.letterSmall, isActive && styles.activeLetter]}>
              {g.toUpperCase()}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 3,
  },
  containerSmall: {
    gap: 2,
  },
  box: {
    width: 32,
    height: 32,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
    opacity: 0.4,
  },
  boxSmall: {
    width: 22,
    height: 22,
    borderRadius: 3,
  },
  activeBox: {
    opacity: 1,
    width: 44,
    height: 44,
    borderRadius: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  activeBoxSmall: {
    width: 30,
    height: 30,
    borderRadius: 4,
  },
  letter: {
    color: 'white',
    fontWeight: '700',
    fontSize: 14,
  },
  letterSmall: {
    fontSize: 10,
  },
  activeLetter: {
    fontSize: 20,
  },
  unknownContainer: {
    backgroundColor: '#E0E0E0',
    padding: 8,
    borderRadius: 8,
  },
  unknownSmall: {
    padding: 4,
  },
  unknownText: {
    color: '#666',
    fontSize: 12,
  },
  textSmall: {
    fontSize: 10,
  },
});
