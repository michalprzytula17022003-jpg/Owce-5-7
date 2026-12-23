# Owce – Strzyżenie Owiec (Minecraft Education, MakeCode)

Wersja 1.0.0. Rozszerzenie z różową zakładką **OWCE** do mini-gry dla dzieci.

## Użyj jako rozszerzenia

W MakeCode: **Nowy projekt → ROZSZERZENIA** → wklej `https://github.com/michalprzytula17022003-jpg/owce` → importuj.
Stary projekt trzyma starą wersję rozszerzenia, więc po każdej aktualizacji zakładaj nowy projekt.

## Szybki test bez rozszerzenia

Plik `wszystko-w-jednym.ts` = silnik + gotowa gra. Nowy projekt (BEZ rozszerzenia owce) → JavaScript → wklej całość → ▶.

## Gra

| Wpisz na czacie (T) | Co się dzieje |
| --- | --- |
| `zagroda` | Buduje zagrodę i farbiarnię wokół Ciebie. Na starej zagrodzie lub obok niej odnawia ją w tym samym miejscu (także po ponownym ▶). W trakcie rundy najpierw ją kończy. |
| `graj` | Stado, odliczanie, runda, wynik. Wpisane w trakcie rundy zaczyna od nowa. |

Najpierw pomaluj 5 owiec w farbiarni – gra klonuje je jako kolorowe stado. Pomalowane owce zostają przy następnym `zagroda`.

Punkty za kłębek wełny: czerwona 1, żółta 2, zielona 5, niebieska 10. Czarna wybucha i zeruje punkty.

- Owce biegają po dwóch torach w przeciwne strony i co 20 sekund trochę przyspieszają.
- Najlepszy wynik zapisuje się jako **Rekord** (widać go na końcu rundy i w liście graczy pod Tab). „NOWY REKORD!”, gdy go pobijesz.
- Bloczek **fajerwerki**: 16 salw z 43 wyrzutni dookoła zagrody.

## Pakiet z fajerwerkami (raz na komputer)

`Owce-Fajerwerki.mcpack` ma gotowe wyrzutnie pełne kolorowych rakiet. Komendą nie da się zrobić kolorowej rakiety, dlatego są w pakiecie.

1. Pobierz `Owce-Fajerwerki.mcpack` z tego repozytorium i kliknij go dwa razy. Minecraft Education sam go zaimportuje.
2. W ustawieniach świata wejdź w **Pakiety zachowań** i włącz **Strzyżenie Owiec: fajerwerki**.
3. Wyeksportowany potem świat ma pakiet w środku.

Bez pakietu gra też działa, ale rakiety są białe. Na czacie pojawi się wtedy jedna podpowiedź.

### Kod startowy dla dziecka (wklej w widoku JavaScript i przełącz na Bloki)

```typescript
player.onChat("zagroda", function () {
})
player.onChat("graj", function () {
    owce.odliczanie(3)
    owce.wejdz()
    owce.graj(60)
    if (true) {
    } else {
    }
    owce.koniec()
})
```

### Rozwiązanie (wszystkie misje)

```typescript
player.onChat("zagroda", function () {
    owce.zbudujZagrode()
})
player.onChat("graj", function () {
    owce.wypusc(30, KolorOwcy.Czerwona)
    owce.wypusc(15, KolorOwcy.Zolta)
    owce.wypusc(8, KolorOwcy.Zielona)
    owce.wypusc(4, KolorOwcy.Niebieska)
    owce.wypusc(10, KolorOwcy.Czarna)
    owce.biegajcie(3)
    owce.zaWelne(KolorOwcy.Czerwona, 1)
    owce.zaWelne(KolorOwcy.Zolta, 2)
    owce.zaWelne(KolorOwcy.Zielona, 5)
    owce.zaWelne(KolorOwcy.Niebieska, 10)
    owce.odliczanie(3)
    owce.wejdz()
    owce.graj(60)
    if (owce.mamPunktow(50)) {
        owce.napis("MISTRZ STRZYŻENIA!", "Brawo!")
        owce.fajerwerki()
    } else {
        owce.napis("Spróbuj jeszcze raz", "Celuj w niebieskie!")
    }
    owce.koniec()
})
owce.gdyCzarnaWybuchnie(function () {
    owce.wyzeruj()
    owce.napis("BUM!", "Punkty od zera")
})
```
