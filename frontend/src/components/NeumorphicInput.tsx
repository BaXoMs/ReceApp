import React from 'react';
import { TextInput, StyleSheet, View, TextInputProps } from 'react-native';

const BG_COLOR = "#F0F3F8";

export default function NeumorphicInput(props: TextInputProps) {
  return (
    <View style={styles.outer}>
      <TextInput
        {...props}
        style={[styles.input, props.style]}
        placeholderTextColor="#A0AABF"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    backgroundColor: BG_COLOR,
    borderRadius: 15,
    marginBottom: 20,
    // Faking inner shadow for inputs
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderBottomWidth: 1,
    borderRightWidth: 1,
    borderColor: '#D1D9E6',
    borderBottomColor: '#FFFFFF',
    borderRightColor: '#FFFFFF',
  },
  input: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    fontSize: 16,
    color: '#4A5568',
  }
});
