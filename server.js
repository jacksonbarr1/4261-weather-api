const express = require('express');
const axios = require('axios');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;

const OPEN_WEATHER_API_KEY = process.env.OPEN_WEATHER_API_KEY;
const mobileApiKey = process.env.MOBILE_API_KEY;

const metrics = {
    totalRequests: 0,
    cityCounty: {}
};

app.listen(port, () => {
    console.log('Server is running on port ' + port);
})

const authenticateApiKey = (req, res, next) => {
    const apiKey = req.header('X-API-Key');
    if (apiKey && apiKey === mobileApiKey) {
        next();
    } else {
        res.status(401).json({ error: 'Unauthorized: Invalid or missing API key.' });
    }
}

app.get('/', authenticateApiKey, (req, res) => {
    res.send('Hello world!');
})


app.get('/api/weather', authenticateApiKey, async (req, res) => {
    const { city, state, country } = req.query;

    console.log(`Fetching weather data for ${city}, ${state}, ${country}`);

    if (!city) {
        return res.status(400).json({ error: 'City is a required query parameter.' });
    }

    metrics.totalRequests += 1;

    const normalizedCity = city.toLowerCase();
    metrics.cityCounty[normalizedCity] = (metrics.cityCounty[normalizedCity] || 0) + 1;


    const finalCountry = country || 'USA';
    
    const [lat, long] = await getLatLong(city, state, finalCountry);
    
    if (!lat || !long) {
        return res.status(400).json({ error: 'Invalid location provided.' });
    }

    console.log(`Latitude: ${lat}, Longitude: ${long}`);

    const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${long}&appid=${OPEN_WEATHER_API_KEY}&units=imperial`;

    try {
        const response = await axios.get(url);
        const forecastData = response.data;
        
        const location = {
            name: forecastData.city.name,
            country: forecastData.city.country
        };

        const forecasts = [];
        forecastData.list.forEach(item => {
            const forecast = {
                timestamp: item.dt,
                date: item.dt_txt, // This is a human-readable string
                temperature: item.main.temp,
                feels_like: item.main.feels_like,
                description: item.weather[0].description,
                icon: item.weather[0].icon,
                humidity: item.main.humidity,
                wind_speed: item.wind.speed
            };
            forecasts.push(forecast);
        });

        const summary = {
            location,
            forecasts
        };

        res.json(summary);
    } catch (error) {
        if (error.response) {
            res.status(error.response.status).json(error.response.data);
        } else if (error.request) {
            res.status(500).json({ error: 'No response received from the weather service.' });
        } else {
            res.status(500).json({ error: 'An error occurred while fetching weather data.' });
        }
    }
});

app.get('/metrics', authenticateApiKey, (req, res) => {
    const sortedCities = Object.entries(metrics.cityCounty)
        .sort((a, b) => b[1] - a[1]);

    const mostQueriedCity = sortedCities.length > 0 ? sortedCities[0][0] : null;

    res.status(200).json({
        totalRequests: metrics.totalRequests,
        mostQueriedCity
    });
});

const getLatLong = async (city, state, country) => {
    const query = `${city}${state ? `,${state}` : ''}${country ? `,${country}` : ''}`;
    const url = `http://api.openweathermap.org/geo/1.0/direct?q=${query}&limit=1&appid=${OPEN_WEATHER_API_KEY}`;
    try {
        const response = await axios.get(url);
        if (response.data.length === 0) {
            console.error('No location found for the given city, state, and country.');
            return [null, null];
        }
        const { lat, lon } = response.data[0];
        return [lat, lon];
    } catch (error) {
        console.error('Error fetching latitude and longitude:', error.response ? error.response.data : error.message);
        return [null, null];
    }
};