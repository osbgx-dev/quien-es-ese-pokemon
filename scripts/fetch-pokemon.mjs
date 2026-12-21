// Descarga una sola vez los datos de PokeAPI y genera un JSON compacto para el juego.
// Uso: npm run data
// Se ejecuta a mano (no en cada build) para respetar la política de uso justo de PokeAPI.
import { writeFile, mkdir } from 'node:fs/promises';

const ENDPOINT = 'https://graphql.pokeapi.co/v1beta2';
const PAGE = 250;
const OUT = new URL('../src/data/pokemon.json', import.meta.url);

// Formas base de los iniciales de cada generación.
const STARTERS = new Set([
  1, 4, 7, 152, 155, 158, 252, 255, 258, 387, 390, 393, 495, 498, 501,
  650, 653, 656, 722, 725, 728, 810, 813, 816, 906, 909, 912,
]);

const query = (offset) => `{
  pokemonspecies(limit: ${PAGE}, offset: ${offset}, order_by: { id: asc }) {
    id
    name
    generation_id
    is_legendary
    is_mythical
    is_baby
    evolves_from_species_id
    pokemonspeciesnames(where: { language: { name: { _in: ["es", "en"] } } }) {
      name
      language { name }
    }
    pokemons(where: { is_default: { _eq: true } }) {
      pokemontypes(order_by: { slot: asc }) { type { name } }
    }
  }
}`;

async function fetchPage(offset) {
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ query: query(offset) }),
  });
  if (!res.ok) throw new Error(`PokeAPI respondió ${res.status}`);
  const json = await res.json();
  if (json.errors) throw new Error(JSON.stringify(json.errors));
  return json.data.pokemonspecies;
}

const species = [];
for (let offset = 0; ; offset += PAGE) {
  const page = await fetchPage(offset);
  species.push(...page);
  console.log(`  ${species.length} especies…`);
  if (page.length < PAGE) break;
}

const hasChildren = new Set(species.map((s) => s.evolves_from_species_id).filter(Boolean));

const list = species.map((s) => {
  const names = Object.fromEntries(s.pokemonspeciesnames.map((n) => [n.language.name, n.name]));
  const en = names.en ?? s.name;
  const es = names.es ?? en;
  const types = s.pokemons[0]?.pokemontypes.map((t) => t.type.name) ?? [];
  const mon = { id: s.id };
  if (es === en) mon.n = en;
  else Object.assign(mon, { es, en });
  mon.g = s.generation_id;
  mon.t = types;
  if (!s.evolves_from_species_id) mon.b = 1; // primera etapa (o sin evolución)
  if (!hasChildren.has(s.id)) mon.f = 1; // no evoluciona más
  if (s.is_legendary) mon.l = 1;
  if (s.is_mythical) mon.m = 1;
  if (STARTERS.has(s.id)) mon.s = 1;
  return mon;
});

await mkdir(new URL('.', OUT), { recursive: true });
await writeFile(
  OUT,
  JSON.stringify({ source: 'https://pokeapi.co', updated: new Date().toISOString().slice(0, 10), list }),
);
console.log(`Listo: ${list.length} Pokémon en src/data/pokemon.json`);
