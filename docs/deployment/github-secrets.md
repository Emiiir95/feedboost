# GitHub Secrets Configuration Guide

This guide explains how to configure GitHub Secrets for CI/CD deployment workflows.

## 📋 Overview

GitHub Secrets are used to store:
- **GCP Service Account Keys**: Credentials for deploying to Cloud Run
- **Staging-Specific Variables**: Public API keys and configuration for staging environment

Application secrets (database passwords, JWT secrets, etc.) are stored in **GCP Secret Manager**, not GitHub.

---

## 🔑 Required GitHub Secrets

### Critical Secrets (Required)

#### `GCP_SA_KEY_STAGING`
**Type**: JSON
**Purpose**: Service Account key for deploying to staging environment
**Location**: Already created at `/tmp/gcp-key-staging.json`

**Value**:
```json
{
  "type": "service_account",
  "project_id": "feedboost-staging",
  "private_key_id": "...",
  "private_key": "-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n",
  "client_email": "github-actions-deployer@feedboost-staging.iam.gserviceaccount.com",
  ...
}
```

**How to add**:
```bash
# 1. Copy the content of the file
cat /tmp/gcp-key-staging.json

# 2. Go to GitHub repository settings
# 3. Settings → Secrets and variables → Actions → New repository secret
# 4. Name: GCP_SA_KEY_STAGING
# 5. Value: Paste the entire JSON content
# 6. Click "Add secret"
```

⚠️ **Security Note**: After adding to GitHub, delete the local file:
```bash
rm /tmp/gcp-key-staging.json
```

---

#### `GCP_SA_KEY_PROD`
**Type**: JSON
**Purpose**: Service Account key for deploying to production environment
**Status**: ⚠️ Not yet created

**How to create**:
```bash
# 1. Create service account in production project
gcloud iam service-accounts create github-actions-deployer \
  --display-name="GitHub Actions Deployer" \
  --project=feedboost

# 2. Grant necessary permissions
gcloud projects add-iam-policy-binding feedboost \
  --member="serviceAccount:github-actions-deployer@feedboost.iam.gserviceaccount.com" \
  --role="roles/run.admin"

gcloud projects add-iam-policy-binding feedboost \
  --member="serviceAccount:github-actions-deployer@feedboost.iam.gserviceaccount.com" \
  --role="roles/iam.serviceAccountUser"

gcloud projects add-iam-policy-binding feedboost \
  --member="serviceAccount:github-actions-deployer@feedboost.iam.gserviceaccount.com" \
  --role="roles/secretmanager.secretAccessor"

# 3. Create key
gcloud iam service-accounts keys create /tmp/gcp-key-prod.json \
  --iam-account=github-actions-deployer@feedboost.iam.gserviceaccount.com \
  --project=feedboost

# 4. Add to GitHub (same steps as staging)
cat /tmp/gcp-key-prod.json
# Copy → GitHub Settings → Secrets → GCP_SA_KEY_PROD

# 5. Delete local file
rm /tmp/gcp-key-prod.json
```

---

### Staging Environment Variables (Optional but Recommended)

These are **public/non-sensitive** values that differ between staging and production.

#### `STRIPE_PUBLISHABLE_KEY_STAGING`
**Type**: String
**Purpose**: Stripe public test key for staging
**Example**: `pk_test_51Qon85Ds6wYVD7dU...`
**Current**: Hardcoded in workflow, can be moved to secret

#### `GOOGLE_PLACES_API_KEY_STAGING`
**Type**: String
**Purpose**: Google Places API key for staging
**Example**: `AIzaSyBIdluGVYmptt7kZZsS0E4XBC46vY2_zds`
**Current**: Hardcoded in workflow, can be moved to secret

---

## 📖 How to Add Secrets to GitHub

### Via GitHub Web Interface

1. Go to your repository: `https://github.com/YOUR_ORG/feedboost`
2. Click **Settings** (repository settings, not your account)
3. In the left sidebar, navigate to: **Secrets and variables** → **Actions**
4. Click **New repository secret**
5. Enter:
   - **Name**: Secret name (e.g., `GCP_SA_KEY_STAGING`)
   - **Secret**: The value (paste entire JSON or string)
6. Click **Add secret**

### Via GitHub CLI (if installed)

```bash
# Install GitHub CLI (if not already installed)
# macOS: brew install gh
# Linux: https://github.com/cli/cli/blob/trunk/docs/install_linux.md

# Authenticate
gh auth login

# Add secrets
gh secret set GCP_SA_KEY_STAGING < /tmp/gcp-key-staging.json
gh secret set GCP_SA_KEY_PROD < /tmp/gcp-key-prod.json
```

---

## ✅ Verification Checklist

### After Adding `GCP_SA_KEY_STAGING`

- [ ] Secret appears in GitHub repo settings
- [ ] Local key file deleted (`/tmp/gcp-key-staging.json`)
- [ ] Test staging deployment workflow (will be done in Phase 6)

### After Adding `GCP_SA_KEY_PROD`

- [ ] Secret appears in GitHub repo settings
- [ ] Local key file deleted (`/tmp/gcp-key-prod.json`)
- [ ] Service account has correct permissions in `feedboost`
- [ ] Test production deployment workflow (will be done in Phase 8)

---

## 🔍 Viewing Secrets (Limitation)

⚠️ **Important**: Once a secret is added to GitHub, you **cannot view its value** again. You can only:
- See that it exists
- Update it with a new value
- Delete it

If you lose the service account key JSON, you'll need to:
1. Create a new key for the service account
2. Delete the old key (security best practice: max 2 keys per service account)
3. Update the GitHub secret

---

## 🔐 Security Best Practices

### Service Account Keys

1. **Never commit to Git**: Service account keys should NEVER be in your repository
2. **Rotate regularly**: Consider rotating keys every 90 days
3. **Minimal permissions**: Service accounts should only have required permissions
4. **Delete old keys**: Remove unused keys from GCP IAM
5. **Limit key count**: Keep maximum 2 keys per service account

### GitHub Secrets

1. **Use for infrastructure only**: Application secrets go in GCP Secret Manager
2. **Restrict workflow access**: Secrets are only available to workflows in the repo
3. **Audit access**: Review GitHub Actions logs to see when secrets are used
4. **Environment protection**: Consider using GitHub Environments for production

---

## 📊 Current Status

| Secret | Status | Notes |
|--------|--------|-------|
| `GCP_SA_KEY_STAGING` | ✅ Ready | Key created, needs to be added to GitHub |
| `GCP_SA_KEY_PROD` | ❌ Not created | Will be created before production deployment |
| `STRIPE_PUBLISHABLE_KEY_STAGING` | ⚠️ Optional | Currently hardcoded in workflow |
| `GOOGLE_PLACES_API_KEY_STAGING` | ⚠️ Optional | Currently hardcoded in workflow |

---

## 🚀 Next Steps

1. **Add `GCP_SA_KEY_STAGING` to GitHub** (required for Phase 6)
2. **Create staging secrets in GCP** (run `./scripts/create-staging-secrets.sh`)
3. **Test staging deployment** via GitHub Actions
4. **After staging validation**: Create production service account and add `GCP_SA_KEY_PROD`

---

## 🆘 Troubleshooting

### "Error: google-github-actions/auth failed"

**Cause**: Invalid or missing `GCP_SA_KEY_STAGING`

**Solution**:
1. Verify secret exists in GitHub
2. Verify JSON format is valid: `cat /tmp/gcp-key-staging.json | jq .`
3. Re-create the key if corrupted

### "Permission denied" during deployment

**Cause**: Service account lacks necessary permissions

**Solution**:
```bash
# Check current permissions
gcloud projects get-iam-policy feedboost-staging \
  --flatten="bindings[].members" \
  --filter="bindings.members:github-actions-deployer@feedboost-staging.iam.gserviceaccount.com"

# Add missing role (example)
gcloud projects add-iam-policy-binding feedboost-staging \
  --member="serviceAccount:github-actions-deployer@feedboost-staging.iam.gserviceaccount.com" \
  --role="roles/run.admin"
```

### Secret not updating in workflow

**Cause**: GitHub Actions caches environment

**Solution**:
1. Re-run workflow (not just re-trigger)
2. Wait 2-3 minutes for GitHub to propagate secret changes
3. Check workflow logs for actual error message

---

## 📚 References

- [GitHub Encrypted Secrets Documentation](https://docs.github.com/en/actions/security-guides/encrypted-secrets)
- [Google Cloud Service Account Keys](https://cloud.google.com/iam/docs/creating-managing-service-account-keys)
- [GCP Secret Manager Best Practices](https://cloud.google.com/secret-manager/docs/best-practices)
