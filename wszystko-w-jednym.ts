// Strzyżenie Owiec 5–7 | 1.1.0 | Minecraft Education
/**
 * Owce – bloczki z obrazkami dla dzieci 5–7 lat (Strzyżenie Owiec)
 */
enum OwcaKolor {
    //% block="🔴 1"
    Czerwona = 0,
    //% block="🟡 2"
    Zolta = 1,
    //% block="🟢 5"
    Zielona = 2,
    //% block="🔵 10"
    Niebieska = 3,
    //% block="⚫ 💥"
    Czarna = 4
}

//% color="#C2185B" weight=99 icon="\uf1b0" block="Owce"
namespace owieczki {
    const NAZWA = ["czerwona", "zolta", "zielona", "niebieska", "czarna"]
    const WELNA = ["red_wool", "yellow_wool", "lime_wool", "blue_wool", "black_wool"]
    const FARBA = ["red_dye", "yellow_dye", "lime_dye", "blue_dye", "black_dye"]
    const WZOR_X = [-8, -4, 0, 4, 8] // gdzie w farbiarni stoi owca-wzór danego koloru
    const ILE = [24, 20, 12, 8, 16] // razem 80 owiec, najmniej tych za najwięcej punktów
    const PKT = [1, 2, 5, 10, 0]
    const znacznik = "SrodekOwiec"

    let srodek: Position = null
    let predkosc = 1 // ile razy szybciej niż na starcie
    let liczy = false
    let krok = 0
    let pakiet = false // pakiet Owce-Pakiet liczy wełnę (MakeCode nie umie hasitem)
    let czekaNaFarby = false // po zagrodzie: czy pilnować, aż dziecko zużyje farby
    let miejsce = 0 // ile owiec już wypuszczono
    let stado = false // owce są w zagrodzie
    let ostatnieOwce = 0 // kiedy skończył się ostatni bloczek 🐑 (bloczki jednego kliknięcia idą tuż po sobie)
    let zagrano = false // strzyżenie się odbyło, koniec może pokazać wynik
    let wGrze = false // trwa strzyżenie
    let przerwij = false // runda ma się szybko skończyć: nowa zagroda
    let buduje = false

    // ===== pomocnicze =====
    // MakeCode wysyła komendy w starej składni: execute <kto> <x y z> <komenda>.
    function xyz(x: number, y: number, z: number): string {
        return (srodek.getValue(Axis.X) + x) + " " + (srodek.getValue(Axis.Y) + y) + " " + (srodek.getValue(Axis.Z) + z)
    }
    function p(x: number, y: number, z: number): Position {
        return positions.add(srodek, pos(x, y, z))
    }
    function bryla(x: number, y: number, z: number, a: number, b: number, c: number, m: string) {
        player.execute("fill " + xyz(x, y, z) + " " + xyz(a, b, c) + " " + m)
    }
    function klocek(x: number, y: number, z: number, m: string) {
        player.execute("setblock " + xyz(x, y, z) + " " + m)
    }
    function ja(): TargetSelector {
        return mobs.target(LOCAL_PLAYER)
    }
    function zegar(): number {
        return gameplay.timeQuery(TimeQuery.GameTime)
    }
    function doChwili(t: number) {
        while (zegar() < t && !przerwij) loops.pause(50)
    }
    function duzyNapis(tytul: string, opis: string) {
        gameplay.title(ja(), tytul, opis)
    }
    function napisz(tytul: string, opis: string) {
        player.execute("title @s times 5 60 10")
        duzyNapis(tytul, opis)
    }
    function dzwiek(nazwa: string) {
        player.execute("playsound " + nazwa + " @s")
    }
    function wokol(typ: string, dx: number, dz: number, r: number, filtr: string): string {
        return "@e[type=" + typ + ",x=" + (srodek.getValue(Axis.X) + dx) + ",y=" + srodek.getValue(Axis.Y) +
            ",z=" + (srodek.getValue(Axis.Z) + dz) + ",r=" + r + filtr + "]"
    }
    function gracze(filtr: string): string {
        return wokol("player", 0.5, 0.5, 40, filtr)
    }
    // Pod ziemią jest skrytka na złoty blok: tak kod sprawdza warunki w grze.
    function warunek(kto: string): boolean {
        klocek(2, -3, 2, "air")
        player.execute("execute " + kto + " ~ ~ ~ setblock " + xyz(2, -3, 2) + " gold_block")
        const jest = blocks.testForBlock(GOLD_BLOCK, p(2, -3, 2))
        klocek(2, -3, 2, "air")
        return jest
    }
    function obok(tu: Position): boolean {
        if (!srodek) return false
        const dx = tu.getValue(Axis.X) - srodek.getValue(Axis.X)
        const dy = tu.getValue(Axis.Y) - srodek.getValue(Axis.Y)
        const dz = tu.getValue(Axis.Z) - srodek.getValue(Axis.Z)
        return Math.abs(dx) <= 30 && Math.abs(dz) <= 30 && dy >= -3 && dy <= 25
    }
    // Stojak pod ziemią pamięta środek zagrody, bo po ponownym uruchomieniu kod zapomina wszystko.
    function znajdzSrodek(): boolean {
        const przed = player.position()
        player.execute("tp @s @e[type=armor_stand,name=" + znacznik + ",c=1]")
        loops.pause(300)
        const po = player.position()
        if (przed.getValue(Axis.Y) - po.getValue(Axis.Y) < 2) return false
        srodek = positions.add(po, pos(0, 3, 0))
        player.teleport(przed)
        return true
    }
    function sprawdzPakiet(): boolean {
        player.execute("tag @s remove owcePakiet")
        player.execute("function owce/test")
        return warunek(gracze(",tag=owcePakiet"))
    }

    // Za każdy kłębek wełny: punkty, a kłębek znika. Czarna wełna: wybuch i punkty od zera.
    function sprawdz(k: number) {
        if (k == OwcaKolor.Czarna) {
            if (warunek(gracze(pakiet ? ",tag=bum" : ",hasitem={item=black_wool}"))) {
                player.execute("execute " + gracze("") + " ~ ~ ~ particle minecraft:huge_explosion_emitter ~ ~1 ~")
                dzwiek("random.explode")
                player.execute(pakiet ? "tag @s remove bum" : "clear @s black_wool")
                player.execute("scoreboard players set @s punkty 0")
                player.execute("title @s times 0 30 10")
                duzyNapis("§cBUM!", "0")
            }
        } else {
            const kto = gracze(",hasitem={item=" + WELNA[k] + "}")
            player.execute("scoreboard players add " + kto + " punkty " + PKT[k])
            player.execute("clear " + kto + " " + WELNA[k] + " -1 1")
        }
    }

    loops.forever(function () {
        if (srodek && liczy) {
            // funkcja z pakietu: punkty za każdy kolor, czarna wełna daje znacznik "bum"
            if (pakiet) player.execute("function owce/punkty")
            if (!pakiet || krok % 3 == 0) sprawdz(pakiet ? OwcaKolor.Czarna : krok % 5)
            krok += 1
        } else {
            // funkcja z pakietu daje znacznik "pofarbowane", gdy dziecko zużyło wszystkie farby
            if (czekaNaFarby && !wGrze) {
                player.execute("function owce/farby")
                if (warunek(gracze(",tag=pofarbowane"))) {
                    czekaNaFarby = false
                    napisz("§aBRAWO!", "Teraz miecz!")
                    dzwiek("random.levelup")
                }
            }
            loops.pause(500)
        }
    })

    // ===== zagroda z farbiarnią =====
    function zagrodaWokol() {
        if (wGrze) {
            // Trwa runda: kończymy ją, żeby nowa zagroda nie mieszała się z owcami.
            przerwij = true
            napisz("Stop!", "")
            const t = zegar() + 100
            while (wGrze && zegar() < t) loops.pause(100)
        }
        while (buduje) loops.pause(100)
        buduje = true
        czekaNaFarby = false
        przerwij = false
        liczy = false
        const tu = player.position()
        if (!srodek) znajdzSrodek()
        const nowa = !obok(tu)
        if (nowa) srodek = tu
        gameplay.setGameMode(CREATIVE, ja())
        napisz(nowa ? "Buduję zagrodę..." : "Odnawiam zagrodę...", "")
        player.execute("kill @e[type=sheep,tag=owca]")
        blocks.fill(AIR, p(-23, 0, -23), p(23, 10, 23), FillOperation.Replace)
        blocks.fill(GRASS, p(-23, -1, -23), p(23, -1, 23), FillOperation.Replace)
        blocks.fill(STONE_BRICKS, p(-17, -1, -17), p(17, -1, 17), FillOperation.Replace)
        // w środku trawa: owce ją skubią i odrasta im wełna
        blocks.fill(GRASS, p(-16, -1, -16), p(16, -1, 16), FillOperation.Replace)
        bryla(-17, 0, -17, 17, 0, -17, "oak_fence")
        bryla(-17, 0, 17, 17, 0, 17, "oak_fence")
        bryla(-17, 0, -17, -17, 0, 17, "oak_fence")
        bryla(17, 0, -17, 17, 0, 17, "oak_fence")
        // znacznik środka pod ziemią
        player.execute("kill " + wokol("armor_stand", 0, 0, 6, ",name=" + znacznik))
        klocek(0, -4, 0, "stone")
        bryla(0, -3, 0, 0, -2, 0, "air")
        player.execute("summon armor_stand " + znacznik + " " + xyz(0.5, -3, 0.5))
        // farbiarnia: 5 owiec na postumentach z wełny w kolorze, na jaki trzeba je pomalować
        for (let k = 0; k < 5; k++) {
            klocek(WZOR_X[k], -1, -20, WELNA[k])
            klocek(WZOR_X[k], 2, -20, WELNA[k])
            // pomalowany wzór zostaje przy ponownej zagrodzie
            if (!warunek(wokol("sheep", WZOR_X[k] + 0.5, -19.5, 1.5, ""))) {
                player.execute("summon sheep " + xyz(WZOR_X[k] + 0.5, 0, -19.5) + " spawn_adult")
            }
            player.execute("effect " + wokol("sheep", WZOR_X[k] + 0.5, -19.5, 2, "") + " slowness 99999 255 true")
            player.execute("clear @s " + FARBA[k])
            player.execute("give @s " + FARBA[k] + " 1")
        }
        player.execute("scoreboard objectives add punkty dummy Punkty")
        player.execute("scoreboard objectives add wartosc dummy Wartosc")
        for (let k = 0; k < 5; k++) player.execute("scoreboard players set " + NAZWA[k] + " wartosc " + PKT[k])
        player.execute("scoreboard objectives setdisplay sidebar punkty")
        player.execute("scoreboard players set @s punkty 0")
        player.execute("difficulty peaceful")
        player.execute("gamerule dofiretick false")
        player.execute("time set day")
        player.execute("kill " + wokol("item", 0, 0, 30, ""))
        player.execute("tp @s " + xyz(0.5, 0, -22.5) + " facing " + xyz(0.5, 0, -17))
        buduje = false
        player.execute("tag @s remove pofarbowane")
        czekaNaFarby = sprawdzPakiet()
        napisz("Pomaluj owce!", czekaNaFarby ? "" : "Potem miecz!")
        dzwiek("random.levelup")
    }

    // ===== runda =====
    // Bloczki działają pod kapeluszem 🗡️ albo pod "przy poleceniu czatu", więc każdy sam sprawdza, co trzeba.
    function brakZagrody(): boolean {
        if (srodek || znajdzSrodek()) return false
        napisz("Najpierw kilof!", "albo czat: zagroda")
        dzwiek("note.bass")
        return true
    }

    function strzyz(sekundy: number) {
        player.execute("title @s times 0 22 4")
        for (let i = 3; i > 0 && !przerwij; i--) {
            const t = zegar()
            duzyNapis("" + i, "")
            dzwiek("note.pling")
            doChwili(t + 20)
        }
        if (przerwij) return
        napisz("START!", "")
        // wejście do zagrody z samymi nożycami (mieczem i kilofem dałoby się psuć owce i płot)
        player.execute("tp @s " + xyz(0.5, 0, 0.5))
        player.execute("spawnpoint @s " + xyz(0, 0, 0))
        player.execute("clear @s diamond_sword")
        player.execute("clear @s iron_pickaxe")
        for (let k = 0; k < 5; k++) player.execute("clear @s " + WELNA[k])
        player.execute("give @s shears 1")
        player.execute("scoreboard players set @s punkty 0")
        player.execute("tag @s remove bum")
        gameplay.setGameMode(SURVIVAL, ja())
        pakiet = sprawdzPakiet()
        if (!pakiet) player.say("Punkty liczy pakiet Owce-Pakiet: włącz go w ustawieniach świata (Pakiety zachowań).")
        liczy = true
        predkosc = 1
        const startT = zegar()
        const koniecT = startT + sekundy * 20
        let nastepne = startT + 400
        let odrost = startT + 160
        let sek = -1
        while (!przerwij && zegar() < koniecT) {
            const zostalo = Math.max(0, Math.ceil((koniecT - zegar()) / 20))
            if (zostalo != sek) {
                sek = zostalo
                player.execute("title @s actionbar " + zostalo)
            }
            // co 20 s owce przyspieszają 1,5 raza (speed: każdy poziom +20%)
            if (zegar() >= nastepne) {
                nastepne += 400
                if (predkosc < 4) {
                    predkosc *= 1.5
                    player.execute("effect @e[type=sheep,tag=owca] speed 99999 " + (Math.round((predkosc - 1) / 0.2) - 1) + " true")
                    player.execute("title @s times 0 25 5")
                    duzyNapis("§eSzybciej!", "")
                    dzwiek("random.orb")
                }
            }
            // co 8 s ostrzyżone owce odzyskują wełnę (to samo zdarzenie, co po zjedzeniu trawy)
            if (zegar() >= odrost) {
                odrost += 160
                player.execute("event entity @e[type=sheep,tag=owca] minecraft:on_eat_block")
            }
            loops.pause(100)
        }
        doChwili(zegar() + 40) // dolicz wełnę podniesioną w ostatniej chwili
        liczy = false
        zagrano = !przerwij
    }

    function sprzataj() {
        liczy = false
        if (stado) {
            player.execute("kill @e[type=sheep,tag=owca]")
            loops.pause(1500) // owce zostawiają łupy chwilę po zniknięciu
            player.execute("kill " + wokol("item", 0, 0, 25, ""))
            stado = false
        }
        player.execute("clear @s shears")
        player.execute("time set day")
        gameplay.setGameMode(CREATIVE, ja())
        narzedzia()
    }

    function linie(para: number, co: string) {
        if (para == 0) {
            bryla(-21, 0, -22, 21, 0, -22, co)
            bryla(-21, 0, 22, 21, 0, 22, co)
        } else {
            bryla(-22, 0, -21, -22, 0, 21, co)
            bryla(22, 0, -21, 22, 0, 21, co)
        }
    }
    // Kolorowe rakiety z pakietu Owce-Pakiet, bez niego białe.
    function fajerwerki() {
        player.execute("time set midnight")
        player.execute("structure load owce:pokaz " + xyz(-22, 0, -22))
        loops.pause(150)
        const jest = !blocks.testForBlock(AIR, p(-22, 0, -20))
        for (let i = 0; i < 10 && !przerwij; i++) {
            const t = zegar()
            if (jest) {
                linie(i % 2, "redstone_block 0 replace air -1")
            } else {
                for (let k = 0; k < 8; k++) {
                    const a = randint(-21, 21)
                    if (k % 2 == 0) player.execute("summon fireworks_rocket " + xyz(a, 1, k % 4 == 0 ? -22 : 22))
                    else player.execute("summon fireworks_rocket " + xyz(k % 4 == 1 ? -22 : 22, 1, a))
                }
            }
            doChwili(t + 3)
            if (jest) linie(i % 2, "air 0 replace redstone_block -1")
            doChwili(t + 12)
        }
        doChwili(zegar() + 60)
        if (jest) {
            linie(0, "air")
            linie(1, "air")
        }
        player.execute("time set day")
    }

    // ===== przedmioty =====
    // Dziecko klika wiele razy, a MakeCode ustawia te kliki w kolejce. Te sprzed końca pracy pomijamy.
    // Słowo na czacie robi to samo co klik. To zapas dla prowadzącego.
    function gdyKlik(przedmiot: number, slowo: string, handler: () => void) {
        let wolneOd = 0
        let pracuje = false
        const zrob = function () {
            if (pracuje || zegar() < wolneOd) return
            pracuje = true
            handler()
            wolneOd = zegar() + 40
            pracuje = false
        }
        player.onItemInteracted(przedmiot, zrob)
        player.onChat(slowo, function () {
            // W tle, bo inaczej MakeCode trzyma następne słowo w kolejce do końca rundy.
            loops.runInBackground(zrob)
        })
    }

    /**
     * Start: to, co tu włożysz, dzieje się od razu po zielonym przycisku
     */
    //% block="▶️ start"
    //% weight=100
    export function start(handler: () => void) {
        loops.runInBackground(handler)
    }

    /**
     * Daje kilof (zagroda) i miecz (gra)
     */
    //% block="🎒 narzędzia"
    //% weight=95
    export function narzedzia() {
        player.execute("replaceitem entity @s slot.hotbar 0 iron_pickaxe")
        player.execute("replaceitem entity @s slot.hotbar 1 diamond_sword")
    }

    /**
     * Gdy użyjesz żelaznego kilofa (prawy przycisk, w powietrze)
     */
    //% block="⛏️ kilof"
    //% weight=90
    export function gdyKilof(handler: () => void) {
        gdyKlik(IRON_PICKAXE, "zagroda", handler)
    }

    /**
     * Gdy użyjesz diamentowego miecza (prawy przycisk, w powietrze)
     */
    //% block="🗡️ miecz"
    //% weight=85
    export function gdyMiecz(handler: () => void) {
        gdyKlik(DIAMOND_SWORD, "graj", function () {
            if (!brakZagrody()) handler()
        })
    }

    /**
     * Buduje zagrodę z farbiarnią i daje 5 farb
     */
    //% block="🏡 zagroda"
    //% weight=80
    export function zagroda() {
        zagrodaWokol()
    }

    /**
     * Wypuszcza owce w tym kolorze. Liczba to punkty za wełnę, ⚫ wybucha i zeruje punkty.
     */
    //% block="🐑 $kolor"
    //% kolor.defl=OwcaKolor.Czerwona
    //% weight=75
    export function owce(kolor: OwcaKolor) {
        if (przerwij || wGrze || brakZagrody()) return
        while (buduje) loops.pause(100)
        // pierwszy 🐑 z kliknięcia: nowe stado zamiast starego
        if (!stado || zegar() - ostatnieOwce > 60) {
            player.execute("kill @e[type=sheep,tag=owca]")
            miejsce = 0
            stado = true
            zagrano = false
            czekaNaFarby = false
        }
        const nazwa = "owca_" + NAZWA[kolor]
        player.execute("structure save " + nazwa + " " + xyz(WZOR_X[kolor] - 1, 0, -21) + " " + xyz(WZOR_X[kolor] + 1, 1, -19) + " true disk false")
        for (let i = 0; i < ILE[kolor] && !przerwij; i++) {
            // 80 miejsc w siatce 9 x 9 co 3 kratki (bez środka, tam staje dziecko); skok o 37 miesza kolory
            const t = (miejsce * 37) % 80
            const g = t < 40 ? t : t + 1
            const x = (g % 9) * 3 - 12 + Math.floor(miejsce / 80)
            const z = Math.floor(g / 9) * 3 - 12
            miejsce += 1
            player.execute("structure load " + nazwa + " " + xyz(x - 1, 0, z - 1) + " 0_degrees none true false")
        }
        player.execute("tag " + wokol("sheep", 0.5, 0.5, 18, ",tag=!owca") + " add " + NAZWA[kolor])
        player.execute("tag @e[type=sheep,tag=" + NAZWA[kolor] + "] add owca")
        // kopie przejmują spowolnienie wzorca z farbiarni, więc je zdejmujemy
        player.execute("effect @e[type=sheep,tag=" + NAZWA[kolor] + "] clear")
        ostatnieOwce = zegar()
    }

    /**
     * Odliczanie i minuta strzyżenia. Co 20 sekund owce przyspieszają, wełna odrasta. Potem znów kilof i miecz.
     */
    //% block="✂️ strzyżenie"
    //% weight=70
    export function strzyzenie() {
        if (przerwij || wGrze || brakZagrody()) return
        if (!stado) {
            napisz("Najpierw owce!", "")
            dzwiek("note.bass")
            return
        }
        wGrze = true
        strzyz(60)
        sprzataj()
        wGrze = false
    }

    /**
     * Wynik i fajerwerki
     */
    //% block="🎆 koniec"
    //% weight=65
    export function koniec() {
        if (przerwij || !zagrano) return
        zagrano = false
        player.execute("title @s times 5 80 10")
        player.execute('titleraw @s subtitle {"rawtext":[{"text":"Punkty: "},{"score":{"name":"*","objective":"punkty"}}]}')
        player.execute("title @s title §6BRAWO!")
        dzwiek("random.levelup")
        fajerwerki()
    }
}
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
