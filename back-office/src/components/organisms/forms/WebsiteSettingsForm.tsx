import { SnowForm } from '@snowpact/snowform';
import { z } from 'zod';

import { getErrorsFromAPI } from '@/api/utils';
import { AdminApi, PublicApi } from '@/configs/api';

const PAGE = 'website_information';
const LANG = 'zz';

const websiteInformationSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  address: z.string().min(1),
  phone: z.string().min(1),
});

type WebsiteSettingsFormProps = {
  onSubmitSuccess: () => void;
};

async function getWebsiteInformation() {
  const { data } = await PublicApi.publicEditorialGetOne({ page: PAGE, lang: LANG }, { skipToast: true });

  const keys = data.editorial?.keys || {};

  return {
    name: (keys.name as string) || '',
    email: (keys.email as string) || '',
    address: (keys.address as string) || '',
    phone: (keys.phone as string) || '',
  };
}

export const WebsiteSettingsForm = ({ onSubmitSuccess }: WebsiteSettingsFormProps) => {
  return (
    <SnowForm
      schema={websiteInformationSchema}
      fetchDefaultValues={getWebsiteInformation}
      className="max-w-xl"
      onSubmit={async values => {
        const keys: Record<string, string> = {};
        for (const [key, value] of Object.entries(values)) {
          keys[key] = value || '';
        }

        await AdminApi.adminEditorialUpsert({
          page: PAGE,
          lang: LANG,
          keys,
          mode: 'replace',
        });
      }}
      onSuccess={() => {
        onSubmitSuccess();
      }}
      onSubmitError={(setManualFormErrors, error) => {
        setManualFormErrors(getErrorsFromAPI(error));
      }}
    />
  );
};
