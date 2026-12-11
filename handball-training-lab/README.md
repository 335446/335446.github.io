# Handball Training Lab

## 1. Forschungsfrage und Ziel

Wie gut erkennt die Web-App bei einer kurzen Passübung, ob beide Handgelenke im Bild mindestens auf Höhe der jeweiligen Schulter liegen? MediaPipe erkennt die Gelenkpunkte (#2-3). Eine nachvollziehbare Regel ordnet die Stichproben ein. Antigravity dient zur Weiterentwicklung der Web-App (Unit 3). ChatGPT Skills erstellt den Bericht (#5-3). GitHub Pages stellt die Demo bereit (#1-1).

## 2. Ersten Clip analysieren

1. ZIP entpacken und den entpackten Ordner in Antigravity öffnen.
2. Im Terminal im Ordner mit index.html unter Windows `py -m http.server 8000` ausführen. Alternativ mit installiertem Python 3 `python -m http.server 8000` ausführen.
3. Im Browser [localhost:8000](http://localhost:8000) öffnen.
4. Film dich bei einer Passübung. Starte mit 5–10 Sekunden, Kamera frontal, Oberkörper und beide Arme sichtbar. Verwende ein eigenes MP4 oder ein Video, für das du die Zustimmung zur Nutzung hast.
5. Clip wählen, analysieren, mit dem Regler einzelne Stichproben ansehen. Exportiere die Beobachtungen als JSON. Internetzugriff wird für MediaPipe und das Modell benötigt.

## 3. In Antigravity selbst weiterentwickeln

Lies zuerst pose.mjs. Die Bild-y-Koordinate nimmt nach unten zu. Vergleiche deshalb Handgelenk-y ≤ Schulter-y. Bei zu geringer Sichtbarkeit lautet das Ergebnis „Unklar“.

Verwende diesen Arbeitsauftrag in Antigravity und dokumentiere die Änderung:

> Erkläre mir die Erkennungsregel in pose.mjs. Ergänze danach eine gut sichtbare Zeitleiste mit einer Markierung pro Stichprobe. Beim Klick soll die App dieselbe Stichprobe wie über den vorhandenen Regler anzeigen. Nutze drei Zustände und eine lesbare Legende. Prüfe, dass ein neuer Clip alte Markierungen entfernt. Erkläre mir deine Änderung, damit ich sie selbst vorführen kann.

Prüfe anschließend denselben Clip vor und nach der Änderung. Speichere den Prompt, einen Screenshot und einen kurzen Satz dazu, was du selbst geprüft oder korrigiert hast.

## 4. Drei Testfälle dokumentieren

Filme Clip A frontal, Clip B mit kurz verdecktem Handgelenk und Clip C leicht schräg. Wähle je fünf Zeitpunkte auf dem 0,25-Sekunden-Raster aus. Bewerte das Originalbild ohne eingeblendete Gelenkpunkte als `raised`, `other` oder `unclear`. Übertrage daneben das App-Ergebnis und besprich mindestens eine Abweichung. Berechne die Zahl gleicher Einstufungen geteilt durch die Zahl aller verglichenen Stichproben. Gib zusätzlich an, wie oft die App „unklar“ meldet. Bei dieser kleinen Stichprobe beziehen sich die Ergebnisse nur auf deine Testclips.

## 5. Bericht testen

Verwende berichts-skill/SKILL.md in derselben ChatGPT-Skill-Umgebung wie in Aufgabe #5-3. Teste zuerst den synthetischen Beispiel-Export. Erwartet werden vier Stichproben, davon zwei `raised`, eine `other` und eine `unclear`. Teste danach den eigenen Export und überprüfe Zahlen, Zeitpunkte und Formulierungen. Speichere einen geprüften Bericht für die Abgabe.

## 6. Demo bereitstellen und Abgabe vorbereiten

Lege für die App ein separates GitHub-Repository an. Lade index.html, app.mjs und pose.mjs gemeinsam hoch und aktiviere GitHub Pages für den gewählten Branch und Ordner. Prüfe den veröffentlichten Link und einen Clip in einem separaten Browserfenster. Verlinke die Demo aus deinem Kursportfolio. Für die Vorführung kannst du den Clip lokal auf deinem Gerät behalten.

Sammle für die Abgabe den Demo-Link, einen Screenshot, deinen Antigravity-Prompt mit kurzer Erläuterung, das ausgefüllte Testprotokoll, den Skill und einen geprüften Beispielbericht. Für eine kurze Vorführung zeigst du zuerst den normalen Clip, dann den unklaren Fall und zuletzt den Bericht. Erkläre, was das Modell erkannt hat, welche Regel du selbst definiert hast und welche Aussage du daraus ableiten kannst.
