export interface PublishedProfile {
  id: string;
  name: string;
  party: string;
  constituency: string;
}

export const publishedProfiles: Readonly<{
  sourceId: string;
  checkedAt: string;
  sourceUpdatedAt: string;
  sourceRowCount: number;
  duplicateRowsRemoved: number;
  rights: {
    licenseId: string;
    licenseUrl: string;
  };
  records: readonly PublishedProfile[];
}>;
