package network.awai.shell

import android.app.Activity
import android.content.Intent
import android.net.Uri
import app.tauri.annotation.Command
import app.tauri.annotation.TauriPlugin
import app.tauri.plugin.Invoke
import app.tauri.plugin.JSObject
import app.tauri.plugin.Plugin

/**
 * Awai Shell host for kensaku: opens an allow-listed sibling Awai app with an explicit
 * intent and reports how this app was opened. No install, path, shell or network API.
 */
@TauriPlugin
class AwaiShellPlugin(private val owner: Activity) : Plugin(owner) {
  companion object {
    private val ALLOWED = setOf("renrakusaki", "hozon", "otegami", "memo", "burauza")
    private val OBJECT_TYPE = Regex("^[A-Z][A-Za-z0-9]{0,63}$")
    private val PRIMARY_KEY = Regex("^[A-Za-z0-9_.:-]{1,128}$")
    const val EXTRA_TYPE = "network.awai.open.objectType"
    const val EXTRA_KEY = "network.awai.open.primaryKey"
    const val EXTRA_TEXT = "network.awai.open.text"
    @Volatile private var launch: JSObject? = null

    /** Keeps a validated copy of the opening intent; anything malformed is dropped. */
    fun remember(intent: Intent?) {
      val data = intent?.data
      if (intent?.action != Intent.ACTION_VIEW || data?.scheme != "awai") return
      val parts = data.pathSegments ?: emptyList()
      val type = parts.getOrNull(0) ?: intent.getStringExtra(EXTRA_TYPE) ?: return
      if (!OBJECT_TYPE.matches(type)) return
      val out = JSObject().put("objectType", type)
      val key = parts.getOrNull(1) ?: intent.getStringExtra(EXTRA_KEY)
      if (key != null && PRIMARY_KEY.matches(key)) out.put("primaryKey", key)
      val text = intent.getStringExtra(EXTRA_TEXT) ?: data.getQueryParameter("text")
      if (text != null && text.length <= 2048 && text.none { it < ' ' }) out.put("text", text)
      launch = out
    }
  }

  @Command
  fun openApp(invoke: Invoke) {
    try {
      val args = invoke.getArgs()
      val app = args.getString("app")
      val type = args.getString("objectType")
      val key = args.optString("primaryKey", "")
      val text = args.optString("text", "")
      require(app in ALLOWED && OBJECT_TYPE.matches(type))
      require(key.isEmpty() || PRIMARY_KEY.matches(key))
      require(text.length <= 2048 && text.none { it < ' ' })
      val pkg = "network.awai.$app"
      val launchIntent = owner.packageManager.getLaunchIntentForPackage(pkg)
      if (launchIntent == null) { invoke.reject("app-not-installed"); return }
      val uri = Uri.Builder().scheme("awai").authority(app).appendPath(type).apply { if (key.isNotEmpty()) appendPath(key) }.build()
      val intent = Intent(Intent.ACTION_VIEW, uri).setPackage(pkg).setComponent(launchIntent.component)
        .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        .putExtra(EXTRA_TYPE, type)
      if (key.isNotEmpty()) intent.putExtra(EXTRA_KEY, key)
      if (text.isNotEmpty()) intent.putExtra(EXTRA_TEXT, text)
      owner.startActivity(intent)
      invoke.resolve(JSObject().put("opened", true))
    } catch (e: IllegalArgumentException) {
      invoke.reject("invalid-target")
    } catch (e: Exception) {
      invoke.reject("open-app-failed")
    }
  }

  @Command
  fun launchTarget(invoke: Invoke) {
    val current = launch
    launch = null
    invoke.resolve(JSObject().put("target", current))
  }
}
