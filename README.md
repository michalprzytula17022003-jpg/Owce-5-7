# Strzyżenie Owiec | 5–7 lat

Minecraft Education • MakeCode • wersja 1.1.0 • zajęcia 45 min

Wersja dla dzieci, które jeszcze nie czytają: bloczki z obrazkami w zakładce **OWCE**. Kilof buduje zagrodę z farbiarnią, miecz wypuszcza owce i zaczyna strzyżenie (prawy przycisk, w powietrze). Wersja dla 8–10 lat: [Owce-8-10](https://github.com/michalprzytula17022003-jpg/Owce-8-10).

## Jak dodać

W MakeCode: **Nowy projekt → Rozszerzenia** i wklej `https://github.com/michalprzytula17022003-jpg/Owce-5-7`. Stary projekt trzyma starą wersję, więc zawsze zakładaj nowy.

## Przebieg gry

| Co robi dziecko | Co się dzieje |
| --- | --- |
| ▶️ zielony przycisk | Dziecko dostaje kilof i miecz. |
| ⛏️ kilof, prawy przycisk | Zagroda z farbiarnią i 5 farb. Dziecko maluje 5 owiec-wzorów, po pomalowaniu: „BRAWO! Teraz miecz!”. |
| 🗡️ miecz, prawy przycisk | 80 owiec chodzi po zagrodzie, odliczanie 3‑2‑1, minuta strzyżenia z samymi nożycami. Co 20 s owce przyspieszają 1,5 raza, co 8 s wełna odrasta. Potem wynik, fajerwerki i znów kilof z mieczem. |
| `zagroda` / `graj` na czacie | To samo co kilof / miecz, zapas dla prowadzącego. |

Gdy dziecku nie wychodzi kilof i miecz: zamień kapelusz ⛏️ kilof na **przy poleceniu czatu** `zagroda`, a 🗡️ miecz na **przy poleceniu czatu** `graj`, bloczki ze środka przenieś bez zmian. Dziecko wpisuje wtedy na czacie (T) `zagroda`, a potem `graj`.

Punkty za wełnę: 🔴 1, 🟡 2, 🟢 5, 🔵 10. ⚫ czarna owca wybucha i zeruje punkty. Na liście bloczka 🐑 liczba przy kolorze to właśnie punkty.

## Pełny kod (3 części)

```typescript
owieczki.start(function () {
    owieczki.narzedzia()
})
owieczki.gdyKilof(function () {
    owieczki.zagroda()
})
owieczki.gdyMiecz(function () {
    owieczki.owce(OwcaKolor.Czerwona)
    owieczki.owce(OwcaKolor.Zolta)
    owieczki.owce(OwcaKolor.Zielona)
    owieczki.owce(OwcaKolor.Niebieska)
    owieczki.owce(OwcaKolor.Czarna)
    owieczki.strzyzenie()
    owieczki.koniec()
})
```

Na start dziecko dostaje trzy puste kapelusze: ▶️ start, ⛏️ kilof, 🗡️ miecz. Każdy 🐑 dodaje owce jednego koloru (🔴 24, 🟡 20, 🟢 12, 🔵 8, ⚫ 16, razem 80). Same 🐑 bez ✂️ pokazują owce w zagrodzie, ale bez gry.

## Pakiet Owce-Pakiet (raz na komputer, potrzebny do punktów)

Ten sam pakiet co w wersji 8–10. `Owce-Pakiet.mcpack` liczy punkty za wełnę i wybuch czarnej owcy, pilnuje, kiedy owce są pomalowane, oraz ma wyrzutnie pełne kolorowych rakiet. MakeCode wysyła komendy w starej wersji, w której nie da się sprawdzić wełny w ekwipunku, dlatego robi to pakiet.

1. Pobierz `Owce-Pakiet.mcpack` z tego repozytorium i kliknij go dwa razy. Minecraft Education sam go zaimportuje.
2. W ustawieniach świata wejdź w **Pakiety zachowań** i włącz **Strzyżenie Owiec: punkty i fajerwerki**.
3. Wyeksportowany potem świat ma pakiet w środku.

Bez pakietu punkty się nie liczą (na czacie pojawi się przypomnienie), a rakiety są białe.
