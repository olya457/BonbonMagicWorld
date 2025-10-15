import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  StyleSheet,
  ImageBackground,
  Image,
  TouchableOpacity,
  TouchableWithoutFeedback,
  StatusBar,
  Share,
  Text,
  useWindowDimensions,
  Animated,
  Easing,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Play'>;

const Assets = {
  background: require('../assets/background.png'),
  logo: require('../assets/logo_bonbon.png'),
  creamPanel: require('../assets/panel_daily_sweet1.png'),
  shareButton: require('../assets/pl_share.png'),
  arrowForward: require('../assets/forward.png'),
  resultPanel: require('../assets/panel_daily_sweet_open2.png'),
  nextRoundButton: require('../assets/bt_next_r.png'),

  base_banana: require('../assets/base_banana.png'),
  base_plum: require('../assets/base_plum.png'),
  base_grapes: require('../assets/base_grapes.png'),
  base_watermelon: require('../assets/base_watermelon.png'),
  base_blue_candy: require('../assets/base_blue_candy.png'),
  base_pink_candy: require('../assets/base_pink_candy.png'),
  base_heart_candy: require('../assets/base_heart_candy.png'),
  base_spiral_lollipop: require('../assets/base_spiral_lollipop.png'),

  assoc_crescent_moon: require('../assets/assoc_crescent_moon.png'),
  assoc_polished_stone: require('../assets/assoc_polished_stone.png'),
  assoc_crystal_beads: require('../assets/assoc_crystal_beads.png'),
  assoc_bouncy_ball: require('../assets/assoc_bouncy_ball.png'),
  assoc_lego_block: require('../assets/assoc_lego_block.png'),
  assoc_jelly_cube: require('../assets/assoc_jelly_cube.png'),
  assoc_wax_seal: require('../assets/assoc_wax_seal.png'),
  assoc_planet: require('../assets/assoc_planet.png'),
} as const;

type Pair = { baseKey: string; baseImg: any; assocLabel: string; assocImg: any };

const PAIRS: Pair[] = [
  { baseKey: 'BANANA', baseImg: Assets.base_banana, assocLabel: 'Crescent Moon', assocImg: Assets.assoc_crescent_moon },
  { baseKey: 'PLUM', baseImg: Assets.base_plum, assocLabel: 'Polished Stone', assocImg: Assets.assoc_polished_stone },
  { baseKey: 'GRAPES', baseImg: Assets.base_grapes, assocLabel: 'Crystal Beads', assocImg: Assets.assoc_crystal_beads },
  { baseKey: 'WATERMELON', baseImg: Assets.base_watermelon, assocLabel: 'Bouncy Ball', assocImg: Assets.assoc_bouncy_ball },
  { baseKey: 'BLUE CANDY', baseImg: Assets.base_blue_candy, assocLabel: 'Lego Block', assocImg: Assets.assoc_lego_block },
  { baseKey: 'PINK CANDY', baseImg: Assets.base_pink_candy, assocLabel: 'Jelly Cube', assocImg: Assets.assoc_jelly_cube },
  { baseKey: 'HEART CANDY', baseImg: Assets.base_heart_candy, assocLabel: 'Wax Seal', assocImg: Assets.assoc_wax_seal },
  { baseKey: 'SPIRAL LOLLIPOP', baseImg: Assets.base_spiral_lollipop, assocLabel: 'Planet', assocImg: Assets.assoc_planet },
];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

type Round = { pair: Pair; options: string[] };

function buildRound(used: number[]): Round {
  const allIdx = [...Array(PAIRS.length).keys()];
  const free = allIdx.filter(i => !used.includes(i));
  const pick = free[(Math.random() * free.length) | 0];
  const pair = PAIRS[pick];
  const wrongPool = PAIRS.filter(p => p.assocLabel !== pair.assocLabel).map(p => p.assocLabel);
  const wrong = shuffle(wrongPool).slice(0, 2);
  return { pair, options: shuffle([pair.assocLabel, ...wrong]) };
}

const PlayScreen: React.FC<Props> = ({ navigation }) => {
  const { width } = useWindowDimensions();
  const scale = useMemo(() => Math.max(0.8, Math.min(width / 390, 1.1)), [width]);

  const [roundIndex, setRoundIndex] = useState(0);
  const [usedIndices, setUsedIndices] = useState<number[]>([]);
  const [round, setRound] = useState<Round>(() => buildRound([]));
  const [mode, setMode] = useState<'idle' | 'correct' | 'wrong'>('idle');

  const [isPopupVisible, setPopupVisible] = useState(false);
  const overlayOpacity = useRef(new Animated.Value(0)).current;
  const popupY = useRef(new Animated.Value(40)).current;

  const contentOpacity = useRef(new Animated.Value(0)).current;

  const showPopup = () => {
    Animated.timing(contentOpacity, { toValue: 0, duration: 140, useNativeDriver: true }).start(() => {
      setPopupVisible(true);
      overlayOpacity.setValue(0);
      popupY.setValue(40);
      Animated.parallel([
        Animated.timing(overlayOpacity, { toValue: 1, duration: 220, useNativeDriver: true }),
        Animated.timing(popupY, { toValue: 0, duration: 360, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      ]).start();
    });
  };

  const hidePopup = (after?: () => void) => {
    Animated.parallel([
      Animated.timing(overlayOpacity, { toValue: 0, duration: 180, useNativeDriver: true }),
      Animated.timing(popupY, { toValue: 40, duration: 180, useNativeDriver: true }),
    ]).start(({ finished }) => {
      if (finished) {
        setPopupVisible(false);
        after?.();
      }
    });
  };

  const CONTENT_BASE_DOWN = 120;
  const CONTENT_SHIFT_RIGHT = 20;

  useEffect(() => {
    if (mode === 'idle') {
      contentOpacity.setValue(0);
      Animated.timing(contentOpacity, { toValue: 1, duration: 380, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
    }
  }, [mode, round.pair.baseKey, contentOpacity]);

  const TOTAL = PAIRS.length;

  const onPick = (label: string) => {
    setMode(label === round.pair.assocLabel ? 'correct' : 'wrong');
    showPopup();
  };

  const nextRound = () => {
    const idx = PAIRS.findIndex(p => p.baseKey === round.pair.baseKey);
    const newUsed = [...usedIndices, idx];
    const reset = newUsed.length >= PAIRS.length;
    const nextUsed = reset ? [] : newUsed;
    setUsedIndices(nextUsed);
    setRoundIndex(r => (reset ? 0 : r + 1));
    setRound(buildRound(nextUsed));
    setMode('idle');
  };

  const shareProgress = () => {
    Share.share({ message: `Play — round ${Math.min(roundIndex + 1, TOTAL)}/${TOTAL} #BonbonMagicWorld` });
  };

  const padH = Math.round(16 * scale);
  const creamW = Math.min(Math.round(330 * scale), Math.round(width * 0.9));
  const creamH = Math.round(250 * scale);
  const iconSize = Math.round(84 * scale);
  const arrowW = Math.round(40 * scale);
  const arrowH = Math.round(32 * scale);
  const optionW = Math.round(width * 0.86);

  return (
    <ImageBackground source={Assets.background} style={styles.bg} resizeMode="cover">
      <StatusBar barStyle="light-content" />

      <View style={[styles.top, { paddingHorizontal: padH, paddingTop: Math.round(18 * scale) }]}>
        <Image source={Assets.logo} style={{ width: 54, height: 54 }} resizeMode="contain" />
        <View style={styles.topRight}>
          <View style={styles.roundPill}>
            <Text style={styles.roundPillText}>
              <Text style={{ opacity: 0.9 }}>ROUND:</Text> {Math.min(roundIndex + 1, TOTAL)}/{TOTAL}
            </Text>
          </View>
          <TouchableOpacity onPress={shareProgress} activeOpacity={0.9}>
            <Image source={Assets.shareButton} style={{ width: 40, height: 40 }} resizeMode="contain" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.center} pointerEvents="box-none">
        <Image source={Assets.creamPanel} style={{ width: creamW, height: creamH }} resizeMode="contain" />
        <View style={[styles.panelInner, { width: creamW, height: creamH }]}>
          <Animated.View
            style={{
              ...StyleSheet.absoluteFillObject,
              alignItems: 'center',
              justifyContent: 'center',
              opacity: contentOpacity,
              transform: [{ translateY: CONTENT_BASE_DOWN }, { translateX: CONTENT_SHIFT_RIGHT }],
            }}
          >
            <View style={styles.rowCenter}>
              <Image source={round.pair.baseImg} style={{ width: iconSize, height: iconSize }} resizeMode="contain" />
              <Image source={Assets.arrowForward} style={{ width: arrowW, height: arrowH, marginHorizontal: 12 }} resizeMode="contain" />
              <View style={{ width: iconSize, height: iconSize }} />
            </View>
          </Animated.View>
        </View>
      </View>

      {mode === 'idle' && (
        <View style={[styles.options, { paddingHorizontal: padH, marginTop: + 10 }]}>
          {round.options.map(label => (
            <TouchableOpacity key={label} activeOpacity={0.9} onPress={() => onPick(label)} style={[styles.optionBtn, { width: optionW }]}>
              <Text style={styles.optionText}>{label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <View style={[styles.bottom, { paddingBottom: Math.round(20 * scale) }]}>
        <TouchableOpacity activeOpacity={0.9} onPress={() => navigation.navigate('Home')} style={styles.homeBtnBig}>
          <Text style={styles.homeText}>Home</Text>
        </TouchableOpacity>
      </View>

      <TouchableWithoutFeedback>
        <Animated.View style={[styles.overlay, { opacity: overlayOpacity }]} pointerEvents={isPopupVisible ? 'auto' : 'none'}>
          <Animated.View style={[styles.popWrap, { transform: [{ translateY: popupY }] }]}>
            <Image source={Assets.resultPanel} style={{ width: 325, height: 535 }} resizeMode="contain" />
            <View style={styles.popCenter} pointerEvents="box-none">
              <View style={styles.popRow}>
                <Image source={round.pair.baseImg} style={styles.popIcon} resizeMode="contain" />
                <Image source={Assets.arrowForward} style={styles.popArrow} resizeMode="contain" />
                {mode === 'correct' ? (
                  <Image source={round.pair.assocImg} style={styles.popIcon} resizeMode="contain" />
                ) : (
                  <View style={[styles.popIcon, { opacity: 0 }]} />
                )}
              </View>

              {mode === 'wrong' ? (
                <>
                  <Text style={[styles.popTitle, { color: '#F95454' }]}>Oops..</Text>
                  <Text style={styles.popSub}>Not the right association...</Text>
                  <TouchableOpacity onPress={() => hidePopup(() => setMode('idle'))} activeOpacity={0.9} style={styles.tryBtn}>
                    <Text style={styles.tryBtnText}>TRY AGAIN</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <>
                  <Text style={[styles.popTitle, { color: '#F95454' }]}>GREAT!</Text>
                  <Text style={styles.popSub}>IT’S {round.pair.baseKey}</Text>
                  <TouchableOpacity onPress={() => hidePopup(nextRound)} activeOpacity={0.9} style={{ marginTop: 10 }}>
                    <Image source={Assets.nextRoundButton} style={{ width: 250, height: 90 }} resizeMode="contain" />
                  </TouchableOpacity>
                </>
              )}
            </View>

            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => {
                hidePopup(() => {
                  nextRound();
                  navigation.navigate('Home');
                });
              }}
              style={[styles.homeBtnBig, { marginTop: 12 }]}
            >
              <Text style={styles.homeText}>Home</Text>
            </TouchableOpacity>
          </Animated.View>
        </Animated.View>
      </TouchableWithoutFeedback>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  bg: { flex: 1 },
  top: { width: '100%', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  topRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  roundPill: { backgroundColor: '#7D2BFF22', borderRadius: 14, paddingHorizontal: 12, paddingVertical: 6 },
  roundPillText: { color: '#fff', fontWeight: '800', letterSpacing: 0.5 },

  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  panelInner: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },

  rowCenter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },

  options: { width: '100%', alignItems: 'center', gap: 12, marginTop: -60, marginBottom: 10 },
  optionBtn: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    borderWidth: 2,
    borderColor: '#FFB4CF',
  },
  optionText: { color: '#E74E93', fontWeight: '800', fontSize: 18, letterSpacing: 0.4 },

  bottom: { width: '100%', alignItems: 'center' },
  homeBtnBig: {
    backgroundColor: '#59b72dff',
    paddingHorizontal: 40,
    paddingVertical: 18,
    borderRadius: 24,
    shadowColor: '#68C142',
    shadowOpacity: 0.5,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  homeText: { color: '#fff', fontWeight: '900', letterSpacing: 0.4 },

  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15, 15, 25, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  popWrap: { alignItems: 'center', justifyContent: 'center' },

  popCenter: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  popRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  popIcon: { width: 92, height: 92 },
  popArrow: { width: 44, height: 36, marginHorizontal: 12 },
  popTitle: { fontSize: 24, fontWeight: '900' },
  popSub: { color: '#2A2A2A', fontWeight: '700', fontSize: 13, letterSpacing: 0.3, marginTop: 4, textAlign: 'center' },
  tryBtn: { marginTop: 12, backgroundColor: '#121212', paddingHorizontal: 26, paddingVertical: 14, borderRadius: 22, alignSelf: 'center' },
  tryBtnText: { color: '#FF7AAE', fontWeight: '900', letterSpacing: 1 },
});

export default PlayScreen;
