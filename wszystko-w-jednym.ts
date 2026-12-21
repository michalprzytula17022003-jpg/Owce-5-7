/**
 * Owce – bloczki do mini-gry Strzyżenie Owiec
 */
enum KolorOwcy {
    //% block="czerwona"
    Czerwona = 0,
    //% block="żółta"
    Zolta = 1,
    //% block="zielona"
    Zielona = 2,
    //% block="niebieska"
    Niebieska = 3,
    //% block="czarna"
    Czarna = 4
}

//% color="#C2185B" weight=99 icon="\uf1b0" block="Owce"
namespace owce {
    const NAZWA = ["czerwona", "zolta", "zielona", "niebieska", "czarna"]
    const WELNA = ["red_wool", "yellow_wool", "lime_wool", "blue_wool", "black_wool"]
    const FARBA = ["red_dye", "yellow_dye", "lime_dye", "blue_dye", "black_dye"]
    const WZOR_X = [-8, -4, 0, 4, 8] // gdzie w farbiarni stoi owca-wzór danego koloru
    const PROMIEN = 10 // owce biegają po okręgu o tym promieniu

    let srodek: Position = null
    let imie = ""
    let punkty = [0, 0, 0, 0, 0]
    let predkosc = 0
    let biegaja = false
    let liczy = false
    let krok = 0
    let gdyBum: () => void = null

    function p(x: number, y: number, z: number): Position {
        return positions.add(srodek, pos(x, y, z))
    }

    function ja(): TargetSelector {
        return mobs.target(LOCAL_PLAYER)
    }

    // komenda wykonana w punkcie zagrody (~ ~ ~ = ten punkt)
    function tam(x: number, y: number, z: number, komenda: string) {
        mobs.execute(ja(), p(x, y, z), komenda)
    }

    // pełne współrzędne punktu zagrody, do komend "execute" wysyłanych przez player.execute
    function xyz(x: number, y: number, z: number): string {
        return (srodek.getValue(Axis.X) + x) + " " + (srodek.getValue(Axis.Y) + y) + " " + (srodek.getValue(Axis.Z) + z)
    }

    // MakeCode podmienia @a/@p na nazwę gracza, więc "@a[...]" psuje składnię; @e[...] nie jest podmieniane
    function gracz(filtr: string): string {
        if (imie == "") imie = player.name()
        return "@e[type=player,name=\"" + imie + "\"," + filtr + "]"
    }

    // czeka według zegara gry (20 tików = 1 s), więc nie zależy tylko od pauzy MakeCode
    function czekaj(sekundy: number) {
        const koniecT = gameplay.timeQuery(TimeQuery.GameTime) + sekundy * 20
        while (gameplay.timeQuery(TimeQuery.GameTime) < koniecT) loops.pause(100)
    }

    function brakZagrody(): boolean {
        if (srodek) return false
        gameplay.title(ja(), "Najpierw: zagroda", "Wpisz w czacie: zagroda")
        return true
    }

    // Wszystkie owce z tagiem "owca" robią krok w bok, patrząc na środek = bieg po okręgu.
    // Mały krok do środka (d) równoważy wychodzenie na zewnątrz, więc trzymają się promienia.
    function ruch() {
        const s = predkosc / 10
        const d = Math.round((PROMIEN - Math.sqrt(PROMIEN * PROMIEN - s * s)) * 10000) / 10000
        const c = (srodek.getValue(Axis.X) + 0.5) + " " + srodek.getValue(Axis.Y) + " " + (srodek.getValue(Axis.Z) + 0.5)
        player.execute("execute as @e[type=sheep,tag=owca] at @s facing " + c +
            " run tp @s ^" + s + " ^ ^" + d + " facing ^" + (s + 4) + " ^ ^0.5")
    }

    // Za każdy kłębek wełny w ekwipunku: punkty, a kłębek znika.
    // Czarna wełna: wybuch i zdarzenie "gdy czarna owca wybuchnie".
    function sprawdz(k: number) {
        if (k == KolorOwcy.Czarna) {
            const flaga = p(0, -3, 0)
            // "execute" tylko przez player.execute: wewnątrz mobs.execute się nie wykonuje
            player.execute("execute if entity " + gracz("hasitem={item=black_wool}") + " run setblock " + xyz(0, -3, 0) + " gold_block")
            if (blocks.testForBlock(GOLD_BLOCK, flaga)) {
                blocks.place(AIR, flaga)
                player.execute("particle minecraft:huge_explosion_emitter ~ ~1 ~")
                player.execute("playsound random.explode @s")
                player.execute("clear @s black_wool")
                if (gdyBum) gdyBum()
            }
        } else if (punkty[k] > 0) {
            const kto = gracz("hasitem={item=" + WELNA[k] + "}")
            player.execute("execute as " + kto + " run scoreboard players add @s punkty " + punkty[k])
            player.execute("execute as " + kto + " run clear @s " + WELNA[k] + " -1 1")
        }
    }

    loops.forever(function () {
        if (srodek && biegaja) ruch()
        if (srodek && liczy) {
            sprawdz(krok % 5)
            krok += 1
        }
        if (!(srodek && (biegaja || liczy))) loops.pause(200)
    })

    /**
     * Buduje zagrodę dla owiec i farbiarnię z 5 owcami do pomalowania
     */
    //% block="zbuduj zagrodę wokół mnie"
    //% weight=100
    export function zbudujZagrode() {
        biegaja = false
        liczy = false
        srodek = player.position()
        imie = player.name()
        tam(0, 0, 0, "kill @e[type=sheep,tag=owca]")
        blocks.fill(AIR, p(-23, 0, -23), p(23, 10, 23), FillOperation.Replace)
        blocks.fill(GRASS, p(-23, -1, -23), p(23, -1, 23), FillOperation.Replace)
        // pas kamienia: trawa nie przejdzie na ziemię, więc ostrzyżone owce nie odrosną
        blocks.fill(STONE_BRICKS, p(-17, -1, -17), p(17, -1, 17), FillOperation.Replace)
        tam(0, 0, 0, "fill ~-16 ~-1 ~-16 ~16 ~-1 ~16 dirt")
        tam(0, 0, 0, "fill ~-17 ~ ~-17 ~17 ~ ~-17 oak_fence")
        tam(0, 0, 0, "fill ~-17 ~ ~17 ~17 ~ ~17 oak_fence")
        tam(0, 0, 0, "fill ~-17 ~ ~-17 ~-17 ~ ~17 oak_fence")
        tam(0, 0, 0, "fill ~17 ~ ~-17 ~17 ~ ~17 oak_fence")
        blocks.place(AIR, p(0, -3, 0))
        // farbiarnia: 5 owiec na postumentach z wełny w kolorze, na jaki trzeba je pomalować
        for (let k = 0; k < 5; k++) {
            tam(WZOR_X[k], -1, -20, "setblock ~ ~ ~ " + WELNA[k])
            tam(WZOR_X[k], 2, -20, "setblock ~ ~ ~ " + WELNA[k])
            // pomalowany wzór zostaje przy ponownym "zagroda"
            const owca = (srodek.getValue(Axis.X) + WZOR_X[k] + 0.5) + " " + srodek.getValue(Axis.Y) + " " + (srodek.getValue(Axis.Z) - 20 + 0.5)
            player.execute("execute positioned " + owca + " unless entity @e[type=sheep,r=1.5] run summon sheep " + owca + " spawn_adult")
            tam(WZOR_X[k], 0, -20, "effect @e[type=sheep,r=2] slowness 99999 255 true")
            player.execute("give @s " + FARBA[k] + " 1")
        }
        player.execute("scoreboard objectives add punkty dummy Punkty")
        player.execute("scoreboard objectives setdisplay sidebar punkty")
        player.execute("scoreboard players set @s punkty 0")
        player.execute("difficulty peaceful")
        player.execute("gamerule dofiretick false")
        player.execute("time set day")
        tam(0, 0, 0, "kill @e[type=item,r=30]")
        tam(0, 0, -23, "tp @s ~ ~ ~ facing ~ ~ ~5")
        gameplay.title(ja(), "Farbiarnia", "Pomaluj owce, potem wpisz: graj")
    }

    /**
     * Klonuje pomalowaną owcę z farbiarni i wypuszcza kopie do zagrody
     */
    //% block="wypuść $ile owiec koloru $kolor"
    //% ile.defl=20
    //% weight=90
    export function wypusc(ile: number, kolor: KolorOwcy) {
        if (brakZagrody()) return
        const nazwa = "owca_" + NAZWA[kolor]
        tam(WZOR_X[kolor], 0, -20, "structure save " + nazwa + " ~-1 ~ ~-1 ~1 ~1 ~1 true disk false")
        for (let i = 0; i < ile; i++) {
            let x = 0
            let z = 0
            // losowe miejsce w pierścieniu 7..13 kratek od środka
            while (x * x + z * z < 49 || x * x + z * z > 169) {
                x = randint(-13, 13)
                z = randint(-13, 13)
            }
            tam(x - 1, 0, z - 1, "structure load " + nazwa + " ~ ~ ~ 0_degrees none true false")
        }
        tam(0, 0, 0, "tag @e[type=sheep,r=16,tag=!owca] add " + NAZWA[kolor])
        tam(0, 0, 0, "tag @e[type=sheep,tag=" + NAZWA[kolor] + "] add owca")
        player.execute("effect @e[type=sheep,tag=owca] slowness 99999 255 true")
    }

    /**
     * Owce biegają w kółko (0 = stoją)
     */
    //% block="owce biegają w kółko z prędkością $v"
    //% v.min=0 v.max=10 v.defl=3
    //% weight=80
    export function biegajcie(v: number) {
        if (brakZagrody()) return
        predkosc = Math.max(0, Math.min(10, v))
        biegaja = predkosc > 0
    }

    /**
     * Ile punktów za jeden kłębek wełny danego koloru
     */
    //% block="za wełnę $kolor dawaj $ile pkt"
    //% ile.defl=1
    //% weight=70
    export function zaWelne(kolor: KolorOwcy, ile: number) {
        punkty[kolor] = ile
    }

    /**
     * Uruchamia się, gdy podniesiesz czarną wełnę
     */
    //% block="gdy czarna owca wybuchnie"
    //% weight=60
    export function gdyCzarnaWybuchnie(handler: () => void) {
        gdyBum = handler
    }

    /**
     * Ustawia moje punkty na 0
     */
    //% block="wyzeruj moje punkty"
    //% weight=55
    export function wyzeruj() {
        player.execute("scoreboard players set @s punkty 0")
    }

    /**
     * Odlicza do startu
     */
    //% block="odliczanie od $od"
    //% od.defl=3
    //% weight=50
    export function odliczanie(od: number) {
        for (let i = od; i > 0; i--) {
            gameplay.title(ja(), "" + i, "Przygotuj nożyce!")
            player.execute("playsound note.pling @s")
            czekaj(1)
        }
        gameplay.title(ja(), "START!", "Strzyż kolorowe owce!")
    }

    /**
     * Przenosi mnie na środek zagrody, daje nożyce i tryb przetrwania
     */
    //% block="wejdź do zagrody z nożycami"
    //% weight=45
    export function wejdz() {
        if (brakZagrody()) return
        player.teleport(p(0, 0, 0))
        tam(0, 0, 0, "spawnpoint @s ~ ~ ~")
        player.execute("give @s shears 1")
        gameplay.setGameMode(SURVIVAL, ja())
    }

    /**
     * Runda gry: liczy punkty za wełnę przez podany czas
     */
    //% block="graj przez $sekundy sekund"
    //% sekundy.defl=60
    //% weight=40
    export function graj(sekundy: number) {
        if (brakZagrody()) return
        for (let k = 0; k < 5; k++) player.execute("clear @s " + WELNA[k])
        wyzeruj()
        liczy = true
        const startT = gameplay.timeQuery(TimeQuery.GameTime)
        let zostalo = sekundy
        while (zostalo > 0) {
            player.execute("title @s actionbar Strzyż owce! Zostało: " + zostalo + " s")
            loops.pause(250)
            zostalo = sekundy - Math.floor((gameplay.timeQuery(TimeQuery.GameTime) - startT) / 20)
        }
        biegaja = false
        gameplay.title(ja(), "KONIEC!", "Liczę punkty...")
        czekaj(2) // dolicz wełnę podniesioną w ostatniej chwili
        liczy = false
    }

    /**
     * Prawda, jeśli mam tyle punktów albo więcej
     */
    //% block="mam co najmniej $ile punktów"
    //% ile.defl=50
    //% weight=30
    export function mamPunktow(ile: number): boolean {
        if (brakZagrody()) return false
        const flaga = p(0, -3, 0)
        blocks.place(AIR, flaga)
        player.execute("execute if entity " + gracz("scores={punkty=" + ile + "..}") + " run setblock " + xyz(0, -3, 0) + " gold_block")
        const jest = blocks.testForBlock(GOLD_BLOCK, flaga)
        blocks.place(AIR, flaga)
        return jest
    }

    /**
     * Duży napis na środku ekranu
     */
    //% block="pokaż napis $tytul|mały napis $podpis"
    //% tytul.defl="MISTRZ STRZYŻENIA!" podpis.defl="Brawo!"
    //% weight=20
    export function napis(tytul: string, podpis: string) {
        gameplay.title(ja(), tytul, podpis)
    }

    /**
     * Owce znikają, zabiera nożyce, wraca tryb kreatywny
     */
    //% block="koniec gry"
    //% weight=10
    export function koniec() {
        biegaja = false
        liczy = false
        if (srodek) {
            tam(0, 0, 0, "kill @e[type=sheep,tag=owca]")
            czekaj(1.5) // owce zostawiają łupy chwilę po zniknięciu
            tam(0, 0, 0, "kill @e[type=item,r=20]")
        }
        player.execute("clear @s shears")
        gameplay.setGameMode(CREATIVE, ja())
    }
}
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
    owce.napis("BOOOM!", "Punkty od zera")
})
