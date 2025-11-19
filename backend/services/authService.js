const oracledb = require("oracledb");
const database = require("../config/database");
const bcrypt = require("bcryptjs");

const TABLE_NAME = process.env.USER_TABLE || "USERS";
/**
 * Find user by email
 * @param {string} email - User email
 * @returns {Promise<Object|null>} User object or null if not found
 */
async function findUserByEmail(email) {
  const pool = database.getPool();
  const connection = await pool.getConnection();
  try {
    const result = await connection.execute(
      `SELECT id, email, password, name FROM ${TABLE_NAME} WHERE email = :email`,
      [email],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );
    await connection.close();
    return result.rows && result.rows.length > 0 ? result.rows[0] : null;
  } catch (err) {
    if (connection) await connection.close();
    throw err;
  }
}
/**
 * Create new user
 * @param {Object} userData - {name, email, password}
 * @returns {Promise<Object>} Created user object (without password)
 */
async function createUser({ name, email, password }) {
  const pool = database.getPool();
  const connection = await pool.getConnection();
  try {
    //Hash password
    const hashed = await bcrypt.hash(password, 10);

    //Insert new user
    const result = await connection.execute(
      `INSERT INTO ${TABLE_NAME} (id, name, email, password)
       VALUES (${TABLE_NAME}_SEQ.NEXTVAL, :name, :email, :password)
       RETURNING id INTO :out_id`,
      {
        name,
        email,
        password: hashed,
        out_id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
      },
      { autoCommit: true }
    );
    const insertedId = result.outBinds?.out_id?.[0];
    await connection.close();
    return {
      id: insertedId,
      name,
      email
    };
  } catch (err) {
    if (connection) await connection.close();
    throw err;
  }
}

/**
 * Verify password
 * @param {string} plainPassword - Plain text password
 * @param {string} hashedPassword - Hashed password from database
 * @returns {Promise<boolean>} True if password matches
 */
async function verifyPassword(plainPassword, hashedPassword) {
  return await bcrypt.compare(plainPassword, hashedPassword);
}

module.exports = {
  findUserByEmail,
  createUser,
  verifyPassword
};
