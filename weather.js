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

const DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const AIR_LABELS = ["Good", "Fair", "Moderate", "Poor", "Very Poor"];

let cityOffset = null;

function getIcon(weather) {
  const id = weather.id;
  const isNight = weather.icon.endsWith("n");

  if (id >= 200 && id < 300) {
    if (id === 210 || id === 211 || id === 212 || id === 221) {
      return ICONS.lightning;
    }
    return ICONS.thunder;
  }
  if ((id >= 300 && id < 400) || (id >= 500 && id < 600)) {
    return isNight ? ICONS.rainNight : ICONS.rainDay;
  }
  if (id >= 600 && id < 700) {
    return ICONS.snow;
  }
  if (id >= 700 && id < 800) {
    return ICONS.cloudy;
  }
  if (id === 800) {
    return isNight ? ICONS.moon : ICONS.sun;
  }
  if (id === 801 || id === 802) {
    return isNight ? ICONS.partlyNight : ICONS.partlyDay;
  }
  return ICONS.cloudy;
}

function cityDate(unixSeconds, offset) {
  return new Date((unixSeconds + offset) * 1000);
}

function formatTime(d) {
  let h = d.getUTCHours();
  const m = String(d.getUTCMinutes()).padStart(2, "0");
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return h + ":" + m + " " + ampm;
}

function formatHour(d) {
  let h = d.getUTCHours();
  const ampm = h >= 12 ? "pm" : "am";
  h = h % 12 || 12;
  return h + ":00 " + ampm;
}

function updateClock() {
  if (cityOffset === null) return;
  const d = new Date(Date.now() + cityOffset * 1000);
  $("#weatherDate").text(
    DAYS[d.getUTCDay()] +
      ", " +
      d.getUTCDate() +
      " " +
      MONTHS[d.getUTCMonth()] +
      " " +
      d.getUTCFullYear(),
  );
  $("#weatherTime").text(formatTime(d));
}

setInterval(updateClock, 30000);

function setupNav() {
  const page = location.pathname.split("/").pop() || "dashboard.html";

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

const skeletonTargets = [
  "#cityName",
  "#weatherDate",
  "#weatherTime",
  "#temp",
  "#weatherstate",
  "#feelsLike",
  ".weather-icon",
  ".air-value",
  ".forcast .label",
  ".forcast .value",
  ".forcast .rain-perc",
  ".hourly-icons",
  ".date-time .day",
  ".date-time .time",
  ".state-7day",
  ".day-temp",
  ".rain-per",
  ".icon-7day",
].join(", ");

function showSkeleton() {
  $(".dashboard-frame").removeClass("no-result");
  $(skeletonTargets).addClass("skeleton");
}

function hideSkeleton() {
  $(skeletonTargets).removeClass("skeleton");
}

function showNoResult(title, text) {
  $("#noResults h2").text(title);
  $("#noResults p").text(text);
  $(".dashboard-frame").addClass("no-result");
}

function fillMain(data) {
  const c = data.current;

  cityOffset = c.timezone;
  updateClock();

  $("#cityName").text(c.name);
  $("#weatherstate").text(c.weather[0].main);
  $("#temp").text(Math.round(c.main.temp) + "°");
  $("#weathericon").attr({
    src: getIcon(c.weather[0]),
    alt: c.weather[0].main,
  });
  $("#feelsLike").text(Math.round(c.main.feels_like) + "°");

  $("#real-feel").text(Math.round(c.main.feels_like) + "°");
  $("#Humidity").text(c.main.humidity + "%");
  $("#wind").text(Math.round(c.wind.speed * 3.6) + " km/h");
  $("#pressure").text(c.main.pressure + " hPa");

  const rain = data.forecast ? Math.round(data.forecast.list[0].pop * 100) : 0;
  $("#chances-rain").text(rain + "%");

  if (data.air && data.air.list && data.air.list.length) {
    $("#air-quality").text(AIR_LABELS[data.air.list[0].main.aqi - 1]);
  } else {
    $("#air-quality").text("N/A");
  }
}

function fillHourly(data) {
  if (!data.forecast) return;

  const offset = data.current.timezone;
  const slots = data.forecast.list.slice(0, 6);

  $(".forcast").each(function (i) {
    const item = slots[i];
    if (!item) return;

    const w = item.weather[0];
    $(this)
      .find(".label")
      .text(formatHour(cityDate(item.dt, offset)));
    $(this)
      .find(".hourly-icons-img")
      .attr({ src: getIcon(w), alt: w.main });
    $(this)
      .find(".value")
      .text(Math.round(item.main.temp) + "°");
    $(this)
      .find(".rain-perc")
      .text(Math.round(item.pop * 100) + "%");
  });
}

function buildDaily(list, offset) {
  const groups = {};
  const order = [];

  list.forEach(function (item) {
    const d = cityDate(item.dt, offset);
    const key =
      d.getUTCFullYear() + "-" + d.getUTCMonth() + "-" + d.getUTCDate();
    if (!groups[key]) {
      groups[key] = { date: d, items: [] };
      order.push(key);
    }
    groups[key].items.push({ item: item, hour: d.getUTCHours() });
  });

  return order.slice(0, 5).map(function (key, index) {
    const g = groups[key];
    const temps = g.items.map(function (x) {
      return x.item.main.temp;
    });

    const midday = g.items.reduce(function (best, x) {
      return Math.abs(x.hour - 12) < Math.abs(best.hour - 12) ? x : best;
    });

    const w = Object.assign({}, midday.item.weather[0]);
    w.icon = w.icon.replace("n", "d");

    return {
      day: index === 0 ? "Today" : DAYS[g.date.getUTCDay()],
      date:
        g.date.getUTCDate() +
        " " +
        MONTHS[g.date.getUTCMonth()].slice(0, 3) +
        " " +
        g.date.getUTCFullYear(),
      high: Math.round(Math.max.apply(null, temps)),
      low: Math.round(Math.min.apply(null, temps)),
      pop: Math.round(
        Math.max.apply(
          null,
          g.items.map(function (x) {
            return x.item.pop;
          }),
        ) * 100,
      ),
      weather: w,
    };
  });
}

function fillDaily(data) {
  if (!data.forecast) return;

  const days = buildDaily(data.forecast.list, data.current.timezone);
  let html = "";

  days.forEach(function (d, i) {
    html += `
        <div class="forecast-day">
            <div class="date-time">
                <div class="day">${d.day}</div>
                <div class="time">${d.date}</div>
            </div>
            <div class="state">
                <div class="icon-7day">
                    <img class="icon-img" src="${getIcon(d.weather)}" alt="${d.weather.main}">
                </div>
                <div class="state-7day">${d.weather.main}</div>
            </div>
            <div class="temprain">
                <div class="day-temp">${d.high}°/${d.low}°</div>
                <div class="rains">
                    <img class="rain-icons" src="image/drop.svg" alt="Rain chance">
                    <p class="rain-per">${d.pop}%</p>
                </div>
            </div>
        </div>`;

    if (i < days.length - 1) {
      html += '<div class="divider7"></div>';
    }
  });

  $("#header-7day").text("5-DAY FORECAST");
  $(".sevenday-list").html(html);
}

function getWeather(city) {
  if (city === "") {
    $("#cityInput").focus();
    return;
  }

  showSkeleton();

  $.getJSON("weather.php?city=" + encodeURIComponent(city))
    .done(function (data) {
      hideSkeleton();
      fillMain(data);
      fillHourly(data);
      fillDaily(data);
      history.replaceState(
        null,
        "",
        "?city=" + encodeURIComponent(data.current.name),
      );
    })
    .fail(function (xhr) {
      hideSkeleton();
      if (xhr.status === 404) {
        showNoResult("No results found", "Try searching for a city.");
      } else {
        showNoResult("Something went wrong", "Please try again in a moment.");
      }
    });
}

$("#cityInput").on("keydown", function (e) {
  if (e.key === "Enter") {
    getWeather($(this).val().trim());
  }
});

setupNav();

const params = new URLSearchParams(window.location.search);
const startCity = params.get("city") || "Karachi";

$("#cityInput").val(params.get("city") || "");
getWeather(startCity);
