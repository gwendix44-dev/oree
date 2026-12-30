// Orée — textes français / anglais et formats locaux.
import * as store from './store.js';

const fr = {
  'nav.home': "Aujourd'hui", 'nav.planning': 'Planning', 'nav.personal': 'Personnel', 'nav.work': 'Travail',
  'nav.finance': 'Finances', 'nav.health': 'Santé', 'nav.goals': 'Objectifs', 'nav.vision': 'Vision',
  'nav.learning': 'Apprendre', 'nav.travel': 'Voyages', 'nav.reviews': 'Bilans', 'nav.settings': 'Réglages',
  'nav.more': 'Menu', 'nav.sections': 'Toutes les sections', 'nav.main': 'Navigation principale',

  'greet.morning': 'Bonjour', 'greet.afternoon': 'Bon après-midi', 'greet.evening': 'Bonsoir', 'greet.night': 'Bonne nuit',
  'home.progress': '{done} sur {total} faits aujourd’hui',
  'home.progressEmpty': 'Rien de prévu pour l’instant. Ajoute une priorité pour donner un cap à ta journée.',
  'home.progressAll': 'Tout est fait pour aujourd’hui.',
  'home.customize': 'Personnaliser', 'home.done': 'Terminé', 'home.add': 'Ajouter',
  'home.dayline': 'Ligne du jour', 'home.now': 'maintenant',
  'home.customizeHint': 'Fais glisser un widget pour le déplacer, touche S, M ou L pour changer sa taille, et la croix pour le retirer.',
  'home.hidden': 'Masqué', 'home.show': 'Afficher', 'home.hide': 'Masquer', 'home.moveUp': 'Monter', 'home.moveDown': 'Descendre',
  'home.wide': 'Pleine largeur', 'home.drag': 'Déplacer',

  'w.priorities': 'Priorités', 'w.agenda': 'Agenda', 'w.tasks': 'Tâches', 'w.habits': 'Habitudes', 'w.week': 'Semaine', 'w.finance': 'Finances',
  'w.health': 'Santé', 'w.goals': 'Objectifs', 'w.reminders': 'Rappels', 'w.activity': 'Ma journée', 'w.water': 'Eau', 'w.sleep': 'Sommeil', 'w.weight': 'Poids',
  'w.waterOf': 'sur {g} L', 'w.lastNight': 'Cette nuit', 'w.spentIn': 'Dépensé en {m}', 'w.done': 'Fait',
  'act.prio': 'Priorités', 'act.tasks': 'Tâches', 'act.habits': 'Habitudes',
  'home.edit': 'Modifier', 'home.addWidget': 'Ajouter un widget', 'home.size': 'Taille', 'size.s': 'S', 'size.m': 'M', 'size.l': 'L',

  'prio.add': 'Ajouter une priorité', 'prio.max': 'Trois priorités maximum : garde l’essentiel.',
  'prio.empty': 'Quelles sont les trois choses qui feront de cette journée une réussite ?',

  'agenda.empty': 'Aucun rendez-vous à venir.', 'agenda.add': 'Nouveau rendez-vous', 'agenda.today': "Aujourd'hui", 'agenda.tomorrow': 'Demain',
  'agenda.allDay': 'Journée',

  'tasks.stats': '{open} ouvertes', 'tasks.overdue': '{n} en retard', 'tasks.add': 'Ajouter une tâche pour aujourd’hui',
  'tasks.empty': 'Aucune tâche ouverte.', 'tasks.more': '+ {n} autres', 'tasks.noDate': 'Sans date', 'tasks.late': 'En retard',

  'habits.empty': 'Crée ta première habitude : boire de l’eau au réveil, lire 10 pages…', 'habits.add': 'Nouvelle habitude',
  'habits.streak': '{n} j', 'habits.streakLabel': 'Série de {n} jours',

  'week.prev': 'Semaine précédente', 'week.next': 'Semaine suivante', 'week.nothing': 'Rien de prévu ce jour-là.',
  'week.events': '{n} rendez-vous', 'week.tasks': '{n} tâches',

  'fin.balance': 'Solde du mois', 'fin.income': 'Revenus', 'fin.expense': 'Dépenses', 'fin.add': 'Ajouter une opération',
  'fin.empty': 'Aucune opération ce mois-ci.', 'fin.phase': 'Budgets, épargne et rapports : phase 3.',

  'health.water': 'Eau', 'health.waterOf': '{v} sur {g}', 'health.addWater': '+ 250 ml', 'health.removeWater': 'Retirer 250 ml',
  'health.sleep': 'Sommeil', 'health.weight': 'Poids', 'health.log': 'Saisir', 'health.none': 'Pas encore saisi',

  'goals.empty': 'Aucun objectif en cours.', 'goals.add': 'Nouvel objectif', 'goals.steps': '{done}/{total} étapes',
  'goals.noSteps': 'Aucune étape', 'goals.due': 'pour le {d}', 'goals.late': 'Échéance dépassée',

  'rem.empty': 'Aucun rappel.', 'rem.add': 'Nouveau rappel', 'rem.phase': 'Les notifications arriveront en phase 5.',

  // Formulaires
  'f.title': 'Titre', 'f.text': 'Texte', 'f.date': 'Date', 'f.time': 'Heure', 'f.start': 'Début', 'f.end': 'Fin',
  'f.place': 'Lieu', 'f.notes': 'Notes', 'f.priority': 'Priorité', 'f.prio.high': 'Haute', 'f.prio.normal': 'Normale', 'f.prio.low': 'Basse',
  'f.kind': 'Type', 'f.due': 'Échéance', 'f.amount': 'Montant (€)', 'f.label': 'Libellé', 'f.category': 'Catégorie',
  'f.expense': 'Dépense', 'f.income': 'Revenu', 'f.name': 'Nom', 'f.description': 'Description',
  'f.horizon': 'Horizon', 'f.h.short': 'Court terme', 'f.h.medium': 'Moyen terme', 'f.h.long': 'Long terme',
  'f.domain': 'Domaine', 'f.stepsHint': 'Étapes (une par ligne)', 'f.hours': 'Heures de sommeil', 'f.kg': 'Poids (kg)',
  'f.save': 'Enregistrer', 'f.cancel': 'Annuler', 'f.delete': 'Supprimer', 'f.close': 'Fermer', 'f.add': 'Ajouter',
  'f.required': 'Ce champ est obligatoire.', 'f.badAmount': 'Saisis un montant positif, par exemple 12,50.',
  'f.badNumber': 'Saisis un nombre valide.', 'f.endBeforeStart': 'La fin doit être après le début.',
  'f.markDone': 'Marquer comme atteint', 'f.reopen': 'Rouvrir', 'f.addStep': 'Ajouter une étape',
  'f.confirmDelete': 'Supprimer définitivement ?',

  'dom.personal': 'Personnel', 'dom.pro': 'Professionnel', 'dom.finance': 'Financier', 'dom.health': 'Santé', 'dom.learning': 'Apprentissage',

  'cat.food': 'Alimentation', 'cat.subscriptions': 'Abonnements', 'cat.transport': 'Transport', 'cat.travel': 'Voyages',
  'cat.leisure': 'Loisirs', 'cat.shopping': 'Achats', 'cat.health': 'Santé', 'cat.other': 'Autre',
  'cat.salary': 'Salaire', 'cat.missions': 'Missions', 'cat.gift': 'Don ou cadeau', 'cat.otherIncome': 'Autre revenu',

  'qa.title': 'Ajouter', 'qa.task': 'Tâche', 'qa.priority': 'Priorité', 'qa.event': 'Rendez-vous', 'qa.reminder': 'Rappel',
  'qa.transaction': 'Opération', 'qa.habit': 'Habitude', 'qa.goal': 'Objectif', 'qa.water': 'Verre d’eau',

  'sheet.task': 'Tâche', 'sheet.priority': 'Priorité', 'sheet.event': 'Rendez-vous', 'sheet.reminder': 'Rappel',
  'sheet.transaction': 'Opération', 'sheet.habit': 'Habitude', 'sheet.goal': 'Objectif', 'sheet.sleep': 'Sommeil', 'sheet.weight': 'Poids',

  // Sections à venir
  'soon.phase': 'Prévu en phase {n}', 'soon.already': 'Déjà utilisable depuis l’accueil :',
  'soon.planning': 'Planning du jour, de la semaine et du mois, calendrier, tâches, rendez-vous, échéances et rappels.',
  'soon.personal': 'Routines du matin et du soir, suivi des habitudes, journal, humeur, réflexions, dates importantes et notes.',
  'soon.work': 'Projets, tâches, échéances, priorités, progression, objectifs professionnels, calendrier pro et idées.',
  'soon.finance': 'Revenus, dépenses par catégorie, budgets, épargne, objectifs, portefeuille, patrimoine net et rapports mensuels.',
  'soon.health': 'Séances et planification, historique des exercices, nutrition, eau, sommeil, poids, mensurations et progression.',
  'soon.goals': 'Objectifs à court, moyen et long terme, avec description, échéance, priorité, étapes, progression et statut.',
  'soon.vision': 'Tableau visuel de tes rêves : maison, destinations, ambitions, expériences, images importées et liste de vie.',
  'soon.learning': 'Liste de lecture, livres terminés et à lire, formations, compétences, notes et ressources.',
  'soon.travel': 'Destinations, voyages souhaités et à venir, itinéraires, budgets, dépenses et souvenirs.',
  'soon.reviews': 'Bilans hebdomadaires, mensuels et annuels avec questions guidées et chiffres de la période.',
  'soon.go': 'Aller à l’accueil',

  // Réglages
  'set.profile': 'Profil', 'set.name': 'Prénom affiché', 'set.nameHint': 'Utilisé dans le message d’accueil.',
  'set.appearance': 'Apparence', 'set.theme': 'Thème', 'set.theme.auto': 'Automatique', 'set.theme.dark': 'Sombre', 'set.theme.light': 'Clair',
  'set.lang': 'Langue', 'set.health': 'Santé', 'set.waterGoal': 'Objectif d’eau quotidien (ml)',
  'set.home': 'Accueil', 'set.customizeHome': 'Personnaliser les blocs de l’accueil',
  'set.data': 'Données', 'set.export': 'Exporter une sauvegarde', 'set.import': 'Importer une sauvegarde',
  'set.exported': 'Sauvegarde téléchargée.', 'set.imported': 'Sauvegarde importée.', 'set.importError': 'Ce fichier n’est pas une sauvegarde Orée valide.',
  'set.importConfirm': 'Importer remplacera toutes les données de cet appareil. Continuer ?',
  'set.demo': 'Données de démonstration', 'set.demoLoad': 'Charger des données de démo', 'set.demoClear': 'Supprimer les données de démo',
  'set.demoHint': 'Exemples fictifs pour essayer l’appli, toujours marqués « Démo ».', 'set.demoLoaded': 'Données de démo chargées.', 'set.demoCleared': 'Données de démo supprimées.',
  'set.reset': 'Tout effacer sur cet appareil', 'set.resetConfirm': 'Toutes tes données seront effacées de cet appareil. Cette action est irréversible. Continuer ?',
  'set.resetDone': 'Données effacées.',
  'set.security': 'Sécurité et synchronisation', 'set.pin': 'Code PIN', 'set.sync': 'Synchronisation GitHub chiffrée',
  'set.integrations': 'Intégrations', 'set.gcal': 'Google Agenda', 'set.gmail': 'Gmail',
  'set.notConfigured': 'Pas encore développé, phase {n}', 'set.storage': 'Stockage',
  'set.storageLocal': 'Tes données sont enregistrées sur cet appareil uniquement, jusqu’à la synchronisation (phase 6). Exporte une sauvegarde régulièrement.',
  'set.version': 'Version {v}', 'set.install': 'Installer l’appli',

  // Accueil premier lancement
  'ob.title': 'Bienvenue dans Orée', 'ob.text': 'Ton espace pour organiser ta vie. Tout reste sur cet appareil.',
  'ob.name': 'Comment veux-tu qu’on t’appelle ?', 'ob.optional': 'Facultatif', 'ob.demo': 'Charger des exemples fictifs pour découvrir l’appli',
  'ob.start': 'Commencer',


  'cat.transfer': 'Virement interne',
  'adv.btn': 'Conseiller', 'adv.title': 'Conseiller', 'adv.ask': 'Demander au conseiller', 'adv.open': 'Ouvrir le Conseiller',
  'adv.copied': 'Résumé copié : colle-le dans le Conseiller (appui long, puis Coller).', 'adv.manual': 'Copie ce texte, puis colle-le dans le Conseiller.',
  'adv.txQ': 'Est-ce que cette dépense est raisonnable pour moi ? « {l} », {a}, le {d}, catégorie {c}.',
  'fin.left': 'Reste à dépenser ce mois', 'fin.spentMonth': 'Dépensé ce mois', 'fin.leftOver': 'Budget du mois dépassé de ce montant.',
  'fin.perDayLeft': 'soit {v} par jour jusqu’à la fin du mois', 'fin.noBudgetCta': 'Répartis tes revenus pour voir ce qu’il te reste',
  'fin.today': 'Aujourd’hui', 'fin.week': '7 jours', 'fin.thisMonth': 'Ce mois',
  'fin.streak': 'Série sans achat', 'fin.streakOne': '1 jour', 'fin.streakN': '{n} jours', 'fin.streakWeek': '7 derniers jours',
  'fin.dayFree': 'sans achat', 'fin.dayBought': 'achat', 'fin.streakToday': 'Aujourd’hui compris. Les abonnements ne comptent pas.',
  'fin.streakBroken': 'Un achat aujourd’hui : demain, nouvelle série.',
  'fin.alloc': 'À répartir', 'fin.allocBtn': 'Répartir', 'fin.allocTitle': 'Répartir mes revenus', 'fin.allocDone': 'Chaque euro a un rôle.',
  'fin.allocLeft': 'sur {v} reçus ce mois', 'fin.allocOver': 'Tu as prévu plus que tes revenus du mois.', 'fin.allocNoIncome': 'Aucun revenu reçu ce mois-ci pour l’instant.',
  'fin.allocHint': 'Donne un budget à chaque catégorie et un versement à tes cagnottes, jusqu’à 0 € à répartir.',
  'fin.pots': 'Cagnottes', 'fin.potsEmpty': 'Crée une cagnotte pour un projet : un voyage, un appareil…', 'fin.potNew': 'Nouvelle cagnotte',
  'fin.potName': 'Nom', 'fin.potNamePh': 'Ex. voyage de l’été', 'fin.potTarget': 'Objectif', 'fin.potMonthlyField': 'Versement par mois',
  'fin.potSource': 'Suivre', 'fin.potManual': 'À la main', 'fin.potAmount': 'Montant actuel', 'fin.potAmountHint': 'Ignoré si la cagnotte suit un coffre Revolut.',
  'fin.potLinked': 'coffre Revolut', 'fin.potMonthly': '{v} par mois', 'fin.potMissing': 'Coffre introuvable', 'fin.potField': 'Cagnotte : {n}',
  'fin.revolutBalance': 'Solde Revolut', 'fin.account': 'Compte', 'fin.vsPrevShort': '{v} par rapport au mois dernier', 'fin.daily': 'Dépenses par jour',
  'fin.avgDay': '{v} par jour en moyenne', 'fin.spent': 'dépensés', 'fin.budgets': 'Budgets',
  'fin.prev': 'Mois précédent', 'fin.next': 'Mois suivant', 'fin.accounts': 'Comptes Revolut', 'fin.total': 'Total',
  'fin.byCategory': 'Dépenses par catégorie', 'fin.budgetOf': '{v} sur {b}', 'fin.budgetLeft': 'reste {v}', 'fin.budgetOver': 'dépassé de {v}',
  'fin.pace': 'en avance sur le rythme du mois', 'fin.setBudget': 'Budget mensuel', 'fin.budgetHint': 'Laisse vide pour ne pas fixer de budget.',
  'fin.budgetFor': 'Budget : {c}', 'fin.operations': 'Opérations', 'fin.search': 'Rechercher une opération', 'fin.allCats': 'Toutes les catégories',
  'fin.noOps': 'Aucune opération ce mois-ci.', 'fin.noMatch': 'Aucune opération ne correspond.', 'fin.pending': 'En attente',
  'fin.manual': 'Saisie manuelle', 'fin.bankLocked': 'Montant, date et libellé viennent de Revolut : seule la catégorie se modifie.',
  'fin.learnNote': 'Les prochaines opérations « {l} » iront aussi dans cette catégorie.', 'fin.vsPrev': '{v} de dépenses par rapport au mois dernier',
  'fin.alerts': 'À surveiller', 'fin.alertOver': '{c} : budget dépassé', 'fin.alertNear': '{c} : {p} % du budget utilisé', 'fin.excluded': 'Les virements internes ne comptent ni en revenus ni en dépenses.',
  'bank.title': 'Revolut', 'bank.notSet': 'Relie Revolut pour suivre tes dépenses automatiquement.', 'bank.setup': 'Configurer',
  'bank.synced': 'Mis à jour {when}', 'bank.never': 'Pas encore synchronisé', 'bank.refresh': 'Actualiser',
  'bank.queued': 'Demande envoyée à GitHub…', 'bank.in_progress': 'Lecture de Revolut en cours…', 'bank.completed': 'Import des opérations…',
  'bank.done': 'Opérations à jour.', 'bank.connect': 'Connecter Revolut', 'bank.reconnect': 'Renouveler l’accès Revolut',
  'bank.expires': 'Accès Revolut à renouveler dans {n} jours.', 'bank.expired': 'Accès Revolut expiré : renouvelle-le pour reprendre la synchro.',
  'bank.limit': 'Revolut limite les lectures à environ 4 par jour, synchros automatiques comprises (7h40, 12h40, 19h40).',
  'bank.partial': 'Certains comptes n’ont pas pu être lus lors de la dernière synchro.',
  'bank.err.no_token': 'Ajoute ton jeton GitHub et ta phrase secrète dans Réglages.', 'bank.err.bad_token': 'Jeton GitHub refusé : vérifie-le dans Réglages.',
  'bank.err.forbidden': 'Le jeton GitHub n’a pas accès au dépôt oree-data (droits Contents et Actions nécessaires).', 'bank.err.missing': 'Fichier introuvable dans oree-data.',
  'bank.err.bad_passphrase': 'Phrase secrète incorrecte : impossible de lire tes données.', 'bank.err.offline': 'Pas de connexion internet.',
  'bank.err.run_failed': 'La synchro a échoué sur GitHub.', 'bank.err.runLink': 'Voir le détail', 'bank.err.timeout': 'La synchro dure plus de 4 minutes. Réessaie plus tard.',
  'bank.err.bad_state': 'Ce retour ne correspond pas à la demande en cours. Relance la connexion depuis Orée.', 'bank.err.no_auth_url': 'Le lien Revolut n’a pas été créé. Réessaie.',
  'bank.err.github': 'GitHub ne répond pas correctement. Réessaie.',
  'set.bank': 'Banque (Revolut)', 'set.ghToken': 'Jeton GitHub', 'set.ghTokenHint': 'Accès au dépôt privé oree-data uniquement. Gardé sur cet appareil.',
  'set.passphrase': 'Phrase secrète', 'set.passphraseHint': 'La même que le secret OREE_PASSPHRASE sur GitHub, 12 caractères minimum. Gardée sur cet appareil.',
  'set.saveBank': 'Enregistrer sur cet appareil', 'set.bankSaved': 'Enregistré sur cet appareil.', 'set.forgetBank': 'Oublier sur cet appareil',
  'set.forgetConfirm': 'Le jeton et la phrase secrète seront effacés de cet appareil. Tes opérations déjà importées restent. Continuer ?',
  'set.saved': 'Enregistré', 'set.short': 'La phrase secrète doit faire au moins 12 caractères.', 'set.tokenFormat': 'Un jeton GitHub commence par github_pat_ ou ghp_.',
  'set.bankStatus': 'État',
  'bq.title': 'Connexion à Revolut', 'bq.working': 'Finalisation de l’accès Revolut…', 'bq.denied': 'Accès refusé ou annulé dans Revolut.',
  'bq.done': 'Revolut est relié. Tes opérations sont dans Finances.', 'bq.back': 'Aller aux finances', 'bq.retry': 'Retour aux réglages',
  'bq.notConfigured': 'Cet appareil n’a pas tes identifiants (jeton GitHub et phrase secrète). Termine la connexion sur l’appareil où tu l’as lancée.',
  'demo': 'Démo', 'demo.banner': 'Des exemples fictifs sont affichés.', 'offline': 'Hors ligne : tes modifications sont enregistrées sur l’appareil.',
  'unit.h': 'h', 'unit.kg': 'kg', 'unit.l': 'L', 'unit.ml': 'ml',
};

const en = {
  'nav.home': 'Today', 'nav.planning': 'Planning', 'nav.personal': 'Personal', 'nav.work': 'Work',
  'nav.finance': 'Finance', 'nav.health': 'Health', 'nav.goals': 'Goals', 'nav.vision': 'Vision',
  'nav.learning': 'Learning', 'nav.travel': 'Travel', 'nav.reviews': 'Reviews', 'nav.settings': 'Settings',
  'nav.more': 'Menu', 'nav.sections': 'All sections', 'nav.main': 'Main navigation',

  'greet.morning': 'Good morning', 'greet.afternoon': 'Good afternoon', 'greet.evening': 'Good evening', 'greet.night': 'Good night',
  'home.progress': '{done} of {total} done today',
  'home.progressEmpty': 'Nothing planned yet. Add a priority to give your day a direction.',
  'home.progressAll': 'Everything is done for today.',
  'home.customize': 'Customize', 'home.done': 'Done', 'home.add': 'Add',
  'home.dayline': 'Day line', 'home.now': 'now',
  'home.customizeHint': 'Drag a widget to move it, tap S, M or L to resize it, and the cross to remove it.',
  'home.hidden': 'Hidden', 'home.show': 'Show', 'home.hide': 'Hide', 'home.moveUp': 'Move up', 'home.moveDown': 'Move down',
  'home.wide': 'Full width', 'home.drag': 'Move',

  'w.priorities': 'Priorities', 'w.agenda': 'Calendar', 'w.tasks': 'Tasks', 'w.habits': 'Habits', 'w.week': 'Week', 'w.finance': 'Money',
  'w.health': 'Health', 'w.goals': 'Goals', 'w.reminders': 'Reminders', 'w.activity': 'My day', 'w.water': 'Water', 'w.sleep': 'Sleep', 'w.weight': 'Weight',
  'w.waterOf': 'of {g} L', 'w.lastNight': 'Last night', 'w.spentIn': 'Spent in {m}', 'w.done': 'Done',
  'act.prio': 'Priorities', 'act.tasks': 'Tasks', 'act.habits': 'Habits',
  'home.edit': 'Edit', 'home.addWidget': 'Add a widget', 'home.size': 'Size', 'size.s': 'S', 'size.m': 'M', 'size.l': 'L',

  'prio.add': 'Add a priority', 'prio.max': 'Three priorities at most: keep what matters.',
  'prio.empty': 'What three things would make today a success?',

  'agenda.empty': 'No upcoming appointments.', 'agenda.add': 'New appointment', 'agenda.today': 'Today', 'agenda.tomorrow': 'Tomorrow',
  'agenda.allDay': 'All day',

  'tasks.stats': '{open} open', 'tasks.overdue': '{n} overdue', 'tasks.add': 'Add a task for today',
  'tasks.empty': 'No open tasks.', 'tasks.more': '+ {n} more', 'tasks.noDate': 'No date', 'tasks.late': 'Overdue',

  'habits.empty': 'Create your first habit: water when you wake up, read 10 pages…', 'habits.add': 'New habit',
  'habits.streak': '{n} d', 'habits.streakLabel': '{n}-day streak',

  'week.prev': 'Previous week', 'week.next': 'Next week', 'week.nothing': 'Nothing planned that day.',
  'week.events': '{n} appointments', 'week.tasks': '{n} tasks',

  'fin.balance': 'Month balance', 'fin.income': 'Income', 'fin.expense': 'Expenses', 'fin.add': 'Add a transaction',
  'fin.empty': 'No transactions this month.', 'fin.phase': 'Budgets, savings and reports: phase 3.',

  'health.water': 'Water', 'health.waterOf': '{v} of {g}', 'health.addWater': '+ 250 ml', 'health.removeWater': 'Remove 250 ml',
  'health.sleep': 'Sleep', 'health.weight': 'Weight', 'health.log': 'Log', 'health.none': 'Not logged yet',

  'goals.empty': 'No active goals.', 'goals.add': 'New goal', 'goals.steps': '{done}/{total} steps',
  'goals.noSteps': 'No steps', 'goals.due': 'by {d}', 'goals.late': 'Past deadline',

  'rem.empty': 'No reminders.', 'rem.add': 'New reminder', 'rem.phase': 'Notifications arrive in phase 5.',

  'f.title': 'Title', 'f.text': 'Text', 'f.date': 'Date', 'f.time': 'Time', 'f.start': 'Start', 'f.end': 'End',
  'f.place': 'Place', 'f.notes': 'Notes', 'f.priority': 'Priority', 'f.prio.high': 'High', 'f.prio.normal': 'Normal', 'f.prio.low': 'Low',
  'f.kind': 'Type', 'f.due': 'Due date', 'f.amount': 'Amount (€)', 'f.label': 'Label', 'f.category': 'Category',
  'f.expense': 'Expense', 'f.income': 'Income', 'f.name': 'Name', 'f.description': 'Description',
  'f.horizon': 'Horizon', 'f.h.short': 'Short term', 'f.h.medium': 'Medium term', 'f.h.long': 'Long term',
  'f.domain': 'Area', 'f.stepsHint': 'Steps (one per line)', 'f.hours': 'Hours of sleep', 'f.kg': 'Weight (kg)',
  'f.save': 'Save', 'f.cancel': 'Cancel', 'f.delete': 'Delete', 'f.close': 'Close', 'f.add': 'Add',
  'f.required': 'This field is required.', 'f.badAmount': 'Enter a positive amount, for example 12.50.',
  'f.badNumber': 'Enter a valid number.', 'f.endBeforeStart': 'End must be after start.',
  'f.markDone': 'Mark as achieved', 'f.reopen': 'Reopen', 'f.addStep': 'Add a step',
  'f.confirmDelete': 'Delete permanently?',

  'dom.personal': 'Personal', 'dom.pro': 'Professional', 'dom.finance': 'Financial', 'dom.health': 'Health', 'dom.learning': 'Learning',

  'cat.food': 'Food', 'cat.subscriptions': 'Subscriptions', 'cat.transport': 'Transport', 'cat.travel': 'Travel',
  'cat.leisure': 'Leisure', 'cat.shopping': 'Shopping', 'cat.health': 'Health', 'cat.other': 'Other',
  'cat.salary': 'Salary', 'cat.missions': 'Assignments', 'cat.gift': 'Gift', 'cat.otherIncome': 'Other income',

  'qa.title': 'Add', 'qa.task': 'Task', 'qa.priority': 'Priority', 'qa.event': 'Appointment', 'qa.reminder': 'Reminder',
  'qa.transaction': 'Transaction', 'qa.habit': 'Habit', 'qa.goal': 'Goal', 'qa.water': 'Glass of water',

  'sheet.task': 'Task', 'sheet.priority': 'Priority', 'sheet.event': 'Appointment', 'sheet.reminder': 'Reminder',
  'sheet.transaction': 'Transaction', 'sheet.habit': 'Habit', 'sheet.goal': 'Goal', 'sheet.sleep': 'Sleep', 'sheet.weight': 'Weight',

  'soon.phase': 'Planned for phase {n}', 'soon.already': 'Already available from Today:',
  'soon.planning': 'Daily, weekly and monthly planning, calendar, tasks, appointments, deadlines and reminders.',
  'soon.personal': 'Morning and evening routines, habit tracking, journal, mood, reflections, important dates and notes.',
  'soon.work': 'Projects, tasks, deadlines, priorities, progress, career goals, work calendar and ideas.',
  'soon.finance': 'Income, expenses by category, budgets, savings, goals, portfolio, net worth and monthly reports.',
  'soon.health': 'Workouts and planning, exercise history, nutrition, water, sleep, weight, measurements and progress.',
  'soon.goals': 'Short, medium and long-term goals with description, deadline, priority, steps, progress and status.',
  'soon.vision': 'A visual board of your dreams: home, destinations, ambitions, experiences, imported images and bucket list.',
  'soon.learning': 'Reading list, finished and upcoming books, courses, skills, notes and resources.',
  'soon.travel': 'Destinations, wish list, upcoming trips, itineraries, budgets, expenses and memories.',
  'soon.reviews': 'Weekly, monthly and yearly reviews with guided questions and the period’s figures.',
  'soon.go': 'Go to Today',

  'set.profile': 'Profile', 'set.name': 'Display name', 'set.nameHint': 'Used in the greeting.',
  'set.appearance': 'Appearance', 'set.theme': 'Theme', 'set.theme.auto': 'Automatic', 'set.theme.dark': 'Dark', 'set.theme.light': 'Light',
  'set.lang': 'Language', 'set.health': 'Health', 'set.waterGoal': 'Daily water goal (ml)',
  'set.home': 'Today page', 'set.customizeHome': 'Customize the Today blocks',
  'set.data': 'Data', 'set.export': 'Export a backup', 'set.import': 'Import a backup',
  'set.exported': 'Backup downloaded.', 'set.imported': 'Backup imported.', 'set.importError': 'This file is not a valid Orée backup.',
  'set.importConfirm': 'Importing will replace all data on this device. Continue?',
  'set.demo': 'Demo data', 'set.demoLoad': 'Load demo data', 'set.demoClear': 'Remove demo data',
  'set.demoHint': 'Fictional examples to try the app, always marked “Demo”.', 'set.demoLoaded': 'Demo data loaded.', 'set.demoCleared': 'Demo data removed.',
  'set.reset': 'Erase everything on this device', 'set.resetConfirm': 'All your data will be erased from this device. This cannot be undone. Continue?',
  'set.resetDone': 'Data erased.',
  'set.security': 'Security and sync', 'set.pin': 'PIN code', 'set.sync': 'Encrypted GitHub sync',
  'set.integrations': 'Integrations', 'set.gcal': 'Google Calendar', 'set.gmail': 'Gmail',
  'set.notConfigured': 'Not built yet, phase {n}', 'set.storage': 'Storage',
  'set.storageLocal': 'Your data is stored on this device only until sync arrives (phase 6). Export a backup regularly.',
  'set.version': 'Version {v}', 'set.install': 'Install the app',

  'ob.title': 'Welcome to Orée', 'ob.text': 'Your space to organise your life. Everything stays on this device.',
  'ob.name': 'What should we call you?', 'ob.optional': 'Optional', 'ob.demo': 'Load fictional examples to discover the app',
  'ob.start': 'Get started',


  'cat.transfer': 'Internal transfer',
  'adv.btn': 'Advisor', 'adv.title': 'Advisor', 'adv.ask': 'Ask the advisor', 'adv.open': 'Open the Advisor',
  'adv.copied': 'Summary copied: paste it in the Advisor (long press, then Paste).', 'adv.manual': 'Copy this text, then paste it in the Advisor.',
  'adv.txQ': 'Is this expense reasonable for me? “{l}”, {a}, on {d}, category {c}.',
  'fin.left': 'Left to spend this month', 'fin.spentMonth': 'Spent this month', 'fin.leftOver': 'Monthly budget exceeded by this amount.',
  'fin.perDayLeft': '{v} a day until the end of the month', 'fin.noBudgetCta': 'Allocate your income to see what is left',
  'fin.today': 'Today', 'fin.week': '7 days', 'fin.thisMonth': 'This month',
  'fin.streak': 'No-spend streak', 'fin.streakOne': '1 day', 'fin.streakN': '{n} days', 'fin.streakWeek': 'Last 7 days',
  'fin.dayFree': 'no purchase', 'fin.dayBought': 'purchase', 'fin.streakToday': 'Today included. Subscriptions don’t count.',
  'fin.streakBroken': 'A purchase today: new streak tomorrow.',
  'fin.alloc': 'To allocate', 'fin.allocBtn': 'Allocate', 'fin.allocTitle': 'Allocate my income', 'fin.allocDone': 'Every euro has a job.',
  'fin.allocLeft': 'of {v} received this month', 'fin.allocOver': 'You planned more than this month’s income.', 'fin.allocNoIncome': 'No income received this month yet.',
  'fin.allocHint': 'Give each category a budget and your pots a monthly amount, until 0 € is left.',
  'fin.pots': 'Savings pots', 'fin.potsEmpty': 'Create a pot for a project: a trip, a camera…', 'fin.potNew': 'New pot',
  'fin.potName': 'Name', 'fin.potNamePh': 'E.g. summer trip', 'fin.potTarget': 'Goal', 'fin.potMonthlyField': 'Monthly amount',
  'fin.potSource': 'Track', 'fin.potManual': 'Manually', 'fin.potAmount': 'Current amount', 'fin.potAmountHint': 'Ignored if the pot tracks a Revolut vault.',
  'fin.potLinked': 'Revolut vault', 'fin.potMonthly': '{v} a month', 'fin.potMissing': 'Vault not found', 'fin.potField': 'Pot: {n}',
  'fin.revolutBalance': 'Revolut balance', 'fin.account': 'Account', 'fin.vsPrevShort': '{v} vs last month', 'fin.daily': 'Spending per day',
  'fin.avgDay': '{v} a day on average', 'fin.spent': 'spent', 'fin.budgets': 'Budgets',
  'fin.prev': 'Previous month', 'fin.next': 'Next month', 'fin.accounts': 'Revolut accounts', 'fin.total': 'Total',
  'fin.byCategory': 'Spending by category', 'fin.budgetOf': '{v} of {b}', 'fin.budgetLeft': '{v} left', 'fin.budgetOver': '{v} over',
  'fin.pace': 'ahead of the month’s pace', 'fin.setBudget': 'Monthly budget', 'fin.budgetHint': 'Leave empty for no budget.',
  'fin.budgetFor': 'Budget: {c}', 'fin.operations': 'Transactions', 'fin.search': 'Search transactions', 'fin.allCats': 'All categories',
  'fin.noOps': 'No transactions this month.', 'fin.noMatch': 'No matching transactions.', 'fin.pending': 'Pending',
  'fin.manual': 'Manual entry', 'fin.bankLocked': 'Amount, date and label come from Revolut: only the category can change.',
  'fin.learnNote': 'Future “{l}” transactions will go to this category too.', 'fin.vsPrev': '{v} spending vs last month',
  'fin.alerts': 'Watch', 'fin.alertOver': '{c}: over budget', 'fin.alertNear': '{c}: {p}% of budget used', 'fin.excluded': 'Internal transfers count as neither income nor spending.',
  'bank.title': 'Revolut', 'bank.notSet': 'Link Revolut to track your spending automatically.', 'bank.setup': 'Set up',
  'bank.synced': 'Updated {when}', 'bank.never': 'Not synced yet', 'bank.refresh': 'Refresh',
  'bank.queued': 'Request sent to GitHub…', 'bank.in_progress': 'Reading Revolut…', 'bank.completed': 'Importing transactions…',
  'bank.done': 'Transactions up to date.', 'bank.connect': 'Connect Revolut', 'bank.reconnect': 'Renew Revolut access',
  'bank.expires': 'Revolut access to renew in {n} days.', 'bank.expired': 'Revolut access expired: renew it to resume syncing.',
  'bank.limit': 'Revolut allows about 4 reads a day, automatic syncs included (7:40, 12:40, 19:40).',
  'bank.partial': 'Some accounts could not be read during the last sync.',
  'bank.err.no_token': 'Add your GitHub token and passphrase in Settings.', 'bank.err.bad_token': 'GitHub token refused: check it in Settings.',
  'bank.err.forbidden': 'The GitHub token cannot access oree-data (Contents and Actions permissions needed).', 'bank.err.missing': 'File not found in oree-data.',
  'bank.err.bad_passphrase': 'Wrong passphrase: your data cannot be read.', 'bank.err.offline': 'No internet connection.',
  'bank.err.run_failed': 'The sync failed on GitHub.', 'bank.err.runLink': 'See details', 'bank.err.timeout': 'The sync is taking over 4 minutes. Try again later.',
  'bank.err.bad_state': 'This return does not match the current request. Restart the connection from Orée.', 'bank.err.no_auth_url': 'The Revolut link was not created. Try again.',
  'bank.err.github': 'GitHub is not responding properly. Try again.',
  'set.bank': 'Bank (Revolut)', 'set.ghToken': 'GitHub token', 'set.ghTokenHint': 'Access to the private oree-data repository only. Kept on this device.',
  'set.passphrase': 'Passphrase', 'set.passphraseHint': 'Same as the OREE_PASSPHRASE secret on GitHub, at least 12 characters. Kept on this device.',
  'set.saveBank': 'Save on this device', 'set.bankSaved': 'Saved on this device.', 'set.forgetBank': 'Forget on this device',
  'set.forgetConfirm': 'The token and passphrase will be erased from this device. Imported transactions stay. Continue?',
  'set.saved': 'Saved', 'set.short': 'The passphrase must be at least 12 characters.', 'set.tokenFormat': 'A GitHub token starts with github_pat_ or ghp_.',
  'set.bankStatus': 'Status',
  'bq.title': 'Connecting Revolut', 'bq.working': 'Finishing Revolut access…', 'bq.denied': 'Access refused or cancelled in Revolut.',
  'bq.done': 'Revolut is linked. Your transactions are in Finance.', 'bq.back': 'Go to Finance', 'bq.retry': 'Back to Settings',
  'bq.notConfigured': 'This device lacks your credentials (GitHub token and passphrase). Finish on the device where you started.',
  'demo': 'Demo', 'demo.banner': 'Fictional examples are shown.', 'offline': 'Offline: your changes are saved on this device.',
  'unit.h': 'h', 'unit.kg': 'kg', 'unit.l': 'L', 'unit.ml': 'ml',
};

const dicts = { fr, en };
export const lang = () => store.settings().lang || 'fr';
const locale = () => (lang() === 'en' ? 'en-GB' : 'fr-FR');

export function t(key, vars) {
  let s = dicts[lang()][key] ?? fr[key] ?? key;
  if (vars) s = s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));
  return s;
}

export const fmtMoney = (cents, opts = {}) =>
  new Intl.NumberFormat(locale(), { style: 'currency', currency: 'EUR', minimumFractionDigits: opts.round ? 0 : 2, maximumFractionDigits: opts.round ? 0 : 2 }).format(cents / 100);

export const fmtNumber = (n, digits = 1) =>
  new Intl.NumberFormat(locale(), { maximumFractionDigits: digits }).format(n);

export const fmtDate = (d, opts) => new Intl.DateTimeFormat(locale(), opts).format(d);

export const fmtTime = (hhmm) => {
  if (!hhmm) return '';
  if (lang() === 'fr') return hhmm.replace(':', 'h').replace(/h00$/, 'h');
  const [h, m] = hhmm.split(':').map(Number);
  return new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' }).format(new Date(2000, 0, 1, h, m));
};

// Durée en heures décimales → « 7 h 30 »
export const fmtHours = (h) => {
  const hh = Math.floor(h); const mm = Math.round((h - hh) * 60);
  return mm ? `${hh} h ${String(mm).padStart(2, '0')}` : `${hh} h`;
};

export const fmtLitres = (ml) => `${fmtNumber(ml / 1000, 2)} L`;

// « il y a 5 min », « hier à 19h40 »…
export function fmtAgo(iso) {
  if (!iso) return '';
  const d = new Date(iso); const diff = (Date.now() - d) / 60000;
  const rtf = new Intl.RelativeTimeFormat(lang() === 'en' ? 'en' : 'fr', { numeric: 'auto' });
  if (diff < 1) return rtf.format(0, 'minute');
  if (diff < 60) return rtf.format(-Math.round(diff), 'minute');
  if (diff < 60 * 20) return rtf.format(-Math.round(diff / 60), 'hour');
  return fmtDate(d, { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}
