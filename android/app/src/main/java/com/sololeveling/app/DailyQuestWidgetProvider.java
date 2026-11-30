package com.sololeveling.app;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.content.SharedPreferences;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;

public class DailyQuestWidgetProvider extends ContentProvider {
    private static final Uri QUESTS = Uri.parse("content://com.sololeveling.app.dailyquests/snapshot");
    static final String PERMISSION = "com.sololeveling.app.permission.READ_DAILY_QUESTS";
    static final String SNAPSHOT_KEY = "snapshot";

    static SharedPreferences store(Context context) {
        return context.getSharedPreferences("daily_quest_widgets", Context.MODE_PRIVATE);
    }

    @Override
    public boolean onCreate() {
        return true;
    }

    @Override
    public Cursor query(Uri uri, String[] projection, String selection, String[] args, String order) {
        if (!QUESTS.equals(uri)) throw new IllegalArgumentException("Unknown widget URI");
        MatrixCursor cursor = new MatrixCursor(new String[] { SNAPSHOT_KEY });
        String snapshot = store(getContext()).getString(SNAPSHOT_KEY, null);
        if (snapshot != null) cursor.addRow(new String[] { snapshot });
        return cursor;
    }

    @Override
    public String getType(Uri uri) {
        if (!QUESTS.equals(uri)) return null;
        return "vnd.android.cursor.item/vnd.com.sololeveling.daily-quest-snapshot";
    }

    @Override
    public Uri insert(Uri uri, ContentValues values) {
        throw new UnsupportedOperationException("Read-only provider");
    }

    @Override
    public int update(Uri uri, ContentValues values, String selection, String[] args) {
        throw new UnsupportedOperationException("Read-only provider");
    }

    @Override
    public int delete(Uri uri, String selection, String[] args) {
        throw new UnsupportedOperationException("Read-only provider");
    }
}
