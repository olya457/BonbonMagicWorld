import React, {useMemo, useRef, useEffect, useState} from 'react';
import {
  View,
  StyleSheet,
  ImageBackground,
  Image,
  TouchableOpacity,
  StatusBar,
  useWindowDimensions,
  Animated,
  Easing,
} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {RootStackParamList} from '../navigation/AppNavigator';

export type OnbProps = NativeStackScreenProps<RootStackParamList, 'Onboarding'>;

const BASE_W = 390;

const OnboardingScreen: React.FC<OnbProps> = ({navigation}) => {
  const [page, setPage] = useState<0 | 1 | 2>(0);

  const {width, height} = useWindowDimensions();
  const scale = useMemo(() => {
    const s = width / BASE_W;
    return Math.max(0.78, Math.min(s, 1.1));
  }, [width]);

  const topImageSize = useMemo(() => {
    const W = Math.round(360 * scale);
    const H = Math.round(580 * scale);
    const maxH = Math.round(height * 0.72);
    return { width: Math.min(W, Math.round(width * 0.92)), height: Math.min(H, maxH) };
  }, [scale, width, height]);

  const btnSize = useMemo(() => {
    const W = Math.round(280 * scale);
    const H = Math.round(103 * scale);
    return { width: W, height: H };
  }, [scale]);

  const topImages = [
    require('../assets/onb1.png'),
    require('../assets/onb2.png'),
    require('../assets/onb3.png'),
  ] as const;

  const buttonImages = [
    require('../assets/bt_onb1.png'),
    require('../assets/bt_onb1.png'),
    require('../assets/bt_onb3.png'),
  ] as const;

  const entry = useRef(new Animated.Value(0)).current;      

  const bgShift = useRef(new Animated.Value(0)).current;     
  const bob = useRef(new Animated.Value(0)).current;         
  const pulse = useRef(new Animated.Value(0)).current;     
  const btnPress = useRef(new Animated.Value(0)).current;    

  const runEntry = () => {
    entry.setValue(0);
    Animated.parallel([
      Animated.timing(entry, {
        toValue: 1,
        duration: 620,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(bgShift, {
        toValue: page, 
        duration: 620,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  };

  const startLoops = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(bob, { toValue: 1, duration: 1800, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(bob, { toValue: -1, duration: 1800, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 900, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 900, easing: Easing.in(Easing.quad), useNativeDriver: true }),
      ])
    ).start();
  };

  useEffect(() => { startLoops(); }, []);
  useEffect(() => { runEntry();  }, [page]);

  const next = () => {
    if (page < 2) setPage((p) => (p + 1) as 0 | 1 | 2);
    else navigation.replace('Home');
  };
  const contentStyle = {
    transform: [
      { translateY: entry.interpolate({ inputRange: [0, 1], outputRange: [40 * scale, 0] }) },
      { scale: entry.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1] }) },
    ],
    opacity: entry.interpolate({ inputRange: [0, 1], outputRange: [0, 1] }),
  };

  const bgParallax = {
    transform: [
      { translateY: bgShift.interpolate({
          inputRange: [0, 1, 2],
          outputRange: [0, -6 * scale, -12 * scale], 
        })
      },
      { scale: 1 } 
    ],
  };

  const topBob = {
    transform: [
      { translateY: bob.interpolate({ inputRange: [-1, 1], outputRange: [-6 * scale, 6 * scale] }) },
      { rotate: bob.interpolate({ inputRange: [-1, 1], outputRange: ['-0.6deg', '0.6deg'] }) },
    ],
  };

  const pulseStyle = {
    transform: [
      { scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.25] }) },
    ],
    opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.18, 0] }),
  };

  const btnScale = {
    transform: [
      { scale: btnPress.interpolate({ inputRange: [0, 1], outputRange: [1, 0.96] }) },
    ],
  };

  return (
    <ImageBackground
      source={require('../assets/background.png')}
      style={[styles.bg]}
      resizeMode="cover"
    >
      <Animated.View style={[StyleSheet.absoluteFillObject, bgParallax]} />
      <StatusBar barStyle="light-content" />
      <View style={styles.container}>
        <Animated.View style={[styles.contentWrap, contentStyle]}>
          <Animated.Image
            source={topImages[page]}
            style={[styles.topImage, topImageSize, topBob]}
            resizeMode="contain"
          />

          <View style={styles.btnWrap}>
            <Animated.View
              pointerEvents="none"
              style={[
                styles.glowCircle,
                {
                  width: Math.round(btnSize.width * 1.15),
                  height: Math.round(btnSize.height * 1.15),
                  borderRadius: Math.round(btnSize.height * 0.6),
                },
                pulseStyle,
              ]}
            />
            <TouchableOpacity
              activeOpacity={0.9}
              onPressIn={() => {
                Animated.timing(btnPress, { toValue: 1, duration: 90, useNativeDriver: true }).start();
              }}
              onPressOut={() => {
                Animated.timing(btnPress, { toValue: 0, duration: 120, useNativeDriver: true }).start(() => next());
              }}
            >
              <Animated.Image
                source={buttonImages[page]}
                style={[styles.btnImg, btnSize, btnScale]}
                resizeMode="contain"
              />
            </TouchableOpacity>
          </View>

          <View style={[styles.dots, { marginTop: Math.round(18 * scale) }]}>
            {[0, 1, 2].map((i) => (
              <View
                key={i}
                style={[
                  styles.dot,
                  {
                    width: Math.round(8 * scale),
                    height: Math.round(8 * scale),
                    borderRadius: Math.round(8 * scale),
                    opacity: page === i ? 1 : 0.35,
                  },
                ]}
              />
            ))}
          </View>
        </Animated.View>
      </View>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  bg: { flex: 1 },
  container: {
    flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16,
  },
  contentWrap: { alignItems: 'center', justifyContent: 'center' },
  topImage: {},
  btnWrap: { marginTop: 12, alignItems: 'center', justifyContent: 'center' },
  btnImg: {},
  glowCircle: {
    position: 'absolute',
    backgroundColor: '#F4D26A',
    borderRadius: 60,
    shadowColor: '#F4D26A',
    shadowOpacity: 0.7,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 0 },
  },
  dots: { flexDirection: 'row', gap: 8 },
  dot: { backgroundColor: '#FFFFFF' },
});

export default OnboardingScreen;
