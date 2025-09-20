import { BlurView } from 'expo-blur';
import { router } from 'expo-router';
import { useState } from 'react';
import { View, Text, Pressable, ActivityIndicator } from 'react-native';
import { AppError, handleAuthError, handleNetworkError, handleUnknownError } from '../../utils/errorHandling';
import Animated, { FadeIn, FadeInUp, withSpring } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useForm, Controller } from 'react-hook-form';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';

import AnimatedInput from '../../components/animations/AnimatedInput';
import AnimatedButton from '../../components/animations/AnimatedButton';
import { slideFromRight, shakeAnimation, successCheckmark } from '../../components/animations/transitions';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const schema = yup.object().shape({
  email: yup.string().email('Please enter a valid email').required('Email is required'),
});

type FormData = yup.InferType<typeof schema>;

export default function ForgotPasswordScreen() {
  const [showSuccess, setShowSuccess] = useState(false);
  const { control, handleSubmit, formState: { errors, isValid } } = useForm<FormData>({
    resolver: yupResolver(schema),
    mode: 'onChange',
  });

  const [isLoading, setIsLoading] = useState(false);

  const handleResetPassword = async (data: FormData) => {
    try {
      setIsLoading(true);
      // Simulate API call
      await new Promise((resolve, reject) => {
        setTimeout(() => {
          if (Math.random() > 0.3) {
            resolve({ success: true });
          } else {
            reject(new AppError('network', 'Unable to send reset link. Please try again.'));
          }
        }, 1500);
      });

      setShowSuccess(true);
      setTimeout(() => {
        router.push('/auth/login');
      }, 2000);
    } catch (error) {
      if (error instanceof AppError) {
        if (error.type === 'network') {
          handleNetworkError(error, () => handleSubmit(handleResetPassword)());
        } else {
          handleAuthError(error);
        }
      } else if (error instanceof Error) {
        handleUnknownError(error, () => handleSubmit(handleResetPassword)());
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-yellow-950">
      <Animated.Image
        source={require('../../assets/images/3.jpg')}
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
          
          <View className="flex-1 justify-center gap-4 p-6">
            <Animated.Text
              className="text-center text-5xl font-bold text-white"
              entering={FadeIn.duration(500)}>
              Reset Password
            </Animated.Text>
            <Animated.Text
              className="mb-8 text-center text-lg text-white/60"
              entering={FadeInUp.springify().mass(1).damping(30).delay(300)}>
              Enter your email to receive password reset instructions
            </Animated.Text>

            {showSuccess ? (
              <Animated.View 
                className="items-center justify-center p-8 bg-white/10 rounded-2xl border border-white/10"
                entering={successCheckmark()}>
                <View className="w-16 h-16 items-center justify-center bg-green-500 rounded-full mb-4">
                  <Ionicons name="checkmark" size={32} color="white" />
                </View>
                <Text className="text-white text-lg text-center">Reset link sent! Check your email.</Text>
              </Animated.View>
            ) : (
              <Animated.View
                entering={FadeInUp.springify().mass(1).damping(30).delay(350)}
                className="rounded-2xl border border-white/10 bg-white/10 p-4">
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

                <AnimatedButton
                  onPress={handleSubmit(handleResetPassword)}
                  title={isLoading ? 'Sending...' : 'Send Reset Link'}
                  disabled={!isValid || isLoading}
                  style={{ width: '100%' }}
                >
                  {isLoading && (
                    <ActivityIndicator size="small" color="white" style={{ marginLeft: 8 }} />
                  )}
                </AnimatedButton>
              </Animated.View>
            )}

            <AnimatedPressable
              onPress={() => router.push('/auth/login')}
              className="mt-4 items-center self-center"
              entering={FadeInUp.springify().mass(1).damping(30).delay(600)}>
              <Text className="text-white text-center">
                Back to Sign In
              </Text>
            </AnimatedPressable>
          </View>
        </SafeAreaView>
      </BlurView>
    </View>
  );
}