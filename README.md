# OpenWeatherAPI Wrapper for CS 4261 Programming Assignment

## Installing and Running

### Prerequisites
- Node.js
- OpenWeather API Key

### Installation
1. Clone the repository to your machine
2. Install dependencies
    - Navigate to project's root directory and run `npm install`
3. Set up environment variables (just OpenWeatherAPI key)
    - Create a `.env` in the root directory
    - Add `OPEN_WEATHER_API_KEY=<YOUR_KEY_HERE>`

### Running the API
- Run `node server.js` in the project's root directory


## Usage
**!!! Important !!!** To authenticate, you must include the `MOBILE_API_KEY` in the header of each request. This should be defined in the `.env` with the OpenWeatherAPI Key. Add the key as the value for a `X-API-Key` header.


The API has a single endpoint `GET /api/weather` with three query parameters
- `city`, required
- `state`, not required, although OpenWeatherAPI will infer based on the state and the response might not be what you're looking for
- `country`, not required, defaults to `USA`

### Example Request
Local: `http://localhost:3000/api/weather?city=Miami&state=Florida&country=USA`

Deployed (For calling on the frontend): `https://weather-api-1031436540785.us-east1.run.app/api/weather?city=Atlanta`

### Example Response

The API returns a `location` field and a list of `forecasts` with 3 hour steps for a 5 day period. 
```
{
  "location": {
    "name": "Miami",
    "country": "US"
  },
  "forecasts": [
    {
      "timestamp": 1756933200,
      "date": "2025-09-03 21:00:00",
      "temperature": 79.77,
      "feels_like": 79.77,
      "description": "moderate rain",
      "icon": "10d",
      "humidity": 82,
      "wind_speed": 7.38
    },
    {
      "timestamp": 1756944000,
      "date": "2025-09-04 00:00:00",
      "temperature": 78.06,
      "feels_like": 79.43,
      "description": "moderate rain",
      "icon": "10n",
      "humidity": 82,
      "wind_speed": 9.71
    },
    {
      "timestamp": 1756954800,
      "date": "2025-09-04 03:00:00",
      "temperature": 77,
      "feels_like": 78.12,
      "description": "light rain",
      "icon": "10n",
      "humidity": 79,
      "wind_speed": 10.67
    },
    ...
  ]
}
```