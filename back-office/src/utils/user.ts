import { AdminUserGetAll200UsersItem } from '@packages/sdk/src';

export const formatBillingAddress = (user: AdminUserGetAll200UsersItem) => {
  if (!user.billingAddress) {
    return '-';
  }
  const address = [user.billingAddress];
  if (user.billingAddressComplement) {
    address.push(user.billingAddressComplement);
  }
  if (user.billingCity) {
    address.push(user.billingCity);
  }
  if (user.billingPostalCode) {
    address.push(user.billingPostalCode);
  }
  if (user.billingCountry) {
    address.push(user.billingCountry);
  }
  return address.join(', ').trim();
};
