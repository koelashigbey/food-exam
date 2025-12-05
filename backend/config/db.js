const { Pool } = require("pg");

const pool = new Pool({
  connectionString: "postgresql://postgresql://edem:G00xMXZm0Y3FZukiFRwMUtXWydg4Lsg0@dpg-d4pe7iur433s73elrd2g-a.oregon-postgres.render.com/system_db_vlsz",
  ssl: {
    require: true,
    rejectUnauthorized: false
  }
});

module.exports = pool;
