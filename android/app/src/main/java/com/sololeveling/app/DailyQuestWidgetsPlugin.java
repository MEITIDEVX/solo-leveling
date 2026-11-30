package com.sololeveling.app;

import android.content.ComponentName;
import android.content.Intent;
import android.content.SharedPreferences;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "DailyQuestWidgets")
public class DailyQuestWidgetsPlugin extends Plugin {
    @PluginMethod
    public void publish(PluginCall call) {
        String snapshot = call.getString("snapshot");
        if (snapshot == null) {
            call.reject("Missing daily quest snapshot");
            return;
        }

        SharedPreferences store = DailyQuestWidgetProvider.store(getContext());
        if (!snapshot.equals(store.getString(DailyQuestWidgetProvider.SNAPSHOT_KEY, null))) {
            if (!store.edit().putString(DailyQuestWidgetProvider.SNAPSHOT_KEY, snapshot).commit()) {
                call.reject("Could not save the daily quest snapshot");
                return;
            }
            Intent refresh = new Intent("com.sololeveling.app.action.DAILY_QUESTS_CHANGED");
            refresh.setComponent(new ComponentName(
                "com.sololeveling.widgets", "com.sololeveling.widgets.QuestWidgetsRefreshReceiver"
            ));
            getContext().sendBroadcast(refresh, DailyQuestWidgetProvider.PERMISSION);
        }
        call.resolve();
    }
}
