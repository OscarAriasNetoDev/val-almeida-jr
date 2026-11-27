/** Endereço em que o site fica depois de publicado. */
export function urlPublicada(remoto, dominio) {
  if (dominio) return `https://${dominio}/`;
  const [dono, repo] = remoto.replace(/^.*github\.com[:/]/, "").replace(/\.git$/, "").split("/");
  return `https://${dono}.github.io/${repo}/`;
}
