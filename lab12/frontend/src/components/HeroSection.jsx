import React from 'react';
import { useShop } from '../context/ShopContext';

export default function HeroSection() {
  const { catalog, reviews, averageRating } = useShop();

  return (
    <header id="top" className="hero">
      <div className="container">
        <div className="row align-items-center g-4">
          <div className="col-md-7">
            <div className="d-flex flex-wrap gap-2 mb-3">
              <span className="badge text-bg-warning">
                Lab 12 · Backend &amp; Frontend Connectivity
              </span>
              <span className="badge text-bg-light text-dark">
                React 18 + NestJS REST API + Neon PostgreSQL
              </span>
            </div>

            <h1 className="display-4 fw-bold">Your next favorite find.</h1>
            <p className="lead mb-4">
              Explore quality accessories, useful gadgets, and everyday style —
              connected end-to-end between React and NestJS with live REST CRUD,
              JWT auth, CORS correlation headers, and Neon PostgreSQL.
            </p>

            <div className="d-flex flex-wrap align-items-center gap-3">
              <a href="#products" className="btn btn-light btn-lg fw-semibold">
                Shop Now
              </a>
              <div className="small text-white-50">
                <strong className="text-white">{catalog.length}</strong> Products
                &nbsp;&bull;&nbsp;
                <strong className="text-white">{reviews.length}</strong> Reviews
                {reviews.length > 0 && (
                  <>
                    &nbsp;&bull;&nbsp;
                    <strong className="text-warning">★ {averageRating}</strong> Avg
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="col-md-5 text-center hero-icon" aria-hidden="true">
            🛍️
          </div>
        </div>
      </div>
    </header>
  );
}
