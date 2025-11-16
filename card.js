"use strict";

const apiKey = "74ef720ef08bafdd5d54b864a86e51df";
const urlParams = new URLSearchParams(window.location.search);
const movieId = urlParams.get("id");
const type = urlParams.get("type") || "movie";

async function fetchCardData() {
    try {
        const res = await fetch(`https://api.themoviedb.org/3/${type}/${movieId}?api_key=${apiKey}&append_to_response=credits`);
        const data = await res.json();

        if (!data || data.success === false) {
            document.getElementById("card").innerHTML = "<p>Movie/Series not found.</p>";
            return;
        }

        const title = data.title || data.name || "N/A";
        const rating = data.vote_average ? data.vote_average.toFixed(1) : "N/A";
        const poster = data.poster_path ? `https://image.tmdb.org/t/p/w500${data.poster_path}` : "https://via.placeholder.com/500x750?text=No+Image";

        const castArr = (data.credits?.cast || []).slice(0, 5).map(actor => `${actor.name} as ${actor.character || "Unknown"}`);
        const crewData = data.credits?.crew || [];
        const directors = crewData.filter(c => c.job === "Director").map(p => p.name);
        const writers = crewData.filter(c => c.job === "Writer" || c.department === "Writing").map(p => p.name);

        const castText = castArr.length ? castArr.join('\n') : "No cast info available";
        const crewText = `Director(s):\n${directors.join('\n') || "N/A"}\n\nWriter(s):\n${writers.join('\n') || "N/A"}`;

        const timesWatched = localStorage.getItem(`watched_${movieId}`) || 0;

        const cardHtml = `
          <div id="cardContent">
            <img id="posterImg" src="${poster}" alt="Poster" crossOrigin="anonymous" onerror="this.src='https://via.placeholder.com/500x750?text=No+Image'" />
            <h2>${title}</h2>
            <p><strong>Rating:</strong> ⭐ ${rating}</p>
            <p class="multiline"><strong>Cast:</strong>\n${castText}</p>
            <p class="multiline"><strong>Crew:</strong>\n${crewText}</p>
            <p><strong>Number of Times Watched:</strong> ${timesWatched}</p>
          </div>
        `;

        document.getElementById("card").innerHTML = cardHtml;
    } catch (err) {
        console.error("Error loading card data", err);
        document.getElementById("card").innerHTML = "<p>Error loading movie data.</p>";
    }
}

fetchCardData();

document.getElementById("downloadBtn").addEventListener("click", function () {
    const card = document.getElementById("card");
    const posterImg = document.getElementById("posterImg");
    
    if (posterImg.complete) {
        setTimeout(captureCard, 500);
    } else {
        posterImg.onload = () => setTimeout(captureCard, 500);
        posterImg.onerror = () => setTimeout(captureCard, 500);
    }
});

function captureCard() {
    const card = document.getElementById("card");
    html2canvas(card, { backgroundColor: null, scale: 2, useCORS: true }).then(canvas => {
        const link = document.createElement("a");
        link.download = "movie-card.png";
        link.href = canvas.toDataURL("image/png");
        link.click();
    });
}
