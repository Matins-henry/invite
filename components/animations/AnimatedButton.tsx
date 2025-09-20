import React from 'react';
import { Pressable, Text, ViewStyle, TextStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withSpring,
  withSequence, 
  withTiming,
  interpolateColor,
  useSharedValue,
} from 'react-native-reanimated';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
const AnimatedView = Animated.createAnimatedComponent(Animated.View);

interface AnimatedButtonProps {
  onPress: () => void;
  title: string;
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  entering?: any;
  children?: React.ReactNode;
}

export default function AnimatedButton({
  onPress,
  title,
  disabled = false,
  style,
  textStyle,
  entering,
  children,
}: AnimatedButtonProps) {
  const pressed = useSharedValue(0);
  const enabled = useSharedValue(disabled ? 0 : 1);
  const scale = useSharedValue(1);
  // Removed shadow animations to avoid shadowOffset prop warnings

  const animatedStyle = useAnimatedStyle(() => {
    const backgroundColor = interpolateColor(
      enabled.value,
      [0, 1],
      ['rgba(255, 255, 255, 0.3)', 'rgba(255, 255, 255, 1)']
    );
    return {
      transform: [{ scale: scale.value }],
      backgroundColor,
    };
  });

  const handlePressIn = () => {
    pressed.value = 1;
    scale.value = withSpring(0.95, { mass: 0.3, damping: 8 });
    // no shadow updates
  };

  const handlePressOut = () => {
    pressed.value = 0;
    scale.value = withSpring(1, { mass: 0.3, damping: 8 });
    // no shadow updates
  };

  React.useEffect(() => {
    enabled.value = withSequence(
      withTiming(0, { duration: 150 }),
      withTiming(disabled ? 0 : 1, { duration: 150 })
    );
  }, [disabled]);

  return (
    <AnimatedView style={[animatedStyle, style]} entering={entering} className="self-center rounded-full">
      <AnimatedPressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled}
        className="items-center rounded-full px-10 py-4">
        <Text
          className={`text-lg ${disabled ? 'text-white/30' : 'text-black'}`}
          style={textStyle}>
          {title}
        </Text>
        {children}
      </AnimatedPressable>
    </AnimatedView>
  );
}