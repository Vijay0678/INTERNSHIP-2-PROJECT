"use strict";

const apiKey = "74ef720ef08bafdd5d54b864a86e51df";
const seriesContainer = document.getElementById("series-container");
const prevPageBtn = document.getElementById("prevPage");
const nextPageBtn = document.getElementById("nextPage");
const pageNumberDisplay = document.getElementById("pageNumber");

let currentPage = 1;
const seriesPerPage = 40;

// Fetch TV series from TMDB API
async function fetchSeries(page) {
    const url = `https://api.themoviedb.org/3/discover/tv?api_key=${apiKey}&language=en-US&sort_by=popularity.desc&page=${page}`;

    try {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`);

        const data = await res.json();
        return data.results.slice(0, seriesPerPage); // Get 40 series per page
    } catch (error) {
        console.error("Error fetching TV series:", error);
        return [];
    }
}

// Fetch genre names from TMDB
async function fetchGenres() {
    const url = `https://api.themoviedb.org/3/genre/tv/list?api_key=${apiKey}&language=en-US`;
    try {
        const res = await fetch(url);
        if (!res.ok) throw new Error("Failed to fetch genres");

        const data = await res.json();
        return data.genres.reduce((acc, genre) => {
            acc[genre.id] = genre.name;
            return acc;
        }, {});
    } catch (error) {
        console.error("Error fetching genres:", error);
        return {};
    }
}

// Display TV series
async function displaySeries(page) {
    seriesContainer.innerHTML = ""; // Clear previous series
    const seriesList = await fetchSeries(page);
    const genreMap = await fetchGenres(); // Fetch genre names

    if (seriesList.length === 0) {
        seriesContainer.innerHTML = "<p>No TV series found.</p>";
        return;
    }

    seriesList.forEach(tvShow => {
        const card = document.createElement("div");
        card.classList.add("series-card");

        const seriesPoster = tvShow.poster_path 
            ? `https://image.tmdb.org/t/p/w500${tvShow.poster_path}` 
            : "https://via.placeholder.com/500x750?text=Image+Not+Available";
        const seriesTitle = tvShow.name || "Untitled";
        const releaseYear = tvShow.first_air_date ? tvShow.first_air_date.split("-")[0] : "Unknown";
        const rating = tvShow.vote_average ? tvShow.vote_average.toFixed(1) : "N/A";

        // Convert genre IDs to names
        const genres = tvShow.genre_ids.map(id => genreMap[id] || "Unknown").slice(0, 2).join(", ");

        card.innerHTML = `
    <a href="details.html?id=${tvShow.id}&type=tv">
        <img src="${seriesPoster}" alt="${seriesTitle}">
        <div class="content">
            <h4>${seriesTitle}</h4>
            <p>Released: ${releaseYear}</p>
            <p>Genre: ${genres}</p>
            <p class="rating">⭐ ${rating}</p>
        </div>
    </a>
`;

        seriesContainer.appendChild(card);
    });

    pageNumberDisplay.textContent = `Page ${page}`;
}

// Handle Pagination
nextPageBtn.addEventListener("click", () => {
    currentPage++;
    displaySeries(currentPage);
});

prevPageBtn.addEventListener("click", () => {
    if (currentPage > 1) {
        currentPage--;
        displaySeries(currentPage);
    }
});

// Load First Page on Startup
document.addEventListener("DOMContentLoaded", () => {
    displaySeries(currentPage);
});


// Navgation dropdown lists
document.addEventListener("DOMContentLoaded", () => {
    const dropdowns = document.querySelectorAll(".dropdown");

    dropdowns.forEach((dropdown) => {
        const dropbtn = dropdown.querySelector(".dropbtn");

        dropbtn.addEventListener("click", (e) => {
            e.preventDefault(); // Prevents unwanted page jumps

            // Close all other dropdowns before opening a new one
            dropdowns.forEach(d => {
                if (d !== dropdown) {
                    d.classList.remove("active");
                }
            });

            // Toggle the current dropdown
            dropdown.classList.toggle("active");
        });

        // Close dropdown if user clicks outside
        document.addEventListener("click", (e) => {
            if (!dropdown.contains(e.target)) {
                dropdown.classList.remove("active");
            }
        });
    });
});

