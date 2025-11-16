"use strict";

const slider = document.getElementById("slider");
const backgroundImage = document.querySelector(".background-image");
const LeftBtn = document.getElementById("left");
const RightBtn = document.getElementById("right");

let activeSlide = 0;
let movies = [];
let slideInterval;

const apiKey = "74ef720ef08bafdd5d54b864a86e51df"; // Replace with your API key
const today = new Date();
const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split("T")[0];
const lastDayOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).toISOString().split("T")[0];

const fallbackImage = "https://via.placeholder.com/500x750?text=Image+Not+Available";

// Local storage keys
const STORAGE_KEY = "displayedMovies";
const REFRESH_COUNT_KEY = "refreshCount";

/* =====================================================================
   SLIDER FUNCTIONALITY WITH GENRE DISPLAY
   ===================================================================== */

const sliderMovieCategories = [
    { region: "IN", language: "te", count: 5 }, // Telugu
    { region: "IN", language: "hi", count: 4 }, // Hindi
    { region: "IN", language: "ta", count: 3 }, // Tamil
    { region: "US", language: "en", count: 2 }, // English
    { region: "CN", language: "zh", count: 1 }, // Chinese
];

async function fetchMovies() {
    const lastReset = localStorage.getItem("lastResetDate");
const now = new Date();
const currentDate = now.toISOString().split("T")[0]; // Get today's date (YYYY-MM-DD)
const currentHour = now.getHours();

// If it's a new day and time is 1:00 AM or later, reset movies
if (lastReset !== currentDate && currentHour >= 1) {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.setItem("lastResetDate", currentDate); // Store today's date
}

    let allMovies = [];

    for (const category of sliderMovieCategories) {
        const url = `https://api.themoviedb.org/3/discover/movie?api_key=${apiKey}&region=${category.region}&with_original_language=${category.language}&sort_by=popularity.desc&release_date.lte=${today}`;

        try {
            const res = await fetch(url);
            const data = await res.json();
            const movies = data.results.slice(0, category.count * 2); // Fetch more movies to allow randomization
            allMovies.push(...movies);
        } catch (error) {
            console.error(`Error fetching movies for language: ${category.language}`, error);
        }
    }

    if (allMovies.length > 0) {
        // Filter out adult movies (18+)
        allMovies = allMovies.filter(movie => !movie.adult);

        // Shuffle the movies array to randomize the selection
        shuffleArray(allMovies);

        // Get the list of displayed movie IDs from local storage
        const displayedMovies = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
        const refreshCount = parseInt(localStorage.getItem(REFRESH_COUNT_KEY)) || 0;

        // Filter out movies that have already been displayed
        const newMovies = allMovies.filter(movie => !displayedMovies.includes(movie.id));

        // If there are not enough new movies, reset the list after 3 refreshes
        if (newMovies.length < 15 || refreshCount >= 3) {
            localStorage.removeItem(STORAGE_KEY);
            localStorage.setItem(REFRESH_COUNT_KEY, 0);
            movies = allMovies.slice(0, 15); // Reset and use all movies
        } else {
            movies = newMovies.slice(0, 15); // Use only new movies
            localStorage.setItem(REFRESH_COUNT_KEY, refreshCount + 1);
        }

        // Update the displayed movie IDs in local storage
        const newDisplayedMovies = movies.map(movie => movie.id);
        localStorage.setItem(STORAGE_KEY, JSON.stringify([...displayedMovies, ...newDisplayedMovies]));

        displayMovies();
        startAutoSlide();
    } else {
        console.error("No movies found for the slider.");
    }
}

// Function to shuffle an array (Fisher-Yates algorithm)
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

async function getMovieGenres(movieId) {
    const url = `https://api.themoviedb.org/3/movie/${movieId}?api_key=${apiKey}&language=en-US`;
    const res = await fetch(url);
    const data = await res.json();
    return data.genres.map(genre => genre.name).join(", ");
}

async function displayMovies() {
    slider.innerHTML = "";

    for (let index = 0; index < movies.length; index++) {
        const movie = movies[index];
        const genres = await getMovieGenres(movie.id);
        const moviePoster = movie.backdrop_path ? `https://image.tmdb.org/t/p/w1280${movie.backdrop_path}` : fallbackImage;
        const movieDescription = movie.overview ? movie.overview.substring(0, 120) + "..." : "No detailed description available.";

        const slide = document.createElement("div");
        slide.classList.add("slide");
        if (index === 0) slide.classList.add("active");

        // ✅ Store the movie ID in an onclick event (Fixes wrong movie issue)
        slide.innerHTML = `
            <div class="slide-content">
                <img class="movie-image" src="${moviePoster}" alt="${movie.title}">
                <div class="movie-details">
                    <div class="movie-title">${movie.title}</div>
                    <div class="movie-description">${movieDescription}</div>
                    <div class="movie-meta">
                        <span class="genre">${genres}</span>
                        <span class="release-year">${movie.release_date ? movie.release_date.split("-")[0] : "Unknown"}</span>
                        <span class="rating">⭐ ${movie.vote_average ? movie.vote_average.toFixed(1) : "N/A"}</span>
                    </div>
                </div>
            </div>
        `;

        slider.appendChild(slide);
    }

    updateBackground();
}

// ✅ Function to open details.html with correct movie ID
function openMovieDetails(movieId) {
    const movie = movies.find(m => m.id === movieId);
    if (!movie) return;

    const type = movie.media_type || "movie"; // Default to "movie" if type is missing
    window.location.href = `details.html?id=${movieId}&type=${type}`;
}



function updateBackground() {
    if (movies.length > 0) {
        backgroundImage.style.backgroundImage = `url(${movies[activeSlide].backdrop_path ? `https://image.tmdb.org/t/p/w1280${movies[activeSlide].backdrop_path}` : fallbackImage})`;
    }
}

function setActiveSlide() {
    const slides = document.querySelectorAll(".slide");
    slides.forEach(slide => slide.classList.remove("active"));
    slides[activeSlide].classList.add("active");
    updateBackground();
}

RightBtn.addEventListener("click", () => {
    nextSlide();
    resetAutoSlide();
});

LeftBtn.addEventListener("click", () => {
    prevSlide();
    resetAutoSlide();
});

function nextSlide() {
    activeSlide = (activeSlide + 1) % movies.length;
    setActiveSlide();
}

function prevSlide() {
    activeSlide = (activeSlide - 1 + movies.length) % movies.length;
    setActiveSlide();
}

function startAutoSlide() {
    slideInterval = setInterval(nextSlide, 5000);
}

function resetAutoSlide() {
    clearInterval(slideInterval);
    startAutoSlide();
}

fetchMovies();


/* =====================================================================
   THEATRE RELEASES SECTION - FETCHES 30-40 MOVIES BASED ON LANGUAGE DISTRIBUTION
   ===================================================================== */

const theatreContainer = document.querySelector(".cards");

const theatreMovieCategories = [
    { language: "te", count: 10 },
    { language: "hi", count: 5 },
    { language: "ta", count: 4 },
    { language: "ml", count: 3 },
    { language: "kn", count: 3 },
    { language: "en", count: 5 },
    { language: "ko", count: 3 },
    { language: "ja", count: 3 },
    { language: "zh", count: 3 }
];

async function fetchTheatricalReleases() {
    let allMovies = [];

    for (const category of theatreMovieCategories) {
        const url = `https://api.themoviedb.org/3/discover/movie?api_key=${apiKey}&region=IN&with_original_language=${category.language}&primary_release_date.gte=${firstDayOfMonth}&primary_release_date.lte=${lastDayOfMonth}`;

        try {
            const res = await fetch(url);
            const data = await res.json();
            const movies = data.results.slice(0, category.count);
            allMovies.push(...movies);
        } catch (error) {
            console.error(`Error fetching movies for language: ${category.language}`, error);
        }
    }

    displayTheatricalMovies(allMovies);
}

function displayTheatricalMovies(movies) {
    theatreContainer.innerHTML = "";

    if (movies.length === 0) {
        theatreContainer.innerHTML = "<p>No movies currently in theaters this month.</p>";
        return;
    }

    movies.forEach(movie => {
        const card = document.createElement("div");
        card.classList.add("card");

        const moviePoster = movie.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : fallbackImage;
        const movieTitle = movie.title || "Untitled";
        const releaseDate = movie.release_date || "Unknown";
        const rating = movie.vote_average ? movie.vote_average.toFixed(1) : "N/A";
        const genres = movie.genre_ids.length ? getGenres(movie.genre_ids) : "Unknown";

        card.innerHTML = `
            <a href="details.html?id=${movie.id}">
		<img src="${moviePoster}" alt="${movieTitle}">
            	<div class="content">
              		<h4>${movieTitle}</h4>
                	<p>Released: ${releaseDate}</p>
                	<p>Genre: ${genres}</p>
                	<p class="rating">⭐ ${rating}</p>
            	</div>
	  </a>
        `;

        theatreContainer.appendChild(card);
    });
}

function getGenres(genreIds) {
    const genreMap = {
        28: "Action",
        12: "Adventure",
        35: "Comedy",
        18: "Drama",
        10749: "Romance",
        53: "Thriller",
        27: "Horror",
        14: "Fantasy",
        80: "Crime",
        36: "History",
        10751: "Family",
        9648: "Mystery",
        10402: "Music",
        16: "Animation",
        99: "Documentary",
        37: "Western",
        10752: "War",
        878: "Science Fiction"
    };

    return genreIds.map(id => genreMap[id] || "Unknown").slice(0, 2).join(", ");
}

fetchTheatricalReleases();
const ottContainer = document.querySelector(".ott-cards");

async function fetchOttReleases() {
    console.log("Fetching OTT releases..."); // Debugging Line

    const url = `https://api.themoviedb.org/3/discover/movie?api_key=${apiKey}&sort_by=popularity.desc&release_date.gte=${firstDayOfMonth}&release_date.lte=${lastDayOfMonth}&with_watch_providers=8|9|337&watch_region=IN`;

    try {
        const res = await fetch(url);
        const data = await res.json();
        console.log("Fetched OTT Movies:", data.results);  // Debugging Line

        if (data.results.length === 0) {
            console.warn("No OTT releases found.");
        }

        displayOttMovies(data.results.slice(0, 15)); // Show top 15 movies
    } catch (error) {
        console.error("Error fetching OTT releases:", error);
    }
}

function displayOttMovies(movies) {
    ottContainer.innerHTML = "";

    if (movies.length === 0) {
        ottContainer.innerHTML = "<p>No OTT movies available.</p>";
        return;
    }

    movies.forEach(movie => {
        const card = document.createElement("div");
        card.classList.add("ott-card");

        const moviePoster = movie.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : fallbackImage;
        const movieTitle = movie.title || "Untitled";
        const releaseDate = movie.release_date || "Unknown";
        const rating = movie.vote_average ? movie.vote_average.toFixed(1) : "N/A";
        const genres = movie.genre_ids.length ? getGenres(movie.genre_ids) : "Unknown";

        card.innerHTML = `
            <a href="details.html?id=${movie.id}">
		<img src="${moviePoster}" alt="${movieTitle}">
            	<div class="content">
              		<h4>${movieTitle}</h4>
                	<p>Released: ${releaseDate}</p>
                	<p>Genre: ${genres}</p>
                	<p class="rating">⭐ ${rating}</p>
            	</div>
	  </a>

        `;

        ottContainer.appendChild(card);
    });
}
fetchOttReleases(); 

document.addEventListener("DOMContentLoaded", () => {
    const dropdowns = document.querySelectorAll(".dropdown");

    dropdowns.forEach((dropdown) => {
        const dropbtn = dropdown.querySelector(".dropbtn");
        const dropdownContent = dropdown.querySelector(".dropdown-content");

        dropbtn.addEventListener("click", (e) => {
            e.preventDefault(); // Prevents unwanted page jumps

            // Close all dropdowns before opening a new one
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
