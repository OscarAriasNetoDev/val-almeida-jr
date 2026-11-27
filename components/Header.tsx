"use client";

import { useState } from "react";
import Link from "next/link";
import Icon from "./Icon";
import { LangToggle, Logo, SocialLinks } from "./ui";
import { useLang } from "./LangProvider";
import { useModal } from "./useModal";
import { I18N } from "@/lib/data";

const DESTINOS = ["/#artistas", "/acervo", "/#contato"];

function NavLinks({ onClick }: { onClick?: () => void }) {
  const { lang } = useLang();
  return DESTINOS.map((href, i) => (
    <Link key={href} href={href} onClick={onClick}>
      {I18N[lang].nav[i]}
    </Link>
  ));
}

function MobileMenu({ onClose }: { onClose: () => void }) {
  const { lang } = useLang();
  const ref = useModal(onClose);
  return (
    <div ref={ref} className="mmenu" role="dialog" aria-modal="true" aria-label="Menu">
      <button className="close" onClick={onClose} aria-label={I18N[lang].close}>
        <Icon name="x" size={26} />
      </button>
      <nav>
        <NavLinks onClick={onClose} />
      </nav>
      <div className="mlang">
        <LangToggle />
      </div>
    </div>
  );
}

export default function Header() {
  const [menu, setMenu] = useState(false);

  return (
    <>
      <header className="hd">
        <div className="container-wide hd-inner">
          <Link className="hd-logo" href="/">
            <Logo tone="dark" priority />
          </Link>
          <nav className="hd-nav">
            <NavLinks />
          </nav>
          <div className="hd-right">
            <LangToggle />
            <SocialLinks />
            <button className="hd-burger" onClick={() => setMenu(true)} aria-label="Menu">
              <Icon name="menu" size={22} />
            </button>
          </div>
        </div>
      </header>
      {/* Fora do <header>: o backdrop-filter dele prenderia o position: fixed do
          menu à altura do topo. */}
      {menu && <MobileMenu onClose={() => setMenu(false)} />}
    </>
  );
}
