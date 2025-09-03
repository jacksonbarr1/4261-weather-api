const express = require('express');
const axios = require('axios');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;

const OPEN_WEATHER_API_KEY = process.env.OPEN_WEATHER_API_KEY;

app.get('/', (req, res) => {
    res.send('Hello world!');
})

app.listen(port, () => {
    console.log('Server is running on port ' + port);
})

app.get('/api/weather', async (req, res) => {
    const { city, state, country } = req.query;

    console.log(`Fetching weather data for ${city}, ${state}, ${country}`);

    if (!city) {
        return res.status(400).json({ error: 'City is a required query parameter.' });
    }

    // Default country to 'USA' if not provided
    const finalCountry = country || 'USA';
    
    // Call getLatLong with the parsed and defaulted parameters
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

        const currentWeather = {
            temperature: forecastData.list[0].main.temp,
            feels_like: forecastData.list[0].main.feels_like,
            description: forecastData.list[0].weather[0].description,
            icon: forecastData.list[0].weather[0].icon
        };

        const summary = {
            location,
            currentWeather
        };

        res.json(summary);
    } catch (error) {
        // You can add more specific error logging to help debug
        if (error.response) {
            res.status(error.response.status).json(error.response.data);
        } else if (error.request) {
            res.status(500).json({ error: 'No response received from the weather service.' });
        } else {
            res.status(500).json({ error: 'An error occurred while fetching weather data.' });
        }
    }
});

const getLatLong = async (city, state, country) => {
    // Construct the query string, defaulting state/country to an empty string if not provided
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