
import { useState, useEffect } from "react";

import {
  LayoutDashboard, Map, Activity, Hospital,
  ShieldAlert, Bell, Settings, CloudRain,
  Flame, Waves, Thermometer, Users,
  Droplets, Package, ArrowUpRight, Filter
} from "lucide-react";

import MapView from "./MapView.jsx";
import "./App.css";

const categories = [
  "All",
  "Earthquake",
  "Flood",
  "Cyclone",
  "Wildfire",
  "Heatwave",
  "Landslide"
];

const disasterIcons = {
  Flood: Waves,
  Cyclone: CloudRain,
  Wildfire: Flame,
  Heatwave: Thermometer,
  Earthquake: Activity,
  Landslide: Droplets
};

function App() {
  const [activePage, setActivePage] = useState("Dashboard");

  const [disasters, setDisasters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [earthquakeFeedStatus, setEarthquakeFeedStatus] = useState("Checking");

  const [weather, setWeather] = useState([]);
  const [weatherLoading, setWeatherLoading] = useState(true);
  const [weatherStatus, setWeatherStatus] = useState("Checking");
  const [alerts, setAlerts] = useState([]);

  // Separate state for the simulated alert test (does not change live alerts)
  const [testAlert, setTestAlert] = useState(null);
  const [testLoading, setTestLoading] = useState(false);
  const [testError, setTestError] = useState("");

  const [selectedCategory, setSelectedCategory] = useState("All");

  // FETCH DISASTER DATA
  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/disasters")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to fetch disaster data");
        }
        return response.json();
      })
      .then((data) => {
        setDisasters(data.disasters || []);
        setEarthquakeFeedStatus(
          data.earthquake_feed_status || "Unavailable"
        );
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setEarthquakeFeedStatus("Unavailable");
        setLoading(false);
      });
  }, []);

  // FETCH WEATHER AND AUTOMATIC ALERTS
  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/weather")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to fetch weather data");
        }
        return response.json();
      })
      .then((data) => {
        setWeather(data.weather || []);
        setWeatherStatus(data.status || "Unavailable");
        setAlerts(data.alerts || []);
        setWeatherLoading(false);
      })
      .catch((err) => {
        console.error("Weather API error:", err);
        setWeatherStatus("Unavailable");
        setAlerts([]);
        setWeatherLoading(false);
      });
  }, []);

  // RUN SIMULATED WEATHER ALERT TEST
  const runTestAlert = async () => {
    setTestLoading(true);
    setTestError("");
    setTestAlert(null);

    try {
      const response = await fetch("http://127.0.0.1:8000/api/test-alert");

      if (!response.ok) {
        throw new Error("Unable to run the simulated alert test");
      }

      const data = await response.json();
      const returnedAlert = data.alerts?.[0];

      if (!returnedAlert) {
        throw new Error("The test completed but returned no alert");
      }

      setTestAlert(returnedAlert);
    } catch (err) {
      setTestError(err.message);
    } finally {
      setTestLoading(false);
    }
  };

  const navigation = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Disaster Monitoring", icon: Activity },
    { name: "Live Map", icon: Map },
    { name: "Resources", icon: Hospital },
    { name: "AI Response Plan", icon: ShieldAlert }
  ];

  const liveEarthquakes = disasters.filter(
    (item) => item.type === "Earthquake"
  ).length;

  const sampleIncidents = disasters.filter(
    (item) => item.data_type === "Illustrative sample"
  ).length;

  const filteredDisasters = selectedCategory === "All"
    ? disasters
    : disasters.filter(
        (item) => item.type === selectedCategory
      );

  const categoryCount = (category) => {
    if (category === "All") return disasters.length;

    return disasters.filter(
      (item) => item.type === category
    ).length;
  };

  return (
    <div className="app">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon">
            <ShieldAlert size={25} />
          </div>
          <div>
            <h2>DISASTER<span>AI</span></h2>
            <p>RESPONSE COMMAND</p>
          </div>
        </div>

        <p className="nav-label">MAIN MENU</p>

        <nav>
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`nav-item ${
                  activePage === item.name ? "active" : ""
                }`}
                onClick={() => setActivePage(item.name)}
              >
                <Icon size={19} />
                {item.name}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <Settings size={18} />
          <span>System Settings</span>
        </div>

      </aside>

      {/* MAIN CONTENT */}
      <main className="main">

        <header className="topbar">
          <div>
            <p className="breadcrumb">
              COMMAND CENTRE / OVERVIEW
            </p>
            <h1>{activePage}</h1>
          </div>

          <div className="top-actions">
            <span className="system-status">
              <span className="green-dot"></span>
              SYSTEM ONLINE
            </span>
            <Bell size={20} />
            <div className="avatar">AD</div>
          </div>
        </header>

        {/* LIVE MAP PAGE */}
        {activePage === "Live Map" ? (

          <MapView />

        ) : activePage === "Disaster Monitoring" ? (

          /* DISASTER MONITORING PAGE */
          <section className="monitoring-page">

            <div className="monitoring-intro">
              <div>
                <p className="eyebrow">
                  REAL-TIME DISASTER INTELLIGENCE
                </p>
                <h2>Disaster Monitoring</h2>
                <p>
                  Monitor disaster events, filter incidents
                  and review their severity and data sources.
                </p>
              </div>

              <div className="monitoring-status">
                <span className="green-dot"></span>
                DATA CONNECTION: {earthquakeFeedStatus.toUpperCase()}
              </div>
            </div>

            <section className="stats monitoring-stats">

              <Stat
                title="Total Incidents"
                value={loading ? "..." : disasters.length}
                icon={Activity}
                note="All disaster categories"
              />

              <Stat
                title="Earthquakes"
                value={loading ? "..." : liveEarthquakes}
                icon={Activity}
                note="USGS live feed"
              />

              <Stat
                title="Sample Records"
                value={loading ? "..." : sampleIncidents}
                icon={ShieldAlert}
                note="Illustrative data"
              />

            </section>

            <div className="panel monitoring-filter-panel">

              <div className="panel-heading">
                <div>
                  <h3>Filter by Disaster Type</h3>
                  <p>Select a category to view its incidents</p>
                </div>
                <Filter size={20} />
              </div>

              <div className="category-filters">
                {categories.map((category) => (
                  <button
                    key={category}
                    className={`category-btn ${
                      selectedCategory === category ? "selected" : ""
                    }`}
                    onClick={() => setSelectedCategory(category)}
                  >
                    {category}
                    <span>{categoryCount(category)}</span>
                  </button>
                ))}
              </div>

            </div>

            <div className="panel monitoring-results">

              <div className="panel-heading">
                <div>
                  <h3>
                    {selectedCategory === "All"
                      ? "All Disaster Incidents"
                      : `${selectedCategory} Incidents`}
                  </h3>
                  <p>
                    {filteredDisasters.length} incident(s) found
                  </p>
                </div>
                <Activity size={20} />
              </div>

              {loading && (
                <p>Loading disaster information...</p>
              )}

              {error && (
                <p>Backend error: {error}</p>
              )}

              {!loading && !error && filteredDisasters.length === 0 && (
                <div className="empty-state">
                  <Activity size={32} />
                  <h3>No incidents found</h3>
                  <p>
                    There are currently no records in this category.
                  </p>
                </div>
              )}

              {!loading && !error && filteredDisasters.map((disaster) => {
                const Icon =
                  disasterIcons[disaster.type] || Activity;

                return (
                  <Incident
                    key={disaster.id}
                    icon={Icon}
                    name={disaster.type}
                    location={disaster.location}
                    severity={disaster.severity}
                    magnitude={disaster.magnitude}
                    source={disaster.source}
                    dataType={disaster.data_type}
                    status={disaster.status}
                    time={disaster.time}
                    eventUrl={disaster.event_url}
                  />
                );
              })}

            </div>

          </section>

        ) : activePage === "Dashboard" ? (

          /* DASHBOARD PAGE */
          <>

            <section className="welcome">
              <div>
                <p className="eyebrow">
                  INTELLIGENT EMERGENCY MANAGEMENT
                </p>

                <h2>
                  Disaster Response <span>Command Centre</span>
                </h2>

                <p>
                  Monitor incidents, coordinate resources
                  and plan emergency responses.
                </p>
              </div>

              <ShieldAlert size={65} strokeWidth={1.2} />
            </section>

            <section className="stats">

              <Stat
                title="Active Disasters"
                value={loading ? "..." : disasters.length}
                icon={Activity}
                note="Records received from backend"
              />

              <Stat
                title="Live Earthquakes"
                value={loading ? "..." : liveEarthquakes}
                icon={Activity}
                note="USGS observed events"
              />

              <Stat
                title="Hospitals Tracked"
                value="24"
                icon={Hospital}
                note="Sample dashboard value"
              />

              <Stat
                title="Rescue Teams"
                value="18"
                icon={Users}
                note="Sample dashboard value"
              />

            </section>

            {/* LIVE WEATHER MONITORING */}
            <section
              className="panel"
              style={{ marginBottom: "25px", padding: "20px" }}
            >

              <div className="panel-heading">
                <div>
                  <h3>Live Weather Monitoring</h3>
                  <p>Weather conditions across 8 Indian cities</p>
                </div>
                <CloudRain size={22} />
              </div>

              <p style={{ marginBottom: "15px", fontSize: "13px" }}>
                Open-Meteo Connection: {weatherStatus.toUpperCase()}
              </p>

              {weatherLoading && (
                <p>Loading weather information...</p>
              )}

              {!weatherLoading && weatherStatus === "Unavailable" && (
                <p>Unable to retrieve weather information.</p>
              )}

              {!weatherLoading && weatherStatus === "Connected" && (

                <div className="stats">

                  {weather.map((item) => (
                    <div className="panel stat-card" key={item.location}>

                      <div className="stat-top">
                        <span>{item.location}</span>
                        <Thermometer size={20} />
                      </div>

                      <h2>
                        {item.current_weather.temperature ?? "N/A"}°C
                      </h2>

                      <p>
                        Humidity: {item.current_weather.humidity ?? "N/A"}%
                      </p>

                      <p>
                        Rainfall: {item.current_weather.precipitation ?? "N/A"} mm
                      </p>

                      <p>
                        Wind: {item.current_weather.wind_speed ?? "N/A"} km/h
                      </p>

                    </div>
                  ))}

                </div>
              )}

            </section>

            {/* AUTOMATIC WEATHER ALERTS */}
            <section
              className="panel"
              style={{ marginBottom: "25px", padding: "20px" }}
            >

              <div className="panel-heading">
                <div>
                  <h3>Weather Risk Alerts</h3>
                  <p>
                    Automatically detected weather risks across monitored cities
                  </p>
                </div>
                <button
                  className="primary-btn"
                  onClick={runTestAlert}
                  disabled={testLoading}
                  style={{ opacity: testLoading ? 0.7 : 1 }}
                >
                  {testLoading ? "Running Test..." : "Test Alert"}
                </button>
              </div>

              {testError && (
                <p style={{ color: "#ef4444", marginBottom: "12px" }}>
                  Test error: {testError}
                </p>
              )}

              {testAlert && (
                <div
                  style={{
                    padding: "15px",
                    marginBottom: "15px",
                    borderRadius: "10px",
                    border: "1px solid #f59e0b",
                    background: "rgba(245, 158, 11, 0.10)"
                  }}
                >
                  <p
                    style={{
                      color: "#f59e0b",
                      fontWeight: "bold",
                      marginBottom: "8px"
                    }}
                  >
                    SIMULATION ONLY — NOT A REAL DISASTER ALERT
                  </p>

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: "10px",
                      flexWrap: "wrap"
                    }}
                  >
                    <strong>{testAlert.location}</strong>
                    <strong style={{ color: "#ef4444" }}>
                      {testAlert.risk_level} Risk
                    </strong>
                  </div>

                  <p style={{ marginTop: "10px" }}>
                    {testAlert.alert_message}
                  </p>

                  {testAlert.risk_factors?.map((factor, index) => (
                    <p key={index} style={{ fontSize: "13px" }}>
                      • {factor.factor}: {factor.forecast_value} {factor.unit}
                      <br />
                      Expected at: {factor.expected_at}
                    </p>
                  ))}

                  <p style={{ fontSize: "11px", opacity: 0.7, marginTop: "8px" }}>
                    Source: {testAlert.source} | Artificial test data
                  </p>
                </div>
              )}

              {weatherLoading ? (
                <p>Checking weather risks...</p>
              ) : weatherStatus !== "Connected" ? (
                <p>
                  Weather data unavailable. Alerts cannot currently be assessed.
                </p>
              ) : alerts.length === 0 ? (
                <div style={{ padding: "15px 0" }}>
                  <h3 style={{ color: "#22c55e" }}>
                    No Active Weather Alerts
                  </h3>
                  <p>
                    No configured weather-risk thresholds have been crossed
                    in the monitored cities.
                  </p>
                </div>
              ) : (
                alerts.map((alert, index) => (
                  <div
                    key={`${alert.location}-${index}`}
                    style={{
                      padding: "15px",
                      marginBottom: "12px",
                      borderRadius: "10px",
                      border: "1px solid #555",
                      background: "rgba(239, 68, 68, 0.08)"
                    }}
                  >

                    <div style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: "10px",
                      flexWrap: "wrap"
                    }}>
                      <strong>
                        <ShieldAlert
                          size={17}
                          style={{
                            display: "inline",
                            marginRight: "8px"
                          }}
                        />
                        {alert.location}
                      </strong>

                      <span style={{
                        color: alert.risk_level === "High"
                          ? "#ef4444"
                          : "#f59e0b",
                        fontWeight: "bold"
                      }}>
                        {alert.risk_level} Risk
                      </span>
                    </div>

                    <p style={{ marginTop: "10px" }}>
                      {alert.alert_message}
                    </p>

                    {alert.risk_factors.map((factor, factorIndex) => (
                      <p
                        key={factorIndex}
                        style={{ fontSize: "13px" }}
                      >
                        • {factor.factor}: {factor.forecast_value} {factor.unit}
                        <br />
                        Expected at: {factor.expected_at}
                      </p>
                    ))}

                    <p style={{ fontSize: "11px", opacity: 0.7 }}>
                      Source: {alert.source} | Forecast-based risk alert
                    </p>

                  </div>
                ))
              )}

            </section>

            <section className="content-grid">

              <div className="panel incidents">

                <div className="panel-heading">
                  <div>
                    <h3>Recent Disaster Records</h3>
                    <p>Incident overview</p>
                  </div>
                  <Activity size={20} />
                </div>

                {loading && <p>Loading disaster information...</p>}
                {error && <p>Backend error: {error}</p>}

                {!loading && !error && disasters.slice(0, 6).map((disaster) => {
                  const Icon =
                    disasterIcons[disaster.type] || Activity;

                  return (
                    <Incident
                      key={disaster.id}
                      icon={Icon}
                      name={disaster.type}
                      location={disaster.location}
                      severity={disaster.severity}
                      magnitude={disaster.magnitude}
                      source={disaster.source}
                      dataType={disaster.data_type}
                    />
                  );
                })}

                <button
                  className="primary-btn"
                  onClick={() => setActivePage("Disaster Monitoring")}
                >
                  View All Incidents
                  <ArrowUpRight size={17} />
                </button>

              </div>

              <div className="panel response">

                <div className="panel-heading">
                  <div>
                    <h3>AI Response Coordination</h3>
                    <p>Multi-agent system overview</p>
                  </div>
                  <ShieldAlert size={20} />
                </div>

                <Agent
                  name="Medical Agent"
                  detail="Hospital and medical resource allocation"
                />

                <Agent
                  name="Rescue Agent"
                  detail="Rescue team coordination"
                />

                <Agent
                  name="Logistics Agent"
                  detail="Food, water and supply distribution"
                />

                <Agent
                  name="Coordinator Agent"
                  detail="Consolidated emergency response plan"
                />

                <button
                  className="primary-btn"
                  onClick={() => setActivePage("AI Response Plan")}
                >
                  View Response Plan
                  <ArrowUpRight size={17} />
                </button>

              </div>

            </section>

            <footer>
              DISASTER AI
              <span>•</span>
              MULTI-AGENT EMERGENCY RESPONSE PLATFORM
            </footer>

          </>

        ) : (

          <section className="panel placeholder">
            <ShieldAlert size={42} />
            <h2>{activePage}</h2>
            <p>
              This module will be implemented in the
              next development stages.
            </p>
          </section>

        )}

      </main>
    </div>
  );
}


// STATISTICS COMPONENT
function Stat({ title, value, icon: Icon, note }) {
  return (
    <div className="panel stat-card">
      <div className="stat-top">
        <span>{title}</span>
        <Icon size={20} />
      </div>

      <h2>{value}</h2>
      <p>{note}</p>
    </div>
  );
}


// INCIDENT COMPONENT
function Incident({
  icon: Icon,
  name,
  location,
  severity,
  magnitude,
  source,
  dataType,
  status,
  time,
  eventUrl
}) {
  return (
    <div className="incident-row">

      <div className="incident-icon">
        <Icon size={19} />
      </div>

      <div className="incident-info">
        <strong>{name}</strong>
        <span>{location}</span>

        <small>
          {magnitude !== undefined && `Magnitude: ${magnitude} • `}
          {source || "Unknown source"} • {dataType || "Unspecified data"}
        </small>

        {status && <small>{status}</small>}

        {time && (
          <small>{new Date(time).toLocaleString()}</small>
        )}

        {eventUrl && (
          <a
            href={eventUrl}
            target="_blank"
            rel="noreferrer"
            className="incident-link"
          >
            View official event
          </a>
        )}
      </div>

      <span className={`severity ${(severity || "unknown").toLowerCase()}`}>
        {severity || "Unknown"}
      </span>

    </div>
  );
}


// AI AGENT COMPONENT
function Agent({ name, detail }) {
  return (
    <div className="agent-row">
      <div className="agent-dot"></div>

      <div>
        <strong>{name}</strong>
        <p>{detail}</p>
      </div>
    </div>
  );
}

export default App;
