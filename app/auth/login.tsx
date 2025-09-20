import { BlurView } from 'expo-blur';
import { router } from 'expo-router';
import { useState } from 'react';
import { View, Text, Pressable,  ActivityIndicator } from 'react-native';
import { AppError, handleAuthError, handleUnknownError } from '../../utils/errorHandling';
import Animated, { FadeIn, FadeInUp } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useForm, Controller } from 'react-hook-form';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';

import AnimatedInput from '../../components/animations/AnimatedInput';
import AnimatedButton from '../../components/animations/AnimatedButton';
import { slideFromRight } from '../../components/animations/transitions';
import { successCheckmark } from '../../components/animations/transitions';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const schema = yup.object().shape({
  email: yup.string().email('Please enter a valid email').required('Email is required'),
  password: yup.string().required('Password is required'),
});

type FormData = yup.InferType<typeof schema>;

export default function LoginScreen() {
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const { control, handleSubmit, formState: { errors, isValid } } = useForm<FormData>({
    resolver: yupResolver(schema),
    mode: 'onChange',
  });

  const handleLogin = async (data: FormData) => {
    try {
      setIsLoading(true);
      // Simulate API call
      const response = await new Promise((resolve, reject) => {
        setTimeout(() => {
          if (Math.random() > 0.5) {
            resolve({ success: true });
          } else {
            reject(new AppError('auth', 'Invalid email or password'));
          }
        }, 1000);
      });
      setShowSuccess(true);
      setTimeout(() => {
        router.push('/');
      }, 1200);
    } catch (error) {
      if (error instanceof AppError) {
        handleAuthError(error);
      } else if (error instanceof Error) {
        handleUnknownError(error, () => handleSubmit(handleLogin)());
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-yellow-950">
      <Animated.Image
        source={require('../../assets/images/1.jpg')}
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
              onPress={() => router.replace('/')}
              className="rounded-full bg-black/40 p-2"
            >
              <Ionicons name="arrow-back" size={24} color="white" />
            </Pressable>
          </View>
          
          <View className="flex-1 justify-center gap-4 p-6">
            <Animated.Text
              className="text-center text-5xl font-bold text-white"
              entering={FadeIn.duration(500)}>
              Sign In
            </Animated.Text>
            <Animated.Text
              className="mb-8 text-center text-lg text-white/60"
              entering={FadeInUp.springify().mass(1).damping(30).delay(300)}>
              Welcome back! Sign in to continue
            </Animated.Text>

            {showSuccess ? (
              <Animated.View
                className="items-center justify-center p-8 bg-white/10 rounded-2xl border border-white/10"
                entering={successCheckmark()}>
                <View className="w-16 h-16 items-center justify-center bg-green-500 rounded-full mb-4">
                  <Ionicons name="checkmark" size={32} color="white" />
                </View>
                <Text className="text-white text-lg text-center">Signed in successfully!</Text>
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
                      placeholder="Enter your password"
                    />
                  )}
                />

                <AnimatedButton
                  onPress={handleSubmit(handleLogin)}
                  title={isLoading ? 'Signing In...' : 'Sign In'}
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
              onPress={() => router.push('/auth/signup')}
              className="mt-4 items-center self-center"
              entering={FadeInUp.springify().mass(1).damping(30).delay(700)}>
              <Text className="text-white text-center">
                Don't have an account? Sign up
              </Text>
            </AnimatedPressable>
            
            <AnimatedPressable
              onPress={() => router.push('/auth/forgot-password')}
              className="mt-2 items-center self-center"
              entering={FadeInUp.springify().mass(1).damping(30).delay(800)}>
              <Text className="text-white/70 text-center">
                Forgot your password?
              </Text>
            </AnimatedPressable>

            {/* Social sign-in */}
            <Animated.View
              className="mt-6 gap-3"
              entering={FadeInUp.springify().mass(1).damping(30).delay(850)}>
              <AnimatedPressable className="rounded-2xl border border-white/10 bg-white/10 p-3 flex-row items-center justify-center">
                <Ionicons name="logo-apple" size={20} color="white" />
                <Text className="text-white ml-2">Continue with Apple</Text>
              </AnimatedPressable>
              <AnimatedPressable className="rounded-2xl border border-white/10 bg-white/10 p-3 flex-row items-center justify-center">
                <Ionicons name="logo-google" size={20} color="white" />
                <Text className="text-white ml-2">Continue with Google</Text>
              </AnimatedPressable>
            </Animated.View>

            <AnimatedPressable
              onPress={() => router.replace('/')}
              className="mt-6 items-center self-center"
              entering={FadeInUp.springify().mass(1).damping(30).delay(900)}>
              <Text className="text-white text-center">
                Continue as Guest
              </Text>
              <Text className="text-white/40 text-center text-xs mt-1">Limited features without an account</Text>
            </AnimatedPressable>
          </View>
        </SafeAreaView>
      </BlurView>
    </View>
  );
}