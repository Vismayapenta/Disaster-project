
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup
} from "react-leaflet";

import "leaflet/dist/leaflet.css";
import "./MapView.css";

const incidents = [
  {
    name: "Demo Flood Incident",
    location: "Assam",
    severity: "High",
    coordinates: [26.1445, 91.7362]
  },
  {
    name: "Demo Cyclone Incident",
    location: "Odisha",
    severity: "Moderate",
    coordinates: [20.2961, 85.8245]
  },
  {
    name: "Demo Wildfire Incident",
    location: "Uttarakhand",
    severity: "High",
    coordinates: [30.3165, 78.0322]
  },
  {
    name: "Demo Heatwave Incident",
    location: "Rajasthan",
    severity: "Low",
    coordinates: [26.9124, 75.7873]
  }
];

function MapView() {
  return (
    <div className="map-page">
      <div className="map-heading">
        <div>
          <h2>Disaster Intelligence Map</h2>
          <p>Geographical overview of reported incidents</p>
        </div>
        <span className="map-status">DEMO DATA</span>
      </div>

      <div className="map-container">
        <MapContainer
          center={[22.9734, 78.6569]}
          zoom={5}
          scrollWheelZoom={true}
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {incidents.map((incident, index) => (
            <CircleMarker
              key={index}
              center={incident.coordinates}
              radius={10}
              pathOptions={{
                color: incident.severity === "High" ? "#ff5252" :
                       incident.severity === "Moderate" ? "#ffb74d" :
                       "#4caf91",
                fillOpacity: 0.8
              }}
            >
              <Popup>
                <strong>{incident.name}</strong>
                <br />
                Location: {incident.location}
                <br />
                Severity: {incident.severity}
                <br />
                <em>Illustrative sample incident — not a live alert</em>
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>
      </div>

      <div className="map-legend">
        <span><i className="red"></i> High severity</span>
        <span><i className="orange"></i> Moderate severity</span>
        <span><i className="green"></i> Low severity</span>
      </div>
    </div>
  );
}

export default MapView;
