export const withoutProtocol = (address: string): string => address.replace(/^https?:\/\//, '');
