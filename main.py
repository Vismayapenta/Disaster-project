
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import requests
from datetime import datetime, timezone

app = FastAPI(
    title="Multi-Agent Disaster Response System",
    description="Disaster monitoring and emergency response API"
)

# Allow React frontend to communicate with Python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Illustrative records only, NOT live disaster alerts.
sample_disasters = [
    {
        "id": "sample-1",
        "type": "Flood",
        "location": "Assam",
        "severity": "High",
        "status": "Sample incident",
        "source": "Demo data",
        "data_type": "Illustrative sample"
    },
    {
        "id": "sample-2",
        "type": "Cyclone",
        "location": "Odisha",
        "severity": "Moderate",
        "status": "Sample incident",
        "source": "Demo data",
        "data_type": "Illustrative sample"
    },
    {
        "id": "sample-3",
        "type": "Wildfire",
        "location": "Uttarakhand",
        "severity": "High",
        "status": "Sample incident",
        "source": "Demo data",
        "data_type": "Illustrative sample"
    }
]


# Initial project thresholds.
# These are NOT official IMD warning thresholds.
RISK_THRESHOLDS = {
    "rainfall": 20,       # mm in one hour
    "wind_speed": 40,     # km/h
    "temperature": 40     # degrees Celsius
}


# Indian locations for weather monitoring
WEATHER_LOCATIONS = [
    {"name": "Delhi", "latitude": 28.6139, "longitude": 77.2090},
    {"name": "Mumbai", "latitude": 19.0760, "longitude": 72.8777},
    {"name": "Chennai", "latitude": 13.0827, "longitude": 80.2707},
    {"name": "Kolkata", "latitude": 22.5726, "longitude": 88.3639},
    {"name": "Guwahati", "latitude": 26.1445, "longitude": 91.7362},
    {"name": "Hyderabad", "latitude": 17.3850, "longitude": 78.4867},
    {"name": "Bhubaneswar", "latitude": 20.2961, "longitude": 85.8245},
    {"name": "Dehradun", "latitude": 30.3165, "longitude": 78.0322}
]


@app.get("/")
def home():
    return {
        "message": "Disaster Response Backend is running!"
    }


# Retrieve real earthquake events from USGS
def get_earthquake_data():

    url = (
        "https://earthquake.usgs.gov/earthquakes/feed/v1.0/"
        "summary/4.5_day.geojson"
    )

    try:
        response = requests.get(url, timeout=15)
        response.raise_for_status()

        data = response.json()
        earthquakes = []

        for event in data["features"]:

            properties = event["properties"]
            coordinates = event["geometry"]["coordinates"]

            magnitude = properties.get("mag")

            if magnitude is None:
                continue

            if magnitude >= 6.0:
                severity = "Critical"
            elif magnitude >= 5.0:
                severity = "High"
            else:
                severity = "Moderate"

            earthquakes.append({
                "id": str(event["id"]),
                "type": "Earthquake",
                "location": properties.get("place", "Unknown"),
                "severity": severity,
                "magnitude": magnitude,
                "latitude": coordinates[1],
                "longitude": coordinates[0],
                "time": datetime.fromtimestamp(
                    properties["time"] / 1000,
                    tz=timezone.utc
                ).isoformat(),
                "status": "Observed earthquake event",
                "source": "USGS",
                "data_type": "Live event feed",
                "event_url": properties.get("url")
            })

        return earthquakes

    except requests.RequestException as error:
        print("USGS API error:", error)
        return None

    except (KeyError, TypeError, ValueError) as error:
        print("Earthquake data processing error:", error)
        return None


# Retrieve weather information from Open-Meteo
def get_weather_data():

    url = "https://api.open-meteo.com/v1/forecast"

    latitudes = ",".join(
        str(location["latitude"])
        for location in WEATHER_LOCATIONS
    )

    longitudes = ",".join(
        str(location["longitude"])
        for location in WEATHER_LOCATIONS
    )

    params = {
        "latitude": latitudes,
        "longitude": longitudes,
        "current": (
            "temperature_2m,"
            "relative_humidity_2m,"
            "precipitation,"
            "rain,"
            "wind_speed_10m,"
            "wind_direction_10m,"
            "surface_pressure"
        ),
        "hourly": (
            "temperature_2m,"
            "precipitation_probability,"
            "precipitation,"
            "wind_speed_10m"
        ),
        "forecast_days": 1,
        "timezone": "Asia/Kolkata"
    }

    try:
        response = requests.get(
            url,
            params=params,
            timeout=25
        )
        response.raise_for_status()

        data = response.json()

        if isinstance(data, dict):
            data = [data]

        weather_records = []

        for location, weather in zip(WEATHER_LOCATIONS, data):

            current = weather.get("current", {})
            hourly = weather.get("hourly", {})

            times = hourly.get("time", [])
            temperatures = hourly.get("temperature_2m", [])
            probabilities = hourly.get("precipitation_probability", [])
            rainfall = hourly.get("precipitation", [])
            wind_speeds = hourly.get("wind_speed_10m", [])

            hourly_forecast = []

            for index, forecast_time in enumerate(times):

                hourly_forecast.append({
                    "time": forecast_time,
                    "temperature": (
                        temperatures[index]
                        if index < len(temperatures) else None
                    ),
                    "precipitation_probability": (
                        probabilities[index]
                        if index < len(probabilities) else None
                    ),
                    "precipitation": (
                        rainfall[index]
                        if index < len(rainfall) else None
                    ),
                    "wind_speed": (
                        wind_speeds[index]
                        if index < len(wind_speeds) else None
                    )
                })

            weather_records.append({
                "location": location["name"],
                "latitude": location["latitude"],
                "longitude": location["longitude"],
                "source": "Open-Meteo",
                "data_type": "Live weather and forecast",
                "current_weather": {
                    "temperature": current.get("temperature_2m"),
                    "humidity": current.get("relative_humidity_2m"),
                    "precipitation": current.get("precipitation"),
                    "rain": current.get("rain"),
                    "wind_speed": current.get("wind_speed_10m"),
                    "wind_direction": current.get("wind_direction_10m"),
                    "pressure": current.get("surface_pressure"),
                    "time": current.get("time")
                },
                "hourly_forecast": hourly_forecast
            })

        return weather_records

    except requests.RequestException as error:
        print("Open-Meteo API error:", error)
        return None

    except (KeyError, TypeError, ValueError, IndexError) as error:
        print("Weather data processing error:", error)
        return None


# Find the maximum forecast value and when it occurs
def get_max_forecast(hourly_forecast, field):

    valid_values = []

    for item in hourly_forecast:

        value = item.get(field)

        if isinstance(value, (int, float)):
            valid_values.append({
                "value": value,
                "time": item.get("time")
            })

    if not valid_values:
        return None

    return max(valid_values, key=lambda item: item["value"])


# AUTOMATIC WEATHER RISK DETECTION
def analyze_weather_risk(weather_record):

    forecast = weather_record.get("hourly_forecast", [])

    risk_factors = []

    # Check rainfall
    max_rainfall = get_max_forecast(forecast, "precipitation")

    if (
        max_rainfall is not None
        and max_rainfall["value"] >= RISK_THRESHOLDS["rainfall"]
    ):
        risk_factors.append({
            "factor": "Heavy Rainfall",
            "forecast_value": max_rainfall["value"],
            "threshold": RISK_THRESHOLDS["rainfall"],
            "unit": "mm/hour",
            "expected_at": max_rainfall["time"]
        })

    # Check wind speed
    max_wind = get_max_forecast(forecast, "wind_speed")

    if (
        max_wind is not None
        and max_wind["value"] >= RISK_THRESHOLDS["wind_speed"]
    ):
        risk_factors.append({
            "factor": "High Wind Speed",
            "forecast_value": max_wind["value"],
            "threshold": RISK_THRESHOLDS["wind_speed"],
            "unit": "km/h",
            "expected_at": max_wind["time"]
        })

    # Check temperature
    max_temperature = get_max_forecast(forecast, "temperature")

    if (
        max_temperature is not None
        and max_temperature["value"] >= RISK_THRESHOLDS["temperature"]
    ):
        risk_factors.append({
            "factor": "Extreme Temperature",
            "forecast_value": max_temperature["value"],
            "threshold": RISK_THRESHOLDS["temperature"],
            "unit": "°C",
            "expected_at": max_temperature["time"]
        })

    # Classify the risk level
    if len(risk_factors) >= 2:
        risk_level = "High"
    elif len(risk_factors) == 1:
        risk_level = "Moderate"
    else:
        risk_level = "Normal"

    # Generate an alert when a threshold is crossed
    if risk_factors:
        alert_message = (
            "Potential weather risk detected: "
            + ", ".join(
                factor["factor"] for factor in risk_factors
            )
        )
    else:
        alert_message = "No configured weather risk thresholds crossed"

    return {
        "risk_level": risk_level,
        "risk_factors": risk_factors,
        "alert_message": alert_message,
        "assessment_type": "Preliminary forecast-based risk assessment",
        "forecast_window": "Available hourly forecast"
    }


# Main disaster API
@app.get("/api/disasters")
def get_disasters():

    earthquakes = get_earthquake_data()

    disasters = sample_disasters.copy()

    if earthquakes is not None:
        disasters.extend(earthquakes)

    return {
        "total": len(disasters),
        "earthquake_feed_status": (
            "Connected" if earthquakes is not None else "Unavailable"
        ),
        "disasters": disasters
    }


# Weather API with automatic risk detection
@app.get("/api/weather")
def get_weather():

    weather = get_weather_data()

    if weather is None:
        return {
            "source": "Open-Meteo",
            "status": "Unavailable",
            "total_locations": 0,
            "fetched_at": datetime.now(timezone.utc).isoformat(),
            "weather": [],
            "alerts": []
        }

    alerts = []

    for record in weather:

        risk_assessment = analyze_weather_risk(record)

        record["risk_assessment"] = risk_assessment

        if risk_assessment["risk_level"] != "Normal":

            alerts.append({
                "location": record["location"],
                "risk_level": risk_assessment["risk_level"],
                "alert_message": risk_assessment["alert_message"],
                "risk_factors": risk_assessment["risk_factors"],
                "source": "Open-Meteo",
                "data_type": "Forecast-based risk alert"
            })

    return {
        "source": "Open-Meteo",
        "status": "Connected",
        "total_locations": len(weather),
        "fetched_at": datetime.now(timezone.utc).isoformat(),
        "thresholds": RISK_THRESHOLDS,
        "weather": weather,
        "total_alerts": len(alerts),
        "alerts": alerts
    }



# SIMULATED WEATHER ALERT TEST
# This endpoint uses artificial data.
# It does NOT modify real Open-Meteo readings.

@app.get("/api/test-alert")
def test_weather_alert():

    simulated_weather = {
        "location": "Guwahati (Simulation)",
        "hourly_forecast": [
            {
                "time": "2026-12-09T14:00",
                "temperature": 32,
                "precipitation": 30,
                "wind_speed": 55
            }
        ]
    }

    # Run our actual risk detection function
    risk_assessment = analyze_weather_risk(simulated_weather)

    simulated_alert = {
        "location": simulated_weather["location"],
        "risk_level": risk_assessment["risk_level"],
        "alert_message": risk_assessment["alert_message"],
        "risk_factors": risk_assessment["risk_factors"],
        "source": "Simulated test data",
        "data_type": "Simulation only"
    }

    return {
        "test_mode": True,
        "message": "Simulated weather-risk test completed",
        "total_alerts": 1,
        "risk_assessment": risk_assessment,
        "alerts": [simulated_alert]
    }
