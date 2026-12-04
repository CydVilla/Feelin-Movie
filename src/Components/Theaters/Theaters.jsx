import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import Grid from "@material-ui/core/Grid";
import Card from "@material-ui/core/Card";
import CardActionArea from "@material-ui/core/CardActionArea";
import CardMedia from "@material-ui/core/CardMedia";
import CardContent from "@material-ui/core/CardContent";
import Typography from "@material-ui/core/Typography";
import CircularProgress from "@material-ui/core/CircularProgress";
import Button from "@material-ui/core/Button";
import { TMDB_KEY, TMDB_URL, imageURL, tmdbParams } from "../../services/tmdb";
import "../HomePage/HomePage.css";
import "../Shared/MovieCard.css";

const Theaters = () => {
  const [movies, setMovies] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchMovies = useCallback(async () => {
    if (!TMDB_KEY) {
      setIsLoading(false);
      setError("Add REACT_APP_TMDB_KEY (a free TMDB API key) to see what's in theaters.");
      return;
    }
    try {
      setIsLoading(true);
      setError("");
      const resp = await axios.get(`${TMDB_URL}/movie/now_playing`, tmdbParams({ region: "US" }));
      setMovies(resp.data.results);
    } catch (err) {
      console.error(err);
      setMovies([]);
      setError("Couldn't load movies in theaters. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMovies();
  }, [fetchMovies]);

  return (
    <div className="HomePage">
      <section className="HomePage__hero">
        <span className="HomePage__eyebrow">
          <span className="HomePage__dot HomePage__dot--green" />
          <span className="HomePage__dot HomePage__dot--blue" />
          <span className="HomePage__dot HomePage__dot--orange" />
          Now playing
        </span>
        <Typography variant="h3" component="h1" className="HomePage__hero-title">
          What’s in theaters.<br />What people are saying.
        </Typography>
        <Typography variant="body1" className="HomePage__hero-subtitle">
          Browse current releases, read reviews from around the web, then log your own
          take in your film journal.
        </Typography>
      </section>

      <section className="HomePage__section">
        <div className="HomePage__section-head">
          <Typography variant="overline" className="HomePage__section-label">
            In theaters
          </Typography>
        </div>
        <Grid container spacing={3} alignItems="stretch" className="HomePage__grid">
          {isLoading ? (
            <Grid item xs={12} className="HomePage__feedback">
              <CircularProgress color="primary" />
              <Typography variant="body2" color="textSecondary">
                Checking the marquee...
              </Typography>
            </Grid>
          ) : error ? (
            <Grid item xs={12} className="HomePage__feedback">
              <Typography variant="h6">We hit a snag.</Typography>
              <Typography variant="body2" color="textSecondary">{error}</Typography>
              {TMDB_KEY && (
                <Button variant="contained" color="primary" onClick={fetchMovies}>
                  Retry
                </Button>
              )}
            </Grid>
          ) : (
            movies.map((m) => (
              <Grid item xs={6} sm={4} md={3} key={m.id}>
                <Card className="MovieCard" elevation={0}>
                  <CardActionArea component={Link} to={`/theaters/${m.id}`} className="MovieCard__action">
                    <div className="MovieCard__poster">
                      <CardMedia
                        component="img"
                        className="MovieCard__media"
                        image={imageURL(m.poster_path)}
                        alt={`${m.title} poster`}
                      />
                      <div className="MovieCard__overlay">
                        <span className="MovieCard__cta">Read reviews</span>
                      </div>
                    </div>
                    <CardContent className="MovieCard__content">
                      <div className="MovieCard__titleRow">
                        <Typography variant="subtitle1" className="MovieCard__title">
                          {m.title}
                        </Typography>
                        {m.vote_average > 0 && (
                          <span className="MovieCard__year">★ {m.vote_average.toFixed(1)}</span>
                        )}
                      </div>
                    </CardContent>
                  </CardActionArea>
                </Card>
              </Grid>
            ))
          )}
        </Grid>
      </section>
    </div>
  );
};

export default Theaters;
