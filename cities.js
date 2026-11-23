const DASHBOARD_PAGE = "dashboard.html";

const WATER_COLOR = "rgba(33, 37, 42, 0.5)";
const LAND_COLOR = "rgb(33, 37, 42)";

const COUNTRIES_URL =
  "https://raw.githubusercontent.com/johan/world.geo.json/master/countries.geo.json";

const POPULAR_CITIES = [
  { name: "Karachi", lat: 24.8607, lon: 67.0011 },
  { name: "Lahore", lat: 31.5204, lon: 74.3587 },
  { name: "Islamabad", lat: 33.6844, lon: 73.0479 },
  { name: "Hyderabad", lat: 25.396, lon: 68.3578 },
  { name: "Dubai", lat: 25.2048, lon: 55.2708 },
  { name: "London", lat: 51.5072, lon: -0.1276 },
  { name: "New York", lat: 40.7128, lon: -74.006 },
  { name: "Tokyo", lat: 35.6762, lon: 139.6503 },
];

const ICONS = {
  sun: "image/sun color.svg",
  moon: "image/moon color.svg",
  cloudy: "image/cloudy.svg",
  partlyDay: "image/partially cloud color.svg",
  partlyNight: "image/cloudy moon color.svg",
  rainDay: "image/rain color.svg",
  rainNight: "image/night rain color.svg",
  thunder: "image/thunder color.svg",
  lightning: "image/lightning.svg",
  snow: "image/snowy.svg",
};

function getIcon(weather) {
  const id = weather.id;
  const isNight = weather.icon.endsWith("n");

  if (id >= 200 && id < 300) {
    if (id === 210 || id === 211 || id === 212 || id === 221)
      return ICONS.lightning;
    return ICONS.thunder;
  }
  if ((id >= 300 && id < 400) || (id >= 500 && id < 600)) {
    return isNight ? ICONS.rainNight : ICONS.rainDay;
  }
  if (id >= 600 && id < 700) return ICONS.snow;
  if (id >= 700 && id < 800) return ICONS.cloudy;
  if (id === 800) return isNight ? ICONS.moon : ICONS.sun;
  if (id === 801 || id === 802)
    return isNight ? ICONS.partlyNight : ICONS.partlyDay;
  return ICONS.cloudy;
}

function cityTime(offset) {
  const d = new Date(Date.now() + offset * 1000);
  let h = d.getUTCHours();
  const m = String(d.getUTCMinutes()).padStart(2, "0");
  const ampm = h >= 12 ? "pm" : "am";
  h = h % 12 || 12;
  return h + ":" + m + " " + ampm;
}

function setupNav() {
  const page = location.pathname.split("/").pop();

  $(".list").each(function () {
    const $item = $(this);
    const href = $item.data("href");

    const $img = $item.find(".icons img");
    const src = $img.attr("src");
    $img.replaceWith(
      '<span class="nav-icon" style="-webkit-mask-image:url(\'' +
        src +
        "');mask-image:url('" +
        src +
        "')\"></span>",
    );

    const isActive = href === page;
    $item.toggleClass("active", isActive);

    if (href && !isActive) {
      $item.on("click", function () {
        window.location.href = href;
      });
    }
  });
}

function buildCard(name) {
  const link = DASHBOARD_PAGE + "?city=" + encodeURIComponent(name);

  return $(`
        <a class="city-info" href="${link}">
            <div class="city">
                <div class="name">
                    <div class="city-name">${name}</div>
                    <div class="city-name city-time">--:--</div>
                </div>
                <div class="state">Loading...</div>
            </div>
            <div class="weather-info">
                <div class="temp">--°</div>
                <div class="icon">
                    <img class="icon2" src="${ICONS.cloudy}" alt="">
                </div>
            </div>
        </a>
    `);
}

function loadCity(name, $card) {
  $.getJSON("weather.php?city=" + encodeURIComponent(name) + "&lite=1")
    .done(function (data) {
      const c = data.current;

      $card.find(".city-time").text(cityTime(c.timezone));
      $card.find(".state").text(c.weather[0].main);
      $card.find(".temp").text(Math.round(c.main.temp) + "°");
      $card
        .find(".icon2")
        .attr({ src: getIcon(c.weather[0]), alt: c.weather[0].main });
    })
    .fail(function (xhr) {
      console.error(
        "Could not load " + name + ". Status:",
        xhr.status,
        xhr.responseText,
      );
      $card.find(".state").text("Unavailable");
    });
}

function showCities() {
  const $list = $("#cityList");

  POPULAR_CITIES.forEach(function (city) {
    const $card = buildCard(city.name);
    $list.append($card);
    loadCity(city.name, $card);
  });
}

function showMap() {
  const map = L.map("map", {
    center: [25, 20],
    zoom: 2,
    minZoom: 2,
    maxZoom: 6,
    maxBounds: [
      [-90, -200],
      [90, 200],
    ],
    maxBoundsViscosity: 1.0,
  });

  map.createPane("land");
  map.getPane("land").style.zIndex = 300;

  fetch(COUNTRIES_URL)
    .then(function (res) {
      return res.json();
    })
    .then(function (geo) {
      L.geoJSON(geo, {
        pane: "land",
        interactive: false,
        style: {
          fillColor: LAND_COLOR,
          fillOpacity: 1,
          color: "#101014",
          weight: 0.6,
        },
      }).addTo(map);
    })
    .catch(function (err) {
      console.error("Could not load country shapes:", err);
    });

  POPULAR_CITIES.forEach(function (city) {
    L.circleMarker([city.lat, city.lon], {
      radius: 7,
      color: "#94E1ED",
      weight: 2,
      fillColor: "#94E1ED",
      fillOpacity: 0.6,
    })
      .bindTooltip(city.name, { direction: "top", className: "city-tip" })
      .addTo(map);
  });
}

$("#cityInput").on("keydown", function (e) {
  if (e.key === "Enter") {
    const city = $(this).val().trim();
    if (city !== "") {
      window.location.href =
        DASHBOARD_PAGE + "?city=" + encodeURIComponent(city);
    }
  }
});

setupNav();
showCities();
showMap();
