import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.sololeveling.app",
  appName: "Solo Leveling",
  webDir: "out",
  server: {
    hostname: "localhost",
    androidScheme: "https",
  },
};

export default config;
