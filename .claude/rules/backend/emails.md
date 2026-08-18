---
paths: ["backend/**"]
---

# Emails (Postmark) - Backend

Transactional emails via Postmark, using aliased HTML templates.

---

## Claude command

```bash
/email-template    # Assistant to author an HTML template
```

---

## Two layers

- **Shared infra** — `TemplateMailer` (`backend/src/infrastructure/mailer/`) is the single low-level sender,
  bound once via DI (`TYPES.TemplateMailer`). Active provider is Postmark (`PostmarkTemplateMailer`); a Mailjet
  implementation exists as an alternative. Only aliased templates are portable (Mailjet does not support aliases).
- **`MailSender` adapter** — `adapters/mailSender/mailSender.ts` is the typed adapter that maps domain data to a
  template alias + variables, then calls `TemplateMailer`. Never call Postmark or `TemplateMailer` from a use
  case directly; go through `MailSender`.

```
backend/src/infrastructure/mailer/
├── templateMailer.interface.ts          # sendTemplateEmail / sendTemplateEmailBatch
├── templateMailer.types.ts              # SendTemplateEmailOptions, TemplateIdentifier
└── providers/{postmark,mailjet}/...

backend/src/domain/interfaces/adapters/mailSender.interface.ts   # MailSenderInterface + *Options types
backend/src/adapters/mailSender/mailSender.ts                    # + mailSender.mock.ts
```

---

## Templates

Templates live at the **repo root** under `email-templates/` (authored locally, uploaded to Postmark as aliased
templates). One shared layout, one content file per email:

```
email-templates/
├── layouts/base-layout.html
└── templates/{name}-content.html        # e.g. reset-password-content.html, validate-account-content.html
```

The **alias** is the template name (`reset-password`, `validate-account`). Copy is French; template variable
names and all code identifiers stay **English**.

**Variables**: `{{ var }}` (escaped text) or `{{{ var }}}` (unescaped HTML — for pre-built table/list HTML built
in the adapter).

---

## Adding an email

### 1. Author the HTML template

**File**: `email-templates/templates/welcome-content.html`

```html
<!--
  Template: welcome
  Alias: welcome
  Layout: base-layout

  Variables:
  - firstName: User first name
  - accountUrl: URL to the account

  Subject: Bienvenue {{ firstName }} !
-->

<div style="background:#ffffff;margin:0 auto;max-width:600px;">
  <p>Bonjour {{ firstName }},</p>
  <a href="{{ accountUrl }}">Accéder à mon compte</a>
</div>
```

### 2. Add the options type + interface method

**File**: `domain/interfaces/adapters/mailSender.interface.ts`

```ts
export interface SendWelcomeEmailOptions {
  to: string;
  firstName: string;
  accountUrl: string;
}

export interface MailSenderInterface {
  sendWelcomeEmail: (options: SendWelcomeEmailOptions) => Promise<void>;
}
```

Option types use the `Options` suffix (interfaces use `Interface`) — enforced by the linter.

### 3. Implement in the adapter

**File**: `adapters/mailSender/mailSender.ts`

```ts
async sendWelcomeEmail(options: SendWelcomeEmailOptions): Promise<void> {
  await this.templateMailer.sendTemplateEmail({
    to: [options.to],
    template: { type: 'alias', value: 'welcome' },
    templateVariables: {
      firstName: options.firstName,
      accountUrl: options.accountUrl,
    },
  });
}
```

`templateVariables` is `Record<string, string>` — format non-string data before passing it. Add the method to
`mailSender.mock.ts`. For mass sends use `sendTemplateEmailBatch(messages[])` (Postmark 500/lot).

### 4. Call from the use case

```ts
await this.mailSender.sendWelcomeEmail({
  to: user.email,
  firstName: user.firstName,
  accountUrl: `${this.envConfig.frontendUrl}/account`,
});
```

---

## Tests

```ts
it('should send welcome email', async () => {
  const mailSenderMock = getMailSenderMock();
  const useCase = new RegisterUserUseCase(userRepoMock, mailSenderMock);

  await useCase.execute({ email: 'test@test.com', firstName: 'Jean' });

  expect(mailSenderMock.sendWelcomeEmail).toHaveBeenCalledWith({
    to: 'test@test.com',
    firstName: 'Jean',
    accountUrl: expect.any(String),
  });
});
```

Mock `MailSender`, never `TemplateMailer`, in use-case tests.

---

## Checklist

- [ ] HTML template in `email-templates/templates/{name}-content.html`
- [ ] `*Options` type + method on `MailSenderInterface`
- [ ] Method in `mailSender.ts` + `mailSender.mock.ts`
- [ ] Use case calls `MailSender` (not Postmark / `TemplateMailer`)
- [ ] Tests
- [ ] Alias configured on Postmark (dashboard)
