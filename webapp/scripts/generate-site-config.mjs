import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

async function generateSiteConfig() {
  console.log(`Fetching site config from ${API_URL}...`);

  try {
    const url = `${API_URL}/api/public/editorial?page=website_information&lang=zz`;
    const response = await fetch(url);

    if (!response.ok) {
      console.warn(`Could not fetch site config (status: ${response.status}), using defaults`);
      return;
    }

    const data = await response.json();
    const keys = data.editorial?.keys || {};

    const siteConfig = {
      name: keys.name || '',
      email: keys.email || '',
      address: keys.address || '',
      phone: keys.phone || '',
      website: keys.website || null,
      googleMapsLink: keys.googleMapsLink || null,
      facebookLink: keys.facebookLink || null,
      youtubeLink: keys.youtubeLink || null,
      instagramLink: keys.instagramLink || null,
      twitterLink: keys.twitterLink || null,
      whatsappLink: keys.whatsappLink || null,
      linkedinLink: keys.linkedinLink || null,
    };

    const outputPath = path.join(__dirname, '../src/configs/siteConfig.json');
    fs.writeFileSync(outputPath, JSON.stringify(siteConfig, null, 2));

    console.log(`Site config generated: ${outputPath}`);
  } catch (error) {
    console.error('Error generating site config:', error.message);
    // Do not fail the build, use default config
  }
}

generateSiteConfig();
