package com.sololeveling.widgets

import android.appwidget.AppWidgetManager
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.produceState
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.glance.GlanceId
import androidx.glance.GlanceModifier
import androidx.glance.action.clickable
import androidx.glance.appwidget.GlanceAppWidget
import androidx.glance.appwidget.GlanceAppWidgetManager
import androidx.glance.appwidget.GlanceAppWidgetReceiver
import androidx.glance.appwidget.action.actionStartActivity
import androidx.glance.appwidget.provideContent
import androidx.glance.appwidget.updateAll
import androidx.glance.background
import androidx.glance.layout.Alignment
import androidx.glance.layout.Column
import androidx.glance.layout.Spacer
import androidx.glance.layout.fillMaxSize
import androidx.glance.layout.height
import androidx.glance.layout.padding
import androidx.glance.text.FontWeight
import androidx.glance.text.Text
import androidx.glance.text.TextStyle
import androidx.glance.unit.ColorProvider
import java.text.NumberFormat
import java.util.Locale
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.update

private val widgetRevision = MutableStateFlow(0L)

private data class QuestDisplay(
    val title: String,
    val streak: String?,
    val status: String,
    val persian: Boolean,
    val intent: Intent,
    val done: Boolean,
)

class QuestWidget : GlanceAppWidget() {
    override suspend fun provideGlance(context: Context, id: GlanceId) {
        val widgetId = GlanceAppWidgetManager(context).getAppWidgetId(id)
        val initial = loadQuest(context, widgetId)
        provideContent {
            val revision by widgetRevision.collectAsState()
            val display by produceState(initial, revision) {
                value = loadQuest(context, widgetId)
            }
            QuestCard(display.title, display.streak, display.status, display.persian, display.intent, display.done)
        }
    }

    private suspend fun loadQuest(context: Context, widgetId: Int) = withContext(Dispatchers.IO) {
        val selection = QuestWidgetData.selection(context, widgetId)
        val snapshot = QuestWidgetData.read(context)
        val task = QuestWidgetData.task(snapshot, selection)
        val today = QuestWidgetData.today()
        val persian = (snapshot?.optString("language") ?: Locale.getDefault().language) == "fa"
        val title = task?.optString("title").orEmpty()
            .ifBlank { if (persian) "مأموریت روزانه" else "Daily quest" }
        val streak = if (task != null && snapshot != null) QuestWidgetData.streak(task, snapshot, today) else null
        val formatted = streak?.let { NumberFormat.getIntegerInstance(if (persian) Locale.forLanguageTag("fa") else Locale.ENGLISH).format(it) }
        val status = when {
            selection == null -> if (persian) "مأموریت را انتخاب کن" else "Choose a quest"
            snapshot == null -> if (persian) "اپ اصلی را باز کن" else "Open Solo Leveling"
            task == null -> if (persian) "مأموریت در دسترس نیست" else "Quest unavailable"
            streak == null -> if (persian) "وضعیت را تازه کن" else "Refresh quest status"
            QuestWidgetData.completedToday(task, today) -> if (persian) "امروز انجام شد" else "Done today"
            QuestWidgetData.isOffDay(snapshot) -> if (persian) "روز استراحت" else "Rest day"
            else -> if (persian) "امروز باقی مانده" else "Open today"
        }
        val gameIntent = QuestWidgetData.openGame(task?.optString("id"))
        val canOpenGame = gameIntent.resolveActivity(context.packageManager) != null
        val intent = if (!canOpenGame || selection == null || (snapshot != null && task == null)) {
            Intent(context, MainActivity::class.java)
        } else {
            gameIntent
        }
        QuestDisplay(title, formatted, status, persian, intent, task != null &&
            QuestWidgetData.completedToday(task, today))
    }

    override suspend fun onDelete(context: Context, glanceId: GlanceId) {
        QuestWidgetData.remove(context, GlanceAppWidgetManager(context).getAppWidgetId(glanceId))
    }
}

@Composable
private fun QuestCard(title: String, streak: String?, status: String, persian: Boolean, intent: Intent, done: Boolean) {
    Column(
        modifier = GlanceModifier.fillMaxSize().background(Color(0xFF0A1425)).padding(12.dp)
            .clickable(actionStartActivity(intent)),
        verticalAlignment = Alignment.Vertical.CenterVertically,
    ) {
        Text(title, maxLines = 2, style = TextStyle(color = ColorProvider(Color(0xFFE7F2FF)), fontWeight = FontWeight.Bold))
        if (streak != null) {
            Spacer(GlanceModifier.height(4.dp))
            Text(if (persian) "🔥 $streak روز" else "🔥 $streak days", maxLines = 1,
                style = TextStyle(color = ColorProvider(Color(0xFF75D4FF)), fontSize = 20.sp, fontWeight = FontWeight.Bold))
        }
        Spacer(GlanceModifier.height(4.dp))
        Text(status, maxLines = 2, style = TextStyle(color = ColorProvider(
            if (done) Color(0xFF7DE0BB) else Color(0xFFB8C8DE)
        ), fontSize = 12.sp))
    }
}

class QuestWidgetProvider : GlanceAppWidgetReceiver() {
    override val glanceAppWidget: GlanceAppWidget = QuestWidget()
}

class QuestWidgetsRefreshReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action != QuestWidgetData.changedAction) return
        widgetRevision.update { it + 1 }
        val pending = goAsync()
        CoroutineScope(Dispatchers.Default).launch {
            try {
                QuestWidget().updateAll(context)
            } finally {
                pending.finish()
            }
        }
    }
}

class QuestWidgetPinnedReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val widgetId = intent.getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, AppWidgetManager.INVALID_APPWIDGET_ID)
        val taskId = intent.getStringExtra(QuestWidgetData.taskExtra)
        if (widgetId == AppWidgetManager.INVALID_APPWIDGET_ID || taskId == null) return
        QuestWidgetData.save(context, widgetId, taskId)
        widgetRevision.update { it + 1 }
        val pending = goAsync()
        CoroutineScope(Dispatchers.Default).launch {
            try {
                QuestWidget().update(context, GlanceAppWidgetManager(context).getGlanceIdBy(widgetId))
            } finally {
                pending.finish()
            }
        }
    }
}
