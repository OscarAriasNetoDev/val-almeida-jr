export function slugify(s) {
  return String(s)
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Id de cada obra do catálogo, que é também o nome da imagem: artista + medida
 * (ou título, quando não há medida), com -2, -3… nas repetições.
 */
export function gerarIds(obras) {
  const usados = new Set();
  return obras.map((obra) => {
    const medida =
      obra.alt == null ? (obra.titulo ?? "") : [obra.alt, obra.larg, obra.prof].filter((v) => v != null).join("x");
    const base = [obra.artista, medida].map(slugify).filter(Boolean).join("-");
    let id = base;
    for (let n = 2; usados.has(id); n++) id = `${base}-${n}`;
    usados.add(id);
    return id;
  });
}
