// auth.js - Enhanced authentication system
class AuthSystem {
    constructor() {
        this.currentUser = null;
        this.officerCodes = ['OFFICER123', 'AGRI2024', 'SUPPORT567'];
        this.init();
    }

    init() {
        // Load current user from localStorage
        this.currentUser = JSON.parse(localStorage.getItem('agri_user') || 'null');
        this.updateUI();
    }

    // Farmer registration
    registerFarmer(name, phone, location) {
        const user = {
            id: 'farmer_' + Date.now(),
            name: name.trim(),
            phone: phone.trim(),
            location: location.trim(),
            role: 'farmer',
            joinedAt: new Date().toISOString(),
            queries: []
        };

        this.currentUser = user;
        localStorage.setItem('agri_user', JSON.stringify(user));
        this.updateUI();
        return user;
    }

    // Officer login with verification code
    loginOfficer(name, code, department) {
        if (!this.verifyOfficerCode(code)) {
            throw new Error('Invalid officer verification code');
        }

        const user = {
            id: 'officer_' + Date.now(),
            name: name.trim(),
            code: code,
            department: department || 'Agricultural Extension',
            role: 'officer',
            joinedAt: new Date().toISOString(),
            specialization: this.detectSpecialization(name)
        };

        this.currentUser = user;
        localStorage.setItem('agri_user', JSON.stringify(user));
        localStorage.setItem('agri_officer_code', code); // Store for verification
        this.updateUI();
        return user;
    }

    verifyOfficerCode(code) {
        return this.officerCodes.includes(code.trim().toUpperCase());
    }

    detectSpecialization(name) {
        const specializations = {
            'plant': 'Plant Pathology',
            'soil': 'Soil Science',
            'water': 'Irrigation',
            'market': 'Market Analysis',
            'pest': 'Pest Management',
            'weather': 'Meteorology'
        };

        const nameLower = name.toLowerCase();
        for (const [key, value] of Object.entries(specializations)) {
            if (nameLower.includes(key)) {
                return value;
            }
        }
        return 'General Agriculture';
    }

    logout() {
        this.currentUser = null;
        localStorage.removeItem('agri_user');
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