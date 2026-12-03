package org.phaircom.m0spike;

import java.util.Locale;

final class SpeechPolicy {
    private static final String[] SLOTS = {
        "Nein", "Stopp", "Hilfe", "Pause", "Ja", "Mehr", "Fertig", "Warten",
        "Trinken", "Essen", "Lesen", "Musik", "Leise", "Laut", "Raus", "Rein"
    };

    static String slotText(int slot) {
        return slot >= 0 && slot < SLOTS.length ? SLOTS[slot] : null;
    }

    static boolean eligible(Locale locale, boolean requiresNetwork, boolean installationUnconfirmed) {
        return locale != null && locale.getLanguage().equals("de")
            && !requiresNetwork && !installationUnconfirmed;
    }

    private SpeechPolicy() {}
}
