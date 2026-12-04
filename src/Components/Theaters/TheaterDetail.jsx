import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { useParams, Link } from "react-router-dom";
import { makeStyles } from "@material-ui/core/styles";
import Typography from "@material-ui/core/Typography";
import Paper from "@material-ui/core/Paper";
import Button from "@material-ui/core/Button";
import CircularProgress from "@material-ui/core/CircularProgress";
import ArrowBackRoundedIcon from "@material-ui/icons/ArrowBackRounded";
import AddRoundedIcon from "@material-ui/icons/AddRounded";
import Modal from "../Shared/Modal";
import { TMDB_URL, imageURL, tmdbParams } from "../../services/tmdb";

const useStyles = makeStyles((theme) => ({
  container: { width: "min(1000px, 100%)", margin: "0 auto", display: "grid", gap: theme.spacing(3) },
  back: { alignSelf: "flex-start", justifySelf: "start", color: theme.palette.text.secondary },
  layout: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 300px) minmax(0, 1fr)",
    gap: theme.spacing(4),
    [theme.breakpoints.down("xs")]: { gridTemplateColumns: "1fr" },
  },
  poster: {
    width: "100%",
    borderRadius: 12,
    border: "1px solid rgba(120, 140, 160, 0.18)",
    boxShadow: "0 20px 48px rgba(0, 0, 0, 0.5)",
  },
  details: { display: "grid", gap: theme.spacing(2), alignContent: "start" },
  title: { fontWeight: 800, color: "#fff", lineHeight: 1.1 },
  meta: { color: theme.palette.text.secondary },
  label: {
    color: theme.accents.green,
    letterSpacing: "0.18em",
    textTransform: "uppercase",
    fontSize: "0.72rem",
    fontWeight: 700,
  },
  review: {
    padding: theme.spacing(2.5),
    borderRadius: 10,
    background: "rgba(28, 37, 44, 0.7)",
    border: "1px solid rgba(120, 140, 160, 0.16)",
    display: "grid",
    gap: theme.spacing(1),
  },
  reviewBody: { whiteSpace: "pre-wrap", lineHeight: 1.7, wordBreak: "break-word" },
  empty: {
    padding: theme.spacing(5),
    textAlign: "center",
    borderRadius: 12,
    background: "rgba(28, 37, 44, 0.7)",
    border: "1px dashed rgba(120, 140, 160, 0.24)",
    display: "grid",
    gap: theme.spacing(1.5),
    justifyItems: "center",
  },
}));

const excerpt = (text, n = 900) => (text.length > n ? `${text.slice(0, n)}…` : text);

const TheaterDetail = ({ setToggle }) => {
  const classes = useStyles();
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const load = useCallback(async () => {
    try {
      setIsLoading(true);
      setError("");
      const [m, r] = await Promise.all([
        axios.get(`${TMDB_URL}/movie/${id}`, tmdbParams()),
        axios.get(`${TMDB_URL}/movie/${id}/reviews`, tmdbParams()),
      ]);
      setMovie(m.data);
      setReviews(r.data.results);
    } catch (err) {
      console.error(err);
      setError("Couldn't load this film. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const year = movie && movie.release_date ? movie.release_date.slice(0, 4) : "";

  return (
    <div className={classes.container}>
      <Button component={Link} to="/" startIcon={<ArrowBackRoundedIcon />} className={classes.back}>
        Back to theaters
      </Button>
      {isLoading ? (
        <Paper elevation={0} className={classes.empty}>
          <CircularProgress color="primary" />
        </Paper>
      ) : error || !movie ? (
        <Paper elevation={0} className={classes.empty}>
          <Typography variant="body2">{error}</Typography>
          <Button variant="contained" color="primary" onClick={load}>Retry</Button>
        </Paper>
      ) : (
        <div className={classes.layout}>
          <img className={classes.poster} src={imageURL(movie.poster_path)} alt={`${movie.title} poster`} />
          <div className={classes.details}>
            <Typography variant="h3" className={classes.title}>
              {movie.title} {year && <span className={classes.meta}>({year})</span>}
            </Typography>
            <Typography variant="body2" className={classes.meta}>
              {movie.vote_average > 0 && `★ ${movie.vote_average.toFixed(1)} / 10`}
              {movie.runtime ? ` · ${movie.runtime} min` : ""}
              {movie.genres && movie.genres.length ? ` · ${movie.genres.map((g) => g.name).join(", ")}` : ""}
            </Typography>
            <Typography variant="body1">{movie.overview}</Typography>
            <div>
              <Button
                variant="contained"
                color="primary"
                endIcon={<AddRoundedIcon />}
                onClick={() => setIsModalOpen(true)}
              >
                Log this film to my journal
              </Button>
            </div>
            <Typography component="span" className={classes.label}>
              Reviews from the web
            </Typography>
            {reviews.length ? (
              reviews.map((r) => (
                <div key={r.id} className={classes.review}>
                  <Typography variant="subtitle2">
                    {r.author}
                    {r.author_details && r.author_details.rating ? ` · ★ ${r.author_details.rating}/10` : ""}
                  </Typography>
                  <Typography variant="body2" className={classes.reviewBody}>
                    {excerpt(r.content)}
                  </Typography>
                  {r.url && (
                    <a href={r.url} target="_blank" rel="noopener noreferrer">Read full review</a>
                  )}
                </div>
              ))
            ) : (
              <Typography variant="body2" className={classes.meta}>
                No reviews yet — be the first and log your own.
              </Typography>
            )}
          </div>
        </div>
      )}
      {movie && (
        <Modal
          isMovieModalOpen={isModalOpen}
          handleCloseMovieModal={() => setIsModalOpen(false)}
          onReviewCreated={() => setToggle((curr) => !curr)}
          initialValues={{
            title: movie.title,
            year: year,
            imageURL: imageURL(movie.poster_path),
          }}
        />
      )}
    </div>
  );
};

export default TheaterDetail;
