import * as Notifications from 'expo-notifications';
import * as Print from 'expo-print';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Linking, Platform, Pressable, Settings, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { A_EVITER, ARGENT_DISPARU, ETAPES, FICHE, GESTES, NUMEROS } from './src/content';
import { calculLiquide, Etat, useEtat } from './src/store';

type Vue = 'preparer' | 'fiche' | 'crise' | 'papier';
const ROUGE = '#d4231a';

export default function App() {
  const [etat, setEtat] = useEtat();
  const [vue, setVue] = useState<Vue>('preparer');
  // Liens zero://crise, zero://fiche… : ouvrent directement une vue (raccourcis, captures).
  useEffect(() => {
    const ouvrir = (url?: string | null) => {
      const v = url?.replace(/^zero:\/\//, '').split(/[/?#]/)[0] as Vue;
      if (v && ['preparer', 'fiche', 'crise', 'papier'].includes(v)) setVue(v);
    };
    Linking.getInitialURL().then(ouvrir).catch(() => {});
    // Captures : `simctl launch … -ZeroVue crise` passe la vue par NSUserDefaults, sans la boîte « Ouvrir dans Zero ? ».
    if (Platform.OS === 'ios') {
      const v = Settings.get('ZeroVue');
      if (typeof v === 'string') ouvrir('zero://' + v);
    }
    const sub = Linking.addEventListener('url', (e) => ouvrir(e.url));
    return () => sub.remove();
  }, []);
  const nuit = vue === 'crise';
  const c = nuit ? sombre : clair;
  const faits = GESTES.filter((_, i) => etat.gestes[i]).length;
  const maj = (f: (e: Etat) => Etat) => setEtat((e) => f(e));

  return (
    <SafeAreaProvider>
      <SafeAreaView style={[s.page, { backgroundColor: c.bg }]} edges={['top', 'left', 'right']}>
        <StatusBar style={nuit ? 'light' : 'dark'} />
        <View style={s.wrap}>
          <View style={s.top}>
            <Text style={[s.logo, { color: c.ink }]}>Zero<Text style={{ color: ROUGE }}>.</Text></Text>
            <Text style={{ color: c.mute }}>Préparation : {faits} sur 14</Text>
          </View>
          <View style={[s.bar, { backgroundColor: c.soft }]}>
            <View style={{ width: `${(faits / 14) * 100}%`, height: '100%', backgroundColor: c.ink }} />
          </View>
          <View style={s.nav}>
            {([['preparer', 'Préparer'], ['fiche', 'Fiche'], ['crise', 'Ça arrive'], ['papier', 'Papier']] as [Vue, string][]).map(([v, l]) => (
              <Pressable key={v} onPress={() => setVue(v)} accessibilityRole="tab" accessibilityState={{ selected: vue === v }}
                style={[s.tab, vue === v && { borderBottomColor: v === 'crise' ? ROUGE : c.ink }]}>
                <Text style={[s.tabT, { color: v === 'crise' ? ROUGE : vue === v ? c.ink : c.mute }]}>{l}</Text>
              </Pressable>
            ))}
          </View>
        </View>
        <ScrollView contentContainerStyle={s.wrap} keyboardShouldPersistTaps="handled">
          {vue === 'preparer' && <Preparer etat={etat} maj={maj} c={c} allerCrise={() => setVue('crise')} />}
          {vue === 'fiche' && <Fiche etat={etat} maj={maj} c={c} />}
          {vue === 'crise' && <Crise etat={etat} maj={maj} c={c} />}
          {vue === 'papier' && <Papier etat={etat} maj={maj} c={c} />}
          <Text style={[s.note, { color: c.mute, marginTop: 40, marginBottom: 30 }]}>
            Zero garde tout sur cet appareil. Rien n'est envoyé. Contenu général, pas un conseil juridique ou financier.
          </Text>
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

type P = { etat: Etat; maj: (f: (e: Etat) => Etat) => void; c: typeof clair };

function Case({ fait, texte, onPress, c, grand }: { fait: boolean; texte: string; onPress: () => void; c: typeof clair; grand?: boolean }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="checkbox" accessibilityState={{ checked: fait }} style={s.case}>
      <View style={[s.box, { borderColor: c.ink, backgroundColor: fait ? c.ink : 'transparent' }]}>
        {fait && <Text style={{ color: c.bg, fontWeight: '700' }}>✓</Text>}
      </View>
      <Text style={[grand ? s.grand : s.gras, { color: fait ? c.mute : c.ink, flex: 1, textDecorationLine: fait ? 'line-through' : 'none' }]}>{texte}</Text>
    </Pressable>
  );
}

function Avert({ c }: { c: typeof clair }) {
  return (
    <View style={[s.avert, { borderColor: c.ink }]}>
      <Text style={{ color: c.ink }}><Text style={s.gras}>Jamais ici :</Text> mots de passe, codes PIN, numéros de carte, mot de code familial.</Text>
    </View>
  );
}

function Champ({ label, value, onChange, c, clavier, multi }: { label: string; value?: string; onChange: (t: string) => void; c: typeof clair; clavier?: 'phone-pad' | 'decimal-pad'; multi?: boolean }) {
  return (
    <View style={{ flex: 1, marginBottom: 10 }}>
      <Text style={[s.label, { color: c.mute }]}>{label}</Text>
      <TextInput value={value ?? ''} onChangeText={onChange} keyboardType={clavier} multiline={multi} accessibilityLabel={label}
        style={[s.input, { borderColor: c.line, color: c.ink, minHeight: multi ? 80 : 46 }]} placeholderTextColor={c.mute} />
    </View>
  );
}

function Preparer({ etat, maj, c, allerCrise }: P & { allerCrise: () => void }) {
  const [ouvert, setOuvert] = useState<number | null>(null);
  const k = calculLiquide(etat.cash);
  let groupe = '';
  return (
    <View>
      <Pressable onPress={allerCrise} style={s.hero} accessibilityRole="button">
        <Text style={s.heroT}>Ça arrive</Text>
        <Text style={s.heroS}>Banque, cartes ou applis en panne. On vous guide heure par heure.</Text>
      </Pressable>
      <Text style={[s.h1, { color: c.ink }]}>Préparer le foyer</Text>
      <Text style={[s.lead, { color: c.mute }]}>Un après-midi suffit. Cochez au fur et à mesure, Zero s'en souvient.</Text>
      <Avert c={c} />
      {GESTES.map((g, i) => {
        const titre = g.groupe !== groupe ? (groupe = g.groupe) : null;
        return (
          <View key={i}>
            {titre && <Text style={[s.grp, { color: c.mute }]}>{titre}</Text>}
            <View style={[s.item, { borderTopColor: c.line }]}>
              <Case fait={!!etat.gestes[i]} texte={g.titre} c={c} onPress={() => maj((e) => ({ ...e, gestes: { ...e.gestes, [i]: !e.gestes[i] } }))} />
              <Pressable onPress={() => setOuvert(ouvert === i ? null : i)} style={{ marginLeft: 40, minHeight: 32, justifyContent: 'center' }}>
                <Text style={{ color: c.mute }}>{ouvert === i ? '▾ ' + g.pourquoi : '▸ Pourquoi'}</Text>
              </Pressable>
            </View>
            {i === 0 && (
              <View style={[s.carte, { backgroundColor: c.soft }]}>
                <Text style={[s.gras, { color: c.ink }]}>Combien garder pour une semaine</Text>
                <Text style={[s.note, { color: c.mute, marginBottom: 10 }]}>Additionnez une semaine de courses, carburant et pharmacie. Sans chiffres, Zero propose un repère : 90 € par adulte et 40 € par enfant.</Text>
                {[[['a', 'Adultes'], ['e', 'Enfants']], [['c', 'Courses (€)'], ['ca', 'Carburant (€)']], [['ph', 'Pharmacie (€)'], ['o', 'Autre (€)']]].map((ligne, j) => (
                  <View key={j} style={{ flexDirection: 'row', gap: 10 }}>
                    {ligne.map(([cle, l]) => (
                      <Champ key={cle} label={l} c={c} clavier="decimal-pad" value={etat.cash[cle as keyof Etat['cash']]}
                        onChange={(t) => maj((e) => ({ ...e, cash: { ...e.cash, [cle]: t } }))} />
                    ))}
                  </View>
                ))}
                <Text style={[s.gros, { color: c.ink }]}>{k.total} €</Text>
                <Text style={[s.note, { color: c.mute }]}>{k.parDefaut ? 'Repère par défaut, à affiner avec vos dépenses.' : 'Calculé sur vos dépenses.'}</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
                  {([[k.b20, 20], [k.b10, 10], [k.b5, 5]] as const).filter(([n]) => n > 0).map(([n, v]) => (
                    <Text key={v} style={[s.billet, { borderColor: c.ink, color: c.ink }]}>{n} × {v} €</Text>
                  ))}
                </View>
                <Text style={[s.note, { color: c.mute, marginTop: 10 }]}>Repères publics : Pays-Bas, 70 € par adulte et 30 € par enfant pour 3 jours ; Suède, environ 1 000 couronnes par adulte pour une semaine.</Text>
              </View>
            )}
          </View>
        );
      })}
    </View>
  );
}

function Paire({ id, label, etat, maj, c }: P & { id: string; label: string }) {
  const v = etat.fiche[id] ?? {};
  const set = (k: 'n' | 't') => (t: string) => maj((e) => ({ ...e, fiche: { ...e.fiche, [id]: { ...e.fiche[id], [k]: t } } }));
  return (
    <View>
      <Text style={[s.gras, { color: c.ink, marginBottom: 4 }]}>{label}</Text>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Champ label="Nom, n° de contrat" value={v.n} onChange={set('n')} c={c} />
        <Champ label="Téléphone" value={v.t} onChange={set('t')} c={c} clavier="phone-pad" />
      </View>
    </View>
  );
}

function Fiche(p: P) {
  const { etat, maj, c } = p;
  return (
    <View>
      <Text style={[s.h1, { color: c.ink }]}>Fiche foyer</Text>
      <Text style={[s.lead, { color: c.mute }]}>Les numéros qu'on ne retrouve plus quand l'appli de la banque ne s'ouvre pas. Rien n'est obligatoire.</Text>
      <Avert c={c} />
      {FICHE.map(([titre, champs]) => (
        <View key={titre}>
          <Text style={[s.h2, { color: c.ink }]}>{titre}</Text>
          {champs.map(([id, l]) => <Paire key={id} id={id} label={l} {...p} />)}
          {titre === 'Santé' && <Champ label="Traitements à ne pas interrompre" multi c={c} value={etat.fiche.trt?.n} onChange={(t) => maj((e) => ({ ...e, fiche: { ...e.fiche, trt: { n: t } } }))} />}
          {titre === 'Proches' && ([['rv1', 'Point de rendez-vous près de chez vous'], ['rv2', 'Point de rendez-vous loin de chez vous']] as const).map(([id, l]) => (
            <Champ key={id} label={l} c={c} value={etat.fiche[id]?.n} onChange={(t) => maj((e) => ({ ...e, fiche: { ...e.fiche, [id]: { n: t } } }))} />
          ))}
        </View>
      ))}
      <Text style={[s.h2, { color: c.ink }]}>Prélèvements</Text>
      <Text style={[s.note, { color: c.mute, marginBottom: 8 }]}>Chaque facture, sa date et un autre moyen de la payer.</Text>
      {etat.prel.map((ligne, i) => (
        <View key={i} style={{ flexDirection: 'row', gap: 8 }}>
          {([['x', 'Facture'], ['d', 'Date'], ['m', 'Autre moyen']] as const).map(([k, l]) => (
            <Champ key={k} label={l} c={c} value={ligne[k]} onChange={(t) => maj((e) => ({ ...e, prel: e.prel.map((q, j) => (j === i ? { ...q, [k]: t } : q)) }))} />
          ))}
        </View>
      ))}
      <Bouton texte="Ajouter une ligne" c={c} creux onPress={() => maj((e) => ({ ...e, prel: [...e.prel, {}] }))} />
    </View>
  );
}

function Bouton({ texte, onPress, c, creux }: { texte: string; onPress: () => void; c: typeof clair; creux?: boolean }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button"
      style={[s.btn, creux ? { borderWidth: 2, borderColor: c.ink } : { backgroundColor: c.ink }]}>
      <Text style={[s.gras, { color: creux ? c.ink : c.bg }]}>{texte}</Text>
    </Pressable>
  );
}

const horodatage = () => {
  const d = new Date();
  return d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' }) + ' ' + d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
};
const appeler = (n: string) => Linking.openURL('tel:' + n.replace(/\s/g, '')).catch(() => {});

function Crise({ etat, maj, c }: P) {
  const [note, setNote] = useState('');
  const et = ETAPES[etat.etape];
  const noter = () => { if (!note.trim()) return; maj((e) => ({ ...e, journal: [...e.journal, { t: horodatage(), x: note.trim() }] })); setNote(''); };
  const mesNums = ['b1', 'b2', 'c1', 'c2', 'ah', 'emp'].filter((k) => etat.fiche[k]?.t).map((k) => [etat.fiche[k].t!, etat.fiche[k].n || FICHE.flatMap((f) => f[1]).find((f) => f[0] === k)![1]]);
  return (
    <View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, marginBottom: 14 }}>
        {ETAPES.map((x, i) => (
          <Pressable key={i} onPress={() => maj((e) => ({ ...e, etape: i }))} style={[s.etape, { borderColor: i === etat.etape ? c.ink : c.line }]}>
            <Text style={[s.gras, { color: i === etat.etape ? c.ink : c.mute }]}>{x.court}</Text>
          </Pressable>
        ))}
      </ScrollView>
      <Text style={[s.h1, { color: c.ink }]}>{et.titre}</Text>
      {et.actions.map((a, j) => {
        const k = etat.etape + '-' + j;
        return (
          <View key={k} style={[s.item, { borderTopColor: c.line }]}>
            <Case grand fait={!!etat.crise[k]} texte={a} c={c} onPress={() => maj((e) => ({ ...e, crise: { ...e.crise, [k]: !e.crise[k] } }))} />
          </View>
        );
      })}
      {etat.etape < 3 && <Bouton texte={'Étape suivante : ' + ETAPES[etat.etape + 1].titre} c={c} onPress={() => maj((e) => ({ ...e, etape: e.etape + 1 }))} />}

      <Text style={[s.h2, { color: c.ink }]}>Journal</Text>
      <Text style={[s.note, { color: c.mute, marginBottom: 8 }]}>La banque, l'assureur ou la police vous demanderont quand et à qui vous avez parlé.</Text>
      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
        <TextInput value={note} onChangeText={setNote} onSubmitEditing={noter} returnKeyType="done" accessibilityLabel="Nouvelle entrée du journal"
          placeholder="Ex. Appelé la banque, dossier n° 4821" placeholderTextColor={c.mute}
          style={[s.input, { flex: 1, borderColor: c.line, color: c.ink }]} />
        <Bouton texte="Noter" c={c} onPress={noter} />
      </View>
      {[...etat.journal].reverse().map((l, i) => (
        <View key={i} style={[s.log, { borderTopColor: c.line }]}>
          <Text style={[s.gras, { color: c.ink }]}>{l.t}</Text>
          <Text style={{ color: c.ink, flex: 1 }}>{l.x}</Text>
        </View>
      ))}

      <View style={s.alerte}>
        <Text style={[s.h2, { color: ROUGE, marginTop: 0 }]}>De l'argent a disparu</Text>
        {ARGENT_DISPARU.map(([g, t], i) => (
          <Text key={i} style={{ color: c.ink, marginBottom: 10, fontSize: 17 }}>{i + 1}. <Text style={s.gras}>{g}</Text>{t}</Text>
        ))}
        <Text style={[s.gras, { color: c.ink }]}>Une banque ne vous demande jamais de valider une opération ni de lire un code au téléphone.</Text>
      </View>

      <Text style={[s.h2, { color: c.ink }]}>Numéros</Text>
      {[...NUMEROS.map((n) => [n[0], n[1]]), ...mesNums].map(([n, l], i) => (
        <Pressable key={i} onPress={() => appeler(n)} accessibilityRole="button" style={[s.num, { borderColor: c.line }]}>
          <Text style={[s.numT, { color: c.ink }]}>{n}</Text>
          <Text style={{ color: c.mute }}>{l}</Text>
        </Pressable>
      ))}

      <Text style={[s.h2, { color: c.ink }]}>À ne pas faire</Text>
      {A_EVITER.map((t, i) => <Text key={i} style={{ color: c.ink, marginBottom: 6 }}>• {t}</Text>)}
    </View>
  );
}

const esc = (t?: string) => String(t ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]!));

function feuille(etat: Etat) {
  const k = calculLiquide(etat.cash);
  const ligne = (l: string, v?: string) => `<p>${esc(l)} : <b>${esc(v) || '______________________'}</b></p>`;
  return `<html><head><meta charset="utf-8"><style>body{font-family:-apple-system,Helvetica,sans-serif;font-size:11px;margin:28px}h1{font-size:20px;margin:0}h3{font-size:12px;border-bottom:2px solid #000;margin:14px 0 4px}p,li{margin:2px 0}ul{padding-left:16px;margin:0}</style></head><body>
  <h1>Zero. Fiche foyer</h1>
  <h3>Les 14 gestes</h3><ul>${GESTES.map((g, i) => `<li>${etat.gestes[i] ? '☑' : '☐'} ${esc(g.titre)}</li>`).join('')}</ul>
  <h3>Liquide pour une semaine</h3><p><b>${k.total} €</b> en petites coupures</p>
  ${FICHE.map(([t, fs]) => `<h3>${t}</h3>` + fs.map(([id, l]) => ligne(l, [etat.fiche[id]?.n, etat.fiche[id]?.t].filter(Boolean).join(', '))).join('')).join('')}
  <h3>Santé et proches</h3>${ligne('Traitements', etat.fiche.trt?.n)}${ligne('Rendez-vous près de chez vous', etat.fiche.rv1?.n)}${ligne('Rendez-vous loin de chez vous', etat.fiche.rv2?.n)}
  <h3>Prélèvements</h3>${etat.prel.filter((p) => p.x).map((p) => `<p>${esc(p.x)}, le ${esc(p.d)}, sinon : ${esc(p.m)}</p>`).join('') || '<p>______________________</p>'}
  <h3>Numéros</h3>${NUMEROS.map((n) => `<p><b>${n[0]}</b> ${n[1]}</p>`).join('')}
  <p style="margin-top:12px"><b>Ne jamais écrire ici mots de passe, codes ni mot de code familial.</b></p></body></html>`;
}

function Papier({ etat, maj, c }: P) {
  const [msg, setMsg] = useState('');
  const rappel = async () => {
    try {
      const { granted } = await Notifications.requestPermissionsAsync();
      if (!granted) { setMsg('Notifications refusées. Vous pouvez les activer dans Réglages.'); return; }
      await Notifications.cancelAllScheduledNotificationsAsync();
      await Notifications.scheduleNotificationAsync({
        content: { title: 'Zero', body: 'Trois mois ont passé. Vérifiez vos réserves et réimprimez la fiche foyer.' },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(Date.now() + 90 * 864e5) },
      });
      setMsg('Rappel programmé dans 3 mois.');
    } catch { setMsg("Le rappel n'a pas pu être programmé."); }
  };
  return (
    <View>
      <Text style={[s.h1, { color: c.ink }]}>Sur papier</Text>
      <Text style={[s.lead, { color: c.mute }]}>Le téléphone peut s'éteindre, la feuille non. Imprimez-la ou enregistrez-la en PDF, et rangez-la avec le liquide.</Text>
      <Bouton texte="Imprimer ou enregistrer en PDF" c={c} onPress={() => Print.printAsync({ html: feuille(etat) }).catch(() => {})} />
      <Bouton texte="J'ai vérifié mes réserves aujourd'hui" c={c} creux onPress={() => maj((e) => ({ ...e, verif: new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) }))} />
      <Text style={[s.note, { color: c.mute, marginBottom: 10 }]}>{etat.verif ? 'Dernière vérification : ' + etat.verif : 'Aucune vérification notée.'}</Text>
      <Bouton texte="Me rappeler dans 3 mois" c={c} creux onPress={rappel} />
      {!!msg && <Text style={[s.note, { color: c.mute }]}>{msg}</Text>}
    </View>
  );
}

const clair = { bg: '#ffffff', ink: '#111111', mute: '#5c5c5c', line: '#dedede', soft: '#f3f3f1' };
const sombre = { bg: '#000000', ink: '#ffffff', mute: '#b5b5b5', line: '#333333', soft: '#141414' };

const s = StyleSheet.create({
  page: { flex: 1 },
  wrap: { paddingHorizontal: 18 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 8, paddingBottom: 8 },
  logo: { fontSize: 28, fontWeight: '700' },
  bar: { height: 8, borderRadius: 4, overflow: 'hidden', marginBottom: 6 },
  nav: { flexDirection: 'row', marginBottom: 12 },
  tab: { flex: 1, paddingVertical: 12, alignItems: 'center', borderBottomWidth: 3, borderBottomColor: 'transparent', minHeight: 44 },
  tabT: { fontWeight: '700', fontSize: 15 },
  hero: { backgroundColor: ROUGE, borderRadius: 14, padding: 22, marginBottom: 22 },
  heroT: { color: '#fff', fontSize: 30, fontWeight: '700' },
  heroS: { color: '#fff', fontSize: 16, marginTop: 4 },
  h1: { fontSize: 32, fontWeight: '700', marginBottom: 8, marginTop: 4 },
  h2: { fontSize: 22, fontWeight: '700', marginTop: 28, marginBottom: 8 },
  lead: { fontSize: 17, marginBottom: 16 },
  avert: { borderWidth: 2, borderRadius: 10, padding: 12, marginBottom: 12 },
  grp: { fontSize: 13, fontWeight: '700', marginTop: 22, marginBottom: 4 },
  item: { borderTopWidth: 1, paddingVertical: 12 },
  case: { flexDirection: 'row', gap: 12, alignItems: 'flex-start', minHeight: 44 },
  box: { width: 28, height: 28, borderWidth: 2, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  gras: { fontWeight: '700', fontSize: 17 },
  grand: { fontSize: 19 },
  carte: { borderRadius: 12, padding: 16, marginVertical: 12 },
  label: { fontSize: 14, marginBottom: 3 },
  input: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, fontSize: 16 },
  gros: { fontSize: 44, fontWeight: '700', marginTop: 6 },
  billet: { borderWidth: 2, borderRadius: 6, paddingHorizontal: 10, paddingVertical: 6, fontWeight: '700' },
  note: { fontSize: 14 },
  btn: { borderRadius: 8, paddingHorizontal: 16, minHeight: 46, alignItems: 'center', justifyContent: 'center', marginVertical: 8 },
  etape: { borderWidth: 2, borderRadius: 8, paddingHorizontal: 12, minHeight: 44, justifyContent: 'center' },
  log: { borderTopWidth: 1, paddingVertical: 8, flexDirection: 'row', gap: 12 },
  alerte: { borderLeftWidth: 6, borderLeftColor: ROUGE, paddingLeft: 14, marginTop: 28 },
  num: { borderWidth: 1, borderRadius: 10, padding: 12, marginBottom: 8 },
  numT: { fontSize: 22, fontWeight: '700' },
});
