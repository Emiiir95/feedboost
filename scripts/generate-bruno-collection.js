/**
 * Generate Bruno Collection from OpenAPI Specification
 *
 * This script reads the OpenAPI JSON file and generates a Bruno collection
 * with organized folders and request files.
 *
 * Usage: node scripts/generate-bruno-collection.js [--output <path>]
 *
 * Options:
 *   --output, -o  Output directory for Bruno collection (default: ../apiDoc)
 *   --clean       Clean output directory before generating
 *   --help, -h    Show help
 */

const fs = require('fs');
const path = require('path');

// Configuration
const DEFAULT_OUTPUT_DIR = path.join(__dirname, '../apiDoc');
const OPENAPI_PATH = path.join(__dirname, '../backend/src/entrypoints/api/openApi/openapi.json');

// Parse command line arguments
const args = process.argv.slice(2);
let outputDir = DEFAULT_OUTPUT_DIR;
let shouldClean = false;

for (let i = 0; i < args.length; i++) {
  if (args[i] === '--output' || args[i] === '-o') {
    outputDir = args[++i];
  } else if (args[i] === '--clean') {
    shouldClean = true;
  } else if (args[i] === '--help' || args[i] === '-h') {
    console.log(`
     Generate Bruno Collection from OpenAPI Specification

     Usage: node scripts/generate-bruno-collection.js [options]

     Options:
       --output, -o <path>  Output directory for Bruno collection (default: ../apiDoc)
       --clean              Clean generated folders before regenerating
       --help, -h           Show this help message
     `);
    process.exit(0);
  }
}

/**
 * Convert operation ID to human-readable name
 * e.g., "sharedAdminUserGetAllAdmins" -> "Get All Admins"
 */
function operationIdToName(operationId) {
  // Remove common prefixes
  let name = operationId
    .replace(/^shared/, '')
    .replace(/^admin/, '')
    .replace(/^public/, '')
    .replace(/^protected/, '')
    .replace(/^internal/, '');

  // Convert camelCase to spaces
  name = name.replace(/([A-Z])/g, ' $1').trim();

  // Capitalize first letter of each word
  name = name
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

  return name;
}

/**
 * Determine if endpoint requires authentication based on tags or path
 */
function requiresAuth(tags, pathStr) {
  const publicPaths = ['/healthcheck', '/auth/login', '/auth/register', '/auth/refresh'];
  const isPublic = publicPaths.some((p) => pathStr.includes(p));

  if (isPublic) return false;

  // Admin and protected routes require auth
  if (tags.includes('admin') || tags.includes('protected')) return true;

  // Public tag doesn't require auth by default
  if (tags.includes('public')) return false;

  return true;
}

/**
 * Generate sample body from OpenAPI schema
 */
function generateSampleBody(schema, schemas = {}, depth = 0) {
  if (depth > 5) return {}; // Prevent infinite recursion

  if (!schema) return {};

  // Handle $ref
  if (schema.$ref) {
    const refName = schema.$ref.split('/').pop();
    if (schemas[refName]) {
      return generateSampleBody(schemas[refName], schemas, depth + 1);
    }
    return {};
  }

  if (schema.type === 'object' || schema.properties) {
    const result = {};
    const properties = schema.properties || {};

    for (const [key, prop] of Object.entries(properties)) {
      result[key] = generateSampleValue(prop, schemas, depth);
    }
    return result;
  }

  if (schema.type === 'array') {
    const itemSample = generateSampleValue(schema.items || {}, schemas, depth);
    return [itemSample];
  }

  return generateSampleValue(schema, schemas, depth);
}

/**
 * Generate a sample value for a schema property
 */
function generateSampleValue(prop, schemas = {}, depth = 0) {
  if (!prop) return null;

  // Handle $ref
  if (prop.$ref) {
    const refName = prop.$ref.split('/').pop();
    if (schemas[refName]) {
      return generateSampleBody(schemas[refName], schemas, depth + 1);
    }
    return {};
  }

  // Handle nullable types
  const type = Array.isArray(prop.type) ? prop.type.find((t) => t !== 'null') : prop.type;

  // Use example if provided
  if (prop.example !== undefined) return prop.example;
  if (prop.default !== undefined) return prop.default;

  // Handle enums
  if (prop.enum && prop.enum.length > 0) {
    return prop.enum[0];
  }

  // Generate based on type and format
  switch (type) {
    case 'string':
      if (prop.format === 'uuid') return '00000000-0000-0000-0000-000000000000';
      if (prop.format === 'email') return 'user@example.com';
      if (prop.format === 'date') return '2024-01-01';
      if (prop.format === 'date-time') return '2024-01-01T00:00:00.000Z';
      if (prop.format === 'uri' || prop.format === 'url') return 'https://example.com';
      return 'string';

    case 'number':
    case 'integer':
      if (prop.minimum !== undefined) return prop.minimum;
      return 0;

    case 'boolean':
      return false;

    case 'array':
      if (prop.items) {
        return [generateSampleValue(prop.items, schemas, depth + 1)];
      }
      return [];

    case 'object':
      return generateSampleBody(prop, schemas, depth + 1);

    default:
      return null;
  }
}

/**
 * Generate .bru file content for a request
 */
function generateBruFile(config) {
  const { name, method, url, requiresAuth, body, summary, seq } = config;

  let content = `meta {
       name: ${name}
       type: http
       seq: ${seq}
     }

     ${method.toLowerCase()} {
       url: {{url}}${url}
       body: ${body ? 'json' : 'none'}
       auth: ${requiresAuth ? 'bearer' : 'none'}
     }

     headers {
       Content-Type: application/json${requiresAuth ? '\n  Authorization: Bearer {{token}}' : ''}
     }
     `;

  if (requiresAuth) {
    content += `
     auth:bearer {
       token: {{token}}
     }
     `;
  }

  if (body) {
    content += `
     body:json {
       ${JSON.stringify(body, null, 2).split('\n').join('\n  ')}
     }
     `;
  }

  if (summary) {
    content += `
     docs {
       ${summary}
     }
     `;
  }

  return content;
}

/**
 * Generate folder.bru content
 */
function generateFolderBru(name, seq = 1) {
  return `meta {
       name: ${name}
       seq: ${seq}
     }
     `;
}

/**
 * Ensure directory exists
 */
function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

/**
 * Clean generated folders (preserve environments and bruno.json)
 */
function cleanGeneratedFolders(baseDir) {
  const preservedItems = ['environments', 'bruno.json', '.gitignore'];

  if (!fs.existsSync(baseDir)) return;

  const items = fs.readdirSync(baseDir);
  for (const item of items) {
    if (preservedItems.includes(item)) continue;

    const itemPath = path.join(baseDir, item);
    const stat = fs.statSync(itemPath);

    if (stat.isDirectory()) {
      fs.rmSync(itemPath, { recursive: true });
      console.log(`  Removed: ${item}/`);
    }
  }
}

/**
 * Main function to generate Bruno collection
 */
function generateBrunoCollection() {
  console.log('📚 Generating Bruno Collection from OpenAPI...\n');

  // Check if OpenAPI file exists
  if (!fs.existsSync(OPENAPI_PATH)) {
    console.error(`❌ OpenAPI file not found at: ${OPENAPI_PATH}`);
    console.error('   Run "pnpm be run:generate-openapi" first to generate the OpenAPI spec.');
    process.exit(1);
  }

  // Read OpenAPI spec
  const openApiSpec = JSON.parse(fs.readFileSync(OPENAPI_PATH, 'utf-8'));
  const schemas = openApiSpec.components?.schemas || {};

  console.log(`📖 OpenAPI: ${openApiSpec.info.title} v${openApiSpec.info.version}`);
  console.log(`📂 Output: ${outputDir}\n`);

  // Clean if requested
  if (shouldClean) {
    console.log('🧹 Cleaning generated folders...');
    cleanGeneratedFolders(outputDir);
    console.log('');
  }

  // Ensure output directory exists
  ensureDir(outputDir);

  // Create bruno.json if it doesn't exist
  const brunoJsonPath = path.join(outputDir, 'bruno.json');
  if (!fs.existsSync(brunoJsonPath)) {
    const brunoJson = {
      version: '1',
      name: openApiSpec.info.title || 'API Collection',
      type: 'collection',
      ignore: ['node_modules', '.git'],
    };
    fs.writeFileSync(brunoJsonPath, JSON.stringify(brunoJson, null, 2));
    console.log('✅ Created bruno.json');
  }

  // Create environments directory if it doesn't exist
  const envDir = path.join(outputDir, 'environments');
  ensureDir(envDir);

  // Create default local environment if it doesn't exist
  const localEnvPath = path.join(envDir, 'local.bru');
  if (!fs.existsSync(localEnvPath)) {
    const localEnv = `vars {
       url: http://localhost:8080/api
     }
     vars:secret [
       token,
       refreshToken
     ]
     `;
    fs.writeFileSync(localEnvPath, localEnv);
    console.log('✅ Created environments/local.bru');
  }

  // Track folders and their sequences
  const folderSeqs = new Map();
  const requestSeqs = new Map();

  // Process paths
  const paths = openApiSpec.paths || {};
  let totalRequests = 0;

  for (const [pathStr, pathItem] of Object.entries(paths)) {
    for (const [method, operation] of Object.entries(pathItem)) {
      if (['parameters', 'servers', 'summary', 'description'].includes(method)) continue;

      const tags = operation.tags || ['uncategorized'];
      const operationId = operation.operationId || `${method}_${pathStr.replace(/\//g, '_')}`;
      const summary = operation.summary || '';

      // Create folder structure based on tags
      // e.g., ["shared", "admin", "user"] -> shared/admin/user/
      const folderPath = path.join(outputDir, ...tags);
      ensureDir(folderPath);

      // Create folder.bru files for each level
      let currentPath = outputDir;
      for (let i = 0; i < tags.length; i++) {
        currentPath = path.join(currentPath, tags[i]);
        const folderBruPath = path.join(currentPath, 'folder.bru');

        if (!fs.existsSync(folderBruPath)) {
          const folderKey = tags.slice(0, i + 1).join('/');
          if (!folderSeqs.has(folderKey)) {
            folderSeqs.set(folderKey, folderSeqs.size + 1);
          }
          fs.writeFileSync(folderBruPath, generateFolderBru(tags[i], folderSeqs.get(folderKey)));
        }
      }

      // Generate request file
      const name = operationIdToName(operationId);
      const fileName = `${name}.bru`;
      const filePath = path.join(folderPath, fileName);

      // Get sequence number for this folder
      const folderKey = tags.join('/');
      if (!requestSeqs.has(folderKey)) {
        requestSeqs.set(folderKey, 0);
      }
      requestSeqs.set(folderKey, requestSeqs.get(folderKey) + 1);

      // Determine if auth is required
      const needsAuth = requiresAuth(tags, pathStr);

      // Generate request body if applicable
      let body = null;
      if (['post', 'put', 'patch'].includes(method.toLowerCase())) {
        const requestBody = operation.requestBody;
        if (requestBody?.content?.['application/json']?.schema) {
          body = generateSampleBody(requestBody.content['application/json'].schema, schemas);
        }
      }

      // Replace path parameters with Bruno variables
      // e.g., /user/{id} -> /user/{{userId}}
      let brunoUrl = pathStr.replace(/{([^}]+)}/g, (match, param) => {
        // Convert common param names to Bruno variable format
        const varName = param === 'id' ? `${tags[tags.length - 1]}Id` : param;
        return `{{${varName}}}`;
      });

      // Generate .bru file content
      const bruContent = generateBruFile({
        name,
        method: method.toUpperCase(),
        url: brunoUrl,
        requiresAuth: needsAuth,
        body,
        summary,
        seq: requestSeqs.get(folderKey),
      });

      fs.writeFileSync(filePath, bruContent);
      totalRequests++;
    }
  }

  console.log(`\n✅ Generated ${totalRequests} requests`);
  console.log(`📁 Folders: ${folderSeqs.size}`);
  console.log(`\n🎉 Bruno collection generated successfully!`);
  console.log(`   Open with: bruno ${outputDir}`);
}

// Run
try {
  generateBrunoCollection();
} catch (error) {
  console.error('❌ Error generating Bruno collection:', error.message);
  process.exit(1);
}
