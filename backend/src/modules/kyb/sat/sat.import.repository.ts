import { pool } from "../../../db/pool";

const BATCH_SIZE = 5000;

export type SatImportEntry = {
  rfc: string;
  legalName?: string;
  source: string;
  listType: string;
  situation: string;
  referenceUrl: string;
  publishedAt?: string;
  rawData: Record<string, unknown>;
};

export const satImportRepository = {
  async createImportLog(input: {
    source: string;
    sourceName: string;
    sourceUrl: string;
    metadata?: Record<string, unknown>;
  }) {
    const result = await pool.query(
      `
      insert into sat_import_logs (
        source,
        source_name,
        source_url,
        status,
        metadata
      )
      values ($1, $2, $3, $4, $5)
      returning *
      `,
      [
        input.source,
        input.sourceName,
        input.sourceUrl,
        "running",
        JSON.stringify(input.metadata || {}),
      ]
    );

    return result.rows[0];
  },

  async finishImportLog(input: {
    id: string;
    status: "success" | "failed";
    importedCount: number;
    errorMessage?: string;
    metadata?: Record<string, unknown>;
  }) {
    await pool.query(
      `
      update sat_import_logs
      set
        status = $1,
        imported_count = $2,
        error_message = $3,
        finished_at = now(),
        metadata = coalesce(metadata, '{}'::jsonb) || $4::jsonb
      where id = $5
      `,
      [
        input.status,
        input.importedCount,
        input.errorMessage || null,
        JSON.stringify(input.metadata || {}),
        input.id,
      ]
    );
  },

  /** Sustituye en una transacción lo importado antes de la misma URL; conserva los registros de demostración. */
  async replaceSatEntries(sourceUrl: string, entries: SatImportEntry[]) {
    const client = await pool.connect();

    try {
      await client.query("begin");

      for (let i = 0; i < entries.length; i += BATCH_SIZE) {
        const batch = entries.slice(i, i + BATCH_SIZE);

        await client.query(
          `
          insert into sat_list_entries (
            rfc,
            legal_name,
            source,
            list_type,
            situation,
            reference_url,
            published_at,
            raw_data,
            imported_at
          )
          select e.*, now()
          from unnest(
            $1::text[], $2::text[], $3::text[], $4::text[],
            $5::text[], $6::text[], $7::date[], $8::jsonb[]
          ) as e
          on conflict (rfc, source, list_type)
          do update set
            legal_name = excluded.legal_name,
            situation = excluded.situation,
            reference_url = excluded.reference_url,
            published_at = excluded.published_at,
            raw_data = excluded.raw_data,
            imported_at = excluded.imported_at
          `,
          [
            batch.map((e) => e.rfc),
            batch.map((e) => e.legalName || null),
            batch.map((e) => e.source),
            batch.map((e) => e.listType),
            batch.map((e) => e.situation),
            batch.map((e) => e.referenceUrl),
            batch.map((e) => e.publishedAt || null),
            batch.map((e) => JSON.stringify(e.rawData)),
          ]
        );
      }

      // now() es fijo en la transacción: lo anterior a ella ya no está en el listado del SAT.
      await client.query(
        `
        delete from sat_list_entries
        where raw_data->>'url_importada' = $1
          and imported_at < now()
        `,
        [sourceUrl]
      );

      await client.query("commit");
    } catch (error) {
      await client.query("rollback").catch(() => {});
      throw error;
    } finally {
      client.release();
    }
  },

  async findImportLogs(limit = 20) {
    const result = await pool.query(
      `
      select *
      from sat_import_logs
      order by started_at desc
      limit $1
      `,
      [limit]
    );

    return result.rows;
  },
};