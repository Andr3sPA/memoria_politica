export interface PublishedManifest {
  id: string;
  source: {
    title: string;
    publisher: string;
    catalogUrl: string;
    apiUrl: string;
  };
  rights: {
    licenseId: string;
    licenseUrl: string;
    status: "verified";
  };
  verification: {
    checkedAt: string;
    qualityStatus: "approved";
    issues: string[];
  };
  privacy: {
    status: "approved";
  };
  ingestion: {
    imported: true;
    status: "completed";
  };
}

export interface PublishedRecord {
  id: string;
  type: string;
  title: string;
  date: string;
  source: {
    manifestId: string;
    recordId: string;
    url: string;
  };
}

export interface ValidatedPublishedRecord extends Omit<PublishedRecord, "source"> {
  source: PublishedRecord["source"] & {
    checkedAt: string;
  };
}

export const publishedData: Readonly<{
  manifests: readonly PublishedManifest[];
  records: readonly PublishedRecord[];
}>;
