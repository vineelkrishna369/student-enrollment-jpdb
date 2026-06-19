/**
 * JsonPowerDB (JPDB) connection settings.
 *
 * 1. Sign up / log in at: http://api.login2explore.com:5577/user/index.html
 * 2. Go to: Tools -> Tokens -> select "connection-token" -> Generate / Copy
 * 3. Paste the token below as CONN_TOKEN.
 *
 * dbName and rel below match the micro-project spec exactly:
 *   STUDENT-TABLE relation of SCHOOL-DB database.
 * You do NOT need to create the database/relation manually -
 * JPDB creates it automatically the first time you Save a record.
 */
const JPDB_CONFIG = {
  API_BASE_URL: "http://api.login2explore.com:5577", // JPDB has no https endpoint
  CONN_TOKEN: "PASTE-YOUR-CONNECTION-TOKEN-HERE",
  DB_NAME: "SCHOOL-DB",
  REL_NAME: "STUDENT-TABLE"
};
