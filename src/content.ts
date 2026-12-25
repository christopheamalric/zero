// Contenu de Zero. Sources : guide Tous responsables (gouvernement, 2025), Banque de France,
// cybermalveillance.gouv.fr, guide Mavros Research (déc. 2026). À faire relire avant diffusion.

export type Geste = { groupe: 'Argent' | 'Comptes' | 'Maison'; titre: string; pourquoi: string };

export const GESTES: Geste[] = [
  { groupe: 'Argent', titre: "Garder une semaine d'espèces en petites coupures", pourquoi: "Si les cartes et les distributeurs s'arrêtent, le liquide marche partout. Ne videz pas votre compte pour autant : vos dépôts sont garantis jusqu'à 100 000 € par banque (FGDR), pas l'argent dans un tiroir." },
  { groupe: 'Argent', titre: 'Avoir une deuxième banque et deux réseaux de carte', pourquoi: "Une banque en panne ne doit pas tout bloquer. Gardez quelques semaines de dépenses sur le second compte et, si possible, une carte Visa et une Mastercard." },
  { groupe: 'Argent', titre: 'Imprimer relevés, RIB et numéros au dos des cartes', pourquoi: "Le dernier relevé de chaque compte prouve ce que vous aviez. Rangez-le avec le liquide, à l'abri. Refaites-le tous les trois mois." },
  { groupe: 'Argent', titre: 'Lister les prélèvements et garder un chéquier', pourquoi: "Pour chaque facture : la date et un autre moyen de payer. Demandez à votre employeur comment vous seriez payé si son prestataire de paie tombe." },
  { groupe: 'Comptes', titre: "Double authentification sur la messagerie, la banque et l'opérateur", pourquoi: "Qui contrôle votre boîte mail peut réinitialiser tout le reste. Préférez une clé d'accès (passkey) ou une appli d'authentification au code par SMS." },
  { groupe: 'Comptes', titre: 'Un gestionnaire de mots de passe et les mises à jour automatiques', pourquoi: "Un mot de passe différent et long pour chaque site. Mises à jour automatiques sur téléphone, ordinateur, navigateur et box." },
  { groupe: 'Comptes', titre: 'Protéger votre ligne mobile', pourquoi: "Code PIN sur la carte SIM, mot de passe solide sur l'espace client, et demandez à votre opérateur ce qu'il propose contre le changement frauduleux de SIM." },
  { groupe: 'Comptes', titre: "Protéger vos papiers d'identité", pourquoi: "N'envoyez une copie de pièce d'identité qu'avec un filigrane (outil public : filigrane.beta.gouv.fr). Perte ou vol : déclarez-le tout de suite." },
  { groupe: 'Comptes', titre: 'Ouvrir et sécuriser vos comptes publics', pourquoi: "impots.gouv, ameli, CAF, France Travail : créez-les avant qu'un fraudeur ne le fasse et activez la double authentification quand elle existe." },
  { groupe: 'Comptes', titre: 'Retirer les accès tiers à votre banque', pourquoi: "Agrégateurs, assistants IA, applis de budget que vous n'utilisez plus : retirez leur accès et changez le mot de passe. Un outil externe piraté peut compliquer un remboursement." },
  { groupe: 'Comptes', titre: 'Alertes sur chaque opération, plafonds bas', pourquoi: "Une notification à chaque paiement, connexion et nouveau bénéficiaire. Baissez les plafonds de virement et verrouillez les cartes inutilisées. C'est ce qui vous fait réagir vite." },
  { groupe: 'Comptes', titre: "Convenir d'un mot de code familial", pourquoi: "Ne l'écrivez nulle part, pas même ici. Si un appel « d'un proche » réclame de l'argent sans le donner, raccrochez et rappelez-le sur son numéro." },
  { groupe: 'Maison', titre: '72 heures de réserves et 7 jours de traitements', pourquoi: "6 L d'eau par personne, nourriture sans cuisson, radio à piles, lampe, piles, batterie externe chargée, trousse de secours, réservoir au moins à moitié. Frigo fermé : environ 4 h. Congélateur plein : environ 48 h." },
  { groupe: 'Maison', titre: 'Une soirée test hors ligne', pourquoi: "Coupez wifi et données une soirée. Ouvrez porte et garage sans appli, trouvez un trajet sur une carte hors ligne, retrouvez les numéros sur papier. Sauvegardez photos et fichiers sur un disque débranché." },
];

export const FICHE: [string, [string, string][]][] = [
  ['Argent', [['b1', 'Banque 1'], ['b2', 'Banque 2'], ['c1', 'Carte 1 (téléphone au dos)'], ['c2', 'Carte 2 (téléphone au dos)'], ['ep', 'Épargne, placements'], ['emp', 'Employeur ou service paie']]],
  ['Maison', [['bail', 'Bailleur ou prêt immobilier'], ['ah', 'Assurance habitation'], ['aa', 'Assurance auto'], ['elec', 'Électricité'], ['eau', 'Eau'], ['op', 'Opérateur mobile et box']]],
  ['Santé', [['mut', 'Mutuelle'], ['med', 'Médecin traitant'], ['ph', 'Pharmacie']]],
  ['Proches', [['hr', 'Contact hors région'], ['vois', 'Voisin'], ['eco', 'École ou crèche']]],
];

export const ETAPES: { court: string; titre: string; actions: string[] }[] = [
  { court: 'Heure 1', titre: 'Première heure', actions: ["Ralentissez. Passez par l'appli officielle de la banque ou le numéro au dos de la carte.", 'Ignorez tout lien reçu par SMS ou mail au sujet de la panne.', "Ne relancez pas un paiement qui a échoué. Notez l'heure et le montant dans le journal.", 'Allumez la radio locale pour les consignes officielles.'] },
  { court: '1 à 6 h', titre: 'Heures 1 à 6', actions: ['Passez à la deuxième banque ou au liquide.', "N'achetez que le nécessaire.", 'Chargez les téléphones et la batterie externe.', 'Renouvelez les médicaments à prendre cette semaine.'] },
  { court: 'Jour 1', titre: 'Fin du jour 1', actions: ['Demandez à votre employeur ce qui est prévu pour la paie.', "Appelez les organismes dont l'échéance tombe cette semaine. Demandez un délai.", "Notez dans le journal le nom de la personne et l'heure de chaque appel."] },
  { court: 'Jours 2 à 7', titre: 'Jours 2 à 7', actions: ['Consultez vos comptes une fois par jour, par les canaux officiels.', 'Gardez tous les tickets et reçus.', "Ne déplacez jamais d'argent parce que quelqu'un vous a appelé.", 'Après le retour à la normale : surveillez vos comptes plusieurs semaines. Une offre payante pour « récupérer vos fonds » est une arnaque.'] },
];

export const ARGENT_DISPARU: [string, string][] = [
  ['Faites opposition tout de suite', ' : numéro au dos de la carte ou 0 892 705 705.'],
  ['Contestez par écrit auprès de votre banque.', " Faites-le sans tarder : 13 mois au plus pour un paiement en Europe, 70 jours ailleurs. La banque doit rembourser au plus tard le jour ouvrable suivant, sauf si elle prouve une négligence grave de votre part."],
  ['Changez le mot de passe de la messagerie', ', puis celui de la banque. Déconnectez les autres sessions.'],
  ['Signalez', ' une fraude à la carte sur Perceval (service-public.fr) et faites-vous aider sur 17cyber.gouv.fr.'],
  ['Faux conseiller au téléphone', ' : Info Escroqueries, 0 805 805 817.'],
];

export const NUMEROS: [string, string, string][] = [
  ['112', 'Urgence, partout en Europe', '112'],
  ['15', 'Samu', '15'],
  ['17', 'Police, gendarmerie', '17'],
  ['18', 'Pompiers', '18'],
  ['0 892 705 705', 'Opposition carte, 24 h/24 (0,35 €/min + prix de l\'appel)', '0892705705'],
  ['0 805 805 817', 'Info Escroqueries, appel gratuit', '0805805817'],
];

export const A_EVITER = [
  'Vider vos comptes : les dépôts sont garantis en banque, pas chez vous.',
  "Déplacer de l'argent ou lire un code parce qu'un appelant le demande.",
  "Cliquer sur un lien reçu au sujet de la panne. Ouvrez l'appli ou tapez l'adresse vous-même.",
];
