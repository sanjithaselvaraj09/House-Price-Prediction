
import { useState } from "react";
import "./App.css";

// Exchange rate: 1 USD = 92.93 INR
// Update this value when the exchange rate changes.
const USD_TO_INR = 92.93;

// Convert USD prediction into Indian Rupees
const formatINR = (usdAmount) => {
  const inrAmount = Number(usdAmount) * USD_TO_INR;

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(inrAmount);
};

function App() {
  const [form, setForm] = useState({
    longitude: -122.23,
    latitude: 37.88,
    housing_median_age: 29,
    total_rooms: 2000,
    total_bedrooms: 400,
    population: 1000,
    households: 350,
    median_income: 4
  });

  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setPrediction(null);
    setError("");

    try {
      const response = await fetch("http://127.0.0.1:8000/predict", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(
          Object.fromEntries(
            Object.entries(form).map(([key, value]) => [
              key,
              Number(value)
            ])
          )
        )
      });

      if (!response.ok) {
        throw new Error("Unable to predict house price.");
      }

      const result = await response.json();
      setPrediction(result.predicted_price);

    } catch (err) {
      setError(
        "Backend connection failed. Please start the Python server."
      );
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    ["longitude", "Longitude"],
    ["latitude", "Latitude"],
    ["housing_median_age", "Housing Median Age"],
    ["total_rooms", "Total Rooms"],
    ["total_bedrooms", "Total Bedrooms"],
    ["population", "Population"],
    ["households", "Households"],
    ["median_income", "Median Income (× $10,000)"]
  ];

  return (
    <div className="app">
      <nav className="navbar">
        <div className="logo">
          ⌂ House<span>Predict</span>
        </div>
        <div className="nav-tag">MACHINE LEARNING</div>
      </nav>

      <main className="container">
        <section className="hero">
          <div className="hero-label">
            SMART PROPERTY ESTIMATION
          </div>

          <h1>
            Find Your House's <span>Estimated Value</span>
          </h1>

          <p>
            Enter your property details and let our Machine Learning
            model estimate its value.
          </p>
        </section>

        <div className="content-grid">
          <section className="form-card">
            <div className="card-heading">
              <div>
                <h2>Property Details</h2>
                <p>Enter the required property information</p>
              </div>

              <div className="house-icon">⌂</div>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="fields-grid">
                {fields.map(([name, label]) => (
                  <div className="field" key={name}>
                    <label htmlFor={name}>{label}</label>

                    <input
                      id={name}
                      type="number"
                      name={name}
                      value={form[name]}
                      onChange={handleChange}
                      step="any"
                      required
                    />
                  </div>
                ))}
              </div>

              <button type="submit" disabled={loading}>
                {loading
                  ? "Calculating..."
                  : "Predict House Price →"}
              </button>
            </form>

            {error && <div className="error">{error}</div>}
          </section>

          <aside className="result-card">
            <div className="result-icon">⌂</div>

            <p className="result-label">
              PREDICTION RESULT
            </p>

            <h2>Estimated Property Value</h2>

            {prediction !== null ? (
              <div className="price">
                {formatINR(prediction)}
              </div>
            ) : (
              <div className="placeholder-price">--</div>
            )}

            <p className="result-description">
              {prediction !== null
                ? "Your estimated house price is ready."
                : "Your predicted price will appear here after calculation."}
            </p>

            <div className="result-divider"></div>

            <div className="model-info">
              <span>Algorithm</span>
              <strong>Linear Regression</strong>
            </div>

            <div className="model-info">
              <span>Model Status</span>
              <strong className="status">● Ready</strong>
            </div>

            <div className="model-info">
              <span>Currency</span>
              <strong>INR (₹)</strong>
            </div>

            {prediction !== null && (
              <div className="model-info">
                <span>Exchange Rate</span>
                <strong>1 USD = ₹{USD_TO_INR}</strong>
              </div>
            )}
          </aside>
        </div>

        <footer>
          HousePredict | Developed using React, FastAPI and Scikit-learn
        </footer>
      </main>
    </div>
  );
}

export default App;
