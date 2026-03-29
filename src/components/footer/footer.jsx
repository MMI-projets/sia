import React from 'react';
import { Link } from 'react-router-dom'; // Nécessaire pour une navigation fluide
import './footer.css';

const Footer = () => {
    return (
        <footer className="footer">
            <div className="footer-container">
                <div className="footer-content">
                    <p>&copy; {new Date().getFullYear()} SIA. Tous droits réservés.</p>
                    
                    <nav className="footer-links">
                        <Link to="/mentions-legales">Mentions Légales</Link>
                        <Link to="/conditions-generales">Conditions Générales</Link>
                        
                        <a href="mailto:leo.lesimple@edu.univ-eiffel.fr">Contact</a>
                    </nav>
                </div>
            </div>
        </footer>
    );
};

export default Footer;