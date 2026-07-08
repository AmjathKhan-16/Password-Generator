require('dotenv/config');
const { Client } = require('pg');
const connectionString = process.env.DATABASE_URL;
console.log('DATABASE_URL set:', Boolean(connectionString));
const client = new Client({ connectionString });
client.connect()
  .then(() => client.query('select current_database() as db, current_schema() as schema, version() as version'))
  .then((result) => {
    console.log(JSON.stringify(result.rows[0], null, 2));
    return client.end();
  })
  .catch((error) => {
    console.error(error && (error.stack || error.message || JSON.stringify(error)));
    process.exit(1);
  });
