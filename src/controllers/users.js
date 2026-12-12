

import bcrypt from 'bcrypt';
import {
    createUser,
    authenticateUser,
    getAllUsers
} from '../models/users.js';


import {
    getVolunteerProjects
} from '../models/volunteers.js';

// Display registration form
const showUserRegistrationForm = (req, res) => {
    res.render('register', { title: 'Register' });
};

// Process registration form
const processUserRegistrationForm = async (req, res) => {
    const { name, email, password } = req.body;

    try {
        // Hash the password
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        // Create user in database
        await createUser(name, email, passwordHash);

        req.flash(
            'success',
            'Registration successful! Please log in.'
        );

        return res.redirect('/');

    } catch (error) {
        console.error('Error registering user:', error);

        req.flash(
            'error',
            'An error occurred during registration. Please try again.'
        );

        return res.redirect('/register');
    }
};

// Display login form
const showLoginForm = (req, res) => {
    res.render('login', { title: 'Login' });
};

// Process login form
const processLoginForm = async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await authenticateUser(email, password);

        if (user) {
            req.session.user = user;

            req.flash('success', 'Login successful!');

            if (res.locals.NODE_ENV === 'development') {
                console.log('User logged in:', user);
            }

            return res.redirect('/dashboard');
        }

        req.flash('error', 'Invalid email or password.');
        return res.redirect('/login');

    } catch (error) {
        console.error('Error during login:', error);

        req.flash(
            'error',
            'An error occurred during login. Please try again.'
        );

        return res.redirect('/login');
    }
};

// Process logout
const processLogout = (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            console.error('Error destroying session:', error);
            return res.redirect('/');
        }

        res.clearCookie('connect.sid');
        return res.redirect('/login?loggedOut=true');
    });
};

// Protect routes that require login
const requireLogin = (req, res, next) => {
    if (!req.session || !req.session.user) {
        req.flash(
            'error',
            'You must be logged in to access that page.'
        );

        return res.redirect('/login');
    }

    next();
};

// Protect routes that require a specific role
const requireRole = (role) => {
    return (req, res, next) => {

        // Check whether the user is logged in
        if (!req.session || !req.session.user) {
            req.flash(
                'error',
                'You must be logged in to access this page.'
            );

            return res.redirect('/login');
        }

        // Check whether the user has the required role
        if (req.session.user.role_name !== role) {
            req.flash(
                'error',
                'You do not have permission to access this page.'
            );

            return res.redirect('/dashboard');
        }

        next();
    };
};

// Display all registered users
const showUsers = async (req, res) => {
    try {
        const users = await getAllUsers();

        res.render('users', {
            title: 'Registered Users',
            users
        });

    } catch (error) {
        console.error('Error retrieving users:', error);
        req.flash('error', 'Unable to retrieve users.');
        res.redirect('/dashboard');
    }
};


// Display user dashboard
const showDashboard = async (req, res, next) => {
    try {
        const user = req.session.user;

        const volunteerProjects = await getVolunteerProjects(
            user.user_id
        );

        res.render('dashboard', {
            title: 'Dashboard',
            user,
            name: user.name,
            email: user.email,
            volunteerProjects
        });

    } catch (error) {
        next(error);
    }
};


export {
    createUser,
    showUserRegistrationForm,
    processUserRegistrationForm,
    processLogout,
    processLoginForm,
    showLoginForm,
    requireLogin,
    requireRole,
    showDashboard,
    showUsers
};
