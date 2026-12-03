package org.phaircom.m0spike

import android.app.Activity
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import android.speech.tts.Voice
import app.tauri.annotation.Command
import app.tauri.annotation.TauriPlugin
import app.tauri.plugin.Invoke
import app.tauri.plugin.Plugin
import java.util.UUID

@TauriPlugin
class SpeechPlugin(private val host: Activity) : Plugin(host) {
    private val main = Handler(Looper.getMainLooper())
    private var engine: TextToSpeech? = null
    private var initialized = false
    @Volatile private var closed = false
    private val waiting = linkedMapOf<String, Invoke>()

    @Command
    fun prepare(invoke: Invoke) = main.post {
        if (!closed && engine == null) createEngine()
        invoke.resolveObject(if (closed || engine == null) "unavailable" else "requested")
    }.let { Unit }

    @Command
    fun speak(invoke: Invoke) = main.post {
        val text = invoke.getRawArgs().toIntOrNull()?.let { SpeechPolicy.slotText(it) }
        val speech = engine
        if (closed || text == null || !initialized || speech == null) {
            invoke.resolveObject("unavailable")
            return@post
        }
        try {
            submit(speech, text, invoke)
        } catch (_: RuntimeException) {
            invoke.resolveObject("unavailable")
        }
    }.let { Unit }

    private fun createEngine() {
        try {
            // Posting the callback lets the constructor finish even if Android calls back immediately.
            engine = TextToSpeech(host.applicationContext) { status ->
                main.post {
                    val speech = engine
                    initialized = try {
                        !closed && status == TextToSpeech.SUCCESS && speech != null &&
                            speech.setOnUtteranceProgressListener(progress) == TextToSpeech.SUCCESS
                    } catch (_: RuntimeException) {
                        false
                    }
                    if (!initialized) closeEngine()
                }
            }
        } catch (_: RuntimeException) {
            engine = null
        }
    }

    private fun suitable(voice: Voice): Boolean = SpeechPolicy.eligible(
        voice.locale, voice.isNetworkConnectionRequired,
        voice.features?.contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED) != false
    )

    private fun selectedLocalVoice(speech: TextToSpeech): Boolean {
        val candidate = speech.voices.orEmpty().filter(::suitable).minWithOrNull(
            compareBy<Voice>({ it.locale.country != "AT" }, { it.locale.country != "DE" },
                { -it.quality }, { it.latency }, { it.name })
        ) ?: return false
        if (speech.setVoice(candidate) != TextToSpeech.SUCCESS) return false
        val selected = speech.voice ?: return false
        return candidate.name == selected.name && suitable(selected)
    }

    private fun submit(speech: TextToSpeech, text: String, invoke: Invoke) {
        // Queue only bounded, deliberate activations, not focus changes. No utterance text is stored here.
        if (waiting.size >= 2 || !selectedLocalVoice(speech)) {
            invoke.resolveObject("unavailable")
            return
        }
        val id = UUID.randomUUID().toString()
        waiting[id] = invoke
        val accepted = try {
            speech.speak(text, TextToSpeech.QUEUE_ADD, Bundle(), id) == TextToSpeech.SUCCESS
        } catch (_: RuntimeException) {
            false
        }
        if (!accepted) {
            finish(id, "unavailable")
            return
        }
        // An unresponsive engine must not retain requests. Timeout covers only this short-word spike,
        // not arbitrary speech; stopping the engine also clears a second queued test request.
        main.postDelayed({
            if (waiting.containsKey(id)) stopPending()
        }, 8000L)
    }

    private fun finish(id: String, result: String) {
        waiting.remove(id)?.resolveObject(result)
    }

    private fun stopPending() {
        val requests = waiting.values.toList()
        waiting.clear()
        try {
            engine?.stop()
        } catch (_: RuntimeException) {
            // Voice engine failure must not interrupt visual communication.
        } finally {
            requests.forEach { it.resolveObject("unavailable") }
        }
    }

    private fun closeEngine() {
        val speech = engine
        engine = null
        initialized = false
        try {
            speech?.shutdown()
        } catch (_: RuntimeException) {
            // Keep the board available even when the vendor engine fails during cleanup.
        }
    }

    private val progress = object : UtteranceProgressListener() {
        override fun onStart(id: String) {}
        override fun onDone(id: String) { main.post { finish(id, "completed") } }
        override fun onError(id: String) { main.post { finish(id, "unavailable") } }
    }

    @Command
    fun stop(invoke: Invoke) = main.post {
        try { stopPending() } finally { invoke.resolveObject("stopped") }
    }.let { Unit }

    override fun onDestroy(activity: androidx.appcompat.app.AppCompatActivity) {
        closed = true
        main.post {
            try { stopPending() } finally { closeEngine() }
        }
    }
}
