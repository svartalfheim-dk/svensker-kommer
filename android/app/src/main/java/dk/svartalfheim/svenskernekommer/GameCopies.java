package dk.svartalfheim.svenskernekommer;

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
import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

// Android's document picker gives us access only to the file the player chooses.
@CapacitorPlugin(name = "GameCopies")
public class GameCopies extends Plugin {
    @PluginMethod
    public void save(PluginCall call) {
        String code = call.getString("code");
        if (code == null || !code.startsWith("SK1.") || code.length() > 4 * 1024 * 1024) {
            call.reject("Ugyldig spilkopi");
            return;
        }
        Intent pick = new Intent(Intent.ACTION_CREATE_DOCUMENT)
            .addCategory(Intent.CATEGORY_OPENABLE)
            .setType("text/plain")
            .putExtra(Intent.EXTRA_TITLE, "Svenskerne-kommer.txt");
        startActivityForResult(call, pick, "writeCopy");
    }

    @ActivityCallback
    private void writeCopy(PluginCall call, ActivityResult result) {
        if (call == null) return;
        Uri file = result.getData() == null ? null : result.getData().getData();
        if (result.getResultCode() != Activity.RESULT_OK || file == null) {
            call.resolve(new JSObject().put("saved", false));
            return;
        }
        getBridge().execute(() -> {
            try (OutputStream out = getContext().getContentResolver().openOutputStream(file, "wt")) {
                if (out == null) throw new IOException();
                out.write(call.getString("code").getBytes(StandardCharsets.UTF_8));
            } catch (IOException | RuntimeException error) {
                call.reject("Kunne ikke skrive spilkopi", error);
                return;
            }
            call.resolve(new JSObject().put("saved", true));
        });
    }
}
