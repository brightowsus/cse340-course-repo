
import db from './db.js';

// Add a user as a volunteer for a project
const addVolunteer = async (userId, projectId) => {
    const query = `
        INSERT INTO public.project_volunteers
            (user_id, project_id)
        VALUES ($1, $2)
        ON CONFLICT (user_id, project_id) DO NOTHING
        RETURNING user_id;
    `;

    const queryParams = [userId, projectId];

    const result = await db.query(query, queryParams);

    return result.rowCount > 0;
};

// Remove a user from a project's volunteer list
const removeVolunteer = async (userId, projectId) => {
    const query = `
        DELETE FROM public.project_volunteers
        WHERE user_id = $1
        AND project_id = $2
        RETURNING user_id;
    `;

    const queryParams = [userId, projectId];

    const result = await db.query(query, queryParams);

    return result.rowCount > 0;
};

// Get all projects a particular user has volunteered for
const getVolunteerProjects = async (userId) => {
    const query = `
        SELECT
            p.project_id,
            p.organization_id,
            p.title,
            p.description,
            p.location,
            p.date,
            pv.signup_date
        FROM public.projects p
        JOIN public.project_volunteers pv
            ON p.project_id = pv.project_id
        WHERE pv.user_id = $1
        ORDER BY p.date ASC;
    `;

    const queryParams = [userId];

    const result = await db.query(query, queryParams);

    return result.rows;
};

// Check whether a user has volunteered for a particular project
const checkVolunteerStatus = async (userId, projectId) => {
    const query = `
        SELECT 1
        FROM public.project_volunteers
        WHERE user_id = $1
        AND project_id = $2;
    `;

    const queryParams = [userId, projectId];

    const result = await db.query(query, queryParams);

    return result.rowCount > 0;
};

export {
    addVolunteer,
    removeVolunteer,
    getVolunteerProjects,
    checkVolunteerStatus
};