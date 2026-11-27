# Weather Website

## About
This weather website provides real-time weather updates for any city, including current conditions, air quality, hourly forecasts, and a 5-day outlook. It also features a separate page displaying popular cities with their current weather alongside an interactive world map.

## Demo
**Watch the demo video:** [Click here to watch](https://github.com/user-attachments/assets/2222d65c-6d8c-4ccd-bc98-cdd5021fb193)

## Screenshots
### Dashboard
![Dashboard](screenshots/Weather-dashboard.png)
### Cities page
![Cities](screenshots/Cities-page.png)

## Features
- Search any city and see its temperature, condition and "feels like" value
- Live local date and time for the searched city, updated automatically
- Air conditions: real feel, chance of rain, humidity, air quality, wind and pressure
- Today's forecast in 3-hour steps and a 5-day forecast
- Weather icons that change with the condition and day or night
- Cities page with live weather for popular cities
- Interactive world map with a city name tooltip on each marker
- Click any city card to open its full forecast on the dashboard

## Tech Stack
**Frontend:** HTML5, JavaScript, jQuery

**Styling:** CSS3

**Backend:** PHP

**Mapping Library:** Leaflet

**API service:** OpenWeatherMap API

## Technical Highlights
- Built a PHP middleman (`weather.php`) that calls the weather API on the server, so the API key never reaches the browser.
- Combined three API calls (current weather, forecast and air quality) into one JSON response.
- Calculated each city's local time from its time zone offset and kept the clock updating.
- Built an interactive world map with Leaflet, using city markers with name tooltips.
- Kept the API key in a private config file that is excluded from Git.

## How to Run
1. Install [XAMPP](https://www.apachefriends.org) and Start Apache in XAMPP.
2. Copy this project folder into `C:\xampp\htdocs\`.
3. Create a free API key at [openweathermap.org](https://openweathermap.org/api).
4. Copy `api-config.example.php` to `api-config.php` and paste your API key into it.
5. Open `http://localhost/Weather_dashboard/dashboard.html` in your browser.

## THANK YOU
Thank you for viewing my project! Feel free to reach out if you have any questions or feedback.
