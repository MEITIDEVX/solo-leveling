import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  AppState,
  FlatList,
  I18nManager,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import NativeQuestWidgets from './specs/NativeQuestWidgets';

interface Quest {
  id: string;
  title: string;
  streak: number | null;
  done: boolean;
}

interface WidgetState {
  available: boolean;
  configuring: boolean;
  language: string;
  offDay: boolean;
  quests: Quest[];
}

const labels = {
  en: {
    title: 'Daily quest widgets',
    describe: 'Add a home screen widget for any daily quest.',
    choose: 'Choose a daily quest for this widget.',
    open: 'Open Solo Leveling',
    unavailable: 'Open the main app once to load your daily quests.',
    startError: 'Could not open Solo Leveling.',
    refreshError: 'Could not load daily quests. Pull down to retry.',
    selectError: 'Could not add the widget. Refresh the list and retry.',
    empty: 'Your active daily quests will appear here.',
    added: 'Confirm the request on your home screen.',
    launcher: 'Open your home screen’s widget picker and choose Daily Quest.',
    add: 'Add widget',
    select: 'Select',
    done: 'Done today',
    openToday: 'Open today',
    rest: 'Rest day',
    days: 'days',
  },
  fa: {
    title: 'ویجت‌های مأموریت روزانه',
    describe: 'برای هر مأموریت روزانه یک ویجت به صفحهٔ اصلی اضافه کن.',
    choose: 'برای این ویجت یک مأموریت روزانه انتخاب کن.',
    open: 'بازکردن Solo Leveling',
    unavailable: 'اپ اصلی را یک بار باز کن تا مأموریت‌های روزانه اینجا نمایش داده شوند.',
    startError: 'بازکردن Solo Leveling ممکن نبود.',
    refreshError: 'بارگذاری مأموریت‌ها ممکن نبود. صفحه را برای تلاش دوباره پایین بکش.',
    selectError: 'افزودن ویجت ممکن نبود. فهرست را تازه کن و دوباره تلاش کن.',
    empty: 'مأموریت‌های روزانهٔ فعال اینجا نمایش داده می‌شوند.',
    added: 'درخواست افزودن را در صفحهٔ اصلی تأیید کن.',
    launcher: 'از فهرست ویجت‌های صفحهٔ اصلی، «مأموریت روزانه» را انتخاب کن.',
    add: 'افزودن ویجت',
    select: 'انتخاب',
    done: 'امروز انجام شد',
    openToday: 'امروز باقی مانده',
    rest: 'روز استراحت',
    days: 'روز',
  },
};

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" />
      <WidgetPicker />
    </SafeAreaProvider>
  );
}

function WidgetPicker() {
  const [state, setState] = useState<WidgetState>();
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string>();
  const [notice, setNotice] = useState<keyof typeof labels.en>();
  const rtl = state?.language ? state.language === 'fa' : I18nManager.isRTL;
  const copy = labels[rtl ? 'fa' : 'en'];
  const alignment = rtl ? styles.rtl : styles.ltr;

  const refresh = useCallback(async () => {
    setLoading(true);
    setNotice(undefined);
    try {
      setState(JSON.parse(await NativeQuestWidgets.getState()) as WidgetState);
    } catch {
      setNotice('refreshError');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    const listener = AppState.addEventListener('change', next => {
      if (next === 'active') refresh();
    });
    return () => listener.remove();
  }, [refresh]);

  async function selectQuest(taskId: string) {
    setBusy(taskId);
    setNotice(undefined);
    try {
      const result = await NativeQuestWidgets.selectQuest(taskId);
      if (result === 'requested') setNotice('added');
      if (result === 'launcher') setNotice('launcher');
    } catch {
      setNotice('selectError');
    } finally {
      setBusy(undefined);
    }
  }

  async function openGame() {
    try {
      await NativeQuestWidgets.openGame();
    } catch {
      setNotice('startError');
    }
  }

  return (
    <SafeAreaView style={styles.screen}>
      <FlatList
        contentContainerStyle={styles.content}
        data={state?.quests ?? []}
        keyExtractor={item => item.id}
        refreshing={loading}
        onRefresh={refresh}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text accessibilityRole="header" style={[styles.title, alignment]}>
              {copy.title}
            </Text>
            <Text style={[styles.description, alignment]}>
              {state?.configuring ? copy.choose : copy.describe}
            </Text>
            {notice && (
              <Text accessibilityLiveRegion="polite" style={[styles.notice, alignment]}>
                {copy[notice]}
              </Text>
            )}
          </View>
        }
        ListEmptyComponent={
          loading ? undefined : (
            <View style={styles.empty}>
              <Text style={[styles.description, alignment]}>
                {state?.available ? copy.empty : copy.unavailable}
              </Text>
              {!state?.available && (
                <Pressable accessibilityRole="button" onPress={openGame} style={styles.button}>
                  <Text style={styles.buttonText}>{copy.open}</Text>
                </Pressable>
              )}
            </View>
          )
        }
        renderItem={({ item }) => (
          <View style={[styles.card, rtl && styles.reversed]}>
            <View style={styles.quest}>
              <Text numberOfLines={2} style={[styles.questTitle, alignment]}>
                {item.title}
              </Text>
              <Text style={[styles.description, alignment]}>
                {item.streak !== null &&
                  `🔥 ${new Intl.NumberFormat(rtl ? 'fa' : 'en').format(item.streak)} ${copy.days} · `}
                {item.done ? copy.done : state?.offDay ? copy.rest : copy.openToday}
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${state?.configuring ? copy.select : copy.add} ${item.title}`}
              disabled={busy !== undefined}
              onPress={() => selectQuest(item.id)}
              style={styles.button}>
              {busy === item.id ? (
                <ActivityIndicator color="#071320" size="small" />
              ) : (
                <Text style={styles.buttonText}>{state?.configuring ? copy.select : copy.add}</Text>
              )}
            </Pressable>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#060D18' },
  content: { flexGrow: 1, padding: 20, gap: 12 },
  header: { gap: 8, marginBottom: 12 },
  title: { color: '#E7F2FF', fontSize: 28, fontWeight: '700' },
  description: { color: '#BACDE5', fontSize: 14, lineHeight: 21 },
  notice: { color: '#8FE2FF', fontSize: 14, lineHeight: 21 },
  rtl: { textAlign: 'right' },
  ltr: { textAlign: 'left' },
  reversed: { flexDirection: 'row-reverse' },
  empty: { alignItems: 'center', gap: 14, paddingVertical: 24 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#1F3452',
    backgroundColor: '#0A1425',
  },
  quest: { flex: 1, gap: 6 },
  questTitle: { color: '#E7F2FF', fontSize: 17, fontWeight: '700' },
  button: {
    minHeight: 44,
    minWidth: 80,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: '#75D4FF',
  },
  buttonText: { color: '#071320', fontSize: 14, fontWeight: '700' },
});
