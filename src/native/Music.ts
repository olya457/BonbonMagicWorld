import TrackPlayer, {
  AppKilledPlaybackBehavior,
  Capability,
  RepeatMode,
  State,
} from 'react-native-track-player';
import { PermissionsAndroid, Platform } from 'react-native';

let initialized = false;
export async function askNotifPermissionIfNeeded() {
  if (Platform.OS === 'android' && Platform.Version >= 33) {
    try {
      await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
      );
    } catch {}
  }
}

async function initIfNeeded() {
  if (initialized) return;

  await askNotifPermissionIfNeeded();
  await TrackPlayer.setupPlayer({ waitForBuffer: true });
  await TrackPlayer.updateOptions({
    android: {
      appKilledPlaybackBehavior:
        AppKilledPlaybackBehavior.StopPlaybackAndRemoveNotification,
    },
    capabilities: [Capability.Play, Capability.Pause, Capability.Stop],
    compactCapabilities: [Capability.Play, Capability.Pause],
  });

  initialized = true;
}
async function ensureTrackQueued() {
  const queue = await TrackPlayer.getQueue();
  if (queue.length === 0) {
    await TrackPlayer.add([
      { id: 'bgm', url: require('../assets/bgm.mp3'), title: 'BGM' },
    ]);
    await TrackPlayer.setRepeatMode(RepeatMode.Queue); 
  }
}

export const Music = {
  async start() {
    await initIfNeeded();
    await ensureTrackQueued();

    const st = await TrackPlayer.getState();
    if (st !== State.Playing) {
      await TrackPlayer.play();
    }
  },
  async stop() {
    if (!initialized) return;
    await TrackPlayer.stop();
  },
  async setEnabled(on: boolean) {
    if (on) {
      await this.start();
    } else {
      await this.stop();
    }
  },
};

export default Music;
