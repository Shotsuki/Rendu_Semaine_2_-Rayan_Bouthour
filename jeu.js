const canvas = document.querySelector("canvas")
const dessin = canvas.getContext("2d")
const score = document.querySelector("#score")
const depart = document.querySelector("#depart")
const fin = document.querySelector("#fin")

const joueur = { x: 0, couleur: "#ff7e20", nom: "VOUS" }
const bot = { x: 0, couleur: "#54d9ff", nom: "BOT" }
const hauteur = 760
const altitude = 640
let largeur
let etoiles = []
let rochers = []
let enCours = false
let botEnVie = true
let gauche = false
let droite = false
let temps = 0
let distanceProchaineVague = 0
let cibleBot = 0
let reaction = 0
let derniereImage = 0

function hasard(min, max) {
    return min + Math.random() * (max - min)
}

function redimensionner() {
    canvas.width = window.innerWidth * window.devicePixelRatio
    canvas.height = window.innerHeight * window.devicePixelRatio
    const ancienneLargeur = largeur
    largeur = Math.max(360, hauteur * canvas.width / canvas.height)
    dessin.scale(canvas.width / largeur, canvas.height / hauteur)

    if (ancienneLargeur) {
        const rapport = largeur / ancienneLargeur
        joueur.x *= rapport
        bot.x *= rapport
        cibleBot *= rapport
        for (const roche of rochers) {
            roche.x *= rapport
        }
    } else {
        joueur.x = largeur * 0.35
        bot.x = largeur * 0.65
    }

    etoiles = []
    for (let i = 0; i < largeur / 5; i++) {
        etoiles.push({ x: hasard(0, largeur), y: hasard(0, hauteur), taille: hasard(0.4, 1.7) })
    }
}

function commencer() {
    joueur.x = largeur * 0.35
    bot.x = largeur * 0.65
    cibleBot = bot.x
    reaction = 0
    botEnVie = true
    rochers = []
    distanceProchaineVague = 0
    temps = 0
    score.textContent = "Score 0"
    depart.hidden = true
    fin.hidden = true
    enCours = true
}

function terminer() {
    enCours = false
    const resultat = document.querySelector("#resultat")
    resultat.textContent = botEnVie ? "Vous avez perdu" : "Vous avez gagné"
    document.querySelector("#scoreFinal").textContent = "Score final : " + Math.floor(temps)
    fin.hidden = false
}

function creerVague() {
    const vague = []
    const nombre = Math.max(1, Math.floor(largeur / 210))
    for (let essai = 0; essai < 30 && vague.length < nombre; essai++) {
        const rayon = hasard(23, 49)
        const x = hasard(rayon - 12, largeur - rayon + 12)
        let placeLibre = true
        for (const autre of vague) {
            if (Math.abs(x - autre.x) < rayon + autre.rayon + 86) {
                placeLibre = false
            }
        }
        if (placeLibre) {
            vague.push({ x: x, y: -52, rayon: rayon, angle: hasard(0, 6.28) })
        }
    }
    rochers.push(...vague)
    distanceProchaineVague = hasard(205, 295) + Math.max(0, 100 - temps * 6)
}

function choisirPassage(roche) {
    const marge = roche.rayon + 36
    const passageGauche = roche.x - marge
    const passageDroite = roche.x + marge
    if (passageGauche < 24) return passageDroite
    if (passageDroite > largeur - 24) return passageGauche
    if (bot.x < roche.x) return passageGauche
    return passageDroite
}

function piloterBot(duree) {
    if (reaction > 0) {
        reaction -= duree
        return
    }

    if (bot.x !== cibleBot) {
        const pas = 335 * duree
        if (bot.x < cibleBot) {
            bot.x = Math.min(bot.x + pas, cibleBot)
        } else {
            bot.x = Math.max(bot.x - pas, cibleBot)
        }
        return
    }

    for (const roche of rochers) {
        const distance = altitude - roche.y
        if (distance > 0 && distance < 320 && Math.abs(roche.x - bot.x) < roche.rayon + 23) {
            cibleBot = choisirPassage(roche)
            reaction = hasard(0.13, 0.33)
            return
        }
    }
}

function touche(fusee, roche) {
    const dx = roche.x - fusee.x
    const dy = roche.y - altitude
    return Math.hypot(dx, dy + 23) < roche.rayon + 7 ||
           Math.hypot(dx, dy + 6) < roche.rayon + 13 ||
           Math.hypot(dx, dy - 12) < roche.rayon + 13 ||
           Math.hypot(Math.abs(dx) - 16, dy - 19) < roche.rayon + 6
}

function avancer(duree) {
    temps += duree
    score.textContent = "Score " + Math.floor(temps)
    const vitesse = Math.min(750, 185 + temps * 12)
    distanceProchaineVague -= vitesse * duree
    if (distanceProchaineVague <= 0) creerVague()

    for (const roche of rochers) {
        roche.y += vitesse * duree
    }
    rochers = rochers.filter(roche => roche.y < hauteur + roche.rayon)

    if (gauche) joueur.x -= 370 * duree
    if (droite) joueur.x += 370 * duree
    joueur.x = Math.max(24, Math.min(largeur - 24, joueur.x))
    if (botEnVie) piloterBot(duree)

    for (const roche of rochers) {
        if (touche(joueur, roche)) {
            terminer()
            return
        }
        if (botEnVie && touche(bot, roche)) botEnVie = false
    }
}

function cercle(x, y, rayon, couleur) {
    dessin.fillStyle = couleur
    dessin.beginPath()
    dessin.arc(x, y, rayon, 0, Math.PI * 2)
    dessin.fill()
}

function polygone(points, couleur) {
    dessin.fillStyle = couleur
    dessin.beginPath()
    for (const point of points) {
        dessin.lineTo(point[0], point[1])
    }
    dessin.closePath()
    dessin.fill()
}

function dessinerRoche(roche) {
    dessin.save()
    dessin.translate(roche.x, roche.y)
    dessin.scale(roche.rayon, roche.rayon)
    cercle(0, 0, 1, "#62576a")
    cercle(-0.06, -0.10, 0.88, "#a6918a")
    cercle(-0.18, -0.22, 0.73, "#c6ada0")
    dessin.rotate(roche.angle + temps * 0.4)
    cercle(-0.33, -0.32, 0.25, "#887377")
    cercle(0.39, 0.14, 0.31, "#796771")
    cercle(-0.29, 0.48, 0.14, "#917c7b")
    cercle(0.28, -0.51, 0.10, "#907778")
    dessin.restore()
}

function dessinerFusee(fusee) {
    dessin.save()
    dessin.translate(fusee.x, altitude)
    const couleur = fusee.couleur
    const flamme = 54 + 6 * Math.sin(temps * 35)
    polygone([[-9,24],[0,flamme],[9,24]], couleur)
    polygone([[-5,24],[0,42],[5,24]], "#fff4b8")
    polygone([[-22,27],[-20,11],[0,-9],[20,11],[22,27],[0,17]], couleur)
    dessin.fillStyle = "#576781"
    dessin.fillRect(-10, 19, 20, 9)
    polygone([[0,-34],[-9,-19],[-14,-3],[-11,22],[11,22],[14,-3],[9,-19]], "#f0f5ff")
    polygone([[0,-34],[-10,-16],[10,-16]], couleur)
    cercle(0, -3, 9, "#192841")
    cercle(0, -3, 6, couleur)
    cercle(-2, -5, 2, "white")
    dessin.fillStyle = couleur
    dessin.fillRect(-12, 14, 24, 5)
    if (!enCours && fin.hidden) {
        dessin.textAlign = "center"
        dessin.font = "bold 18px Figtree, sans-serif"
        dessin.fillText(fusee.nom, 0, -48)
    }
    dessin.restore()
}

function animer(maintenant) {
    const duree = Math.min(0.033, (maintenant - derniereImage) / 1000)
    derniereImage = maintenant
    if (enCours) avancer(duree)

    dessin.clearRect(0, 0, largeur, hauteur)
    for (const etoile of etoiles) {
        if (fin.hidden) etoile.y = (etoile.y + 24 * etoile.taille * duree) % hauteur
        cercle(etoile.x, etoile.y, etoile.taille, "white")
    }
    for (const roche of rochers) dessinerRoche(roche)
    if (botEnVie) dessinerFusee(bot)
    dessinerFusee(joueur)
    requestAnimationFrame(animer)
}

window.addEventListener("keydown", function (event) {
    if (event.code === "Space" && !depart.hidden) commencer()
    if (event.code === "ArrowLeft") gauche = true
    if (event.code === "ArrowRight") droite = true
})

window.addEventListener("keyup", function (event) {
    if (event.code === "ArrowLeft") gauche = false
    if (event.code === "ArrowRight") droite = false
})

window.addEventListener("blur", function () {
    gauche = false
    droite = false
})

document.querySelector("#recommencer").addEventListener("click", commencer)
window.addEventListener("resize", redimensionner)
redimensionner()
requestAnimationFrame(animer)

/* pour le fait de mettre une fusée et le fait de mettre des astéroides, je suis allé voir sur internet. 
j'ai également fait des recherches pour les collisions sur les objets, aucune ia n'a cepandant été utiliée pour ça (j'ai jugé bon de le préciser).
sinon pour tout le reste (que ce soit sur ce fichier ou sur menu.js) j'ai fait le code entièrement par moi même (à quelques méthodes trop précises près) */