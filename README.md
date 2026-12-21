# Owce – Strzyżenie Owiec (Minecraft Education, MakeCode)

Rozszerzenie z różową zakładką **OWCE** do mini-gry dla dzieci.

## Użyj jako rozszerzenia

W MakeCode: **ROZSZERZENIA** → wklej `https://github.com/michalprzytula17022003-jpg/owce` → importuj.

## Szybki test bez rozszerzenia

Plik `wszystko-w-jednym.ts` = silnik + gotowa gra. Nowy projekt (BEZ rozszerzenia owce) → JavaScript → wklej całość → ▶.

## Gra

Polecenia czatu: `zagroda` (buduje zagrodę i farbiarnię), `graj` (runda gry).
Najpierw pomaluj 5 owiec w farbiarni – gra klonuje je jako kolorowe stado.

Punkty za kłębek wełny: czerwona 1, żółta 2, zielona 5, niebieska 10. Czarna wybucha i zeruje punkty.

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
