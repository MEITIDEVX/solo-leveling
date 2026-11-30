package com.sololeveling.widgets

import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.net.Uri
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Locale
import org.json.JSONObject

internal object QuestWidgetData {
    const val changedAction = "com.sololeveling.app.action.DAILY_QUESTS_CHANGED"
    const val taskExtra = "taskId"
    private const val gamePackage = "com.sololeveling.app"
    private val snapshotUri = Uri.parse("content://com.sololeveling.app.dailyquests/snapshot")

    fun read(context: Context): JSONObject? {
        return try {
            context.contentResolver.query(snapshotUri, null, null, null, null)?.use { cursor ->
                if (!cursor.moveToFirst()) return@use null
                JSONObject(cursor.getString(0)).takeIf { it.optInt("version") == 1 }
            }
        } catch (error: SecurityException) {
            null
        } catch (error: IllegalArgumentException) {
            null
        } catch (error: org.json.JSONException) {
            null
        }
    }

    fun task(snapshot: JSONObject?, taskId: String?): JSONObject? {
        if (taskId == null) return null
        val tasks = snapshot?.optJSONArray("tasks") ?: return null
        for (index in 0 until tasks.length()) {
            val item = tasks.optJSONObject(index)
            if (item?.optString("id") == taskId) return item
        }
        return null
    }

    fun today(): String = SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Calendar.getInstance().time)

    fun streak(task: JSONObject, snapshot: JSONObject, today: String): Int? {
        val published = snapshot.optString("date")
        if (today < published) return null
        val streaks = task.optJSONObject("streaks")
        if (streaks?.has(today) == true) return streaks.optInt(today)

        // The only days that can extend a streak beyond the preview window are days off.
        val offDay = snapshot.optInt("weeklyOffDay", 5)
        val yesterday = Calendar.getInstance().apply { add(Calendar.DAY_OF_YEAR, -1) }
        return if (isOffDay(snapshot) || yesterday.get(Calendar.DAY_OF_WEEK) - 1 == offDay) 1 else 0
    }

    fun completedToday(task: JSONObject, today: String): Boolean {
        val dates = task.optJSONArray("completionDates") ?: return false
        return (0 until dates.length()).any { dates.optString(it) == today }
    }

    fun isOffDay(snapshot: JSONObject): Boolean {
        return Calendar.getInstance().get(Calendar.DAY_OF_WEEK) - 1 == snapshot.optInt("weeklyOffDay", 5)
    }

    private fun preferences(context: Context) =
        context.getSharedPreferences("quest_widgets", Context.MODE_PRIVATE)

    fun selection(context: Context, id: Int): String? =
        preferences(context).getString(id.toString(), null)

    fun save(context: Context, id: Int, taskId: String) {
        preferences(context).edit().putString(id.toString(), taskId).apply()
    }

    fun remove(context: Context, id: Int) {
        preferences(context).edit().remove(id.toString()).apply()
    }

    fun openGame(taskId: String? = null): Intent {
        val intent = Intent().setComponent(ComponentName(gamePackage, "$gamePackage.MainActivity"))
        if (taskId != null) {
            intent.action = Intent.ACTION_VIEW
            intent.data = Uri.Builder().scheme("sololeveling").authority("daily-quest")
                .appendQueryParameter("id", taskId).build()
        } else {
            intent.action = Intent.ACTION_MAIN
        }
        return intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    }
}
