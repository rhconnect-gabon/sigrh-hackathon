// Familles de métiers de l'administration : spécialités, fonctions et champs propres à chaque famille.
// Liste générale composée pour le prototype : à remplacer par la nomenclature officielle des corps et emplois.
(()=>{
R.PROVINCES=['Estuaire','Haut-Ogooué','Moyen-Ogooué','Ngounié','Nyanga','Ogooué-Ivindo','Ogooué-Lolo','Ogooué-Maritime','Woleu-Ntem'];
R.DIPLOMES=['Doctorat','Master','Licence','BTS','BAC','BEPC','CEPE','CAP-BEP','Attestation','Sans diplôme'];

// Champs demandés quelle que soit la famille
R.COMMUN=[
  {l:'Diplôme le plus élevé',t:'select',r:true,o:R.DIPLOMES},
  {l:'Niveau de responsabilité',t:'select',r:true,o:['Exécution','Encadrement de proximité','Chef de service','Direction']},
  {l:'Province d’affectation',t:'select',r:true,o:R.PROVINCES}
];

// id : identifiant · t : titre de la tuile · ic : icône · spec : spécialités · fonctions : emplois · champs : champs propres
R.POSTES=[
{id:'admin',t:'Administration générale et secrétariat',ic:'🏛️',
 spec:['Gestion administrative','Secrétariat et assistanat de direction','Archives et documentation','Accueil et courrier','Organisation et méthodes'],
 fonctions:['Administrateur civil','Attaché d’administration','Secrétaire d’administration','Secrétaire de direction','Commis d’administration','Archiviste','Agent de bureau'],
 champs:[{l:'Service ou bureau d’affectation',t:'text'}]},

{id:'finances',t:'Finances, budget et comptabilité',ic:'💰',
 spec:['Budget et programmation','Trésor et comptabilité publique','Impôts et fiscalité','Douanes','Contrôle de gestion et audit','Marchés publics','Solde et pensions'],
 fonctions:['Inspecteur des finances','Contrôleur financier','Comptable public','Inspecteur des impôts','Inspecteur des douanes','Vérificateur','Gestionnaire de budget','Caissier'],
 champs:[{l:'Gère une caisse ou une régie',t:'select',r:true,o:['Non','Oui']}]},

{id:'sante',t:'Santé et action sociale',ic:'🩺',
 spec:['Médecine générale','Médecine spécialisée','Chirurgie','Soins infirmiers','Sage-femme et maternité','Pharmacie','Laboratoire et imagerie','Santé publique et épidémiologie','Action sociale','Administration hospitalière'],
 fonctions:['Médecin','Pharmacien','Chirurgien-dentiste','Infirmier diplômé d’État','Sage-femme','Technicien de laboratoire','Technicien d’imagerie','Aide-soignant','Assistant social','Gestionnaire hospitalier'],
 champs:[
  {l:'Structure d’exercice',t:'select',r:true,o:['Centre hospitalier universitaire','Centre hospitalier régional','Hôpital départemental','Centre de santé ou dispensaire','Direction administrative']},
  {l:'N° d’inscription à l’ordre ou au registre',t:'text'}]},

{id:'education',t:'Éducation et enseignement',ic:'🎓',
 spec:['Préscolaire','Primaire','Secondaire général','Technique et professionnel','Enseignement supérieur','Inspection pédagogique','Orientation scolaire','Administration scolaire'],
 fonctions:['Instituteur','Professeur certifié','Professeur agrégé','Professeur d’enseignement technique','Enseignant-chercheur','Inspecteur pédagogique','Conseiller d’orientation','Directeur d’école','Proviseur ou principal','Surveillant'],
 champs:[
  {l:'Discipline enseignée',t:'text'},
  {l:'Niveau d’enseignement',t:'select',r:true,o:['Préscolaire','Primaire','Collège','Lycée','Supérieur','Administration scolaire']},
  {l:'Établissement',t:'text'}]},

{id:'justice',t:'Justice, sécurité et état civil',ic:'⚖️',
 spec:['Magistrature','Greffe','Administration pénitentiaire','Police nationale','Gendarmerie','Protection civile','Défense (personnel civil)','Immigration et état civil'],
 fonctions:['Magistrat','Greffier en chef','Greffier','Surveillant pénitentiaire','Officier de police judiciaire','Agent de police','Sapeur-pompier','Agent d’état civil','Agent d’immigration'],
 champs:[
  {l:'Statut',t:'select',r:true,o:['Personnel civil','Personnel en uniforme']},
  {l:'Lieu d’affectation',t:'text'}]},

{id:'juridique',t:'Juridique, inspection et contrôle',ic:'📜',
 spec:['Affaires juridiques et contentieux','Inspection générale','Audit et contrôle','Lutte contre la corruption','Réglementation'],
 fonctions:['Juriste','Conseiller juridique','Inspecteur','Auditeur','Contrôleur d’État','Rédacteur de textes'],
 champs:[{l:'Domaine principal',t:'select',o:['Droit public','Droit privé','Droit pénal','Droit social','Droit fiscal et financier','Droit foncier']}]},

{id:'travaux',t:'Travaux publics, urbanisme et habitat',ic:'🏗️',
 spec:['Routes et ouvrages d’art','Bâtiments publics','Génie civil','Topographie et cadastre','Urbanisme et habitat','Eau et assainissement','Laboratoire et contrôle des matériaux'],
 fonctions:['Ingénieur des travaux','Ingénieur principal','Technicien supérieur','Géomètre-topographe','Dessinateur-projeteur','Conducteur de travaux','Urbaniste','Agent technique'],
 champs:[
  {l:'Niveau de formation technique',t:'select',r:true,o:['Ingénieur','Technicien supérieur','Technicien','Ouvrier qualifié']},
  {l:'Habilitations ou permis',t:'text'}]},

{id:'numerique',t:'Numérique et télécommunications',ic:'💻',
 spec:['Développement logiciel','Réseaux et télécoms','Systèmes d’information','Cybersécurité','Bases de données','Support et maintenance','Communication numérique'],
 fonctions:['Ingénieur informaticien','Analyste-programmeur','Administrateur systèmes et réseaux','Technicien de maintenance','Gestionnaire de base de données','Responsable de la sécurité informatique','Webmaster'],
 champs:[{l:'Compétences principales',t:'text',r:true},{l:'Certifications',t:'text'}]},

{id:'agri',t:'Agriculture, eaux, forêts et environnement',ic:'🌿',
 spec:['Cultures et vulgarisation','Élevage et santé animale','Eaux et forêts','Faune et parcs nationaux','Pêche et aquaculture','Environnement et climat','Statistiques agricoles'],
 fonctions:['Ingénieur agronome','Ingénieur des eaux et forêts','Vétérinaire','Technicien agricole','Garde forestier','Écogarde','Agent de vulgarisation'],
 champs:[{l:'Zone ou aire protégée d’intervention',t:'text'}]},

{id:'eco',t:'Économie, commerce et statistiques',ic:'📊',
 spec:['Planification et prospective','Statistiques','Commerce et concurrence','Industrie et PME','Normalisation et qualité','Études économiques'],
 fonctions:['Économiste','Statisticien','Ingénieur statisticien','Inspecteur du commerce','Chargé d’études','Agent de la concurrence'],
 champs:[{l:'Domaine d’études',t:'text'}]},

{id:'com',t:'Communication, culture, tourisme et sports',ic:'🎭',
 spec:['Presse et médias','Communication institutionnelle','Culture et patrimoine','Archives et bibliothèques','Tourisme','Sports et jeunesse'],
 fonctions:['Journaliste','Chargé de communication','Conservateur','Bibliothécaire','Animateur socioculturel','Éducateur sportif','Agent de tourisme'],
 champs:[{l:'Structure ou support',t:'text'}]},

{id:'transport',t:'Transports, énergie et mines',ic:'🚆',
 spec:['Transport routier et ferroviaire','Aviation civile','Ports et marine marchande','Météorologie','Hydrocarbures','Mines et géologie','Électricité et énergies'],
 fonctions:['Ingénieur','Technicien supérieur','Inspecteur des transports','Contrôleur de la navigation aérienne','Géologue','Météorologue','Agent technique'],
 champs:[{l:'Habilitation ou licence',t:'text'}]},

{id:'services',t:'Services généraux, logistique et entretien',ic:'🧰',
 spec:['Logistique et approvisionnement','Entretien et maintenance','Transport interne','Sécurité des locaux','Restauration','Accueil'],
 fonctions:['Gestionnaire de matériel','Magasinier','Chauffeur','Agent de maintenance','Agent de sécurité','Agent de service','Planton'],
 champs:[{l:'Permis de conduire (catégorie)',t:'text'}]},

{id:'autre',t:'Autre fonction',ic:'➕',
 spec:[],fonctions:[],
 champs:[{l:'Précisez la fonction',t:'text',r:true},{l:'Précisez le domaine',t:'text'}]}
];
})();
