import React, { useState } from 'react';
import axios from 'axios';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const customIcon = new L.Icon({
    iconUrl: 'https://profile-picture-docs.s3.us-east-1.amazonaws.com/placeholder.png',
    iconSize: [15, 20],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
});

function getCrimeIntensityColor(occurrences) {
    if (occurrences >= 4) return '#ff6347'; // tomato
    if (occurrences >= 3) return '#ff8c00'; // darkorange
    if (occurrences >= 2) return '#ffd700'; // gold
    return '#90ee90'; // lightgreen
}

function simplifyCrimeType(crimeType) {
    return crimeType.split(' ').slice(0, 2).join(' ');
}

function AdvanceSearch() {
    const [location, setLocation] = useState('');
    const [maxDistance, setMaxDistance] = useState(5000); // Default to 5000 meters
    const [crimeLocations, setCrimeLocations] = useState([]);
    const [selectedLocation, setSelectedLocation] = useState(null);
    const [crimeData, setCrimeData] = useState(null);
    const [imageData, setImageData] = useState(null);

    const fetchLocations = async (location, maxDistance) => {
        try {
            const response = await axios.get(`http://127.0.0.1:5001/get_crime_data_by_location?location=${location}&maxDistance=${maxDistance}`);
            setCrimeLocations(response.data);
        } catch (error) {
            console.error('Error fetching locations:', error);
        }
    };

    const fetchCrimeData = async (longitude, latitude) => {
        try {
            const response = await axios.get(`http://127.0.0.1:5001/get_crime_data_at_coordinates?longitude=${longitude}&latitude=${latitude}`);
            setCrimeData(response.data.crimeData);
            setImageData(response.data.imageData);
            setSelectedLocation({ longitude, latitude });
        } catch (error) {
            console.error('Error fetching crime data:', error);
        }
    };

    const handleSearch = () => {
        fetchLocations(location, maxDistance);
    };

    return (
        <div>
            <input type="text" placeholder="Enter location (e.g., Los Angeles)" value={location} onChange={(e) => setLocation(e.target.value)} />
            <input type="number" placeholder="Max distance (meters)" value={maxDistance} onChange={(e) => setMaxDistance(e.target.value)} />
            <button onClick={handleSearch}>Search</button>
            <MapContainer center={[34.0522, -118.2437]} zoom={10} style={{ height: '600px', width: '100%' }}>
                <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                />
                {crimeLocations.map((loc, index) => (
                    <Marker
                        key={index}
                        position={[loc.latitude, loc.longitude]}
                        icon={customIcon}
                        eventHandlers={{
                            click: () => fetchCrimeData(loc.longitude, loc.latitude)
                        }}
                    >
                        <Popup>
                            {selectedLocation && selectedLocation.longitude === loc.longitude && selectedLocation.latitude === loc.latitude ? (
                                <div>
                                    <h2>Crime Data</h2>
                                    {crimeData && crimeData.map((data, idx) => (
                                        <div key={idx} style={{ background: getCrimeIntensityColor(data.occurrences), padding: '5px', margin: '2px', borderRadius: '5px', fontSize: '12px' }}>
                                            {simplifyCrimeType(data.crimeType)}: <strong>{data.occurrences}</strong>
                                        </div>
                                    ))}
                                    {imageData && (
                                        <div>
                                            <a href={`http://127.0.0.1:5001/images/${imageData.filename}`} target="_blank" rel="noopener noreferrer">
                                                <img src={`http://127.0.0.1:5001/images/${imageData.filename}`} alt="Street View" style={{ width: '100%' }} />
                                            </a>
                                        </div>
                                    )}
                                </div>
                            ) : "Loading..."}
                        </Popup>
                    </Marker>
                ))}
            </MapContainer>
        </div>
    );
}

export default AdvanceSearch;
