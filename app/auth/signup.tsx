import { BlurView } from 'expo-blur';
import { router } from 'expo-router';
import { useState } from 'react';
import { View, Text, Pressable, ActivityIndicator, useWindowDimensions, KeyboardAvoidingView, Platform } from 'react-native';
import { AppError, handleAuthError, handleValidationError, handleUnknownError } from '../../utils/errorHandling';
import Animated, { FadeIn, FadeInUp, withSpring, useSharedValue, useAnimatedStyle, withTiming, interpolateColor } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useForm, Controller } from 'react-hook-form';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';

import AnimatedInput from '../../components/animations/AnimatedInput';
import AnimatedButton from '../../components/animations/AnimatedButton';
import { slideFromRight, pulseAnimation, successCheckmark } from '../../components/animations/transitions';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const schema = yup.object().shape({
  name: yup.string().required('Full name is required'),
  email: yup.string().email('Please enter a valid email').required('Email is required'),
  password: yup
    .string()
    .min(8, 'Password must be at least 8 characters')
    .matches(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .matches(/[a-z]/, 'Password must contain at least one lowercase letter')
    .matches(/[0-9]/, 'Password must contain at least one number')
    .required('Password is required'),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref('password')], 'Passwords must match')
    .required('Please confirm your password'),
});

type FormData = yup.InferType<typeof schema>;

export default function SignupScreen() {
  const [step, setStep] = useState(1);
  const [showSuccess, setShowSuccess] = useState(false);
  const { width } = useWindowDimensions();
  const H_PADDING = 24; // matches p-6 on the container
  const SPACER = 16; // space between panels (avoid RN gap)
  const CARD_WIDTH = width - H_PADDING * 2;
  const CARD_MIN_HEIGHT = 260;
  // shared progress value (0 => step 1, 1 => step 2)
  const stepProgress = useSharedValue(0);
  const { control, handleSubmit, formState: { errors, isValid }, watch } = useForm<FormData>({
    resolver: yupResolver(schema),
    mode: 'onChange',
  });
  const nameValue = watch('name');
  const emailValue = watch('email');

  const [isLoading, setIsLoading] = useState(false);

  // slide track style for horizontal transition
  const trackX = useAnimatedStyle(() => ({
    transform: [
      {
        translateX: withTiming(-stepProgress.value * (CARD_WIDTH + SPACER), { duration: 450 }),
      },
    ],
  }));

  // progress dots animation
  const dot1Style = useAnimatedStyle(() => ({
    transform: [{ scale: withTiming(stepProgress.value < 0.5 ? 1.2 : 1, { duration: 250 }) }],
    backgroundColor: interpolateColor(stepProgress.value, [0, 1], ['rgba(255,255,255,1)', 'rgba(255,255,255,0.3)']),
  }));
  const dot2Style = useAnimatedStyle(() => ({
    transform: [{ scale: withTiming(stepProgress.value > 0.5 ? 1.2 : 1, { duration: 250 }) }],
    backgroundColor: interpolateColor(stepProgress.value, [0, 1], ['rgba(255,255,255,0.3)', 'rgba(255,255,255,1)']),
  }));

  const handleSignup = async (data: FormData) => {
    try {
      setIsLoading(true);
      // Simulate API call
      await new Promise((resolve, reject) => {
        setTimeout(() => {
          if (Math.random() > 0.3) {
            resolve({ success: true });
          } else {
            reject(new AppError('auth', 'Failed to create account. Please try again.'));
          }
        }, 1500);
      });

      setShowSuccess(true);
      setTimeout(() => {
        router.push('/');
      }, 1500);
    } catch (error) {
      if (error instanceof AppError) {
        handleAuthError(error);
      } else if (error instanceof Error) {
        handleUnknownError(error, () => handleSubmit(handleSignup)());
      }
    } finally {
      setIsLoading(false);
    }
  };

  const nextStep = () => {
    setStep((prev) => Math.min(prev + 1, 2));
    stepProgress.value = 1;
  };

  const prevStep = () => {
    setStep((prev) => Math.max(prev - 1, 1));
    stepProgress.value = 0;
  };

  return (
    <View className="flex-1 bg-yellow-950">
      <Animated.Image
        source={require('../../assets/images/2.jpg')}
        className="absolute left-0 top-0 h-full w-full"
        resizeMode="cover"
        entering={FadeIn.duration(1000)}
      />

      <View className="absolute left-0 top-0 h-full w-full bg-black/70" />

      <BlurView intensity={70} className="flex-1">
        <SafeAreaView edges={['top','bottom']} className="flex-1">
          {/* Header with back button */}
          <View className="flex-row items-center px-4 pt-2 pb-4">
            <Pressable 
              onPress={() => router.replace('/auth/login')}
              className="rounded-full bg-black/40 p-2"
            >
              <Ionicons name="arrow-back" size={24} color="white" />
            </Pressable>
          </View>
          
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} className="flex-1">
          <View className="flex-1 justify-center p-6">
            <Animated.Text
              className="text-center text-5xl font-bold text-white"
              entering={FadeIn.duration(500)}>
              Create Account
            </Animated.Text>
            <Animated.Text
              className="mb-8 text-center text-lg text-white/60"
              entering={FadeInUp.springify().mass(1).damping(30).delay(300)}>
              Join us to create beautiful invitations
            </Animated.Text>

            {/* Progress Indicator */}
            <View className="flex-row justify-center space-x-2 mb-4">
              <Animated.View className="h-2 w-2 rounded-full" style={dot1Style} />
              <Animated.View className="h-2 w-2 rounded-full" style={dot2Style} />
            </View>

            {showSuccess ? (
              <Animated.View 
                className="items-center justify-center p-8 bg-white/10 rounded-2xl border border-white/10"
                entering={successCheckmark()}>
                <View className="w-16 h-16 items-center justify-center bg-green-500 rounded-full mb-4">
                  <Ionicons name="checkmark" size={32} color="white" />
                </View>
                <Text className="text-white text-lg text-center">Account created successfully!</Text>
              </Animated.View>
            ) : (
              <View className="overflow-hidden" style={{ width: CARD_WIDTH, alignSelf: 'center' }}>
                <Animated.View style={[{ flexDirection: 'row' }, trackX]}>
                  {/* Step 1 Panel */}
                  <View style={{ width: CARD_WIDTH, marginRight: SPACER }}>
                    <Animated.View
                      entering={FadeInUp.springify().mass(1).damping(30).delay(350)}
                      className="rounded-2xl border border-white/10 bg-white/10 p-4"
                      style={{ minHeight: CARD_MIN_HEIGHT }}>
                      <Controller
                        control={control}
                        name="name"
                        render={({ field: { onChange, value } }) => (
                          <AnimatedInput
                            label="Full Name"
                            value={value}
                            onChangeText={onChange}
                            error={errors.name?.message}
                            placeholder="Enter your full name"
                          />
                        )}
                      />
                      <View style={{ height: 12 }} />
                      <Controller
                        control={control}
                        name="email"
                        render={({ field: { onChange, value } }) => (
                          <AnimatedInput
                            label="Email"
                            value={value}
                            onChangeText={onChange}
                            error={errors.email?.message}
                            placeholder="Enter your email"
                          />
                        )}
                      />
                      <View style={{ height: 16 }} />
                      <AnimatedButton
                        onPress={nextStep}
                        title="Next"
                        disabled={!nameValue || !emailValue || !!errors.name || !!errors.email}
                        style={{ width: '100%' }}
                      />
                    </Animated.View>
                  </View>

                  {/* Step 2 Panel */}
                  <View style={{ width: CARD_WIDTH }}>
                    <Animated.View
                      entering={FadeInUp.springify().mass(1).damping(30).delay(350)}
                      className="rounded-2xl border border-white/10 bg-white/10 p-4"
                      style={{ minHeight: CARD_MIN_HEIGHT }}>
                      <Controller
                        control={control}
                        name="password"
                        render={({ field: { onChange, value } }) => (
                          <AnimatedInput
                            label="Password"
                            value={value}
                            onChangeText={onChange}
                            error={errors.password?.message}
                            isPassword
                            placeholder="Create a password"
                          />
                        )}
                      />
                      <View style={{ height: 12 }} />
                      <Controller
                        control={control}
                        name="confirmPassword"
                        render={({ field: { onChange, value } }) => (
                          <AnimatedInput
                            label="Confirm Password"
                            value={value}
                            onChangeText={onChange}
                            error={errors.confirmPassword?.message}
                            isPassword
                            placeholder="Confirm your password"
                          />
                        )}
                      />
                      <View style={{ flexDirection: 'row' }}>
                        <AnimatedButton
                          onPress={prevStep}
                          title="Back"
                          style={{ flex: 1, marginRight: 12 }}
                        />
                        <AnimatedButton
                          onPress={handleSubmit(handleSignup)}
                          title={isLoading ? 'Creating Account...' : 'Create Account'}
                          disabled={!isValid || isLoading}
                          style={{ flex: 2 }}
                        >
                          {isLoading && (
                            <ActivityIndicator size="small" color="white" style={{ marginLeft: 8 }} />
                          )}
                        </AnimatedButton>
                      </View>
                    </Animated.View>
                  </View>
                </Animated.View>
              </View>
            )}

            <AnimatedPressable
              onPress={() => router.push('/auth/login')}
              className="mt-4 items-center self-center"
              entering={FadeInUp.springify().mass(1).damping(30).delay(900)}>
              <Text className="text-white text-center">
                Already have an account? Sign in
              </Text>
            </AnimatedPressable>

            {/* Social sign-in */}
            <Animated.View
              className="mt-6"
              entering={FadeInUp.springify().mass(1).damping(30).delay(950)}>
              <AnimatedPressable className="rounded-2xl border border-white/10 bg-white/10 p-3 flex-row items-center justify-center">
                <Ionicons name="logo-apple" size={20} color="white" />
                <Text className="text-white ml-2">Continue with Apple</Text>
              </AnimatedPressable>
              <View style={{ height: 12 }} />
              <AnimatedPressable className="rounded-2xl border border-white/10 bg-white/10 p-3 flex-row items-center justify-center">
                <Ionicons name="logo-google" size={20} color="white" />
                <Text className="text-white ml-2">Continue with Google</Text>
              </AnimatedPressable>
            </Animated.View>
          </View>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </BlurView>
    </View>
  );
}