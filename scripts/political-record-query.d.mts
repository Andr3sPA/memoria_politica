import type {
  PublishedManifest,
  PublishedRecord,
  ValidatedPublishedRecord,
} from "../data/published-records.mjs";

export interface PoliticalRecordQueryFilters {
  q?: string;
  type?: string;
  fromDate?: string;
  throughDate?: string;
  limit?: number;
  offset?: number;
}

export interface PoliticalRecordQueryResult {
  total: number;
  limit: number;
  offset: number;
  items: ValidatedPublishedRecord[];
}

export function queryPoliticalRecords(
  records: readonly PublishedRecord[],
  manifests: readonly PublishedManifest[],
  filters?: PoliticalRecordQueryFilters,
): PoliticalRecordQueryResult;
