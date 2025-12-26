import React, { useState } from 'react';
import './dashboard.css';
import { useNavigate } from 'react-router-dom';
import SearchCrimeData from './SearchCrimeData';
import AdvanceSearch from './AdvanceSearch'; 
function Dashboard() {
    const navigate = useNavigate();
    const [selectedDiv, setSelectedDiv] = useState('basic-search');

    const handleSignOut = async () => {
        try {
            navigate('/'); // Redirect to login page
        } catch (error) {
            console.error('Error signing out:', error);
        }
    };

    return (
        <div className="container">
            <div className='characters-sidebar'>
                <h1 className='pages-name'>CrimeAtlas</h1>
                <div
                    className={`basic-search ${selectedDiv === 'basic-search' ? 'selected' : ''}`}
                    onClick={() => { setSelectedDiv('basic-search'); }}>
                    Basic Search
                </div>
                <div
                    className={`advance-search ${selectedDiv === 'advance-search' ? 'selected' : ''}`}
                    onClick={() => { setSelectedDiv('advance-search'); }}>
                    Advance Search
                </div>    
                <div
                    className={`signout`}
                    onClick={handleSignOut}>
                    Signout
                </div>
            </div>
            <div className="content-area">
              {selectedDiv === 'basic-search' && <SearchCrimeData />}
               {selectedDiv === 'advance-search' && <AdvanceSearch />}
            </div>
        </div>
    );
}

export default Dashboard;
