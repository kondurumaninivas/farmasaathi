// auth.js - Enhanced authentication system
class AuthSystem {
    constructor() {
        this.currentUser = null;
        this.init();
    }

    init() {
        // Load current user from localStorage
        this.currentUser = JSON.parse(localStorage.getItem('agri_user') || 'null');
        this.updateUI();
    }

    // Farmer registration
    async registerFarmer(name, phone, location) {
        try {
            const response = await apiClient.post(API_CONFIG.ENDPOINTS.REGISTER, {
                name: name.trim(),
                phone: phone.trim(),
                location: location.trim(),
                role: 'farmer'
            });

            this.currentUser = response.user;
            localStorage.setItem('agri_user', JSON.stringify(response.user));
            localStorage.setItem('agri_token', response.token);
            apiClient.setToken(response.token);
            this.updateUI();
            return response.user;
        } catch (error) {
            console.error('Registration error:', error);
            throw new Error('Registration failed: ' + (error.message || 'Unknown error'));
        }
    }

    // Officer login with verification code
    async loginOfficer(name, code, department) {
        try {
            const response = await apiClient.post(API_CONFIG.ENDPOINTS.LOGIN, {
                name: name.trim(),
                code: code.trim(),
                department: department || 'Agricultural Extension',
                role: 'officer'
            });

            this.currentUser = response.user;
            localStorage.setItem('agri_user', JSON.stringify(response.user));
            localStorage.setItem('agri_token', response.token);
            apiClient.setToken(response.token);
            this.updateUI();
            return response.user;
        } catch (error) {
            console.error('Login error:', error);
            throw new Error('Login failed: Invalid officer verification code');
        }
    }

    // Farmer login
    async loginFarmer(phone) {
        try {
            const response = await apiClient.post(API_CONFIG.ENDPOINTS.LOGIN, {
                phone: phone.trim(),
                role: 'farmer'
            });

            this.currentUser = response.user;
            localStorage.setItem('agri_user', JSON.stringify(response.user));
            localStorage.setItem('agri_token', response.token);
            apiClient.setToken(response.token);
            this.updateUI();
            return response.user;
        } catch (error) {
            console.error('Login error:', error);
            throw new Error('Login failed: ' + (error.message || 'Unknown error'));
        }
    }

    logout() {
        this.currentUser = null;
        localStorage.removeItem('agri_user');
        localStorage.removeItem('agri_token');
        apiClient.removeToken();
        this.updateUI();
    }

    updateUI() {
        // Update UI based on user role and authentication status
        if (this.currentUser) {
            document.dispatchEvent(new CustomEvent('authChange', {
                detail: { user: this.currentUser, authenticated: true }
            }));
        } else {
            document.dispatchEvent(new CustomEvent('authChange', {
                detail: { user: null, authenticated: false }
            }));
        }
    }

    isOfficer() {
        return this.currentUser && this.currentUser.role === 'officer';
    }

    isFarmer() {
        return this.currentUser && this.currentUser.role === 'farmer';
    }

    getUser() {
        return this.currentUser;
    }
}

// Initialize auth system
const auth = new AuthSystem();