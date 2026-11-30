package com.sololeveling.app;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

@CapacitorPlugin(name = "BackupExport")
public class BackupExportPlugin extends Plugin {
    @PluginMethod
    public void save(PluginCall call) {
        String json = call.getString("json");
        String filename = call.getString("filename");
        if (json == null || filename == null) {
            call.reject("Backup data and a filename are required.");
            return;
        }

        File backup = null;
        try {
            // Keep the backup out of the saved Activity state while the document picker is open.
            backup = File.createTempFile("solo-leveling-backup-", ".json", getContext().getCacheDir());
            try (OutputStream output = new FileOutputStream(backup)) {
                output.write(json.getBytes(StandardCharsets.UTF_8));
            }
            call.getData().remove("json");
            call.getData().put("temporaryFile", backup.getName());
            Intent picker = new Intent(Intent.ACTION_CREATE_DOCUMENT);
            picker.addCategory(Intent.CATEGORY_OPENABLE);
            picker.setType("application/json");
            picker.putExtra(Intent.EXTRA_TITLE, filename);
            startActivityForResult(call, picker, "saveToDocument");
        } catch (IOException | RuntimeException error) {
            if (backup != null) backup.delete();
            call.reject("Could not prepare the backup file.", error);
        }
    }

    @ActivityCallback
    private void saveToDocument(PluginCall call, ActivityResult result) {
        if (call == null) return;
        String temporaryFile = call.getString("temporaryFile");
        if (temporaryFile == null || !temporaryFile.startsWith("solo-leveling-backup-")
            || !temporaryFile.endsWith(".json") || !new File(temporaryFile).getName().equals(temporaryFile)) {
            call.reject("The prepared backup file could not be found.");
            return;
        }

        File backup = new File(getContext().getCacheDir(), temporaryFile);
        try {
            JSObject response = new JSObject();
            if (result.getResultCode() != Activity.RESULT_OK) {
                call.resolve(response.put("saved", false));
                return;
            }
            Intent data = result.getData();
            Uri destination = data == null ? null : data.getData();
            if (destination == null) throw new IOException("No destination was selected.");
            try (FileInputStream input = new FileInputStream(backup);
                 OutputStream output = getContext().getContentResolver().openOutputStream(destination, "wt")) {
                if (output == null) throw new IOException("The destination could not be opened.");
                byte[] buffer = new byte[8192];
                int count;
                while ((count = input.read(buffer)) != -1) {
                    output.write(buffer, 0, count);
                }
            }
            call.resolve(response.put("saved", true));
        } catch (IOException | SecurityException error) {
            call.reject("Could not save the backup file.", error);
        } finally {
            backup.delete();
        }
    }
}
