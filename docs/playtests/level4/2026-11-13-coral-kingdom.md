# Missione 4 — Coral Kingdom

Costruita e integrata nel gioco il 13 novembre 2026. La copia HTML consegnata quel giorno funzionava anche senza Internet. [Gioco completo](../../../index.html)

## Giocare

Scegli MISSION 4 — CORAL KINGDOM dal menu, poi Ines o Mathias.

- Frecce o WASD: nuota in tutte le direzioni.
- X/J: bolle; C/L: siluri a scorta limitata.
- Invio vicino al sottomarino: entra; Invio a bordo: esce.
- P/Esc: pausa; Q dalla pausa: torna al titolo.

Quattro aree: Coral Garden, Kelp Forest, Sunken Ruins, Glowing Deep. Pesci, coralli, alghe, polipi, stelle marine, cavallucci, delfini, razze, seppie e meduse. Sette animali da liberare, seppia robot intermedia e Mega Octopus finale. I robot preannunciano i propri attacchi; gli animali veri sono innocui.

## Verifica eseguita

- 12 controlli di comportamento superati sul sorgente e ripetuti sull'HTML finale: nuoto verticale, arresto, diagonali, entrata/uscita, espulsione dopo distruzione, morte/continua, pausa, ricompense, intro, progressione e boss su entrambi i lati.
- Cinque simulazioni con input normali, senza invulnerabilità, completate con tutti i sette salvataggi. L'ultima usa l'HTML autonomo.

| Eroe | Modalità | Seed | Salvataggi | Morti | Esito |
|---|---|---|---|---|---|
| Ines | Sottomarino | 3 | 7/7 | 0 | Vittoria |
| Ines | Nuoto | 1 | 7/7 | 1 | Vittoria |
| Mathias | Sottomarino | 2 | 7/7 | 0 | Vittoria |
| Mathias | Nuoto | 4 | 7/7 | 1 | Vittoria |
| Mathias | Sottomarino | 5 | 7/7 | 0 | Vittoria |

- Missione 1: confronto tra sorgenti correnti con e senza integrazione M4, risultati identici. Missioni 2–3: stessi risultati deterministici iniziali.
- 37 controlli API e 27 controlli del flusso superati; test del ciclo principale concluso con ALL OK. Le sole segnalazioni nei test API sono le due prove intenzionali con nomi sconosciuti.
- Revisione indipendente: nessun difetto bloccante; il revisore ha verificato anche checkpoint, arrivi dei nemici dai due lati, ricompense a quote diverse e selezione con 1–4 missioni.
- Nel browser: verificati caricamento, salita, discesa, entrata/uscita, pausa, selezione M4 e colpi al boss. Nessun errore o warning nella console osservata.
- Ispezionate immagini reali delle quattro aree, del sottomarino, del boss e del menu.

## Scelte di realizzazione

I controlli subacquei usano l'API dei veicoli esistente e registrazioni dedicate. Le modifiche condivise riguardano manifest, selezione delle missioni e istruzioni della pausa. La cartella non usa Git: copie dei file precedenti e impronte dei sorgenti sono conservate nella cartella di lavoro della chat. Le modifiche contemporanee a Missione 1 sono state preservate.

Le ricompense conservano il ritardo di raccolta di dieci frame già previsto dal motore. La durata di 6–9 minuti nel progetto era indicativa per una persona: il bot ottimizzato impiega circa 1,5–2 minuti. La difficoltà rimane una valutazione di gioco, non una misura garantita. L'audio riusa il sintetizzatore del gioco; non è stata eseguita una valutazione d'ascolto umana.

## Riprodurre i controlli

Dalla cartella del gioco:

```sh
node tools/mission4/test.mjs controls
node tools/mission4/sim.mjs 0 1 swim
node tools/mission4/sim.mjs 1 2 sub
python3 build.py
```

Gli script `tools/mission4/runtime.mjs`, `sim.mjs` e `gallery.mjs` sono strumenti di verifica, non vengono inclusi nel gioco.
