// Loader do <Image> no build estático, que não tem servidor para otimizar fotos:
// aponta cada obra para a menor versão pronta que cubra a largura pedida. Acima
// da maior, e para o que não é obra (logo), vai o arquivo original.

import { MINIATURAS } from "./miniaturas.mjs";

export default function imageLoader({ src, width }: { src: string; width: number }) {
  const menor = MINIATURAS.find((largura) => width <= largura);
  return menor ? src.replace("/obras/", `/obras/w${menor}/`) : src;
}
