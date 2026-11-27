"use client";

import { useEffect, useState } from "react";
import { Logo, SocialLinks } from "./ui";
import { useLang } from "./LangProvider";
import { EMAIL_DEV, ENDERECO, MAPS_URL, NOME, TELEFONES } from "@/lib/contato";
import { I18N } from "@/lib/data";

export default function Footer() {
  const { lang } = useLang();
  const t = I18N[lang];
  const pt = lang === "pt";
  // Parte do ano do build, igual no HTML pronto e no navegador, e só depois da
  // montagem troca pelo ano corrente.
  const [ano, setAno] = useState(process.env.NEXT_PUBLIC_ANO_DO_BUILD);
  useEffect(() => setAno(String(new Date().getFullYear())), []);

  return (
    <footer className="ft">
      <div className="container-wide ft-inner">
        <div className="ft-logo">
          <Logo tone="light" />
        </div>
        <div>
          <h4>{pt ? "Endereço" : "Address"}</h4>
          <p>
            <a href={MAPS_URL} target="_blank" rel="noopener noreferrer">
              {ENDERECO.linha1}
              <br />
              {ENDERECO.bairro} · {ENDERECO.cidade} · {ENDERECO.uf}
              <br />
              {ENDERECO.cep}
            </a>
          </p>
          <p className="ft-tel">
            {TELEFONES.map((tel) => (
              <a key={tel.href} href={tel.href}>
                {tel.texto}
              </a>
            ))}
          </p>
        </div>
        <div>
          <h4>{pt ? "Horário" : "Hours"}</h4>
          <p>
            {t.hours}
            <br />
            {t.byAppointment}
          </p>
          {/* Mesma ordem do contato: as redes vêm abaixo do horário. */}
          <SocialLinks className="ft-social" />
        </div>
      </div>
      <div className="container-wide ft-bottom">
        <span>
          © {ano} {NOME}. {pt ? "Todos os direitos reservados." : "All rights reserved."}
        </span>
        <span>{pt ? "Desde 1987" : "Since 1987"}</span>
        <span className="ft-dev">
          {pt ? "Gostou deste site? Fale com quem desenvolveu:" : "Like this website? Contact the developer:"}{" "}
          <a href={`mailto:${EMAIL_DEV}`}>{EMAIL_DEV}</a>
        </span>
      </div>
    </footer>
  );
}
