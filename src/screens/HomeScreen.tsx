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
import { POPUP_ITEMS, PopupItem } from '../data/popupItems';
import { addToCollectionOncePerDay } from '../data/collection';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

const BASE_W = 390;
const DAY_SECONDS = 24 * 3600;
const CONTROL_NUDGE_X = 30;

const QUOTES: string[] = [
  'Your life is like caramel: sweet and colorful!',
  'Today is your day - savor it like your favorite candy!',
  'The best moments melt like chocolate on your tongue.',
  'Every moment is a lollipop that should be sucked slowly.',
  'A smile is the sweetest bonus, take it every day!',
  'The sweetness of small moments makes the day special.',
  'Add a little marmalade to your thoughts - and it will become easier.',
  'Every morning is a new piece of cake.',
  'Today is your personal dessert!',
  'Life is short - eat the candy before it melts.',
  'Happiness is finding an extra lollipop in your pocket.',
  'When the day is bitter - add a little powdered sugar from dreams.',
  'May your mood today be like chewing gum – bright and long.',
  'Sweets are always around – you just have to notice.',
  'Your dreams are cakes, decorate them with love.',
  'Friendship is chocolate that never turns bitter.',
  'Today’s bonus is yourself, because you’re cool!',
  'Life is beautiful, like a jar of marmalade.',
  'Every victory is another candy in your collection.',
  'Your ideas are like lollipops, share them!',
  'A sweet word can make a day sweeter than a cake.',
  'Smile – and the world will become sweeter.',
  'Your day is worth the icing, not the crumbs.',
  'When you’re sad, imagine a rainbow of gummy bears.',
  'Add a little honey to your heart every day.',
  'Sweet moments gather into happiness, like sugar into caramel.',
  'Remember: even a small candy can give great joy.',
  'A day will be beautiful if you decorate it with icing of love.',
  'Don’t wait for a holiday, create it yourself - with marmalade and a smile.',
  'Life is tastier when you share it with others.',
  'Today is your turn to be sweetness for someone.',
  'Your dreams are an endless lollipop, savor them slowly.',
  'Let every step be light, like a marshmallow.',
  'Your heart is the sweetest dessert in this world.',
  'Sweetness will always find its way to you.',
];

const getTodayQuote = (): string => {
  const d = new Date();
  const key = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  return QUOTES[h % QUOTES.length];
};

const two = (n: number) => (n < 10 ? `0${n}` : `${n}`);
const secondsToHMS = (secs: number) => {
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  return `${two(h)}:${two(m)}:${two(s)}`;
};

const HomeScreen: React.FC<Props> = ({ navigation }) => {
  const { width } = useWindowDimensions();
  const scale = useMemo(() => Math.max(0.78, Math.min(width / BASE_W, 1.15)), [width]);

  const [openedAt, setOpenedAt] = useState<number | null>(null);
  const [remaining, setRemaining] = useState<number>(0);

  const [showOpenPanel, setShowOpenPanel] = useState(false);
  const [showCandyPopup, setShowCandyPopup] = useState(false);
  const [popupItem, setPopupItem] = useState<PopupItem | null>(null);
  const [dailyAlreadyClaimed, setDailyAlreadyClaimed] = useState(false);

  useEffect(() => {
    if (openedAt == null) return;
    const run = () => {
      const elapsed = Math.floor((Date.now() - openedAt) / 1000);
      const left = Math.max(0, DAY_SECONDS - elapsed);
      setRemaining(left);
      if (left === 0) setOpenedAt(null);
    };
    run();
    const id = setInterval(run, 1000);
    return () => clearInterval(id);
  }, [openedAt]);

  const overlayOpacity = useRef(new Animated.Value(0)).current;
  const panelY = useRef(new Animated.Value(40)).current;

  const animateIn = () => {
    overlayOpacity.setValue(0);
    panelY.setValue(40);
    Animated.parallel([
      Animated.timing(overlayOpacity, { toValue: 1, duration: 220, useNativeDriver: true }),
      Animated.timing(panelY, { toValue: 0, duration: 420, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();
  };

  const animateOut = (cb?: () => void) => {
    Animated.parallel([
      Animated.timing(overlayOpacity, { toValue: 0, duration: 200, useNativeDriver: true }),
      Animated.timing(panelY, { toValue: 40, duration: 200, useNativeDriver: true }),
    ]).start(({ finished }) => finished && cb && cb());
  };

  const onPressOpen = () => {
    if (openedAt == null) {
      setOpenedAt(Date.now());
      setShowOpenPanel(true);
      animateIn();
    }
  };

  const onShare = async () => {
    try {
      await Share.share({ message: `Daily Sweet 🍬\n\n${getTodayQuote()}` });
    } catch {}
  };

  const openCandyPopup = async () => {
    const idx = Math.floor(Math.random() * POPUP_ITEMS.length);
    const item = POPUP_ITEMS[idx];
    const res = await addToCollectionOncePerDay(item.key);
    if (res.added) {
      setDailyAlreadyClaimed(false);
      setPopupItem(item);
      setShowCandyPopup(true);
      animateIn();
    } else {
      setDailyAlreadyClaimed(true);
      setShowOpenPanel(true);
      animateIn();
    }
  };

  const topPad = Math.max(16, Math.round(24 * scale));
  const sidePad = Math.max(12, Math.round(16 * scale));
  const badgeW = Math.round(64 * scale);
  const badgeH = Math.round(64 * scale);

  const infoW = 235;
  const infoH = 67;
  const infoRadius = 22;
  const infoTextSize = 16;
  const moreW = 90;
  const moreH = 35;

  const panelW = Math.min(Math.round(330 * scale), Math.round(width * 0.9));
  const panelH = Math.round(260 * scale);
  const panelBottomInset = Math.round(20 * scale);

  const openBtnW = 110;
  const openBtnH = 40;

  const bigBtnW = 260;
  const bigBtnH = 95;
  const bigBtnGap = Math.round(14 * scale);

  const animHeader = useRef(new Animated.Value(0)).current;
  const animCenter = useRef(new Animated.Value(0)).current;
  const animBtns = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.timing(animHeader, {
        toValue: 1,
        duration: 420,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.stagger(90, [
        Animated.timing(animCenter, {
          toValue: 1,
          duration: 520,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(animBtns, {
          toValue: 1,
          duration: 520,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, [animHeader, animCenter, animBtns]);

  return (
    <ImageBackground source={require('../assets/background.png')} style={styles.bg} resizeMode="cover">
      <StatusBar barStyle="light-content" />

      <Animated.View
        style={[
          styles.topRow,
          {
            paddingTop: topPad,
            paddingHorizontal: sidePad,
            opacity: animHeader,
            transform: [
              { translateY: animHeader.interpolate({ inputRange: [0, 1], outputRange: [-24, 0] }) },
              { scale: animHeader.interpolate({ inputRange: [0, 1], outputRange: [0.98, 1] }) },
            ],
          },
        ]}
      >
        <Image source={require('../assets/logo_bonbon.png')} style={{ width: badgeW, height: badgeH }} resizeMode="contain" />
        <View style={styles.topActions}>
          <View style={[styles.infoBox, { width: infoW, height: infoH, borderRadius: infoRadius, paddingHorizontal: 14, paddingVertical: 10 }]}>
            <Text style={[styles.infoText, { fontSize: infoTextSize }]}>Information</Text>
            <TouchableOpacity activeOpacity={0.9} onPress={openCandyPopup} style={{ marginLeft: 10 }}>
              <Image source={require('../assets/btn_more.png')} style={{ width: moreW, height: moreH }} resizeMode="contain" />
            </TouchableOpacity>
          </View>
        </View>
      </Animated.View>

      <Animated.View
        style={[
          styles.centerWrap,
          {
            opacity: animCenter,
            transform: [
              { translateY: animCenter.interpolate({ inputRange: [0, 1], outputRange: [32, 0] }) },
              { scale: animCenter.interpolate({ inputRange: [0, 1], outputRange: [0.97, 1] }) },
            ],
          },
        ]}
        pointerEvents="box-none"
      >
        <Image source={require('../assets/panel_daily_sweet.png')} style={{ width: panelW, height: panelH }} resizeMode="contain" />
        <View style={[styles.panelInner, { width: panelW, height: panelH }]}>
          {openedAt == null ? (
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={onPressOpen}
              style={[styles.bottomCenter, { bottom: panelBottomInset, transform: [{ translateX: CONTROL_NUDGE_X }] }]}
            >
              <Image source={require('../assets/btn_open.png')} style={{ width: openBtnW, height: openBtnH }} resizeMode="contain" />
            </TouchableOpacity>
          ) : (
            <View style={[styles.bottomCenter, { bottom: panelBottomInset, transform: [{ translateX: CONTROL_NUDGE_X }] }]}>
              <View style={styles.countdownWrap}>
                <Text style={styles.countdownText}>{secondsToHMS(remaining)}</Text>
              </View>
            </View>
          )}
        </View>
      </Animated.View>

      <Animated.View
        style={[
          styles.bottomButtons,
          {
            paddingHorizontal: sidePad,
            paddingBottom: Math.max(18, Math.round(24 * scale)),
            opacity: animBtns,
            transform: [
              { translateY: animBtns.interpolate({ inputRange: [0, 1], outputRange: [40, 0] }) },
              { scale: animBtns.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1] }) },
            ],
          },
        ]}
      >
        <TouchableOpacity activeOpacity={0.9} onPress={() => navigation.navigate('Play')} style={{ marginBottom: bigBtnGap }}>
          <Image source={require('../assets/btn_play.png')} style={{ width: bigBtnW, height: bigBtnH }} resizeMode="contain" />
        </TouchableOpacity>

        <TouchableOpacity activeOpacity={0.9} onPress={() => navigation.navigate('Collection')} style={{ marginBottom: bigBtnGap }}>
          <Image source={require('../assets/btn_collection.png')} style={{ width: bigBtnW, height: bigBtnH }} resizeMode="contain" />
        </TouchableOpacity>

        <TouchableOpacity activeOpacity={0.9} onPress={() => navigation.navigate('Settings')}>
          <Image source={require('../assets/btn_settings.png')} style={{ width: bigBtnW, height: bigBtnH }} resizeMode="contain" />
        </TouchableOpacity>
      </Animated.View>

      {showCandyPopup && popupItem && (
        <TouchableWithoutFeedback onPress={() => animateOut(() => { setShowCandyPopup(false); setPopupItem(null); })}>
          <Animated.View style={[styles.overlay, { opacity: overlayOpacity }]}>
            <TouchableWithoutFeedback onPress={() => {}}>
              <Animated.View style={[styles.popupWrap, { transform: [{ translateY: panelY }, { translateY: -140 }] }]}>
                <Image source={require('../assets/pink_gg.png')} style={{ width: 340, height: 300 }} resizeMode="contain" />
                <View style={styles.popupContent} pointerEvents="none">
                  <Image source={popupItem.img} style={{ width: 68, height: 68, marginRight: 10 }} resizeMode="contain" />
                  <Text style={styles.popupText}>{popupItem.text}</Text>
                </View>
              </Animated.View>
            </TouchableWithoutFeedback>
          </Animated.View>
        </TouchableWithoutFeedback>
      )}

      {showOpenPanel && (
        <TouchableWithoutFeedback onPress={() => animateOut(() => setShowOpenPanel(false))}>
          <Animated.View style={[styles.overlay, { opacity: overlayOpacity }]}>
            <TouchableWithoutFeedback onPress={() => {}}>
              <Animated.View style={[styles.modalCard, { transform: [{ translateY: panelY }] }]}>
                <Image source={require('../assets/panel_daily_sweet_open.png')} style={{ width: 325, height: 535 }} resizeMode="contain" />
                <View style={styles.modalContent}>
                  <Text style={styles.modalText}>
                    {dailyAlreadyClaimed ? 'You already claimed today’s treat. Come back tomorrow! 🍬' : getTodayQuote()}
                  </Text>
                  <TouchableOpacity activeOpacity={0.9} onPress={onShare} style={{ marginTop: 8 }}>
                    <Image source={require('../assets/btn_share_big.png')} style={{ width: 200, height: 64 }} resizeMode="contain" />
                  </TouchableOpacity>
                  <TouchableOpacity activeOpacity={0.9} onPress={() => animateOut(() => setShowOpenPanel(false))} style={styles.closeButton}>
                    <Text style={styles.closeButtonText}>Close</Text>
                  </TouchableOpacity>
                </View>
              </Animated.View>
            </TouchableWithoutFeedback>
          </Animated.View>
        </TouchableWithoutFeedback>
      )}
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  bg: { flex: 1 },
  topRow: { width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  topActions: { flexDirection: 'row', alignItems: 'center' },
  infoBox: { backgroundColor: '#e6cacaff', flexDirection: 'row', alignItems: 'center' },
  infoText: { color: '#F954A7', fontWeight: '700' },
  centerWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  panelInner: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'flex-end' },
  bottomCenter: { position: 'absolute', alignSelf: 'center', alignItems: 'center', justifyContent: 'center' },
  countdownWrap: { backgroundColor: 'rgba(0,0,0,0.12)', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 6 },
  countdownText: { color: '#1E1E1E', fontWeight: '700', fontSize: 16 },
  bottomButtons: { width: '100%', alignItems: 'center' },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(15, 15, 25, 0.55)', alignItems: 'center', justifyContent: 'center' },
  popupWrap: { alignItems: 'center', justifyContent: 'center' },
  popupContent: { position: 'absolute', top: 158, left: 40, right: 30, flexDirection: 'row', alignItems: 'center' },
  popupText: { color: '#3A2A2A', fontSize: 14, fontWeight: '700', lineHeight: 18, flex: 1 },
  modalCard: { alignItems: 'center', justifyContent: 'center' },
  modalContent: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 22 },
  modalText: { color: '#2A2A2A', fontSize: 16, textAlign: 'center', lineHeight: 20, maxWidth: 280 },
  closeButton: { marginTop: 20, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10, backgroundColor: 'transparent' },
  closeButtonText: { color: '#F954A7', fontSize: 18, fontWeight: '700' },
});

export default HomeScreen;
