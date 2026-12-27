export interface InviteLocator {
  locate(): Promise<string | null>;
}
