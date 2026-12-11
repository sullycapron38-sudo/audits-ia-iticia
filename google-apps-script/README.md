# Mise en service de la transmission des diagnostics ITICIA

## Fichiers
- `Code.gs` : réception, génération de l'identifiant, stockage privé dans Google Sheets et notification e-mail au propriétaire du script.
- La page `audit-btp-scop.html` contient déjà le bouton de transmission et l'accusé de réception. L'URL du service Google doit encore être renseignée.

## Installation avec le compte Gmail personnel
1. Ouvrir https://script.google.com/ et créer un nouveau projet.
2. Remplacer le contenu de `Code.gs` par le contenu de ce fichier.
3. Enregistrer le projet.
4. Dans « Déployer » > « Nouveau déploiement », choisir « Application Web ».
5. Description : « Réception diagnostics ITICIA ».
6. Exécuter en tant que : « Moi ».
7. Qui a accès : « Tout le monde » (y compris les utilisateurs non connectés), nécessaire pour que les entreprises puissent transmettre sans compte Google.
8. Déployer, autoriser les accès Google demandés, puis copier l'URL se terminant par `/exec`.

## Finalisation du lien
Communiquer l'URL `/exec` au mainteneur du dépôt afin de remplacer dans `audit-btp-scop.html` :
`COLLER_ICI_URL_APPLICATION_WEB_GOOGLE`
par l'URL de déploiement.

## Contrôle
- Faire un test avec une entreprise fictive et des données non sensibles.
- Vérifier l'apparition de la ligne dans le classeur « ITICIA — Diagnostics IA BTP reçus » créé dans le compte Google propriétaire.
- Vérifier l'e-mail de notification.
- Vérifier que la page affiche l'identifiant uniquement après l'accusé de réception du serveur.

## Confidentialité et limites
Le classeur est créé dans le Drive du compte Google qui déploie le script et n'est pas publié. Les réponses complètes sont stockées dans une cellule JSON du classeur privé. Le point d'entrée de réception est public pour permettre l'envoi sans authentification : il comporte un champ honeypot, une validation de structure et une limite de taille, mais cela ne remplace pas une protection anti-abus avancée ni une revue de sécurité. Ne pas recueillir de données personnelles sensibles ou de secrets d'entreprise dans ce questionnaire. Informer les répondants de la finalité, du responsable du traitement, des destinataires, de la durée de conservation et de leurs droits avant mise en production. Supprimer les diagnostics selon une durée de conservation définie. Les quotas Google Apps Script, notamment l'envoi d'e-mails, s'appliquent.
