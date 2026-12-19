const boutonMenu = document.querySelector("#menu")
const liens = document.querySelector("#liens")
const boutonTheme = document.querySelector("#theme")

function afficherMenu(ouvert) {
    liens.hidden = !ouvert
    boutonMenu.setAttribute("aria-expanded", ouvert)
}

boutonMenu.addEventListener("click", function () {
    afficherMenu(liens.hidden)
})

liens.addEventListener("click", function () {
    afficherMenu(false)
})

function afficherTheme(theme) {
    document.body.classList.toggle("clair", theme === "Light")
    boutonTheme.textContent = theme
}

boutonTheme.addEventListener("click", function () {
    if (boutonTheme.textContent === "Dark") {
        afficherTheme("Light")
    } else {
        afficherTheme("Dark")
    }
    localStorage.setItem("themeOuterWilds", boutonTheme.textContent)
})

afficherTheme(localStorage.getItem("themeOuterWilds") || "Dark")
