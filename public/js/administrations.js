// Ministères et administrations (réf. 19 déc. 2026). Niveau 1 : ministère/administration · niveau 2 : directions et services · niveau 3 : fonctions.
// Format : [intitulé, [directions et services], catégorie]. Les anciens intitulés restent traçables via R.CORRESP (jamais supprimés des dossiers).
(function(){
const C=['Cabinet du ministre','Secrétariat général','Direction générale','Direction centrale','Direction provinciale','Service administratif','Service informatique','Service financier'];
const CG='Présidence et Gouvernement',CS='Souveraineté et institutions',CE='Économie, finances et entreprises',CF='Fonction publique et emploi',CX='Éducation, santé et affaires sociales',CI='Infrastructures, transports et énergie',CR='Ressources naturelles et environnement',CU='Numérique, médias, culture et tourisme',CO='Institutions et autres administrations';
const M=(n,d,c)=>[n,[...d,...C],c];
R.CATEGORIES=[CG,CS,CE,CF,CX,CI,CR,CU,CO];
R.ADMIN=[
['Présidence de la République',['Cabinet du Président','Secrétariat général','Services de sécurité et protection','Direction générale des services administratifs'],CG],
['Services du Gouvernement',['Secrétariat général du gouvernement','Cabinet','Direction des affaires juridiques','Direction de la communication'],CG],
['Vice-présidence du Gouvernement',['Cabinet du Vice-président du Gouvernement','Secrétariat général','Services administratifs'],CG],
M('Défense nationale',['Forces armées gabonaises','Gendarmerie nationale','Garde républicaine','Direction du personnel militaire','Services civils de la défense'],CS),
M('Affaires étrangères et Coopération',['Administration centrale','Ambassades et consulats','Direction des affaires juridiques et consulaires','Protocole d’État','Coopération internationale'],CS),
M('Intérieur, Sécurité et Décentralisation',['Administration territoriale (gouvernorats, préfectures)','Police nationale','Protection civile et sapeurs-pompiers','Immigration et état civil','Direction des collectivités locales','Décentralisation'],CS),
M('Justice, Garde des Sceaux et Droits humains',['Cours et tribunaux (greffes)','Administration pénitentiaire','Direction des affaires civiles et du sceau','Direction des affaires pénales','Inspection générale des services judiciaires','Droits humains'],CS),
M('Réforme et Relations avec les Institutions',['Relations avec les institutions','Réformes institutionnelles','Suivi législatif et réglementaire'],CS),
M('Économie, Finances, Dette et Participations',['Direction générale du budget','Direction générale du trésor et de la comptabilité publique','Direction générale des impôts','Direction générale des douanes et droits indirects','Direction de la dette','Participations de l’État','Inspection générale des finances'],CE),
M('Planification et Prospective',['Planification et programmation','Prospective et stratégie','Statistiques et études économiques','Suivi des politiques publiques'],CE),
M('Commerce, Industrie et Transformation',['Commerce intérieur','Concurrence et consommation','Industrie','Transformation locale','Normalisation et qualité'],CE),
M('PME-PMI et Entrepreneuriat',['PME et PMI','Entrepreneuriat','Accompagnement des entrepreneurs'],CE),
M('Fonction publique et Renforcement des capacités',['Direction générale de la fonction publique','Gestion des carrières et des effectifs','Concours et recrutement','Formation (ENA)','Solde et pensions','Modernisation de l’administration'],CF),
M('Travail, Plein emploi et Dialogue social',['Inspection du travail','Office national de l’emploi','Relations professionnelles','Dialogue social','Prévoyance sociale'],CF),
M('Éducation nationale et Instruction civique',['Enseignement préscolaire et primaire','Enseignement secondaire général','Inspection pédagogique','Direction des examens et concours','Académies et directions provinciales','Instruction civique'],CX),
M('Enseignement technique, Formation et Perfectionnement professionnel',['Enseignement technique et professionnel','Formation professionnelle','Perfectionnement professionnel','Direction des examens et concours'],CX),
M('Enseignement supérieur et Recherche scientifique',['Université Omar Bongo','Université des Sciences et Techniques de Masuku','Université des Sciences de la Santé','Grandes écoles et instituts','Centres de recherche (CENAREST)','Direction des bourses'],CX),
M('Santé',['Centres hospitaliers (CHU, CHR)','Santé publique et épidémiologie','Pharmacie et médicaments','Santé maternelle et infantile','Directions régionales de la santé'],CX),
M('Affaires sociales, Famille et Protection de l’enfance',['Action sociale et solidarité nationale','Protection de l’enfance','Promotion de la femme','Personnes handicapées et vulnérables','Caisses de sécurité sociale (CNSS, CNAMGS)'],CX),
M('Transports, Marine marchande et Logistique',['Transport terrestre','Aviation civile (ANAC)','Ports et marine marchande','Chemins de fer','Météorologie','Logistique et plateformes'],CI),
M('Accès universel à l’Eau et à l’Énergie',['Électricité','Énergies renouvelables','Eau potable et assainissement','Hydraulique rurale'],CI),
M('Logement, Habitat, Urbanisme et Cadastre',['Urbanisme','Cadastre et conservation foncière','Habitat et logement social','Topographie et cartographie','Aménagement du territoire'],CI),
M('Travaux publics et Construction',['Routes et ouvrages d’art','Bâtiments publics','Génie civil','Laboratoire national des travaux publics','Entretien routier'],CI),
M('Pétrole et Gaz',['Hydrocarbures','Gaz','Contrôle et fiscalité pétrolière'],CI),
M('Mines et Ressources géologiques',['Mines et géologie','Direction générale des ressources minérales','Cartographie géologique'],CI),
M('Eaux et Forêts',['Gestion des forêts','Faune et aires protégées (parcs nationaux)','Gestion des eaux'],CR),
M('Pêche, Mer et Économie bleue',['Pêche et aquaculture','Économie bleue','Affaires maritimes'],CR),
M('Environnement et Climat',['Climat et développement durable','Protection de l’environnement','Évaluation environnementale'],CR),
M('Agriculture, Élevage et Développement',['Cultures vivrières','Élevage et santé animale','Statistiques agricoles','Vulgarisation rurale','Direction régionale de l’agriculture'],CR),
M('Économie numérique, Digitalisation, Innovation et Nouvelles Technologies',['Systèmes d’information de l’État','Télécommunications','Postes (La Poste)','Agence nationale des infrastructures numériques','Innovation et nouvelles technologies'],CU),
M('Communication et Médias',['Médias et presse','Communication gouvernementale','Audiovisuel'],CU),
M('Jeunesse, Sports, Rayonnement culturel et Arts',['Sports et infrastructures sportives','Jeunesse et éducation civique','Fédérations et associations','Service civique','Patrimoine et musées','Arts et spectacles','Archives et bibliothèques'],CU),
M('Tourisme durable et Artisanat',['Tourisme et hôtellerie','Artisanat','Écotourisme'],CU),
['Assemblée nationale',['Administration de l’Assemblée nationale','Services législatifs','Services administratifs et financiers'],CO],
['Sénat',['Administration du Sénat','Services législatifs','Services administratifs et financiers'],CO],
['Cour constitutionnelle',['Greffe','Services administratifs'],CO],
['Cour des comptes',['Greffe','Chambres','Services administratifs'],CO],
['Conseil économique, social, environnemental et culturel',['Secrétariat général','Services administratifs'],CO],
['Collectivités locales',['Mairies et communes','Conseils départementaux','Services déconcentrés','Finances locales'],CO],
['Institutions et organismes de contrôle',['Cour des comptes','Cour constitutionnelle','Conseil d’État','Assemblée nationale (administration)','Sénat (administration)','Conseil économique, social et environnemental','Médiateur de la République'],CO],
['Établissements ou agences publics',[],CO]];
// Niveau 3 : fonctions proposées (saisie libre possible)
R.FONCTIONS=['Ministre','Secrétaire général','Directeur général','Directeur','Chef de service','Inspecteur','Administrateur','Informaticien','Secrétaire administratif','Agent administratif','Technicien','Assistant','Agent contractuel'];
// Anciens intitulés → nouveaux. Texte = correspondance certaine ; tableau = ancienne structure divisée : AUCUN rattachement automatique.
R.CORRESP={
'Présidence de la République':'Présidence de la République',
'Services du Gouvernement':'Services du Gouvernement',
'Défense nationale':'Défense nationale',
'Affaires étrangères':'Affaires étrangères et Coopération',
'Intérieur et Sécurité':'Intérieur, Sécurité et Décentralisation',
'Justice et Garde des Sceaux':'Justice, Garde des Sceaux et Droits humains',
'Éducation nationale':'Éducation nationale et Instruction civique',
'Enseignement supérieur et Recherche scientifique':'Enseignement supérieur et Recherche scientifique',
'Travaux publics, Équipement et Infrastructures':'Travaux publics et Construction',
'Transports et Marine marchande':'Transports, Marine marchande et Logistique',
'Agriculture, Élevage et Développement rural':'Agriculture, Élevage et Développement',
'Habitat, Urbanisme et Cadastre':'Logement, Habitat, Urbanisme et Cadastre',
'Jeunesse, Sports et Vie associative':'Jeunesse, Sports, Rayonnement culturel et Arts',
'Collectivités locales':'Collectivités locales',
'Institutions et organismes de contrôle':'Institutions et organismes de contrôle',
'Établissement ou agence publique':'Établissements ou agences publics',
'Économie, Finances et Budget':['Économie, Finances, Dette et Participations','Planification et Prospective'],
'Santé et Affaires sociales':['Santé','Affaires sociales, Famille et Protection de l’enfance'],
'Pétrole, Gaz, Mines et Énergie':['Pétrole et Gaz','Mines et Ressources géologiques','Accès universel à l’Eau et à l’Énergie'],
'Eaux et Forêts, Mer et Environnement':['Eaux et Forêts','Pêche, Mer et Économie bleue','Environnement et Climat'],
'Commerce, Industrie, Petites et moyennes entreprises':['Commerce, Industrie et Transformation','PME-PMI et Entrepreneuriat'],
'Économie numérique, Communication et Postes':['Économie numérique, Digitalisation, Innovation et Nouvelles Technologies','Communication et Médias'],
'Fonction publique et Réforme de l’État':['Fonction publique et Renforcement des capacités','Réforme et Relations avec les Institutions'],
'Travail, Emploi et Protection sociale':['Travail, Plein emploi et Dialogue social','Affaires sociales, Famille et Protection de l’enfance'],
'Tourisme, Culture et Arts':['Tourisme durable et Artisanat','Jeunesse, Sports, Rayonnement culturel et Arts'],
'Famille, Femme et Droits humains':['Affaires sociales, Famille et Protection de l’enfance','Justice, Garde des Sceaux et Droits humains']};
R.ANCIENS=Object.keys(R.CORRESP);
})();
