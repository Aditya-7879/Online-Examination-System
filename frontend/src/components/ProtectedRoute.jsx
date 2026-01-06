import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, role }) => {
    const { user } = useAuth();

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (role && user.role !== role) {
        // Redirect based on role if unauthorized
        if (user.role === 'ADMIN') return <Navigate to="/admin" replace />;
        return <Navigate to="/student" replace />;
    }

    return children;
};

export default ProtectedRoute;
