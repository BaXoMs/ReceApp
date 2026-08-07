import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View, ViewStyle } from 'react-native';

const BG_COLOR = "#F0F3F8";
const PRIMARY_COLOR = "#FF6B6B";

interface Props {
  title: string;
  onPress: () => void;
  style?: ViewStyle;
  primary?: boolean;
}

export default function NeumorphicButton({ title, onPress, style, primary = false }: Props) {
  return (
    <View style={[styles.topShadow, style]}>
      <View style={styles.bottomShadow}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={onPress}
          style={[
            styles.button,
            primary && styles.primaryButton
          ]}
        >
          <Text style={[styles.text, primary && styles.primaryText]}>{title}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  topShadow: {
    shadowColor: '#FFFFFF',
    shadowOffset: { width: -6, height: -6 },
    shadowOpacity: 1,
    shadowRadius: 8,
    borderRadius: 15,
    backgroundColor: BG_COLOR,
    elevation: 2,
  },
  bottomShadow: {
    shadowColor: '#C4D0E0',
    shadowOffset: { width: 6, height: 6 },
    shadowOpacity: 0.8,
    shadowRadius: 8,
    borderRadius: 15,
    backgroundColor: BG_COLOR,
  },
  button: {
    backgroundColor: BG_COLOR,
    paddingVertical: 16,
    paddingHorizontal: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButton: {
    backgroundColor: PRIMARY_COLOR,
  },
  text: {
    color: '#4A5568',
    fontSize: 16,
    fontWeight: 'bold',
  },
  primaryText: {
    color: '#FFFFFF',
  }
});
