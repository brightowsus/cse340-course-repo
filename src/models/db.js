import { Pool } from 'pg';


const pool = new Pool({
    connectionString: process.env.DB_URL,
    ssl: {
        rejectUnauthorized: false
    }
});

let db = null;

if (process.env.NODE_ENV === 'development' && process.env.ENABLE_SQL_LOGGING === 'true') {
    db = {
        async query(text, params) {
            try {
                const start = Date.now();
                const res = await pool.query(text, params);
                const duration = Date.now() - start;
                console.log('Executed query:', { 
                    text: text.replace(/\s+/g, ' ').trim(), 
                    duration: `${duration}ms`, 
                    rows: res.rowCount 
                });
                return res;
            } catch (error) {
                console.error('Error in query:', { 
                    text: text.replace(/\s+/g, ' ').trim(), 
                    error: error.message 
                });
                throw error;
            }
        },

        async close() {
            await pool.end();
        }
    };
} else {
    // In production, export the pool directly without logging overhead
    db = pool;
}



const testConnection = async () => {
    try {
        // Check database connection and current database
        const result = await db.query(`
            SELECT
                current_database() AS database_name,
                current_schema() AS schema_name,
                NOW() AS current_time
        `);

        console.log('Database connection successful:', result.rows[0]);

        // Check whether the volunteer table exists
        const tableCheck = await db.query(`
            SELECT table_name
            FROM information_schema.tables
            WHERE table_schema = 'public'
            AND table_name = 'project_volunteers'
        `);

        console.log('Volunteer table check:', tableCheck.rows);

        return true;

    } catch (error) {
        console.error('Database connection failed:', error.message);
        throw error;
    }
};


export { db as default, testConnection };