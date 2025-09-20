import React, { useState } from 'react';
import { TextInput, View, Text, Pressable } from 'react-native';
import Animated, { useAnimatedStyle, withSpring, withSequence, withTiming, FadeIn } from 'react-native-reanimated';

import { Ionicons } from '@expo/vector-icons';

const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface AnimatedInputProps { 
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  error?: string;
  isPassword?: boolean;
  placeholder?: string;
  entering?: any;
}

export default function AnimatedInput({
  label,
  value,
  onChangeText,
  error,
  isPassword,
  placeholder,
  entering,
}: AnimatedInputProps) {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const inputStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {
          // subtle focus scale
          scale: withSpring(isFocused ? 1.02 : 1, {
            damping: 8,
            mass: 0.6,
          }),
        },
        {
          // error shake on validation error
          translateX: error
            ? withSequence(
                withTiming(-6, { duration: 40 }),
                withTiming(6, { duration: 40 }),
                withTiming(-4, { duration: 35 }),
                withTiming(0, { duration: 35 })
              )
            : 0,
        },
      ],
    };
  });

  const togglePasswordVisibility = () => {
    setIsPasswordVisible(!isPasswordVisible);
  };

  const iconStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {
          scale: withSequence(
            withTiming(0.8, { duration: 50 }),
            withSpring(1, { damping: 4 })
          ),
        },
      ],
    };
  });

  return (
    <Animated.View
      entering={entering}
      className="mb-4">
      <Text className="mb-2 text-sm text-white/60">{label}</Text>
      <View className="relative">
        <AnimatedTextInput
          style={inputStyle}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={isPassword && !isPasswordVisible}
          placeholder={placeholder}
          placeholderTextColor="rgba(255, 255, 255, 0.3)"
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          className={`rounded-xl bg-white/10 px-4 py-3 text-white ${error ? 'border-2 border-red-500' : ''} ${isFocused ? 'border-2 border-white/30' : ''}`}
        />
        {isPassword && (
          <AnimatedPressable
            style={iconStyle}
            onPress={togglePasswordVisibility}
            className="absolute right-4 top-3">
            <Ionicons
              name={isPasswordVisible ? 'eye-off' : 'eye'}
              size={24}
              color="rgba(255, 255, 255, 0.6)"
            />
          </AnimatedPressable>
        )}
      </View>
      {error && (
        <Animated.Text
          entering={FadeIn.springify().damping(12)}
          className="mt-1 text-sm text-red-500">
          {error}
        </Animated.Text>
      )}
    </Animated.View>
  );
}