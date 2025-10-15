import React, { useMemo, useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  Image,
  Switch,
  useWindowDimensions,
  StyleSheet as RNStyleSheet,
  TouchableOpacity,
  Animated,
  Easing,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useMusic } from '../context/MusicContext';

const A = {
  bg:    require('../assets/background.png'),
  logo:  require('../assets/logo_bonbon.png'),
  panel: require('../assets/panel_daily_sweet1.png'),
  mel:   require('../assets/ico_melody.png'),
  bell:  require('../assets/ico_bell.png'),
  vibro: require('../assets/ico_vibration.png'),
} as const;

const SettingsScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { width } = useWindowDimensions();
  const scale = useMemo(() => Math.max(0.9, Math.min(width / 590, 1.1)), [width]);

  const PANEL_EXTRA_H = 40;
  const panelW = Math.min(Math.round(560 * scale), Math.round(width * 0.92));
  const panelH = Math.round(520 * scale) + PANEL_EXTRA_H;

  const padTop   = Math.round(84 * scale);
  const padSide  = Math.round(44 * scale);
  const padBot   = Math.round(16 * scale);

  const iconSize = Math.round(34 * scale);
  const fontSz   = Math.round(20 * scale);
  const rowPadV  = Math.round(6 * scale);

  const { enabled: musicOn, setEnabled: setMusicOn } = useMusic();
  const [notifOn, setNotifOn] = useState(true);
  const [vibroOn, setVibroOn] = useState(true);

  const animPanel = useRef(new Animated.Value(0)).current;
  const animHome  = useRef(new Animated.Value(0)).current;
  const animHeader = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.timing(animHeader, {
        toValue: 1,
        duration: 380,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.stagger(120, [
        Animated.timing(animPanel, {
          toValue: 1,
          duration: 520,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(animHome, {
          toValue: 1,
          duration: 440,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, [animPanel, animHome, animHeader]);

  const homeW = Math.round(200 * scale);
  const homeH = Math.round(56  * scale);
  const homeRadius = Math.round(22 * scale);

  const homeOffsetFromBottom = Math.max(10, Math.round(22 * scale) + 220); 

  return (
    <ImageBackground source={A.bg} style={styles.bg} resizeMode="cover">
      <Animated.View
        style={[
          styles.header,
          {
            paddingTop: Math.round(22 * scale),
            paddingHorizontal: Math.round(18 * scale),
            opacity: animHeader,
            transform: [
              { translateY: animHeader.interpolate({ inputRange: [0, 1], outputRange: [-18, 0] }) },
              { scale: animHeader.interpolate({ inputRange: [0, 1], outputRange: [0.98, 1] }) },
            ],
          },
        ]}
      >
        <Image source={A.logo} style={{ width: 54, height: 54 }} resizeMode="contain" />
        <Text style={styles.title}>Settings</Text>
        <View style={{ width: 54, height: 54 }} />
      </Animated.View>

      <View style={styles.center}>
        <Animated.View
          style={{
            width: panelW,
            height: panelH,
            position: 'relative',
            opacity: animPanel.interpolate({ inputRange: [0, 1], outputRange: [0, 1] }),
            transform: [
              { translateY: animPanel.interpolate({ inputRange: [0, 1], outputRange: [40, 0] }) },
              { scale: animPanel.interpolate({ inputRange: [0, 1], outputRange: [0.97, 1] }) },
            ],
          }}
        >
          <Image source={A.panel} resizeMode="contain" style={RNStyleSheet.absoluteFillObject} />
          <View
            style={{
              flex: 1,
              paddingTop: padTop,
              paddingHorizontal: padSide,
              paddingBottom: padBot,
              justifyContent: 'flex-start',
            }}
          >
            <View style={[styles.row, { paddingVertical: rowPadV }]}>
              <View style={styles.rowLeft}>
                <Image source={A.mel} style={[styles.icon, { width: iconSize, height: iconSize }]} />
                <Text style={[styles.rowText, { fontSize: fontSz }]}>Music</Text>
              </View>
              <Switch
                value={musicOn}
                onValueChange={setMusicOn}
                trackColor={{ false: '#FFB5CF', true: '#8BE26A' }}
                thumbColor="#FFFFFF"
              />
            </View>

            <View style={styles.divider} />

            <View style={[styles.row, { paddingVertical: rowPadV }]}>
              <View style={styles.rowLeft}>
                <Image source={A.bell} style={[styles.icon, { width: iconSize, height: iconSize }]} />
                <Text style={[styles.rowText, { fontSize: fontSz }]}>Notification</Text>
              </View>
              <Switch
                value={notifOn}
                onValueChange={setNotifOn}
                trackColor={{ false: '#FFB5CF', true: '#8BE26A' }}
                thumbColor="#FFFFFF"
              />
            </View>

            <View style={styles.divider} />

            <View style={[styles.row, { paddingVertical: rowPadV }]}>
              <View style={styles.rowLeft}>
                <Image source={A.vibro} style={[styles.icon, { width: iconSize, height: iconSize }]} />
                <Text style={[styles.rowText, { fontSize: fontSz }]}>Vibration</Text>
              </View>
              <Switch
                value={vibroOn}
                onValueChange={setVibroOn}
                trackColor={{ false: '#FFB5CF', true: '#8BE26A' }}
                thumbColor="#FFFFFF"
              />
            </View>
          </View>
        </Animated.View>
      </View>

      <Animated.View
        style={[
          styles.homeAbs,
          {
            bottom: homeOffsetFromBottom,
            opacity: animHome,
            transform: [
              { translateY: animHome.interpolate({ inputRange: [0, 1], outputRange: [30, 0] }) },
              { scale: animHome.interpolate({ inputRange: [0, 1], outputRange: [0.95, 1] }) },
            ],
          },
        ]}
      >
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => navigation.navigate('Home')}
          style={{
            width: homeW,
            height: homeH,
            borderRadius: homeRadius,
            backgroundColor: '#59b72dff',
            alignItems: 'center',
            justifyContent: 'center',
            shadowColor: '#376822ff',
            shadowOpacity: 0.5,
            shadowRadius: 8,
            shadowOffset: { width: 0, height: 2 },
            elevation: 3,
          }}
        >
          <Text style={{ color: '#FFFFFF', fontWeight: '900', letterSpacing: 0.4, fontSize: Math.round(16 * scale) }}>
            Home
          </Text>
        </TouchableOpacity>
      </Animated.View>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  bg: { flex: 1 },
  header: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: { color: '#072A5A', fontSize: 28, fontWeight: '900', letterSpacing: 0.6 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowLeft: { flexDirection: 'row', alignItems: 'center' },
  icon: { marginRight: 12 },
  rowText: { color: '#F95454', fontWeight: '900' },
  divider: { height: 1, backgroundColor: 'rgba(0,0,0,0.08)', marginVertical: 4 },
  homeAbs: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
});

export default SettingsScreen;
