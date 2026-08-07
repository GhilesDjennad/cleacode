# Emails Supabase Auth à configurer

Ce fichier sert de brouillon pour les templates d'emails Supabase Auth (Authentication → Emails → Templates), à copier-coller une fois le SMTP personnalisé activé (actuellement bloqué : Supabase demande un SMTP custom pour pouvoir éditer les templates).

Variables Supabase disponibles dans les templates : `{{ .ConfirmationURL }}`, `{{ .Token }}`, `{{ .TokenHash }}`, `{{ .SiteURL }}`, `{{ .Email }}`.

---

## Templates à configurer (utilisés par le site)

### 1. Invite user (invitation client pro)

Envoyé automatiquement quand l'admin invite un nouveau client (Ford ou futur type de pro) depuis `/admin/clients`.

**Objet**

```
Votre accès professionnel Cleacode
```

**Corps (HTML)**

```html
<div
  style="font-family: Arial, Helvetica, sans-serif; max-width: 560px; margin: 0 auto; background-color: #ffffff;"
>
  <div
    style="background-color: #333333; padding: 24px 32px; text-align: center;"
  >
    <img
      src="https://pbwprspcezxdfursuuit.supabase.co/storage/v1/object/public/assets-public/logo_cleacode.png"
      alt="Cleacode"
      width="220"
      style="display: block; margin: 0 auto; max-width: 220px; height: auto;"
    />
  </div>

  <div style="padding: 32px;">
    <h1 style="font-size: 20px; color: #1a1a1a; margin: 0 0 8px;">
      Bienvenue chez Cleacode
    </h1>
    <p style="font-size: 14px; color: #555555; margin: 0 0 24px;">
      Un compte professionnel vient d'être créé pour vous. Il ne vous reste
      qu'une étape avant d'accéder à votre espace : choisir votre mot de passe.
    </p>

    <div style="text-align: center; margin-bottom: 24px;">
      <a
        href="{{ .ConfirmationURL }}"
        style="display: inline-block; padding: 12px 32px; background-color: #333333; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 14px;"
        >Créer mon mot de passe</a
      >
    </div>

    <p style="font-size: 13px; color: #888888;">
      Si vous n'êtes pas à l'origine de cette demande, vous pouvez ignorer cet
      email en toute sécurité.
    </p>
  </div>

  <div
    style="padding: 20px 32px; background-color: #f8f8f8; text-align: center; font-size: 12px; color: #999999;"
  >
    <p style="margin: 0 0 4px;">
      Cleacode - 98 Bv. Richard Lenoir, 75011 Paris
    </p>
    <p style="margin: 0;">01 47 00 30 18 · contact@cleacode.com</p>
  </div>
</div>
```

---

### 2. Reset Password (mot de passe oublié)

Les routes `/auth/forgot-password` et `/auth/update-password` existent déjà dans le projet (repérées lors d'un build, jamais explorées/vérifiées en détail) — ce template sera nécessaire pour l'admin (récupération de son propre compte) et plus tard pour les clients pro.

**Objet**

```
Réinitialisez votre mot de passe Cleacode
```

**Corps (HTML)**

```html
<div
  style="font-family: Arial, Helvetica, sans-serif; max-width: 560px; margin: 0 auto; background-color: #ffffff;"
>
  <div
    style="background-color: #333333; padding: 24px 32px; text-align: center;"
  >
    <img
      src="https://pbwprspcezxdfursuuit.supabase.co/storage/v1/object/public/assets-public/logo_cleacode.png"
      alt="Cleacode"
      width="220"
      style="display: block; margin: 0 auto; max-width: 220px; height: auto;"
    />
  </div>

  <div style="padding: 32px;">
    <h1 style="font-size: 20px; color: #1a1a1a; margin: 0 0 8px;">
      Réinitialisation de mot de passe
    </h1>
    <p style="font-size: 14px; color: #555555; margin: 0 0 24px;">
      Vous avez demandé à réinitialiser votre mot de passe. Cliquez sur le
      bouton ci-dessous pour en choisir un nouveau.
    </p>

    <div style="text-align: center; margin-bottom: 24px;">
      <a
        href="{{ .ConfirmationURL }}"
        style="display: inline-block; padding: 12px 32px; background-color: #333333; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 14px;"
        >Réinitialiser mon mot de passe</a
      >
    </div>

    <p style="font-size: 13px; color: #888888;">
      Si vous n'êtes pas à l'origine de cette demande, vous pouvez ignorer cet
      email : votre mot de passe restera inchangé.
    </p>
  </div>

  <div
    style="padding: 20px 32px; background-color: #f8f8f8; text-align: center; font-size: 12px; color: #999999;"
  >
    <p style="margin: 0 0 4px;">
      Cleacode - 98 Bv. Richard Lenoir, 75011 Paris
    </p>
    <p style="margin: 0;">01 47 00 30 18 · contact@cleacode.com</p>
  </div>
</div>
```

---

## Templates NON utilisés - rien à configurer

| Template                 | Pourquoi il ne sert à rien sur ce site                                                                                                                                           |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Confirm Signup**       | Aucune inscription publique en libre-service (`supabase.auth.signUp()` n'est utilisé nulle part) — seuls les comptes admin et clients pro (créés/invités manuellement) existent. |
| **Magic Link or OTP**    | Aucune connexion "sans mot de passe" — admin et clients pro se connectent tous les deux avec email/numéro + mot de passe classique.                                              |
| **Change Email Address** | Aucune fonctionnalité ne permet à un utilisateur de changer son adresse email sur le site actuellement.                                                                          |
| **Reauthentication**     | Ne se déclenche que pour reconfirmer une action sensible (ex: changement d'email sécurisé) — non pertinent tant qu'aucune fonctionnalité de ce type n'existe.                    |

_(Si une de ces fonctionnalités est ajoutée plus tard, on pourra revenir compléter ce fichier à ce moment-là.)_
