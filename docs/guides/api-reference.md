# API Reference

## Base URL

```
Development: http://localhost:3000/api
Production: https://your-domain.com/api
```

## API Structure

The API is organized into four main sections:

```
/api
├── /public          # No authentication required
├── /protected       # User authentication required
├── /admin           # Admin role required
└── /super-admin     # Super admin role required
```

## Authentication

### JWT Token Flow

1. Login/Register → Receive `accessToken` and `refreshToken`
2. Use `accessToken` in Authorization header for protected routes
3. Refresh token when expired using `/auth/refresh`

**Authorization Header**:
```
Authorization: Bearer <accessToken>
```

## Public Routes (`/api/public`)

### Authentication

#### POST /auth/login
Login with email and password.

**Request**:
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response**:
```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "role": "user"
  },
  "accessToken": "jwt-token",
  "refreshToken": "refresh-token"
}
```

#### POST /auth/register
Register a new user account.

**Request**:
```json
{
  "email": "user@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe"
}
```

**Response**:
```json
{
  "message": "Registration successful. Please check your email to validate your account."
}
```

#### POST /auth/refresh
Refresh access token using refresh token.

**Request**:
```json
{
  "refreshToken": "refresh-token"
}
```

**Response**:
```json
{
  "accessToken": "new-jwt-token"
}
```

#### POST /auth/reset-password-request
Request password reset email.

**Request**:
```json
{
  "email": "user@example.com"
}
```

**Response**:
```json
{
  "message": "Password reset email sent"
}
```

#### POST /auth/reset-password
Reset password with token from email.

**Request**:
```json
{
  "token": "reset-token",
  "password": "newPassword123"
}
```

#### POST /auth/validate-account
Validate account with token from registration email.

**Request**:
```json
{
  "token": "validation-token"
}
```

#### POST /auth/resend-validation-email
Resend account validation email.

**Request**:
```json
{
  "email": "user@example.com"
}
```

### Campaigns

#### GET /campaign
Get all published campaigns.

**Query Parameters**:
- `status`: Filter by status (`draft` | `published`)
- `category`: Filter by category
- `locale`: Language code (e.g., `fr`, `en`, `ar`)

**Response**:
```json
[
  {
    "id": "uuid",
    "slug": "campaign-slug",
    "status": "published",
    "pageContent": {
      "fr": {
        "title": "Titre de la campagne",
        "description": "Description de la campagne"
      },
      "en": {
        "title": "Campaign Title",
        "description": "Campaign Description"
      }
    },
    "category": "education",
    "imageUrl": "https://storage.googleapis.com/...",
    "videoUrl": "https://youtube.com/...",
    "donationGoal": 50000,
    "totalDonationAmount": 25000,
    "totalNumberOfDonations": 150,
    "availableAmounts": [10, 25, 50, 100],
    "withPhoneNumber": true,
    "disableCustomAmount": false,
    "deliverTaxReceipt": true,
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z"
  }
]
```

#### GET /campaign/:slug
Get campaign by slug.

**Response**: Single campaign object (same structure as list item above).

### Campaign Extra Inputs

#### GET /campaign-extra-inputs
Get all campaign extra input configurations.

**Response**:
```json
[
  {
    "id": "uuid",
    "name": "address-form",
    "config": {
      "fields": [
        {
          "name": "address",
          "type": "text",
          "required": true,
          "label": { "fr": "Adresse", "en": "Address" }
        },
        {
          "name": "city",
          "type": "text",
          "required": true,
          "label": { "fr": "Ville", "en": "City" }
        }
      ]
    }
  }
]
```

### Blog Posts

#### GET /blogpost
Get all published blog posts.

**Query Parameters**:
- `status`: Filter by status
- `limit`: Number of posts (default: 10)
- `offset`: Pagination offset

**Response**:
```json
[
  {
    "id": "uuid",
    "slug": "post-slug",
    "status": "published",
    "pageContent": {
      "fr": {
        "title": "Titre de l'article",
        "content": "<p>Contenu HTML</p>",
        "excerpt": "Court extrait"
      }
    },
    "imageUrl": "https://storage.googleapis.com/...",
    "publishedAt": "2024-01-01T00:00:00Z",
    "createdAt": "2024-01-01T00:00:00Z"
  }
]
```

#### GET /blogpost/:slug
Get blog post by slug.

### Travels

#### GET /travel
Get all published travel packages.

**Query Parameters**:
- `status`: Filter by status
- `startDate`: Filter by start date
- `endDate`: Filter by end date

**Response**:
```json
[
  {
    "id": "uuid",
    "slug": "travel-slug",
    "pageContent": {
      "fr": {
        "title": "Voyage à La Mecque",
        "description": "Description du voyage"
      }
    },
    "startDate": "2024-06-01T00:00:00Z",
    "endDate": "2024-06-15T00:00:00Z",
    "price": 2500,
    "availableSeats": 40,
    "location": {
      "placeId": "google-place-id",
      "name": "Mecca, Saudi Arabia",
      "coordinates": { "lat": 21.4225, "lng": 39.8262 }
    },
    "images": [
      "https://storage.googleapis.com/image1.jpg",
      "https://storage.googleapis.com/image2.jpg"
    ]
  }
]
```

#### GET /travel/:slug
Get travel by slug.

### Editorial & Contact

#### GET /editorial/:slug
Get editorial content by slug (e.g., "about-us", "mission").

**Response**:
```json
{
  "id": "uuid",
  "slug": "about-us",
  "content": {
    "fr": {
      "title": "À propos",
      "body": "<p>Contenu HTML</p>"
    }
  }
}
```

#### GET /contact
Get contact information.

**Response**:
```json
{
  "email": "contact@example.com",
  "phone": "+33123456789",
  "address": "123 Rue Example, Paris",
  "socialMedia": {
    "facebook": "https://facebook.com/page",
    "twitter": "https://twitter.com/account"
  }
}
```

### Payment (Stripe)

#### GET /stripe/config
Get Stripe public configuration.

**Response**:
```json
{
  "publicKey": "pk_test_...",
  "currency": "eur"
}
```

#### POST /stripe/payment-intent
Create payment intent for donation.

**Request**:
```json
{
  "amount": 5000,
  "campaignId": "uuid",
  "donorInfo": {
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "phone": "+33123456789",
    "address": "123 Rue Example"
  },
  "extraInputs": {
    "customField": "value"
  }
}
```

**Response**:
```json
{
  "clientSecret": "pi_..._secret_...",
  "donationId": "uuid"
}
```

#### POST /stripe/webhook
Stripe webhook endpoint (handles payment confirmation).

**Note**: This endpoint is called by Stripe, not directly by clients.

### Location Services

#### GET /place/autocomplete
Autocomplete place search using Google Places.

**Query Parameters**:
- `input`: Search query
- `language`: Language code

**Response**:
```json
{
  "predictions": [
    {
      "placeId": "ChIJ...",
      "description": "Paris, France",
      "mainText": "Paris",
      "secondaryText": "France"
    }
  ]
}
```

#### GET /place/details/:placeId
Get place details by Google Place ID.

**Response**:
```json
{
  "placeId": "ChIJ...",
  "name": "Paris",
  "formattedAddress": "Paris, France",
  "location": {
    "lat": 48.8566,
    "lng": 2.3522
  }
}
```

### Utilities

#### POST /mail/send
Send contact form email.

**Request**:
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "subject": "Question",
  "message": "Message content"
}
```

#### GET /healthcheck
Health check endpoint.

**Response**:
```json
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00Z"
}
```

## Protected Routes (`/api/protected`)

### User Profile

#### GET /user/me
Get current user profile.

**Response**:
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "role": "user",
  "createdAt": "2024-01-01T00:00:00Z"
}
```

#### PUT /user/me
Update current user profile.

**Request**:
```json
{
  "firstName": "John",
  "lastName": "Doe"
}
```

## Admin Routes (`/api/admin`)

All admin routes require authentication with admin role.

### Campaign Management

#### POST /campaign
Create new campaign.

**Request**:
```json
{
  "slug": "campaign-slug",
  "status": "draft",
  "pageContent": {
    "fr": {
      "title": "Titre",
      "description": "Description"
    }
  },
  "category": "education",
  "imageUrl": "https://...",
  "donationGoal": 50000,
  "availableAmounts": [10, 25, 50, 100],
  "withPhoneNumber": true,
  "deliverTaxReceipt": true
}
```

#### PUT /campaign/:id
Update existing campaign.

#### DELETE /campaign/:id
Delete campaign.

### Blog Post Management

#### POST /blogpost
Create new blog post.

**Request**:
```json
{
  "slug": "post-slug",
  "status": "draft",
  "pageContent": {
    "fr": {
      "title": "Titre",
      "content": "<p>HTML content</p>",
      "excerpt": "Excerpt"
    }
  },
  "imageUrl": "https://..."
}
```

#### PUT /blogpost/:id
Update blog post.

#### DELETE /blogpost/:id
Delete blog post.

### Travel Management

#### POST /travel
Create travel package.

**Request**:
```json
{
  "slug": "travel-slug",
  "pageContent": {
    "fr": {
      "title": "Voyage",
      "description": "Description"
    }
  },
  "startDate": "2024-06-01T00:00:00Z",
  "endDate": "2024-06-15T00:00:00Z",
  "price": 2500,
  "availableSeats": 40,
  "location": {
    "placeId": "ChIJ...",
    "name": "Mecca"
  }
}
```

#### PUT /travel/:id
Update travel package.

#### DELETE /travel/:id
Delete travel package.

### Donation Management

#### GET /donation
Get all donations with filters.

**Query Parameters**:
- `campaignId`: Filter by campaign
- `startDate`: Filter by date range
- `endDate`: Filter by date range
- `status`: Filter by payment status
- `limit`: Pagination
- `offset`: Pagination

**Response**:
```json
[
  {
    "id": "uuid",
    "amount": 5000,
    "campaignId": "uuid",
    "campaign": {
      "slug": "campaign-slug",
      "pageContent": { "fr": { "title": "Campaign Title" } }
    },
    "donorInfo": {
      "firstName": "John",
      "lastName": "Doe",
      "email": "john@example.com"
    },
    "status": "succeeded",
    "createdAt": "2024-01-01T00:00:00Z"
  }
]
```

#### GET /donation/:id
Get donation details.

#### POST /donation/:id/tax-receipt/send
Send tax receipt by email.

#### GET /donation/:id/tax-receipt/download
Download tax receipt PDF.

#### GET /donation/export
Export donations to CSV.

**Query Parameters**: Same as GET /donation

**Response**: CSV file download

### Media Library

#### POST /media
Upload media file.

**Request**: `multipart/form-data`
- `file`: File to upload
- `folder`: Optional folder name

**Response**:
```json
{
  "id": "uuid",
  "url": "https://storage.googleapis.com/...",
  "filename": "image.jpg",
  "mimeType": "image/jpeg",
  "size": 12345,
  "createdAt": "2024-01-01T00:00:00Z"
}
```

#### GET /media
Get all media files.

**Query Parameters**:
- `folder`: Filter by folder
- `limit`: Pagination
- `offset`: Pagination

**Response**:
```json
[
  {
    "id": "uuid",
    "url": "https://storage.googleapis.com/...",
    "filename": "image.jpg",
    "folder": "campaigns",
    "mimeType": "image/jpeg",
    "size": 12345,
    "createdAt": "2024-01-01T00:00:00Z"
  }
]
```

#### DELETE /media/:id
Delete media file.

### Content Management

#### PUT /editorial/:slug
Create or update editorial content.

**Request**:
```json
{
  "content": {
    "fr": {
      "title": "Titre",
      "body": "<p>Contenu HTML</p>"
    }
  }
}
```

#### PUT /contact
Update contact information.

**Request**:
```json
{
  "email": "contact@example.com",
  "phone": "+33123456789",
  "address": "123 Rue Example",
  "socialMedia": {
    "facebook": "https://facebook.com/page"
  }
}
```

### Statistics

#### GET /stats
Get donation statistics.

**Query Parameters**:
- `startDate`: Date range start
- `endDate`: Date range end
- `campaignId`: Filter by campaign

**Response**:
```json
{
  "totalDonations": 150000,
  "totalDonors": 500,
  "averageDonation": 300,
  "donationsByCampaign": [
    {
      "campaignId": "uuid",
      "campaignTitle": "Education",
      "total": 50000,
      "count": 200
    }
  ],
  "donationsByMonth": [
    {
      "month": "2024-01",
      "total": 10000,
      "count": 50
    }
  ]
}
```

### User Management

#### GET /user/:id
Get user by ID.

### Metabase Integration

#### GET /metabase/dashboard/:dashboardId
Get embedded Metabase dashboard URL.

## Super Admin Routes (`/api/super-admin`)

### Database Initialization

#### POST /bootstrap/initialize
Initialize database with default data (only works once).

**Request**:
```json
{
  "adminEmail": "admin@example.com",
  "adminPassword": "securePassword123"
}
```

**Response**:
```json
{
  "message": "Database initialized successfully",
  "adminUser": {
    "id": "uuid",
    "email": "admin@example.com",
    "role": "admin"
  }
}
```

## Error Responses

All errors follow this format:

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": {
      // Additional error details
    }
  }
}
```

### Common Error Codes

- `UNAUTHORIZED`: Missing or invalid authentication
- `FORBIDDEN`: Insufficient permissions
- `NOT_FOUND`: Resource not found
- `VALIDATION_ERROR`: Invalid request data
- `CONFLICT`: Resource already exists
- `INTERNAL_SERVER_ERROR`: Server error

### HTTP Status Codes

- `200`: Success
- `201`: Created
- `400`: Bad Request (validation error)
- `401`: Unauthorized
- `403`: Forbidden
- `404`: Not Found
- `409`: Conflict
- `500`: Internal Server Error

## Rate Limiting

Currently no rate limiting is implemented, but it's recommended for production.

## CORS

CORS is configured to allow requests from frontend domains specified in environment variables.

## OpenAPI Documentation

Interactive API documentation is available at:
- Development: `http://localhost:3000/api/doc`
- Swagger UI: `http://localhost:3000/api/swagger`

The OpenAPI specification is auto-generated from route definitions using `@hono/zod-openapi`.
