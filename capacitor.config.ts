import type { CapacitorConfig } from '@capacitor/cli'
const config: CapacitorConfig = {
  appId: 'com.getupworkspace.pom', appName: 'Pom', webDir: 'dist',
  ios: { contentInset: 'never', backgroundColor: '#B9CDF5', scrollEnabled: false },
  plugins: { Keyboard: { resize: 'none' as never }, LocalNotifications: { presentationOptions: ['banner', 'sound'] } },
}
export default config
