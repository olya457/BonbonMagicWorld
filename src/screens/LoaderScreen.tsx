import React, {useEffect, useRef} from 'react';
import {
  View,
  StatusBar,
  StyleSheet,
  ImageBackground,
  Animated,
  Easing,
} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {RootStackParamList} from '../navigation/AppNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Loader'>;

const LoaderScreen: React.FC<Props> = ({navigation}) => {
  const rotate = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const spin = Animated.loop(
      Animated.timing(rotate, {
        toValue: 1,
        duration: 1600,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    spin.start();

    const t = setTimeout(() => navigation.replace('Onboarding'), 3000);

    return () => {
      clearTimeout(t);
      spin.stop();
      rotate.stopAnimation(); 
    };
  }, [navigation, rotate]);

  const spinStyle = {
    transform: [
      {
        rotate: rotate.interpolate({
          inputRange: [0, 1],
          outputRange: ['0deg', '360deg'],
        }),
      },
    ],
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <ImageBackground
        source={require('../assets/background.png')} 
        style={styles.bg}
        resizeMode="cover">
        <Animated.Image
          source={require('../assets/anime_lod.png')} 
          style={[styles.spinner, spinStyle]}
        />
      </ImageBackground>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  bg: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  spinner: { width: 150, height: 150 },
});

export default LoaderScreen;
