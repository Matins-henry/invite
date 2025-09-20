import { withTiming, withSpring, withSequence, withDelay, FadeIn } from 'react-native-reanimated';

export const slideFromRight = {
  entering: (targetValues: any) => {
    'worklet';
    const animations = {
      originX: withSpring(0, {
        damping: 20,
        mass: 0.8,
      }),
      opacity: withSpring(1, {
        damping: 20,
        mass: 0.8,
      }),
    };
    const initialValues = {
      originX: 50,
      opacity: 0,
    };
    return {
      initialValues,
      animations,
    };
  },
  exiting: (targetValues: any) => {
    'worklet';
    const animations = {
      originX: withSpring(-50, {
        damping: 20,
        mass: 0.8,
      }),
      opacity: withSpring(0, {
        damping: 20,
        mass: 0.8,
      }),
    };
    const initialValues = {
      originX: 0,
      opacity: 1,
    };
    return {
      initialValues,
      animations,
    };
  },
};

export const fadeInStagger = (delay = 0, duration = 500) => {
  // Return a valid ComplexAnimationBuilder for the `entering` prop
  return FadeIn.duration(duration).delay(delay);
};

export const shakeAnimation = () => {
  return withSequence(
    withTiming(-10, { duration: 50 }),
    withTiming(10, { duration: 50 }),
    withTiming(-10, { duration: 50 }),
    withTiming(10, { duration: 50 }),
    withTiming(0, { duration: 50 })
  );
};

export const pulseAnimation = () => {
  return withSequence(
    withTiming(1.1, { duration: 100 }),
    withTiming(1, { duration: 100 })
  );
};

export const scaleButtonPress = () => {
  return withSpring(0.95, {
    damping: 8,
    mass: 0.3,
  });
};

export const successCheckmark = () => {
  // Return a valid ComplexAnimationBuilder for the `entering` prop
  return FadeIn.springify().damping(12).mass(0.8);
};