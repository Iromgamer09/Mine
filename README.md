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
- **Blöcke**: abbauen, setzen, 20 Blocktypen (inkl. Glas, Ziegel, Sandsäcke, Eisen-/Gold-/Diamanterz, Goldblock, Lampe, Wolle, TNT, Schnee, Bruchstein)
- **Kreaturen**: Schweine, Kühe, Schafe & Hühner (neutral, droppen Fleisch/Wolle), Zombies (jagen dich nachts), Skelette (schießen aus der Distanz) und Creeper (zischen & explodieren in deiner Nähe!)
- **Inventar & Items**: 9-Slot-Hotbar, Sammel-Inventar mit Item-Icons („Skins")
- **Crafting**: Bretter, Stöcke, Schwert, Glas, Ziegel, Sandsäcke, Eisenbarren, Munition, Pistole, Sturmgewehr
- **Waffen & Militär**: Schwert & Diamantschwert (Nahkampf), Pistole, Sturmgewehr, Schrotflinte (6 Streuschüsse) & Scharfschützengewehr (extrem präzise), Granaten (wurfbar), Schutzweste (-40% Schaden), Verbandskasten (+20 HP), Sandsäcke – Ausrüstung gibt's im Mods-Menü
- **Mods-Menü** (Taste `M`): Flugmodus, Kreativmodus, Monster aus, Immer Tag, Kein Fallschaden + Militär-Loadout
- **Äpfel**: droppen gelegentlich beim Laub-Abbauen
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
12. **Goldblock** = 9 Goldbarren (rückcraftbar), **Lampe** = 1 Gold + 1 Glas, **Wolle** = 3 Laub
13. Tipp: **Sandsäcke** (4 Sand = 2) bauen Schutzwall gegen Zombies
14. Tipp: Auf **TNT schießen** zündet es sofort – Kettenreaktionen möglich!
15. Tipp: **Granaten werfen** = Granate in die Hand nehmen und Linksklick – Achtung, eigene Schäden!
16. Tipp: **Creeper** zischen, bevor sie explodieren – dann schnell wegrennen!

## Tests

Headless-Logiktests (Node.js, keine Abhängigkeiten):

```bash
npm test
```

123 Tests decken ab: Weltgenerierung (Terrain, Wasser, Bäume, Dörfer, Schnee, Gold-/Diamanterz), Physik/Kollision, Fallschaden (mit/ohne Mod), Raycast, Abbauen/Platzieren, Inventar & Crafting, Schusswaffen & Munition (Streuung, Sniper), Granaten, Nahkampf, Mob-KI (Sichtlinien-Check, Skelett-Fernkampf, Creeper-Explosion), Rüstungsschutz, Schaden/Tod, Essen, Spawn-Logik, Tag/Nacht, TNT-Explosionen, Kills-Zähler.

## Technik

- Reines JavaScript + WebGL2 (eigene Mini-Engine: Chunk-Meshing, Chunk-Culling, Fog, Face-Shading)
- Prozedurale Texturen (Canvas-Atlas) und Sounds (WebAudio-Oszillatoren)
- Deterministische Weltgenerierung (Value-Noise + Hash) – Chunks sind nach Entladen sauber regenerierbar, Edits werden persistiert
- Debug-Hook `window.__vc` (im Browser: Zustand prüfen, Items geben, Mobs spawnen, Teleport)
