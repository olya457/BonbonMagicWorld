import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  Image,
  TouchableOpacity,
  StatusBar,
  Share,
  useWindowDimensions,
  Animated,
  Easing,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import * as Collection from '../data/collection';
import { useFocusEffect } from '@react-navigation/native';

type Props = NativeStackScreenProps<RootStackParamList, 'Collection'>;

const A = {
  bg: require('../assets/background.png'),
  logo: require('../assets/logo_bonbon.png'),
  creamIntro: require('../assets/panel_daily_sweet2.png'),
  btnOkGo: require('../assets/btn_ok_go.png'),
  bookFrame: require('../assets/book_frame.png'),
  item_lollipop: require('../assets/item_lollipop.png'),
  item_grapes: require('../assets/item_grapes.png'),
  item_banana: require('../assets/item_banana.png'),
  item_heart: require('../assets/item_heart.png'),
  item_crown: require('../assets/item_crown.png'),
  item_bonbon: require('../assets/item_bonbon.png'),
  item_lollipop_gray: require('../assets/item_lollipop_gray.png'),
  item_heart_gray: require('../assets/item_heart_gray.png'),
  item_grapes_gray: require('../assets/item_grapes_gray.png'),
  item_crown_gray: require('../assets/item_crown_gray.png'),
  item_bonbon_gray: require('../assets/item_bonbon_gray.png'),
  item_banana_gray: require('../assets/item_banana_gray.png'),
  pillShare: require('../assets/pl_share.png'),
} as const;

const ICON_COLOR: Record<string, any> = {
  Lollipop: A.item_lollipop,
  Grapes: A.item_grapes,
  Banana: A.item_banana,
  Heart: A.item_heart,
  Crown: A.item_crown,
  Bonbon: A.item_bonbon,
};

const ICON_GRAY: Record<string, any> = {
  Lollipop: A.item_lollipop_gray,
  Grapes: A.item_grapes_gray,
  Banana: A.item_banana_gray,
  Heart: A.item_heart_gray,
  Crown: A.item_crown_gray,
  Bonbon: A.item_bonbon_gray,
};

const ALL_ITEMS: string[] = ['Lollipop', 'Grapes', 'Banana', 'Heart', 'Crown', 'Bonbon'];

function formatDDMMYYYY(dateISO?: string) {
  if (!dateISO) return '—';
  const d = new Date(dateISO);
  if (isNaN(d.getTime())) return '—';
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yy = d.getFullYear();
  return `${dd}.${mm}.${yy}`;
}

async function loadCollectionSafe(): Promise<Array<{ key: string; dateISO: string }>> {
  const api: any = Collection;
  if (typeof api.getCollection === 'function') return await api.getCollection();
  if (typeof api.loadCollection === 'function') return await api.loadCollection();
  if (typeof api.readCollection === 'function') return await api.readCollection();
  if (typeof api.getAll === 'function') return await api.getAll();
  try {
    const { default: AsyncStorage } = await import('@react-native-async-storage/async-storage');
    const raw = await AsyncStorage.getItem('bbmw.collection.v1');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

const INTRO_EXTRA_SIZE = 74;
const INTRO_GAP_REDUCE = 60;
const PAGE_SHIFT_X = 40;
const PAGE_SHIFT_Y = 20;

const CollectionScreen: React.FC<Props> = ({ navigation }) => {
  const { width } = useWindowDimensions();
  const scale = useMemo(() => Math.max(0.85, Math.min(width / 390, 1.08)), [width]);

  const [stage, setStage] = useState<'intro' | 'book'>('intro');
  const [ownedMap, setOwnedMap] = useState<Record<string, string>>({});
  const [spreadIndex, setSpreadIndex] = useState(0);

  const reload = useCallback(async () => {
    const list = await loadCollectionSafe();
    const map: Record<string, string> = {};
    for (const it of list) map[it.key] = it.dateISO;
    setOwnedMap(map);
  }, []);
  useFocusEffect(useCallback(() => { reload(); }, [reload]));

  const spreads: string[][] = useMemo(() => {
    const chunks: string[][] = [];
    for (let i = 0; i < ALL_ITEMS.length; i += 2) chunks.push([ALL_ITEMS[i], ALL_ITEMS[i + 1]].filter(Boolean));
    return chunks;
  }, []);

  useEffect(() => {
    const keys = Object.keys(ownedMap);
    if (keys.length === 0) return;
    const lastKey = keys.sort((a, b) => (ownedMap[b] || '').localeCompare(ownedMap[a] || ''))[0];
    const idx = ALL_ITEMS.findIndex(k => k === lastKey);
    if (idx >= 0) setSpreadIndex(Math.floor(idx / 2));
  }, [ownedMap]);

  const cur = spreads[spreadIndex] ?? [];
  const goNextSpread = () => setSpreadIndex(i => (i + 1) % spreads.length);

  const sidePad = Math.round(18 * scale);
  const creamW = Math.min(Math.round((320 + INTRO_EXTRA_SIZE) * scale), Math.round(width * 0.9));
  const creamH = Math.round((210 + INTRO_EXTRA_SIZE) * scale);
  const okW = Math.round(170 * scale);
  const okH = Math.round(56 * scale);
  const introGap = Math.max(0, Math.round(22 * scale) - INTRO_GAP_REDUCE);

  const bookW = Math.min(Math.round(320 * scale), Math.round(width * 0.86));
  const bookH = Math.round(170 * scale);
  const iconSize = Math.round(68 * scale);
  const shareSz = Math.round(44 * scale);

  const onShare = async () => {
    try {
      await Share.share({ message: 'A sweet discovery added to my collection today! 🍬' });
    } catch {}
  };

  const Page: React.FC<{ itemKey?: string }> = ({ itemKey }) => {
    const date = itemKey ? ownedMap[itemKey] : undefined;
    const colored = Boolean(date);
    const src = itemKey ? (colored ? (ICON_COLOR[itemKey] || ICON_GRAY[itemKey]) : (ICON_GRAY[itemKey] || ICON_COLOR[itemKey])) : ICON_GRAY['Bonbon'];
    return (
      <TouchableOpacity activeOpacity={0.9} onPress={goNextSpread} style={styles.page}>
        <View style={{ alignItems: 'center', transform: [{ translateX: PAGE_SHIFT_X }, { translateY: PAGE_SHIFT_Y }] }}>
          <Image source={src} style={{ width: iconSize, height: iconSize }} resizeMode="contain" />
          <Text style={colored ? styles.pageDate : styles.pageClosed}>{colored ? formatDDMMYYYY(date) : 'Closed'}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  const lastOpenedKey = Object.keys(ownedMap).sort((a, b) => (ownedMap[b] || '').localeCompare(ownedMap[a] || ''))[0];
  const lastIcon = lastOpenedKey ? (ICON_COLOR[lastOpenedKey] || ICON_GRAY[lastOpenedKey]) : ICON_GRAY['Bonbon'];

  const animHeader = useRef(new Animated.Value(0)).current;
  const animMain = useRef(new Animated.Value(0)).current;
  const animBottom = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.timing(animHeader, { toValue: 1, duration: 420, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.stagger(120, [
        Animated.timing(animMain, { toValue: 1, duration: 520, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.timing(animBottom, { toValue: 1, duration: 520, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      ]),
    ]).start();
  }, [animHeader, animMain, animBottom]);

  return (
    <ImageBackground source={A.bg} style={styles.bg} resizeMode="cover">
      <StatusBar barStyle="light-content" />

      <Animated.View
        style={[
          styles.header,
          {
            paddingHorizontal: sidePad,
            paddingTop: Math.round(22 * scale),
            opacity: animHeader,
            transform: [
              { translateY: animHeader.interpolate({ inputRange: [0, 1], outputRange: [-20, 0] }) },
              { scale: animHeader.interpolate({ inputRange: [0, 1], outputRange: [0.98, 1] }) },
            ],
          },
        ]}
      >
        <Image source={A.logo} style={{ width: 54, height: 54 }} resizeMode="contain" />
        <Text style={styles.headerTitle}>Collection</Text>
        <View style={{ width: 54, height: 54 }} />
      </Animated.View>

      {stage === 'intro' ? (
        <Animated.View
          style={[
            styles.center,
            {
              opacity: animMain,
              transform: [
                { translateY: animMain.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) },
                { scale: animMain.interpolate({ inputRange: [0, 1], outputRange: [0.97, 1] }) },
              ],
            },
          ]}
          pointerEvents="box-none"
        >
          <Image source={A.creamIntro} style={{ width: creamW, height: creamH }} resizeMode="contain" />
          <TouchableOpacity onPress={() => setStage('book')} activeOpacity={0.9} style={{ marginTop: introGap }}>
            <Image source={A.btnOkGo} style={{ width: okW, height: okH }} resizeMode="contain" />
          </TouchableOpacity>
        </Animated.View>
      ) : (
        <Animated.View
          style={[
            styles.bookWrap,
            {
              marginTop: 20,
              opacity: animMain,
              transform: [
                { translateY: animMain.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) },
                { scale: animMain.interpolate({ inputRange: [0, 1], outputRange: [0.97, 1] }) },
              ],
            },
          ]}
          pointerEvents="box-none"
        >
          <Image source={A.bookFrame} style={{ width: bookW, height: bookH }} resizeMode="contain" />
          <View style={[styles.bookInner, { width: bookW, height: bookH }]}>
            <Page itemKey={cur[0]} />
            <Page itemKey={cur[1]} />
          </View>

          <Animated.View
            style={{
              width: '100%',
              alignItems: 'center',
              marginTop: 20,
              opacity: animBottom,
              transform: [{ translateY: animBottom.interpolate({ inputRange: [0, 1], outputRange: [28, 0] }) }],
            }}
          >
            <View style={[styles.achievements, { width: Math.min(Math.round(340 * scale), Math.round(width * 0.9)) }]}>
              <Text style={styles.achTitle}>Recent achievements:</Text>
              <View style={styles.achSoftBg} />
              <View style={styles.achCard}>
                <Image source={lastIcon} style={{ width: 38, height: 38, marginRight: 10 }} resizeMode="contain" />
                <View style={{ flex: 1 }}>
                  <Text style={styles.achTextTitle}>{lastOpenedKey ?? '—'}</Text>
                  <Text style={styles.achText}>
                    {lastOpenedKey ? 'A sweet discovery added to your collection today.' : 'No achievements yet. Open one from the Home screen.'}
                  </Text>
                </View>
                <TouchableOpacity onPress={onShare} activeOpacity={0.9}>
                  <Image source={A.pillShare} style={{ width: shareSz, height: shareSz }} resizeMode="contain" />
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity onPress={() => navigation.navigate('Home')} activeOpacity={0.9} style={[styles.homeBtn, { marginTop: 20 }]}>
              <Text style={styles.homeText}>Home</Text>
            </TouchableOpacity>
          </Animated.View>
        </Animated.View>
      )}
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  bg: { flex: 1 },
  header: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexDirection: 'row',
  },
  headerTitle: {
    color: '#072A5A',
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  bookWrap: { flex: 1, alignItems: 'center', paddingTop: 16 },
  bookInner: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    flexDirection: 'row',
    paddingHorizontal: 26,
  },
  page: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  pageDate: { color: '#FF4E87', fontWeight: '800', fontSize: 11, marginTop: 6 },
  pageClosed: { color: '#7A7A86', fontWeight: '800', fontSize: 12, marginTop: 6 },
  achievements: { borderRadius: 18, paddingTop: 10, overflow: 'hidden' },
  achTitle: { color: '#073A7A', fontWeight: '900', fontSize: 16, marginLeft: 14, marginBottom: 8 },
  achSoftBg: {
    position: 'absolute',
    left: 10, right: 10, bottom: 10, top: 34,
    borderRadius: 20,
    backgroundColor: '#ffffff',
    opacity: 0.65,
  },
  achCard: {
    marginHorizontal: 14,
    marginBottom: 14,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  achTextTitle: { color: '#333', fontWeight: '900', fontSize: 13, marginBottom: 2 },
  achText: { color: '#4A4A4A', fontSize: 12, lineHeight: 15 },
  homeBtn: {
    backgroundColor: '#59b72dff',
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 22,
    shadowColor: '#68C142',
    shadowOpacity: 0.5,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  homeText: { color: '#FFFFFF', fontWeight: '900', letterSpacing: 0.4 },
});

export default CollectionScreen;
