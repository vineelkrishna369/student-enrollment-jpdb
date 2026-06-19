/**
 * Minimal JsonPowerDB (JPDB) REST client.
 * No external library needed - plain fetch() calls to the two JPDB
 * end-points used by this micro-project:
 *   /api/irl  -> Index Retrieval Language (reads)   e.g. GET_BY_KEY
 *   /api/iml  -> Index Manipulation Language (writes) e.g. PUT, UPDATE
 *
 * Full JPDB command reference: https://login2explore.com/jpdb/docs.html
 */
const JPDB = (() => {

  async function callApi(endpoint, body) {
    const res = await fetch(JPDB_CONFIG.API_BASE_URL + endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    // JPDB returns JSON even on 400/401 error responses.
    const data = await res.json().catch(() => ({}));
    return { httpOk: res.ok, ...data };
  }

  /**
   * Looks up one record by primary key value.
   * Returns { found: true, recNo, record } or { found: false }.
   */
  async function findByKey(colName, colValue) {
    const reqBody = {
      token: JPDB_CONFIG.CONN_TOKEN,
      cmd: "GET_BY_KEY",
      dbName: JPDB_CONFIG.DB_NAME,
      rel: JPDB_CONFIG.REL_NAME,
      jsonStr: { [colName]: colValue }
    };
    const resp = await callApi("/api/irl", reqBody);

    if (resp.status === 200 && resp.data) {
      return { found: true, recNo: resp.data.rec_no, record: resp.data.record };
    }
    // status 400 with "data not found" (or relation not created yet) -> new record
    return { found: false, raw: resp };
  }

  /**
   * Inserts a brand-new record (primary key must not already exist).
   */
  async function insertRecord(jsonStr) {
    const reqBody = {
      token: JPDB_CONFIG.CONN_TOKEN,
      cmd: "PUT",
      dbName: JPDB_CONFIG.DB_NAME,
      rel: JPDB_CONFIG.REL_NAME,
      jsonStr
    };
    return callApi("/api/iml", reqBody);
  }

  /**
   * Updates an existing record by its internal record number.
   */
  async function updateRecord(recNo, jsonStr) {
    const reqBody = {
      token: JPDB_CONFIG.CONN_TOKEN,
      cmd: "UPDATE",
      dbName: JPDB_CONFIG.DB_NAME,
      rel: JPDB_CONFIG.REL_NAME,
      jsonStr: { [recNo]: jsonStr }
    };
    return callApi("/api/iml", reqBody);
  }

  return { findByKey, insertRecord, updateRecord };
})();
