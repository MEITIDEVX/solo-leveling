package com.sololeveling.widgets

import android.app.Activity
import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Intent
import android.net.Uri
import android.os.Build
import com.facebook.react.BaseReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.UiThreadUtil
import com.facebook.react.module.model.ReactModuleInfo
import com.facebook.react.module.model.ReactModuleInfoProvider
import java.util.UUID
import org.json.JSONArray
import org.json.JSONObject

class QuestWidgetsModule(private val context: ReactApplicationContext) : NativeQuestWidgetsSpec(context) {
    override fun getName(): String = NAME

    override fun getState(promise: Promise) {
        val snapshot = QuestWidgetData.read(context)
        val widgetId = configuringWidgetId(context.currentActivity)
        val today = QuestWidgetData.today()
        val data = JSONObject().put("available", snapshot != null)
            .put("configuring", widgetId != AppWidgetManager.INVALID_APPWIDGET_ID)
            .put("language", snapshot?.optString("language").orEmpty())
            .put("offDay", snapshot != null && QuestWidgetData.isOffDay(snapshot))
        val quests = JSONArray()
        val published = snapshot?.optJSONArray("tasks")
        if (snapshot != null && published != null) {
            for (index in 0 until published.length()) {
                val task = published.optJSONObject(index) ?: continue
                quests.put(JSONObject().put("id", task.optString("id")).put("title", task.optString("title"))
                    .put("streak", QuestWidgetData.streak(task, snapshot, today) ?: JSONObject.NULL)
                    .put("done", QuestWidgetData.completedToday(task, today)))
            }
        }
        promise.resolve(data.put("quests", quests).toString())
    }

    override fun selectQuest(taskId: String, promise: Promise) {
        if (QuestWidgetData.task(QuestWidgetData.read(context), taskId) == null) {
            promise.reject("NO_QUEST", "The daily quest is no longer available.")
            return
        }
        UiThreadUtil.runOnUiThread {
            val activity = context.currentActivity
            if (activity == null) {
                promise.reject("NO_ACTIVITY", "Open Solo Leveling Widgets to add the widget.")
                return@runOnUiThread
            }
            val widgetId = configuringWidgetId(activity)
            if (widgetId != AppWidgetManager.INVALID_APPWIDGET_ID) {
                setWidget(activity, widgetId, taskId)
                promise.resolve("configured")
                return@runOnUiThread
            }
            try {
                promise.resolve(if (requestPin(activity, taskId)) "requested" else "launcher")
            } catch (error: IllegalStateException) {
                promise.reject("PIN_ERROR", error)
            }
        }
    }

    override fun openGame(promise: Promise) {
        try {
            context.startActivity(QuestWidgetData.openGame())
            promise.resolve(null)
        } catch (error: android.content.ActivityNotFoundException) {
            promise.reject("NO_GAME", error)
        }
    }

    private fun setWidget(activity: Activity, widgetId: Int, taskId: String) {
        QuestWidgetData.save(context, widgetId, taskId)
        activity.sendBroadcast(Intent(activity, QuestWidgetsRefreshReceiver::class.java)
            .setAction(QuestWidgetData.changedAction))
        activity.setResult(Activity.RESULT_OK, Intent().putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, widgetId))
        activity.finish()
    }

    private fun requestPin(activity: Activity, taskId: String): Boolean {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return false
        val manager = AppWidgetManager.getInstance(activity)
        if (!manager.isRequestPinAppWidgetSupported) return false
        val callback = PendingIntent.getBroadcast(
            activity, 0,
            Intent(activity, QuestWidgetPinnedReceiver::class.java)
                .setData(Uri.parse("sololeveling-widget://pin/${UUID.randomUUID()}"))
                .putExtra(QuestWidgetData.taskExtra, taskId),
            PendingIntent.FLAG_ONE_SHOT or PendingIntent.FLAG_MUTABLE,
        )
        return manager.requestPinAppWidget(ComponentName(activity, QuestWidgetProvider::class.java), null, callback)
    }

    private fun configuringWidgetId(activity: Activity?): Int {
        if (activity !is WidgetConfigurationActivity) return AppWidgetManager.INVALID_APPWIDGET_ID
        return activity.intent.getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, AppWidgetManager.INVALID_APPWIDGET_ID)
    }

    companion object {
        const val NAME = "NativeQuestWidgets"
    }
}

class QuestWidgetsPackage : BaseReactPackage() {
    override fun getModule(name: String, reactContext: ReactApplicationContext): NativeModule? =
        if (name == QuestWidgetsModule.NAME) QuestWidgetsModule(reactContext) else null

    override fun getReactModuleInfoProvider() = ReactModuleInfoProvider {
        mapOf(QuestWidgetsModule.NAME to ReactModuleInfo(
            QuestWidgetsModule.NAME, QuestWidgetsModule::class.java.name, false, false, false, true,
        ))
    }
}
