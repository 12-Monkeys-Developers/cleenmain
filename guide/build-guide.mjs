/**
 * Génère la source YAML du compendium du guide (src/packs/userguide) à partir des pages HTML de guide/html/fr/.
 *
 * Dans les pages, `@@page:<fichier>@@` devient un lien vers la page du guide, et `@@img:<nom>@@` le chemin de la
 * capture assets/guide/<nom>.webp. Les identifiants sont fixes pour que les liens et les mises à jour restent
 * stables : `npm run guide`, puis `npm run YMLtoLDB` (Foundry fermé).
 *
 * Le nom du journal ne doit pas changer : _showUserGuide (module/common/hooks.js) le retrouve par ce nom pour
 * remplacer le guide importé dans le monde à chaque nouvelle version du système.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "fs"
import yaml from "js-yaml"

const SYSTEM_ID = "cleenmain"
const PACK = "systemuserguidefr"
const PACK_DIR = "userguide"
const JOURNAL_ID = "E6rMq7vL2Z1BeF0H"
const JOURNAL_NAME = "Présentation du Système Clé en main"

/** Pages dans l'ordre du guide : fichier HTML, identifiant de page, titre */
const PAGES = [
  { file: "introduction", id: "vJdJ0dk7gbQdQ1hz", title: "Introduction" },
  { file: "options", id: "hZoRi0FzIfa1zLwv", title: "Options" },
  { file: "personnage", id: "vmPMrFvS4R8xd9nx", title: "Feuilles de personnage" },
  { file: "objets", id: "FNn9FiXyA5XtnWHz", title: "Objets" },
  { file: "pnj", id: "BusevY3WxjButL2T", title: "PNJ" },
  { file: "vehicules", id: "RwCjrQF54jZKrPye", title: "Véhicules" },
  { file: "jets", id: "567E8xDvm7djJnKj", title: "Jets de dés" },
  { file: "combat", id: "HFO1nPZkcjyHylA1", title: "Combat" },
]

let missing = 0

const pageLink = (file) => {
  const page = PAGES.find((p) => p.file === file)
  if (!page) throw new Error(`Page inconnue : ${file}`)
  return `@UUID[Compendium.${SYSTEM_ID}.${PACK}.JournalEntry.${JOURNAL_ID}.JournalEntryPage.${page.id}]{${page.title}}`
}
const imagePath = (name) => {
  const path = `assets/guide/${name}.webp`
  if (!existsSync(path)) {
    console.warn(`Image absente : ${path}`)
    missing++
  }
  return `systems/${SYSTEM_ID}/${path}`
}

const pages = PAGES.map((page, index) => {
  const content = readFileSync(`guide/html/fr/${page.file}.html`, "utf-8")
    .replace(/@@page:([a-z-]+)@@/g, (_, file) => pageLink(file))
    .replace(/@@img:([a-z0-9-]+)@@/g, (_, name) => imagePath(name))
    .trimEnd()
  return {
    _id: page.id,
    name: page.title,
    type: "text",
    title: { show: false, level: 1 },
    image: {},
    text: { format: 1, content },
    video: { controls: true, volume: 0.5 },
    src: null,
    system: {},
    sort: (index + 1) * 100000,
    ownership: { default: -1 },
    flags: {},
    _key: `!journal.pages!${JOURNAL_ID}.${page.id}`,
  }
})

const journal = {
  _id: JOURNAL_ID,
  name: JOURNAL_NAME,
  pages,
  folder: null,
  sort: 0,
  ownership: { default: 0 },
  flags: {},
  _key: `!journal!${JOURNAL_ID}`,
}

const dir = `src/packs/${PACK_DIR}`
if (existsSync(dir)) for (const f of readdirSync(dir)) rmSync(`${dir}/${f}`)
mkdirSync(dir, { recursive: true })
const fileName = `${dir}/journal_Pr_sentation_du_Syst_me_Cl__en_main_${JOURNAL_ID}.yml`
writeFileSync(fileName, yaml.dump(journal, { lineWidth: -1, noRefs: true }))
console.log(`${fileName} : ${pages.length} pages`)
if (missing) console.warn(`${missing} image(s) absente(s)`)
