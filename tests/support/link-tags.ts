const TAG = /<meta (?:property|name)="([^"]+)" content="([^"]*)" \/>/g;

export const linkTagsIn = (page: string): Readonly<Record<string, string>> =>
  Object.fromEntries([...page.matchAll(TAG)].map(([, name, content]) => [name, content]));
