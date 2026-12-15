# Voxelcraft 🧱⛏️

Ein Minecraft-ähnliches Open-World-Spiel für den Browser – komplett ohne Abhängigkeiten (nur eine einzige HTML-Datei + JS, WebGL2).

## Starten

`index.html` per Doppelklick im Browser öffnen – fertig. Kein Server, kein Build, keine Installation nötig (funktioniert auch offline).

> Empfohlen: Chrome, Edge oder Firefox mit WebGL2.

## Features

- **Open World**: unendliche, prozedural generierte Welt (Hügel, Seen, Strände, Erze)
- **Texturen**: alle Block- und Item-Texturen werden prozedural gezeichnet
- **Bäume & Dörfer**: zufällige Wälder und generierte Dörfer mit Häusern (Wände, Fenster, Türen, Dach)
- **First-Person**: Maussteuerung (Pointer Lock), Springen, Schwimmen, Sprinten, Fallschaden
- **Blöcke**: abbauen, setzen, 26 Blocktypen (inkl. Glas, Ziegel, Sandsäcke, Erze, Goldblock, Lampe, Wolle, Steinziegel, Kürbisse, Eis, TNT, Schnee, Bruchstein, Kiste, Tür)
- **Kisten**: 9-Slot-Lager, bleibt beim Speichern erhalten (Rechtsklick zum Öffnen)
- **Türen**: per Rechtsklick öffnen & schließen – passierbar wenn offen, sicher wenn zu (kein Flackern mehr bei gehaltener Maustaste)
- **Dorfbewohner**: spawnen in Dörfern, per Rechtsklick ansprechen & handeln (Bruchstein → Eisen, Gold → Verbandskasten, Fleisch → Diamant)
- **Hunger & Herzleisten**: Pixel-Herzen, Hunger-Keulen (Essen füllt Hunger, voller Hunger heilt, ohne Hunger Schaden)
- **Ertrinken**: Luftblasen-Anzeige unter Wasser, nach 10 Sekunden Schaden
- **Rüstungsanzeige**: Schutzweste zeigt Brustpanzer-Icons über der Hotbar
- **Bett**: aus 3 Wolle + 3 Brettern craftbar – nachts Rechtsklick = Schlaf bis Morgen
- **Tod lässt Items fallen**: wie in Minecraft fliegt das ganze Inventar am Todesort raus (5 Min einsammelbar)
- **Minecraft-Look**: klassische graue GUI mit 3D-Rändern, MC-Hotbar mit weißem Auswahlrahmen, MC-Himmelblau
- **Wasser-Physik**: Löcher im Seeboden füllen sich von oben mit Wasser
- **Lag-frei**: Block-Änderungen werden gebündelt gespeichert (kein Ruckeln bei Explosionen)
- **Ultimate-Performance**: Frustum-Culling (nur sichtbare Chunks werden gezeichnet) für flüssige FPS
- **Biome**: Wüsten mit Kakteen (kein Gras, keine Bäume), Schneegipfel, zugefrorene Seen, Ozeane, dichte Wälder
- **Höhlensysteme**: Spaghetti-Höhlen aus 3D-Noise unter dem Terrain – mit Fackeln erkundbar
- **Neue Erze & Blöcke**: Kohleerz (tief im Stein), Fackeln (leuchten nachts!), Kaktus
- **Himmel**: Sonne & Mond wandern über den Himmel, nachts funkelnt Sternenhimmel
- **Kampf-Feedback**: Schadenszahlen über getroffenen Mobs, Partikel bei Treffern & Blockbruch, Rückstoß
- **Kreaturen-KI**: Friedliche Tiere fliehen nach Treffern, Monster springen über Hindernisse
- **Crafting-Vorschau**: Rezepte zeigen Item-Icons der Zutaten mit Bestand
- **Mob-Beute fällt zu Boden**: Drops fliegen heraus, werden magnetisch angezogen & automatisch eingesammelt
- **Kreaturen**: Schweine, Kühe, Schafe & Hühner (neutral, droppen Fleisch/Wolle), Zombies (jagen dich nachts), Skelette (schießen aus der Distanz), Spinnen (flink!) und Creeper (zischen & explodieren in deiner Nähe!) – alle mit Augen, Gesichtern und Bein-Laufanimation
- **Inventar & Items**: 9-Slot-Hotbar, Sammel-Inventar mit Item-Icons („Skins") – im Minecraft-Stil: Gegenstand anklicken, er hängt am Mauszeiger, dann auf einen Hotbar-Slot klicken
- **Crafting**: Bretter, Stöcke, Schwert, Glas, Ziegel, Sandsäcke, Eisenbarren, Munition, Pistole, Sturmgewehr
- **Waffen & Militär**: Schwert & Diamantschwert (Nahkampf), Pistole, Sturmgewehr, Maschinengewehr (Feuerwalze), Schrotflinte (6 Streuschüsse), Scharfschützengewehr (extrem präzise), Panzerfaust mit Raketen (explosive Projektile!), Bogen & Pfeile, Granaten (wurfbar), Schutzweste (-40% Schaden), Verbandskasten (+20 HP), Sandsäcke – Ausrüstung gibt's im Mods-Menü
- **Mods-Menü** (Taste `M`): Flugmodus, Kreativmodus, Monster aus, Immer Tag, Kein Fallschaden, Riesige Explosionen + Militär-Loadout
- **Äpfel**: droppen gelegentlich beim Laub-Abbauen
- **Eis-Seen**: gefrorene Wasserflächen in kalten Regionen
- **Kürbisse**: wachsen verstreut auf Wiesen
- **Kills-Zähler** im HUD + Kompass (Blickrichtung)
- **TNT**: craftbar, explodiert mit Kettenreaktion, Schaden & Rückstoß – per Schuss zündbar
- **Schneegipfel**: hohe Berge sind mit Schnee bedeckt
- **Tag/Nacht-Zyklus** mit Sonnenlicht und Nachthimmel
- **Gesundheit** mit Herzen, Regeneration, Todesbildschirm & Respawn
- **Soundeffekte** (WebAudio, prozedural)
- **Welt wird automatisch gespeichert** (localStorage)

## Steuerung

| Taste | Funktion |
|---|---|
| Maus | Umsehen |
| W A S D | Bewegen |
| Leertaste | Springen / Schwimmen / (Flug: steigen) |
| Shift | Sprinten / (Flug: sinken) |
| Linksklick | Abbauen / Angriff / Schießen |
| Rechtsklick | Setzen / Essen / Schießen |
| 1–9 / Mausrad | Gegenstand wählen |
| E | Inventar & Crafting |
| M | Mods & Einstellungen (Tageszeit, Sichtweite, FOV, Sound, ...) |
| F | Flugmodus umschalten |
| Esc | Pause |

## Crafting-Guide

1. Holz abbauen → **Bretter** (1 Holz = 4)
2. Bretter → **Stöcke** (2 Bretter = 4)
3. **Schwert** = 2 Bretter + 1 Stock
4. **Eisenerz** abbauen (unter Hoehe 14 (tief im Stein)) → **Eisenbarren** (3 Erz = 1)
5. **Munition** = 1 Barren = 8 Schuss
6. **Pistole** = 2 Eisen + 1 Brett + 1 Stock, **Sturmgewehr** = 4 Eisen + 2 Bretter + 2 Stöcke
7. **TNT** = 2 Sand + 2 Munition
8. **Bruchstein** = 1 Stein = 4, **Goldbarren** = 3 Golderz
9. **Schrotflinte** = 3 Eisen + 1 Gold + 2 Bretter, **Granate** = 1 Eisen + 2 Munition = 2
10. **Diamanterz** (unter Hoehe 7) → **Diamant** (3 Erz = 1), **Diamantschwert** = 2 Diamant + 1 Stock
11. **Scharfschützengewehr** = 4 Eisen + 2 Gold + 1 Diamant, **Schutzweste** = 4 Eisen + 2 Wolle
12. **Goldblock** = 9 Goldbarren (rückcraftbar), **Lampe** = 1 Gold + 1 Glas, **Wolle** = 3 Laub, **Kiste** = 8 Bretter, **Tür** = 6 Bretter
13. **Steinziegel** = 2 Stein = 4, **Bogen** = 3 Stöcke + 1 Wolle, **Pfeile** = Stock + Brett = 2
14. **Maschinengewehr** = 6 Eisen + 2 Gold + 2 Bretter, **Panzerfaust** = 5 Eisen + 2 Gold
15. **Raketen** = 1 TNT + 2 Eisen = 2 (Panzerfaust-Munition!)
16. Tipp: **Sandsäcke** (4 Sand = 2) bauen Schutzwall gegen Zombies
17. Tipp: Auf **TNT schießen** zündet es sofort – Kettenreaktionen möglich!
18. Tipp: **Granaten werfen** = Granate in die Hand nehmen und Linksklick – Achtung, eigene Schäden!
19. Tipp: **Creeper** zischen, bevor sie explodieren – dann schnell wegrennen!

## Tests

Headless-Logiktests (Node.js, keine Abhängigkeiten):

```bash
npm test
```

279 Tests decken ab: Weltgenerierung (Terrain, Wasser, Bäume, Dörfer mit Brunnen/Farm/Schmiede/Laternen, Schnee, Gold-/Diamanterz, Eis, Kürbisse, Höhlensysteme, Lavaseen, Obsidian), Physik/Kollision, Fallschaden (mit/ohne Mod), Raycast, Abbauen/Platzieren, Inventar & Crafting, Schusswaffen & Munition (Streuung, Sniper, MG, Bogen, Raketen), Granaten, Nahkampf, Mob-KI (Sichtlinien-Check, Skelett-Fernkampf, Creeper-Explosion, Spinne), Rüstungsschutz, Explosionsgrößen-Mod, Schaden/Tod, Essen, Spawn-Logik, Tag/Nacht, TNT-Explosionen, Kills-Zähler, Dorfbewohner & Handel, Tür-Interaktion ohne Repeat-Bug, Hunger, Ertrinken, Bett, Tod-Drops, XP-System (Level-Ups, Erz-XP), XP-Orbs (Splitter, Magnet-Anziehung, Einsammeln), Höhlen-Spawnpunkte, Farmen (Pflanzen, Wachstumsstufen, Ernten, Brot), Wetter (Regen/Schnee/Tropfen-Kollision), Verzauberungen (Kosten, Schärfe-Schaden, Schutz-Reduktion), Schmiede-Truhen-Loot, Nether (Generierung, Lavameer, Leuchtstein, Portal-Rahmen, Beidseitiger Teleport).

## XP-System

- **XP-Orbs:** Getötete Mobs lassen grüne XP-Kugeln fallen, die den Spieler magnetisch anziehen und beim Einsammeln XP geben
- **XP sammeln:** Mobs töten (+5 feindlich, +2 passiv in Orbs), Erze abbauen (Kohle +1, Eisen +2, Gold +3, Diamant +7, Obsidian +4)
- **Level:** Grüne XP-Leiste über der Hotbar, Level-Anzeige darüber; jedes Level braucht 10 + Level×5 XP
- **Tod:** Alle Items und die gesammelte XP des aktuellen Levels fallen am Todesort zu Boden (Items als Drops, XP als Orbs)

## Farmen

- **Anpflanzen:** Grasblöcke droppen manchmal Weizensamen; mit Samen rechtsklick auf Gras/Erde -> Ackerboden + Weizen
- **Wachsen:** Weizen durchläuft 3 Stufen (jung -> wachsend -> reif goldgelb), je ~30 s – Regen verdoppelt das Wachstum
- **Ernten:** Reifer Weizen droppt Weizen + Samen; junger Weizen nur Samen
- **Brot:** 3 Weizen -> 1 Brot (heilt 5 HP); Dorfbewohner kaufen 6 Weizen für 1 Gold

## Wetter

- Wechsel zwischen klar und Niederschlag (Regen bzw. Schnee ab Höhe 40)
- Regen: dunklerer Himmel, kürzere Sichtweite, Tropfen-Partikel, Donnergrollen
- Schnee: weiße Flocken in Schneebergen

## Nether-Dimension

- **Portal bauen:** Obsidian-Rahmen (innen mind. 1×2, außen 3×4), dann mit einer **Fackel** auf den Rahmen rechtsklicken
- **Teleport:** 1,2 s im Portal stehen -> Wechsel zwischen Oberwelt und Nether (mit Abklingzeit)
- **Nether:** Rote Netherrack-Welt mit Lavameer im Tiefland, Leuchtstein an der Decke, Golderz, Höhlentunneln, rotem Nebel und Dauerlicht
- **Nether-Mobs:** Zombies und Skelette spawnen auch tagsüber
- Beide Dimensionen werden separat gespeichert

## Dörfer

- **Brunnen** im Dorfzentrum (3×3, Bruchstein-Rand, Wasser)
- **Getreidefarm** (5×5): Ackerboden mit reifem Weizen, Wasserkanal, Bruchstein-Einfassung – ernten und neu anpflanzen
- **Schmiede** (5×5): Bruchstein-Gebäude mit Türöffnung, Schmiedefeuer (Lava), Lampe und einer **Truhe mit Loot** (Eisen, Brot, Munition, manchmal Gold/Diamant)
- **Laternen** (Holzpfosten mit Lampe) beleuchten den Dorfkern

## Verzauberungen (im Inventar, kostet XP-Level)

- **Schärfe I–III:** +2 Nahkampf-Schaden pro Stufe (Kosten: 2/4/6 Level)
- **Schutz I–II:** −12 % erlittener Schaden pro Stufe (Kosten: 3/5 Level)
- Verzauberungen bleiben beim Tod erhalten und werden gespeichert

## Lava & Obsidian

- **Lavaseen** füllen tiefe Höhlen (bis y=5) – Lava ist nicht fest, man versinkt darin und nimmt alle 0,5 s Schaden. Explosionen zerstören Lava nicht.
- **Obsidian** entsteht tief im Stein (unter y=7), droppt sich selbst und gibt beim Abbauen +4 XP.

## Technik

- Reines JavaScript + WebGL2 (eigene Mini-Engine: Chunk-Meshing, Chunk-Culling, Fog, Face-Shading)
- Prozedurale Texturen (Canvas-Atlas) und Sounds (WebAudio-Oszillatoren)
- Deterministische Weltgenerierung (Value-Noise + Hash) – Chunks sind nach Entladen sauber regenerierbar, Edits werden persistiert
- Debug-Hook `window.__vc` (im Browser: Zustand prüfen, Items geben, Mobs spawnen, Teleport)
