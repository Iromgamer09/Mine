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
- **Blöcke**: abbauen, setzen, 16 Blocktypen (inkl. Glas, Ziegel, Sandsäcke, Eisenerz, Golderz, TNT, Schnee, Bruchstein)
- **Kreaturen**: Schweine (neutral, droppen Fleisch), Zombies (feindlich, jagen dich nachts) und Skelette (feindlich, schießen aus der Distanz)
- **Inventar & Items**: 9-Slot-Hotbar, Sammel-Inventar mit Item-Icons („Skins")
- **Crafting**: Bretter, Stöcke, Schwert, Glas, Ziegel, Sandsäcke, Eisenbarren, Munition, Pistole, Sturmgewehr
- **Waffen & Militär**: Schwert (Nahkampf), Pistole, Sturmgewehr & Schrotflinte (6 Streuschüsse, 2 Munition/Schuss), Granaten (wurfbar, explodieren), Verbandskasten (+20 HP), Sandsäcke als Verteidigungsblock – Ausrüstung gibt's im Mods-Menü
- **Mods-Menü** (Taste `M`): Flugmodus, Kreativmodus, Zombies aus, Immer Tag + Militär-Loadout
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
10. **Verbandskasten** = 4 Laub + 1 Fleisch (heilt 20)
11. Tipp: **Sandsäcke** (4 Sand = 2) bauen Schutzwall gegen Zombies
12. Tipp: Auf **TNT schießen** zündet es sofort – Kettenreaktionen möglich!
13. Tipp: **Granaten werfen** = Granate in die Hand nehmen und Linksklick – Achtung, eigene Schäden!

## Tests

Headless-Logiktests (Node.js, keine Abhängigkeiten):

```bash
npm test
```

86 Tests decken ab: Weltgenerierung (Terrain, Wasser, Bäume, Dörfer, Schnee, Golderz), Physik/Kollision, Raycast, Abbauen/Platzieren, Inventar & Crafting, Schusswaffen & Munition (inkl. Schrotflinten-Streuung), Granaten, Nahkampf, Mob-KI (inkl. Sichtlinien-Check, Skelett-Fernkampf), Schaden/Tod, Essen, Spawn-Logik, Tag/Nacht, TNT-Explosionen.

## Technik

- Reines JavaScript + WebGL2 (eigene Mini-Engine: Chunk-Meshing, Chunk-Culling, Fog, Face-Shading)
- Prozedurale Texturen (Canvas-Atlas) und Sounds (WebAudio-Oszillatoren)
- Deterministische Weltgenerierung (Value-Noise + Hash) – Chunks sind nach Entladen sauber regenerierbar, Edits werden persistiert
- Debug-Hook `window.__vc` (im Browser: Zustand prüfen, Items geben, Mobs spawnen, Teleport)
