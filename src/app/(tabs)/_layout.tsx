import ChartColumnBig from 'lucide-react-native/icons/chart-column-big';
import CircleUserRound from 'lucide-react-native/icons/circle-user-round';
import House from 'lucide-react-native/icons/house';
import NotebookPen from 'lucide-react-native/icons/notebook-pen';
import ScanLine from 'lucide-react-native/icons/scan-line';
import { Tabs } from 'expo-router/js-tabs';

import { TabBar } from '@/components/navigation/TabBar';

const iconProps = (focused: boolean) => ({ strokeWidth: focused ? 2.4 : 2 });

export default function TabLayout() {
  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{ headerShown: false, animation: 'fade' }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarButtonTestID: 'tab-home',
          tabBarIcon: ({ color, size, focused }) => (
            <House color={color as string} size={size} {...iconProps(focused)} />
          ),
        }}
      />
      <Tabs.Screen
        name="diary"
        options={{
          title: 'Diary',
          tabBarButtonTestID: 'tab-diary',
          tabBarIcon: ({ color, size, focused }) => (
            <NotebookPen color={color as string} size={size} {...iconProps(focused)} />
          ),
        }}
      />
      <Tabs.Screen
        name="scan"
        options={{
          title: 'Scan',
          tabBarButtonTestID: 'tab-scan',
          tabBarAccessibilityLabel: 'Scan food',
          tabBarIcon: ({ color, size }) => (
            <ScanLine color={color as string} size={size} strokeWidth={2.4} />
          ),
        }}
      />
      <Tabs.Screen
        name="insights"
        options={{
          title: 'Insights',
          tabBarButtonTestID: 'tab-insights',
          tabBarIcon: ({ color, size, focused }) => (
            <ChartColumnBig color={color as string} size={size} {...iconProps(focused)} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarButtonTestID: 'tab-profile',
          tabBarIcon: ({ color, size, focused }) => (
            <CircleUserRound color={color as string} size={size} {...iconProps(focused)} />
          ),
        }}
      />
    </Tabs>
  );
}
