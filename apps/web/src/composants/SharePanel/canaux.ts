export type Canal = {
  cle: 'whatsapp' | 'facebook' | 'x' | 'telegram' | 'email';
  sigle: string;
  nom: string;
  href: string;
};

/** De simples liens : aucun script ni traceur d'un réseau social. */
export function canaux(adresse: string, titre: string): Canal[] {
  // Pas de URLSearchParams : il écrit l'espace « + », que les messageries recopient
  const a = encodeURIComponent(adresse);
  const t = encodeURIComponent(titre);
  return [
    {
      cle: 'whatsapp',
      sigle: 'WA',
      nom: 'WhatsApp',
      href: `https://wa.me/?text=${encodeURIComponent(`${titre} ${adresse}`)}`,
    },
    { cle: 'facebook', sigle: 'FB', nom: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${a}` },
    { cle: 'x', sigle: 'X', nom: 'X', href: `https://x.com/intent/tweet?url=${a}&text=${t}` },
    { cle: 'telegram', sigle: 'TG', nom: 'Telegram', href: `https://t.me/share/url?url=${a}&text=${t}` },
    { cle: 'email', sigle: '@', nom: 'Email', href: `mailto:?subject=${t}&body=${a}` },
  ];
}
