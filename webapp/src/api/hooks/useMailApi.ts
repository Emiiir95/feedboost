import { useMutation } from '@tanstack/react-query';
import { PublicApi } from '@/configs/api';

interface ContactFormData {
  fromName: string;
  fromEmail: string;
  message: string;
  phone?: string;
}

export const useMailSend = () => {
  return useMutation({
    mutationFn: async (formData: ContactFormData) => {
      const response = await PublicApi.publicContactSend({
        fromName: formData.fromName,
        fromEmail: formData.fromEmail,
        message: formData.message,
        phone: formData.phone,
      });
      return response.data;
    },
  });
};
