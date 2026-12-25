import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useRef, useState } from 'react';

// Tout reste sur l'appareil. Aucun secret n'est jamais stocké.
export type Etat = {
  gestes: Record<number, boolean>;
  fiche: Record<string, { n?: string; t?: string }>;
  cash: Record<'a' | 'e' | 'c' | 'ca' | 'ph' | 'o', string>;
  crise: Record<string, boolean>;
  journal: { t: string; x: string }[];
  etape: number;
  prel: { x?: string; d?: string; m?: string }[];
  verif?: string;
};

const CLE = 'zero.v1';
export const VIDE: Etat = {
  gestes: {}, fiche: {}, cash: { a: '2', e: '1', c: '', ca: '', ph: '', o: '' },
  crise: {}, journal: [], etape: 0, prel: [{}, {}, {}, {}],
};

export function useEtat() {
  const [etat, setEtat] = useState<Etat>(VIDE);
  const pret = useRef(false);
  useEffect(() => {
    AsyncStorage.getItem(CLE)
      .then((s) => { if (s) setEtat({ ...VIDE, ...JSON.parse(s) }); })
      .catch(() => {})
      .finally(() => { pret.current = true; });
  }, []);
  useEffect(() => {
    if (pret.current) AsyncStorage.setItem(CLE, JSON.stringify(etat)).catch(() => {});
  }, [etat]);
  return [etat, setEtat] as const;
}

const num = (v: string) => Math.max(0, parseFloat(String(v).replace(',', '.')) || 0);

// Repère par défaut : 90 € par adulte, 40 € par enfant pour une semaine.
export function calculLiquide(c: Etat['cash']) {
  const repere = num(c.a) * 90 + num(c.e) * 40;
  const somme = num(c.c) + num(c.ca) + num(c.ph) + num(c.o);
  const total = Math.ceil((somme || repere) / 5) * 5;
  let r = total;
  const b20 = Math.floor((r * 0.6) / 20); r -= b20 * 20;
  const b10 = Math.floor((r * 0.7) / 10); r -= b10 * 10;
  const b5 = Math.ceil(r / 5);
  return { total, parDefaut: !somme, b20, b10, b5 };
}
