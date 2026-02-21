# Telecom Customer Churn Prediction

An end-to-end machine learning project that predicts telecom customer churn and turns model output into action-ready business insights.

This project demonstrates my ability to move from raw data to deployed product: EDA, feature engineering, model selection, evaluation, and interactive delivery through web applications.

## Portfolio Snapshot
- Built a full churn prediction pipeline on the IBM Telco dataset.
- Trained and compared Logistic Regression, Random Forest, and XGBoost.
- Delivered two usable interfaces:
- Flask dashboard + REST API for product-style usage
- Streamlit app for rapid analysis and demos
- Added batch scoring and insight views to support decision-making, not just prediction.

## Business Value
Churn prediction is valuable when it helps teams act early. This project identifies high-risk customers so retention teams can prioritize outreach where intervention is most likely to create ROI.

## Model Performance
Metrics from `reports/model_comparison.csv`:

| Model | Accuracy | Precision | Recall | F1-Score | ROC-AUC |
|---|---:|---:|---:|---:|---:|
| Logistic Regression | 0.738 | 0.504 | 0.775 | 0.611 | 0.846 |
| Random Forest | 0.761 | 0.537 | 0.711 | 0.612 | 0.842 |
| XGBoost | 0.744 | 0.511 | 0.813 | 0.627 | 0.845 |

XGBoost gives the strongest recall/F1 balance in this setup, which is useful when missing churners is expensive.

## Tech Stack
- Python, pandas, NumPy
- scikit-learn, XGBoost
- Flask + Flask-CORS
- Streamlit
- Plotly
- Jupyter notebooks

## Project Structure

```text
churn-prediction/
  app/
    streamlit_app.py
  data/
    WA_Fn-UseC_-Telco-Customer-Churn.csv
    telco_cleaned.csv
    telco_engineered.csv
  models/
    xgb_best_model.pkl
    rf_model.pkl
    lr_model.pkl
    preprocessor_tree.pkl
    preprocessor_lr.pkl
    feature_names.pkl
  notebooks/
    01_eda.ipynb
    02_feature_engineering.ipynb
    03_modeling.ipynb
  reports/
    model_comparison.csv
    viz_*.png
  r_analysis/
    churn_analysis.R
  src/
    preprocessor.py
  webapp/
    server.py
    templates/index.html
    static/
```

## Run Locally

### 1. Environment setup
```bash
python -m venv .venv
# Windows PowerShell
.\.venv\Scripts\Activate.ps1
pip install -U pip
pip install pandas numpy scikit-learn xgboost flask flask-cors streamlit plotly joblib
```

### 2. Run Flask dashboard + API
```bash
python webapp/server.py
```
Open `http://localhost:5000`

API routes:
- `GET /`
- `POST /api/predict`
- `POST /api/batch`
- `GET /api/insights`
- `GET /api/models`

### 3. Run Streamlit app
```bash
streamlit run app/streamlit_app.py
```

## Reproducible Workflow
1. Run `notebooks/01_eda.ipynb`
2. Run `notebooks/02_feature_engineering.ipynb`
3. Run `notebooks/03_modeling.ipynb`

Artifacts are written to `models/` and `reports/`.

## Notes
- No `requirements.txt` is currently included.
- If model artifacts are missing, run `notebooks/03_modeling.ipynb` and restart the app.

