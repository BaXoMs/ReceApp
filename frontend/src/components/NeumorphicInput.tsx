import React, { useState } from 'react';
import { TextInput, StyleSheet, View, TextInputProps, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';

const BG_COLOR = "#F0F3F8";

export default function NeumorphicInput(props: TextInputProps) {
  const [isSecure, setIsSecure] = useState(props.secureTextEntry);

  return (
    <View style={styles.outer}>
      <TextInput
        {...props}
        secureTextEntry={isSecure}
        style={[styles.input, props.style, props.secureTextEntry && { paddingRight: 50 }]}
        placeholderTextColor="#A0AABF"
      />
      {props.secureTextEntry && (
        <TouchableOpacity 
          style={styles.eyeIcon} 
          onPress={() => setIsSecure(!isSecure)}
          activeOpacity={0.7}
        >
          <Feather name={isSecure ? "eye-off" : "eye"} size={20} color="#A0AABF" />
        </TouchableOpacity>
      )}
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
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    paddingHorizontal: 20,
    paddingVertical: 15,
    fontSize: 16,
    color: '#4A5568',
  },
  eyeIcon: {
    position: 'absolute',
    right: 15,
    padding: 5,
  }
});
