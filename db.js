const { Pool } = require('pg');


const pool = new Pool({ connectionString: process.env.DATABASE_URL });

const COLUMNS = ['id, title, genre, platform, hours, rating::float AS rating, finished'];

async function getGames(search) {
const result = await pool.query(
    `SELECT ${COLUMNS} FROM games WHERE title ILIKE $1 ORDER BY id DESC`,
    ['%' + search + '%'] 
)
    return result.rows;
};

async function addGame(game) {
    await pool.query(
        `INSERT INTO games (title, genre, platform, hours, rating) VALUES ($1, $2, $3, $4, $5)`,
        [game.title, game.genre, game.platform, game.hours, game.rating]
    );
};

async function toggleFinished(id) {
    await pool.query(
        'UPDATE games SET finished = NOT finished WHERE id = $1',
        [id]
    );
}

async function deleteGame(id) {
    await pool.query(
        'DELETE FROM games WHERE id = $1',
        [id]
    );
}

async function getStats() {
    const total = await pool.query(`
        SELECT COUNT(*)::int AS games_count,
        COALESCE(SUM(hours), 0)::int AS total_hours,
        COALESCE(ROUND(AVG(rating), 1), 0)::float AS avg_rating
        FROM games
    `);

    const genres = await pool.query(`
        SELECT genre, COALESCE(SUM(hours), 0)::int AS total_hours
        FROM games
        WHERE genre IS NOT NULL
        GROUP BY genre
        ORDER BY total_hours DESC
        `);
        return {
            total: total.rows[0],
            genres: genres.rows
        };
}

module.exports = {getGames, addGame, toggleFinished, deleteGame, getStats};