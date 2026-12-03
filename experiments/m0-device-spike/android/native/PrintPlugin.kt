package org.phaircom.m0spike

import android.app.Activity
import android.content.Context
import android.os.Bundle
import android.os.CancellationSignal
import android.os.ParcelFileDescriptor
import android.print.PageRange
import android.print.PrintAttributes
import android.print.PrintDocumentAdapter
import android.print.PrintDocumentInfo
import android.print.PrintManager
import app.tauri.annotation.Command
import app.tauri.annotation.TauriPlugin
import app.tauri.plugin.Invoke
import app.tauri.plugin.Plugin
import java.io.IOException
import kotlin.math.abs

@TauriPlugin
class PrintPlugin(private val activity: Activity) : Plugin(activity) {
    @Command
    fun openA4(invoke: Invoke) {
        activity.runOnUiThread {
            if (activity.isFinishing || activity.isDestroyed) {
                invoke.resolveObject("unavailable")
                return@runOnUiThread
            }
            try {
                // A fixed resource, not a WebView snapshot or current board selection.
                val pdf = activity.assets.open(FIXTURE_ASSET).use { it.readBytes() }
                val manager = activity.getSystemService(Context.PRINT_SERVICE) as? PrintManager
                val defaults = PrintAttributes.Builder()
                    .setMediaSize(PrintAttributes.MediaSize.ISO_A4.asPortrait())
                    .setColorMode(PrintAttributes.COLOR_MODE_MONOCHROME)
                    .build()
                val job = manager?.print("PhairCom · A4-Testtafel", FixturePrintAdapter(pdf), defaults)
                invoke.resolveObject(if (job == null) "unavailable" else "dialog-requested")
            } catch (_: IOException) {
                invoke.resolveObject("unavailable")
            } catch (_: RuntimeException) {
                invoke.resolveObject("unavailable")
            }
        }
    }

    private companion object {
        const val FIXTURE_ASSET = "phaircom-m0-board-a4.pdf"
    }
}

private class FixturePrintAdapter(private val pdf: ByteArray) : PrintDocumentAdapter() {
    private var ready = false

    override fun onLayout(
        oldAttributes: PrintAttributes?,
        newAttributes: PrintAttributes,
        signal: CancellationSignal,
        callback: LayoutResultCallback,
        extras: Bundle?,
    ) {
        val wasReady = ready
        ready = false
        if (signal.isCanceled) {
            callback.onLayoutCancelled()
            return
        }
        val a4 = PrintAttributes.MediaSize.ISO_A4.asPortrait()
        val media = newAttributes.mediaSize
        val margins = newAttributes.minMargins
        if (media == null || abs(media.widthMils - a4.widthMils) > A4_TOLERANCE_MILS ||
            abs(media.heightMils - a4.heightMils) > A4_TOLERANCE_MILS
        ) {
            callback.onLayoutFailed("Bitte A4 im Hochformat wählen.")
        } else if (margins == null ||
            listOf(margins.leftMils, margins.topMils, margins.rightMils, margins.bottomMils)
                .any { it !in 0..MAX_MARGIN_MILS }
        ) {
            callback.onLayoutFailed("Der Drucker benötigt zu breite Seitenränder.")
        } else {
            ready = true
            val info = PrintDocumentInfo.Builder("PhairCom-A4-Testtafel.pdf")
                .setContentType(PrintDocumentInfo.CONTENT_TYPE_DOCUMENT)
                .setPageCount(1)
                .build()
            callback.onLayoutFinished(info, !wasReady || oldAttributes != newAttributes)
        }
    }

    override fun onWrite(
        pages: Array<out PageRange>,
        destination: ParcelFileDescriptor,
        signal: CancellationSignal,
        callback: WriteResultCallback,
    ) {
        val requested = ready && pages.any { it.start == 0 && it.end >= 0 }
        // Only a tiny fixed asset is written; never capture the WebView or create a temp file.
        val wrotePage = try {
            ParcelFileDescriptor.AutoCloseOutputStream(destination).use { output ->
                if (requested && !signal.isCanceled) {
                    output.write(pdf)
                    true
                } else false
            }
        } catch (_: IOException) {
            false
        }
        when {
            signal.isCanceled -> callback.onWriteCancelled()
            wrotePage -> callback.onWriteFinished(arrayOf(PageRange(0, 0)))
            else -> callback.onWriteFailed("Die A4-Testtafel konnte nicht geschrieben werden.")
        }
    }

    private companion object {
        // Asset ink begins at least 60 pt from each page edge. Leave extra safety space.
        const val MAX_MARGIN_MILS = 750
        const val A4_TOLERANCE_MILS = 20 // About 0.5 mm for rounded driver media dimensions.
    }
}
