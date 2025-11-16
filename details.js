"use strict";

const apiKey = "74ef720ef08bafdd5d54b864a86e51df";
const urlParams = new URLSearchParams(window.location.search);
const movieId = urlParams.get("id");
const type = urlParams.get("type") || "movie"; // Default to "movie" if type is missing

if (movieId) {
    fetchMovieDetails(movieId, type);
} else {
    document.body.innerHTML = "<h2>Movie/Series not found.</h2>";
}

// Fetch Movie or TV Show Details
async function fetchMovieDetails(id, mediaType) {
    try {
        const apiUrl = `https://api.themoviedb.org/3/${mediaType}/${id}?api_key=${apiKey}&append_to_response=credits,watch/providers`;
        const response = await fetch(apiUrl);
        const data = await response.json();

        if (!data || data.success === false) {
            document.body.innerHTML = "<h2>Movie/Series not found.</h2>";
            return;
        }

        // Update Page Content
        document.getElementById("movie-title").textContent = data.title || data.name; // 'title' for movies, 'name' for series
        document.getElementById("movie-poster").src = data.poster_path 
            ? `https://image.tmdb.org/t/p/w500${data.poster_path}` 
            : "https://via.placeholder.com/500x750";
        document.getElementById("movie-overview").textContent = data.overview || "No overview available.";
        document.getElementById("movie-release").textContent = data.release_date || data.first_air_date || "N/A";
        document.getElementById("movie-rating").textContent = data.vote_average ? data.vote_average.toFixed(1) : "N/A";

        // Genres
        document.getElementById("movie-genres").textContent = data.genres.length > 0 
            ? data.genres.map(genre => genre.name).join(", ") 
            : "N/A";

        // Cast
        const castList = document.getElementById("movie-cast");
        castList.innerHTML = ""; // Clear existing list
        if (data.credits && data.credits.cast.length > 0) {
            data.credits.cast.slice(0, 10).forEach(actor => {
                const li = document.createElement("li");
                li.textContent = `${actor.name} as ${actor.character || "Unknown Role"}`;
                castList.appendChild(li);
            });
        } else {
            castList.innerHTML = "<li>No cast information available.</li>";
        }

        // Crew (Director for movies, Creator for series)
        const crewList = document.getElementById("movie-crew");
        crewList.innerHTML = ""; // Clear existing list
        if (mediaType === "movie") {
            const directors = data.credits.crew.filter(person => person.job === "Director").map(person => person.name).join(", ");
            const writers = data.credits.crew.filter(person => person.job === "Writer" || person.department === "Writing").map(person => person.name).join(", ");
            crewList.innerHTML = `<li><strong>Director:</strong> ${directors || "N/A"}</li>
                                  <li><strong>Writers:</strong> ${writers || "N/A"}</li>`;
        } else {
            const creators = data.created_by && data.created_by.length > 0 
                ? data.created_by.map(person => person.name).join(", ") 
                : "N/A";
            crewList.innerHTML = `<li><strong>Creator(s):</strong> ${creators}</li>`;
        }

        // OTT Platforms (Streaming Providers)
        const ottList = document.getElementById("movie-ott");
        ottList.innerHTML = ""; // Clear existing list
        const providers = data["watch/providers"]?.results?.IN?.flatrate || [];
        if (providers.length > 0) {
            providers.forEach(provider => {
                const li = document.createElement("li");
                li.textContent = provider.provider_name;
                ottList.appendChild(li);
            });
        } else {
            ottList.innerHTML = "<li>No streaming information available.</li>";
        }

    } catch (error) {
        console.error("Error fetching movie/series details:", error);
        document.body.innerHTML = "<h2>Error loading details.</h2>";
    }
    // Times Watched Counter
const watchCountKey = `watched_${id}`;
let timesWatched = parseInt(localStorage.getItem(watchCountKey)) || 0;
document.getElementById("times-watched").textContent = timesWatched;

document.getElementById("increase-watch-count").addEventListener("click", () => {
    timesWatched++;
    localStorage.setItem(watchCountKey, timesWatched);
    document.getElementById("times-watched").textContent = timesWatched;
});

document.getElementById("decrease-watch-count").addEventListener("click", () => {
    if (timesWatched > 0) {
        timesWatched--;
        localStorage.setItem(watchCountKey, timesWatched);
        document.getElementById("times-watched").textContent = timesWatched;
    }
});

}


//for gencard
document.getElementById("generateCardBtn").addEventListener("click", function () {
    if (!movieId || !type) {
        alert("Movie data not available.");
        return;
    }
    window.location.href = `card.html?id=${movieId}&type=${type}`;
});

