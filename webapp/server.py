"""
Flask Backend — Telecom Churn Prediction API
"""

from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
import pandas as pd
import numpy as np
import joblib
from pathlib import Path
import os
import traceback

# =============================================================================
# APP SETUP
# =============================================================================
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

app = Flask(__name__, 
            template_folder=os.path.join(BASE_DIR, 'templates'),
            static_folder=os.path.join(BASE_DIR, 'static'))
CORS(app)

# Project root (parent of webapp/)
BASE = Path(__file__).parent.parent

try:
    model = joblib.load(BASE / "models" / "xgb_best_model.pkl")
    preprocessor = joblib.load(BASE / "models" / "preprocessor_tree.pkl")
    feature_names = joblib.load(BASE / "models" / "feature_names.pkl")
    print("✓ Model loaded successfully")
    MODEL_LOADED = True
except Exception as e:
    print(f"✗ Model loading failed: {e}")
    MODEL_LOADED = False

# Load dataset for insights
try:
    df_full = pd.read_csv(BASE / "data" / "telco_engineered.csv")
    print(f"✓ Dataset loaded: {len(df_full):,} rows")
    DATA_LOADED = True
except Exception as e:
    print(f"✗ Data loading failed: {e}")
    DATA_LOADED = False

# Load model comparison
try:
    df_comparison = pd.read_csv(BASE / "reports" / "model_comparison.csv")
    print("✓ Model comparison loaded")
except:
    df_comparison = None


# =============================================================================
# FEATURE ENGINEERING (same as training pipeline)
# =============================================================================
NUMERICAL_FEATURES = [
    'tenure', 'MonthlyCharges', 'TotalCharges',
    'revenue_per_month', 'num_services',
    'has_partner_dependents', 'charges_tenure_ratio', 'SeniorCitizen'
]

CATEGORICAL_FEATURES = [
    'gender', 'Partner', 'Dependents', 'PhoneService',
    'MultipleLines', 'InternetService', 'OnlineSecurity',
    'OnlineBackup', 'DeviceProtection', 'TechSupport',
    'StreamingTV', 'StreamingMovies', 'Contract',
    'PaperlessBilling', 'PaymentMethod', 'tenure_band'
]

SERVICE_COLS = [
    'PhoneService', 'MultipleLines', 'OnlineSecurity', 'OnlineBackup',
    'DeviceProtection', 'TechSupport', 'StreamingTV', 'StreamingMovies'
]


def engineer_features(data):
    """Apply feature engineering to a single customer dict."""
    df = pd.DataFrame([data])
    
    tenure = int(df['tenure'].values[0])
    if tenure <= 12:
        df['tenure_band'] = '0-12'
    elif tenure <= 24:
        df['tenure_band'] = '13-24'
    elif tenure <= 48:
        df['tenure_band'] = '25-48'
    else:
        df['tenure_band'] = '49-72'
    
    df['revenue_per_month'] = np.where(
        df['tenure'] > 0,
        df['TotalCharges'] / df['tenure'],
        df['MonthlyCharges']
    )
    
    df['num_services'] = sum(
        (df[col] == 'Yes').astype(int) for col in SERVICE_COLS
    )
    
    df['has_partner_dependents'] = (
        (df['Partner'] == 'Yes') | (df['Dependents'] == 'Yes')
    ).astype(int)
    
    df['charges_tenure_ratio'] = df['MonthlyCharges'] / (df['tenure'] + 1)
    
    return df


# =============================================================================
# ROUTES — PAGES
# =============================================================================
@app.route('/')
def index():
    """Serve the main dashboard page."""
    return render_template('index.html')


# =============================================================================
# ROUTES — API ENDPOINTS
# =============================================================================
@app.route('/api/predict', methods=['POST'])
def predict():
    """Predict churn probability for a single customer."""
    if not MODEL_LOADED:
        return jsonify({'error': 'Model not loaded'}), 500
    
    try:
        data = request.get_json()
        
        # Ensure numeric types
        data['tenure'] = int(data.get('tenure', 0))
        data['MonthlyCharges'] = float(data.get('MonthlyCharges', 0))
        data['TotalCharges'] = float(data.get('TotalCharges', 0))
        data['SeniorCitizen'] = int(data.get('SeniorCitizen', 0))
        
        # Engineer features
        df = engineer_features(data)
        X = df[NUMERICAL_FEATURES + CATEGORICAL_FEATURES]
        X_processed = preprocessor.transform(X)
        
        # Predict
        probability = float(model.predict_proba(X_processed)[0][1])
        prediction = "Yes" if probability >= 0.5 else "No"
        
        # Risk level
        if probability >= 0.6:
            risk = "high"
        elif probability >= 0.3:
            risk = "medium"
        else:
            risk = "low"
        
        # Risk factors
        risk_factors = []
        protective_factors = []
        
        if data.get('Contract') == 'Month-to-month':
            risk_factors.append('Month-to-month contract')
        if data.get('InternetService') == 'Fiber optic':
            risk_factors.append('Fiber optic internet')
        if data.get('PaymentMethod') == 'Electronic check':
            risk_factors.append('Electronic check payment')
        if data['tenure'] <= 12:
            risk_factors.append(f'New customer ({data["tenure"]} months)')
        if data['MonthlyCharges'] > 70:
            risk_factors.append(f'High charges (${data["MonthlyCharges"]:.0f}/mo)')
        if data.get('OnlineSecurity') == 'No':
            risk_factors.append('No online security')
        if data.get('TechSupport') == 'No':
            risk_factors.append('No tech support')
        
        if data.get('Contract') == 'Two year':
            protective_factors.append('Two-year contract')
        if data.get('Contract') == 'One year':
            protective_factors.append('Annual contract')
        if data['tenure'] > 48:
            protective_factors.append(f'Long-term customer ({data["tenure"]} months)')
        elif data['tenure'] > 24:
            protective_factors.append('Established customer')
        if data.get('OnlineSecurity') == 'Yes':
            protective_factors.append('Has online security')
        if data.get('TechSupport') == 'Yes':
            protective_factors.append('Has tech support')
        if data.get('PaymentMethod') in ['Bank transfer (automatic)', 'Credit card (automatic)']:
            protective_factors.append('Automatic payment')
        
        # Recommendations
        if probability >= 0.6:
            recommendations = [
                'Offer a discounted long-term contract immediately',
                'Schedule a personal call from account manager',
                'Provide a loyalty bonus or free service month',
                'Review and resolve any open service tickets'
            ]
        elif probability >= 0.3:
            recommendations = [
                'Send a personalized satisfaction survey',
                'Offer bundled service discounts',
                'Highlight unused service benefits',
                'Schedule a quarterly check-in call'
            ]
        else:
            recommendations = [
                'Consider upsell opportunities',
                'Request a referral or online review',
                'Include in loyalty rewards program',
                'Maintain current service quality'
            ]
        
        # Radar scores (normalized 0-1)
        radar = {
            'tenure_risk': round(max(0, 1 - data['tenure'] / 72), 2),
            'price_risk': round(min(1, data['MonthlyCharges'] / 120), 2),
            'contract_risk': 1.0 if data.get('Contract') == 'Month-to-month' 
                             else 0.3 if data.get('Contract') == 'One year' else 0.05,
            'service_risk': round(max(0, 1 - sum(1 for k in 
                ['OnlineSecurity', 'TechSupport', 'OnlineBackup', 'DeviceProtection']
                if data.get(k) == 'Yes') / 4), 2),
            'payment_risk': 0.9 if data.get('PaymentMethod') == 'Electronic check' else 0.2
        }
        
        return jsonify({
            'probability': round(probability * 100, 1),
            'prediction': prediction,
            'risk': risk,
            'risk_factors': risk_factors,
            'protective_factors': protective_factors,
            'recommendations': recommendations,
            'radar': radar
        })
        
    except Exception as e:
        traceback.print_exc()
        return jsonify({'error': str(e)}), 400


@app.route('/api/batch', methods=['POST'])
def batch_predict():
    """Predict churn for multiple customers from CSV upload."""
    if not MODEL_LOADED:
        return jsonify({'error': 'Model not loaded'}), 500
    
    try:
        file = request.files['file']
        df_upload = pd.read_csv(file)
        
        results = []
        for idx, row in df_upload.iterrows():
            row_dict = row.to_dict()
            row_dict['tenure'] = int(row_dict.get('tenure', 0))
            row_dict['MonthlyCharges'] = float(row_dict.get('MonthlyCharges', 0))
            row_dict['TotalCharges'] = float(row_dict.get('TotalCharges', 0))
            row_dict['SeniorCitizen'] = int(row_dict.get('SeniorCitizen', 0))
            
            try:
                df_eng = engineer_features(row_dict)
                X = df_eng[NUMERICAL_FEATURES + CATEGORICAL_FEATURES]
                X_proc = preprocessor.transform(X)
                prob = float(model.predict_proba(X_proc)[0][1])
                
                results.append({
                    'id': row_dict.get('customerID', f'Customer_{idx+1}'),
                    'probability': round(prob * 100, 1),
                    'risk': 'high' if prob >= 0.6 else 'medium' if prob >= 0.3 else 'low',
                    'contract': row_dict.get('Contract', 'N/A'),
                    'monthly': row_dict.get('MonthlyCharges', 0),
                    'tenure': row_dict.get('tenure', 0)
                })
            except:
                results.append({
                    'id': row_dict.get('customerID', f'Customer_{idx+1}'),
                    'probability': None,
                    'risk': 'error',
                    'contract': 'N/A',
                    'monthly': 0,
                    'tenure': 0
                })
        
        valid = [r for r in results if r['probability'] is not None]
        
        summary = {
            'total': len(results),
            'high_risk': len([r for r in valid if r['risk'] == 'high']),
            'medium_risk': len([r for r in valid if r['risk'] == 'medium']),
            'low_risk': len([r for r in valid if r['risk'] == 'low']),
            'avg_probability': round(np.mean([r['probability'] for r in valid]), 1) if valid else 0
        }
        
        return jsonify({
            'results': results,
            'summary': summary
        })
        
    except Exception as e:
        traceback.print_exc()
        return jsonify({'error': str(e)}), 400


@app.route('/api/insights', methods=['GET'])
def insights():
    """Return dataset insights for the dashboard."""
    if not DATA_LOADED:
        return jsonify({'error': 'Data not loaded'}), 500
    
    try:
        churn_map = {'Yes': 1, 'No': 0}
        df = df_full.copy()
        df['Churn_binary'] = df['Churn'].map(churn_map)
        
        # Overall stats
        stats = {
            'total_customers': int(len(df)),
            'churn_rate': round(df['Churn_binary'].mean() * 100, 1),
            'avg_monthly': round(df['MonthlyCharges'].mean(), 2),
            'avg_tenure': round(df['tenure'].mean(), 1),
            'total_revenue': round(df['MonthlyCharges'].sum(), 0)
        }
        
        # Churn by contract
        contract_churn = df.groupby('Contract')['Churn_binary'].mean().round(4) * 100
        stats['contract_churn'] = contract_churn.to_dict()
        
        # Churn by internet
        internet_churn = df.groupby('InternetService')['Churn_binary'].mean().round(4) * 100
        stats['internet_churn'] = internet_churn.to_dict()
        
        # Churn by payment
        payment_churn = df.groupby('PaymentMethod')['Churn_binary'].mean().round(4) * 100
        stats['payment_churn'] = payment_churn.to_dict()
        
        # Monthly charges distribution
        churned = df[df['Churn'] == 'Yes']['MonthlyCharges']
        retained = df[df['Churn'] == 'No']['MonthlyCharges']
        stats['charges_churned'] = {
            'mean': round(churned.mean(), 2),
            'values': churned.tolist()
        }
        stats['charges_retained'] = {
            'mean': round(retained.mean(), 2),
            'values': retained.tolist()
        }
        
        # Tenure distribution
        stats['tenure_churned'] = df[df['Churn'] == 'Yes']['tenure'].tolist()
        stats['tenure_retained'] = df[df['Churn'] == 'No']['tenure'].tolist()
        
        return jsonify(stats)
        
    except Exception as e:
        traceback.print_exc()
        return jsonify({'error': str(e)}), 400


@app.route('/api/models', methods=['GET'])
def model_performance():
    """Return model comparison metrics."""
    if df_comparison is not None:
        return jsonify(df_comparison.to_dict('records'))
    return jsonify([])


# =============================================================================
# RUN
# =============================================================================
if __name__ == '__main__':
    print("\n" + "=" * 50)
    print("  Churn Predictor Pro — Flask Server")
    print("  http://localhost:5000")
    print("=" * 50 + "\n")
    app.run(debug=True, port=5000)