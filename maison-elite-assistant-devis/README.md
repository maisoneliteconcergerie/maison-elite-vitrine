# MAISON ÉLITE — Assistant devis

Application de demande de devis indépendante de Lovable, du site vitrine existant et de MAISON ÉLITE CONNECT.

## Contenu
- `index.html` : formulaire responsive et estimation indicative.
- `worker.js` : API Cloudflare Worker, enregistrement D1 et e-mails Resend.
- `schema.sql` : table de demandes.
- `wrangler.toml` : configuration à compléter.

## Tarifs actuellement intégrés
- Studio / T1 : 39 € indicatifs
- T2 : 49 € indicatifs
- T3 : 59 € indicatifs
- T4+ : sur devis
- Coordination, linge, blanchisserie, abonnement : sur devis

Le coût partenaire n'est jamais révélé au client. La TVA reste à confirmer : aucune mention fiscale n'est affichée.

## Mise en ligne
1. Créer une base D1 `maison-elite-devis` et exécuter `schema.sql`.
2. Copier l'identifiant D1 dans `wrangler.toml`.
3. Déployer `worker.js) comme Worker avec un binding D1 nommé `DB`.
4. Définir les secrets `RESEND_API_KEY`, `FROM_EMAIL` (expéditeur vérifié chez Resend), `NOTIFY_EMAIL` (`contact.maisonelite@gmail.com`) et `ADMIN_TOKEN` (jeton aléatoire long).
5. Publier `index.html` et router `/api/*` vers le Worker.
6. Tester une demande avant toute diffusion publique.

## À terminer avant la mise en production
- Configurer le routage entre le formulaire et le Worker.
- Restreindre CORS au domaine public final et ajouter une protection anti-spam / limitation de débit.
- Créer une interface d'administration sécurisée.
- Ajouter politique de confidentialité, mentions légales, durée de conservation et procédure d'exercice des droits.
- Vérifier l'expéditeur e-mail et tester les notifications.

Le formulaire ne traite aucun paiement et ne crée aucun devis contractuel. Les tarifs sont indicatifs et doivent être validés manuellement.