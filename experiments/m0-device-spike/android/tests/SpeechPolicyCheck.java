package org.phaircom.m0spike;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.regex.Pattern;

public final class SpeechPolicyCheck {
    private static void require(boolean passed, String label) {
        if (!passed) throw new AssertionError(label);
    }

    public static void main(String[] args) throws Exception {
        require(SpeechPolicy.eligible(Locale.forLanguageTag("de-AT"), false, false), "offline de-AT");
        require(SpeechPolicy.eligible(Locale.GERMAN, false, false), "offline German");
        require(!SpeechPolicy.eligible(Locale.GERMAN, true, false), "network voice");
        require(!SpeechPolicy.eligible(Locale.GERMAN, false, true), "unconfirmed installation");
        require(!SpeechPolicy.eligible(Locale.ENGLISH, false, false), "wrong language");
        require(!SpeechPolicy.eligible(null, false, false), "unknown locale");
        require(SpeechPolicy.slotText(-1) == null && SpeechPolicy.slotText(16) == null, "bounds");

        String html = Files.readString(Path.of(args[0]));
        var board = Pattern.compile("<div class=\"board\"[^>]*>(.*?)</div>", Pattern.DOTALL).matcher(html);
        require(board.find(), "synthetic board region");
        List<String> shown = Pattern.compile("<button[^>]*>([^<]*)</button>")
            .matcher(board.group(1)).results().map(v -> v.group(1)).toList();
        List<String> expected = new ArrayList<>();
        for (int i = 0; i < 16; ++i) expected.add(SpeechPolicy.slotText(i));
        require(expected.equals(shown), "exact visual and spoken fixture order");
        require(shown.subList(0,4).equals(List.of("Nein", "Stopp", "Hilfe", "Pause")), "stable core cells");
        System.out.println("PASS: voice eligibility, negative controls and all sixteen fixture slots");
    }
}
