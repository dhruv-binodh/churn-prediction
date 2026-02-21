"""
Telecom Customer Churn Predictor — Enhanced Dashboard
Beautiful UI with custom dataset support

Run: C:\Python314\python.exe -m streamlit run app/streamlit_app.py
"""

import streamlit as st
import pandas as pd
import numpy as np
import joblib
import plotly.graph_objects as go
import plotly.express as px
from pathlib import Path
import json
import time

# =============================================================================
# PAGE CONFIG
# =============================================================================
st.set_page_config(
    page_title="Churn Predictor Pro",
    page_icon="📱",
    layout="wide",
    initial_sidebar_state="expanded"
)

# =============================================================================
# CUSTOM CSS — THIS IS WHAT MAKES IT LOOK PROFESSIONAL
# =============================================================================
st.markdown("""
<style>
    /* ---- Global Styles ---- */
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap');
    
    .stApp {
        font-family: 'Inter', sans-serif;
    }
    
    /* Hide default Streamlit elements */
    #MainMenu {visibility: hidden;}
    footer {visibility: hidden;}
    header {visibility: hidden;}
    
    /* ---- Hero Section ---- */
    .hero-container {
        background: linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%);
        padding: 2.5rem 2rem;
        border-radius: 20px;
        text-align: center;
        margin-bottom: 2rem;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
        position: relative;
        overflow: hidden;
    }
    
    .hero-container::before {
        content: '';
        position: absolute;
        top: -50%;
        left: -50%;
        width: 200%;
        height: 200%;
        background: radial-gradient(circle, rgba(255,255,255,0.05) 0%, transparent 70%);
        animation: pulse 4s ease-in-out infinite;
    }
    
    @keyframes pulse {
        0%, 100% { transform: scale(1); opacity: 0.5; }
        50% { transform: scale(1.05); opacity: 1; }
    }
    
    .hero-title {
        font-size: 2.8rem;
        font-weight: 800;
        color: #ffffff;
        margin-bottom: 0.5rem;
        position: relative;
        letter-spacing: -0.5px;
    }
    
    .hero-subtitle {
        font-size: 1.15rem;
        color: rgba(255,255,255,0.7);
        position: relative;
        font-weight: 300;
    }
    
    .hero-badge {
        display: inline-block;
        background: linear-gradient(135deg, #667eea, #764ba2);
        color: white;
        padding: 0.3rem 1rem;
        border-radius: 50px;
        font-size: 0.8rem;
        font-weight: 600;
        margin-top: 1rem;
        position: relative;
        letter-spacing: 1px;
    }
    
    /* ---- Metric Cards ---- */
    .metric-card {
        background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
        border: 1px solid rgba(255,255,255,0.1);
        padding: 1.5rem;
        border-radius: 16px;
        text-align: center;
        transition: all 0.3s ease;
        box-shadow: 0 4px 15px rgba(0,0,0,0.2);
    }
    
    .metric-card:hover {
        transform: translateY(-5px);
        box-shadow: 0 8px 25px rgba(0,0,0,0.3);
        border-color: rgba(102, 126, 234, 0.5);
    }
    
    .metric-value {
        font-size: 2rem;
        font-weight: 800;
        background: linear-gradient(135deg, #667eea, #764ba2);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        margin-bottom: 0.3rem;
    }
    
    .metric-label {
        font-size: 0.85rem;
        color: rgba(255,255,255,0.6);
        text-transform: uppercase;
        letter-spacing: 1.5px;
        font-weight: 500;
    }
    
    /* ---- Risk Badges ---- */
    .risk-badge-high {
        background: linear-gradient(135deg, #e74c3c, #c0392b);
        color: white;
        padding: 0.8rem 1.5rem;
        border-radius: 12px;
        font-size: 1.3rem;
        font-weight: 700;
        text-align: center;
        box-shadow: 0 4px 15px rgba(231, 76, 60, 0.4);
        animation: glow-red 2s ease-in-out infinite;
    }
    
    @keyframes glow-red {
        0%, 100% { box-shadow: 0 4px 15px rgba(231, 76, 60, 0.4); }
        50% { box-shadow: 0 4px 25px rgba(231, 76, 60, 0.7); }
    }
    
    .risk-badge-medium {
        background: linear-gradient(135deg, #f39c12, #e67e22);
        color: white;
        padding: 0.8rem 1.5rem;
        border-radius: 12px;
        font-size: 1.3rem;
        font-weight: 700;
        text-align: center;
        box-shadow: 0 4px 15px rgba(243, 156, 18, 0.4);
    }
    
    .risk-badge-low {
        background: linear-gradient(135deg, #2ecc71, #27ae60);
        color: white;
        padding: 0.8rem 1.5rem;
        border-radius: 12px;
        font-size: 1.3rem;
        font-weight: 700;
        text-align: center;
        box-shadow: 0 4px 15px rgba(46, 204, 113, 0.4);
    }
    
    /* ---- Section Headers ---- */
    .section-header {
        font-size: 1.5rem;
        font-weight: 700;
        color: #1a1a2e;
        margin: 1.5rem 0 1rem 0;
        padding-bottom: 0.5rem;
        border-bottom: 3px solid;
        border-image: linear-gradient(135deg, #667eea, #764ba2) 1;
    }
    
    /* ---- Input Cards ---- */
    .input-section {
        background: #f8f9fe;
        padding: 1.5rem;
        border-radius: 16px;
        border: 1px solid #e8e8f0;
        margin-bottom: 1rem;
    }
    
    .input-section-title {
        font-size: 1.05rem;
        font-weight: 700;
        color: #302b63;
        margin-bottom: 0.8rem;
        display: flex;
        align-items: center;
        gap: 0.5rem;
    }
    
    /* ---- Recommendation Cards ---- */
    .rec-card {
        background: linear-gradient(135deg, #f8f9fe, #eef0fb);
        border-left: 4px solid #667eea;
        padding: 1rem 1.2rem;
        border-radius: 0 12px 12px 0;
        margin-bottom: 0.8rem;
        font-size: 0.95rem;
        transition: all 0.2s ease;
    }
    
    .rec-card:hover {
        transform: translateX(5px);
        background: linear-gradient(135deg, #eef0fb, #e8e8f0);
    }
    
    /* ---- Factor Tags ---- */
    .factor-negative {
        background: rgba(231, 76, 60, 0.1);
        border: 1px solid rgba(231, 76, 60, 0.3);
        color: #c0392b;
        padding: 0.4rem 0.8rem;
        border-radius: 8px;
        display: inline-block;
        margin: 0.2rem;
        font-size: 0.85rem;
        font-weight: 500;
    }
    
    .factor-positive {
        background: rgba(46, 204, 113, 0.1);
        border: 1px solid rgba(46, 204, 113, 0.3);
        color: #27ae60;
        padding: 0.4rem 0.8rem;
        border-radius: 8px;
        display: inline-block;
        margin: 0.2rem;
        font-size: 0.85rem;
        font-weight: 500;
    }
    
    /* ---- Insight Cards ---- */
    .insight-card {
        background: white;
        border-radius: 16px;
        padding: 1.5rem;
        box-shadow: 0 2px 12px rgba(0,0,0,0.08);
        border: 1px solid #f0f0f5;
        margin-bottom: 1rem;
        transition: all 0.3s ease;
    }
    
    .insight-card:hover {
        box-shadow: 0 4px 20px rgba(0,0,0,0.12);
        transform: translateY(-2px);
    }
    
    /* ---- Footer ---- */
    .custom-footer {
        background: linear-gradient(135deg, #0f0c29, #302b63);
        color: rgba(255,255,255,0.5);
        text-align: center;
        padding: 1.5rem;
        border-radius: 16px;
        margin-top: 3rem;
        font-size: 0.85rem;
    }
    
    .custom-footer a {
        color: #667eea;
        text-decoration: none;
    }
    
    /* ---- Tab Styling ---- */
    .stTabs [data-baseweb="tab-list"] {
        gap: 8px;
        background: #f8f9fe;
        padding: 0.5rem;
        border-radius: 12px;
    }
    
    .stTabs [data-baseweb="tab"] {
        border-radius: 8px;
        padding: 0.5rem 1.5rem;
        font-weight: 600;
    }
    
    .stTabs [aria-selected="true"] {
        background: linear-gradient(135deg, #667eea, #764ba2);
        color: white;
    }
    
    /* ---- Upload Area ---- */
    .upload-zone {
        background: linear-gradient(135deg, #f0f4ff, #e8ecff);
        border: 2px dashed #667eea;
        border-radius: 16px;
        padding: 2rem;
        text-align: center;
        margin: 1rem 0;
    }
    
    /* ---- Sidebar ---- */
    [data-testid="stSidebar"] {
        background: linear-gradient(180deg, #0f0c29 0%, #302b63 100%);
    }
    
    [data-testid="stSidebar"] .stMarkdown p,
    [data-testid="stSidebar"] .stMarkdown li,
    [data-testid="stSidebar"] .stMarkdown h1,
    [data-testid="stSidebar"] .stMarkdown h2,
    [data-testid="stSidebar"] .stMarkdown h3 {
        color: white;
    }
</style>
""", unsafe_allow_html=True)


# =============================================================================
# HELPER FUNCTIONS
# =============================================================================
@st.cache_resource
def load_model_artifacts():
    """Load trained model and preprocessor."""
    base = Path(__file__).parent.parent / "models"
    model = joblib.load(base / "xgb_best_model.pkl")
    preprocessor = joblib.load(base / "preprocessor_tree.pkl")
    feature_names = joblib.load(base / "feature_names.pkl")
    return model, preprocessor, feature_names


@st.cache_data
def load_data():
    """Load engineered dataset."""
    base = Path(__file__).parent.parent / "data"
    return pd.read_csv(base / "telco_engineered.csv")


@st.cache_data
def load_comparison():
    """Load model comparison CSV."""
    base = Path(__file__).parent.parent / "reports"
    try:
        return pd.read_csv(base / "model_comparison.csv")
    except FileNotFoundError:
        return None


def engineer_features(input_data):
    """Apply feature engineering to input data."""
    df = pd.DataFrame([input_data])
    
    tenure = df['tenure'].values[0]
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
    
    service_cols = [
        'PhoneService', 'MultipleLines', 'OnlineSecurity', 'OnlineBackup',
        'DeviceProtection', 'TechSupport', 'StreamingTV', 'StreamingMovies'
    ]
    df['num_services'] = sum(
        (df[col] == 'Yes').astype(int) for col in service_cols
    )
    
    df['has_partner_dependents'] = (
        (df['Partner'] == 'Yes') | (df['Dependents'] == 'Yes')
    ).astype(int)
    
    df['charges_tenure_ratio'] = df['MonthlyCharges'] / (df['tenure'] + 1)
    
    return df


def create_gauge(probability):
    """Create animated gauge chart."""
    if probability < 0.3:
        color = '#2ecc71'
        bar_color = '#27ae60'
    elif probability < 0.6:
        color = '#f39c12'
        bar_color = '#e67e22'
    else:
        color = '#e74c3c'
        bar_color = '#c0392b'
    
    fig = go.Figure(go.Indicator(
        mode="gauge+number",
        value=probability * 100,
        number={
            'suffix': '%', 
            'font': {'size': 52, 'color': color, 'family': 'Inter'}
        },
        gauge={
            'axis': {
                'range': [0, 100], 
                'tickwidth': 2,
                'tickcolor': '#e0e0e0',
                'dtick': 20
            },
            'bar': {'color': bar_color, 'thickness': 0.3},
            'bgcolor': 'rgba(0,0,0,0.05)',
            'borderwidth': 0,
            'steps': [
                {'range': [0, 30], 'color': 'rgba(46,204,113,0.15)'},
                {'range': [30, 60], 'color': 'rgba(243,156,18,0.15)'},
                {'range': [60, 100], 'color': 'rgba(231,76,60,0.15)'}
            ],
            'threshold': {
                'line': {'color': color, 'width': 6},
                'thickness': 0.8,
                'value': probability * 100
            }
        }
    ))
    
    fig.update_layout(
        height=280,
        margin=dict(l=30, r=30, t=30, b=10),
        paper_bgcolor='rgba(0,0,0,0)',
        plot_bgcolor='rgba(0,0,0,0)',
        font={'family': 'Inter'}
    )
    return fig


def create_radar_chart(input_data):
    """Create a radar chart showing customer risk profile."""
    # Normalize values to 0-1 scale for radar
    scores = {
        'Tenure Risk': max(0, 1 - input_data.get('tenure', 0) / 72),
        'Price Risk': min(1, input_data.get('MonthlyCharges', 0) / 120),
        'Contract Risk': 1.0 if input_data.get('Contract') == 'Month-to-month' 
                         else 0.3 if input_data.get('Contract') == 'One year' else 0.05,
        'Service Risk': max(0, 1 - sum(1 for k in ['OnlineSecurity', 'TechSupport', 
                          'OnlineBackup', 'DeviceProtection'] 
                          if input_data.get(k) == 'Yes') / 4),
        'Payment Risk': 0.9 if input_data.get('PaymentMethod') == 'Electronic check' else 0.2,
    }
    
    categories = list(scores.keys())
    values = list(scores.values())
    values.append(values[0])
    categories.append(categories[0])
    
    fig = go.Figure()
    
    fig.add_trace(go.Scatterpolar(
        r=values,
        theta=categories,
        fill='toself',
        fillcolor='rgba(231, 76, 60, 0.15)',
        line=dict(color='#e74c3c', width=2),
        name='Risk Profile'
    ))
    
    fig.update_layout(
        polar=dict(
            radialaxis=dict(visible=True, range=[0, 1], showticklabels=False),
            bgcolor='rgba(0,0,0,0)'
        ),
        showlegend=False,
        height=300,
        margin=dict(l=60, r=60, t=30, b=30),
        paper_bgcolor='rgba(0,0,0,0)'
    )
    return fig


# =============================================================================
# SIDEBAR
# =============================================================================
with st.sidebar:
    st.markdown("## 📱 Churn Predictor Pro")
    st.markdown("---")
    
    st.markdown("### 🧭 Navigation")
    st.markdown("""
    - **Predict** — Single customer prediction
    - **Batch** — Upload your own dataset  
    - **Insights** — Data exploration
    - **Models** — Performance comparison
    """)
    
    st.markdown("---")
    st.markdown("### 📊 Quick Stats")
    
    try:
        df_sidebar = load_data()
        churn_rate = df_sidebar['Churn'].map({'Yes': 1, 'No': 0}).mean()
        st.metric("Dataset Size", f"{len(df_sidebar):,}")
        st.metric("Churn Rate", f"{churn_rate*100:.1f}%")
        st.metric("Avg Tenure", f"{df_sidebar['tenure'].mean():.0f} mo")
    except:
        st.info("Run notebooks first")
    
    st.markdown("---")
    st.markdown("""
    <div style='text-align:center; color: rgba(255,255,255,0.4); font-size: 0.75rem;'>
        Built with Streamlit + XGBoost<br>
        BSc Data Science Portfolio Project
    </div>
    """, unsafe_allow_html=True)


# =============================================================================
# HERO HEADER
# =============================================================================
st.markdown("""
<div class="hero-container">
    <div class="hero-title">📱 Churn Predictor Pro</div>
    <div class="hero-subtitle">
        AI-powered customer churn prediction for telecommunications
    </div>
    <div class="hero-badge">POWERED BY XGBOOST • 85% ROC-AUC</div>
</div>
""", unsafe_allow_html=True)


# =============================================================================
# LOAD MODEL
# =============================================================================
try:
    model, preprocessor, feature_names = load_model_artifacts()
    model_loaded = True
except Exception as e:
    model_loaded = False
    st.error(f"⚠️ Model not loaded: {e}")
    st.info("Run notebooks 01 → 02 → 03 first, then restart the app.")


# =============================================================================
# TABS
# =============================================================================
tab1, tab2, tab3, tab4 = st.tabs([
    "🔮 Predict",
    "📁 Batch Upload",
    "📊 Insights",
    "🏆 Models"
])


# =============================================================================
# TAB 1: SINGLE PREDICTION
# =============================================================================
with tab1:
    st.markdown('<div class="section-header">Customer Profile</div>', 
                unsafe_allow_html=True)
    st.markdown("Enter customer details below to get a real-time churn prediction.")
    
    # --- Demographics ---
    col1, col2, col3 = st.columns(3)
    
    with col1:
        st.markdown("""
        <div class="input-section">
            <div class="input-section-title">👤 Demographics</div>
        </div>
        """, unsafe_allow_html=True)
        gender = st.selectbox("Gender", ["Male", "Female"], key="p_gender")
        senior = st.selectbox("Senior Citizen", ["No", "Yes"], key="p_senior")
        partner = st.selectbox("Partner", ["No", "Yes"], key="p_partner")
        dependents = st.selectbox("Dependents", ["No", "Yes"], key="p_dep")
    
    with col2:
        st.markdown("""
        <div class="input-section">
            <div class="input-section-title">📋 Account Details</div>
        </div>
        """, unsafe_allow_html=True)
        tenure = st.slider("Tenure (months)", 0, 72, 12, key="p_tenure")
        contract = st.selectbox("Contract", [
            "Month-to-month", "One year", "Two year"
        ], key="p_contract")
        paperless = st.selectbox("Paperless Billing", ["No", "Yes"], key="p_paper")
        payment = st.selectbox("Payment Method", [
            "Electronic check", "Mailed check",
            "Bank transfer (automatic)", "Credit card (automatic)"
        ], key="p_pay")
    
    with col3:
        st.markdown("""
        <div class="input-section">
            <div class="input-section-title">💰 Charges</div>
        </div>
        """, unsafe_allow_html=True)
        monthly = st.slider("Monthly Charges ($)", 18.0, 120.0, 70.0, 0.5, key="p_monthly")
        total = st.number_input(
            "Total Charges ($)", 0.0, 9000.0,
            float(monthly * tenure), 10.0, key="p_total"
        )
    
    # --- Services ---
    st.markdown("""
    <div class="input-section">
        <div class="input-section-title">🌐 Services</div>
    </div>
    """, unsafe_allow_html=True)
    
    s1, s2, s3, s4 = st.columns(4)
    with s1:
        phone = st.selectbox("Phone Service", ["No", "Yes"], key="p_phone")
        multiple = st.selectbox("Multiple Lines", 
                                ["No", "Yes", "No phone service"], key="p_multi")
    with s2:
        internet = st.selectbox("Internet Service", 
                                ["DSL", "Fiber optic", "No"], key="p_internet")
        security = st.selectbox("Online Security", 
                                ["No", "Yes", "No internet service"], key="p_sec")
    with s3:
        backup = st.selectbox("Online Backup", 
                              ["No", "Yes", "No internet service"], key="p_backup")
        protection = st.selectbox("Device Protection", 
                                  ["No", "Yes", "No internet service"], key="p_prot")
    with s4:
        tech = st.selectbox("Tech Support", 
                            ["No", "Yes", "No internet service"], key="p_tech")
        tv = st.selectbox("Streaming TV", 
                          ["No", "Yes", "No internet service"], key="p_tv")
    
    movies = st.selectbox("Streaming Movies", 
                          ["No", "Yes", "No internet service"], key="p_movies")
    
    # --- Build Input ---
    input_data = {
        'gender': gender, 'SeniorCitizen': 1 if senior == "Yes" else 0,
        'Partner': partner, 'Dependents': dependents, 'tenure': tenure,
        'PhoneService': phone, 'MultipleLines': multiple,
        'InternetService': internet, 'OnlineSecurity': security,
        'OnlineBackup': backup, 'DeviceProtection': protection,
        'TechSupport': tech, 'StreamingTV': tv, 'StreamingMovies': movies,
        'Contract': contract, 'PaperlessBilling': paperless,
        'PaymentMethod': payment, 'MonthlyCharges': monthly,
        'TotalCharges': total
    }
    
    # --- Predict Button ---
    st.markdown("")
    _, btn_col, _ = st.columns([1, 2, 1])
    with btn_col:
        predict_btn = st.button("🔮 Predict Churn Probability", 
                                use_container_width=True, type="primary")
    
    if predict_btn and model_loaded:
        # Progress animation
        progress = st.progress(0)
        for i in range(100):
            time.sleep(0.005)
            progress.progress(i + 1)
        progress.empty()
        
        # Process and predict
        df_input = engineer_features(input_data)
        
        num_features = [
            'tenure', 'MonthlyCharges', 'TotalCharges',
            'revenue_per_month', 'num_services',
            'has_partner_dependents', 'charges_tenure_ratio', 'SeniorCitizen'
        ]
        cat_features = [
            'gender', 'Partner', 'Dependents', 'PhoneService',
            'MultipleLines', 'InternetService', 'OnlineSecurity',
            'OnlineBackup', 'DeviceProtection', 'TechSupport',
            'StreamingTV', 'StreamingMovies', 'Contract',
            'PaperlessBilling', 'PaymentMethod', 'tenure_band'
        ]
        
        try:
            X_input = df_input[num_features + cat_features]
            X_processed = preprocessor.transform(X_input)
            probability = model.predict_proba(X_processed)[0][1]
            
            # --- Results ---
            st.markdown("---")
            st.markdown('<div class="section-header">Prediction Results</div>',
                        unsafe_allow_html=True)
            
            res1, res2 = st.columns([1, 1])
            
            with res1:
                # Gauge
                gauge = create_gauge(probability)
                st.plotly_chart(gauge, use_container_width=True)
                
                # Risk badge
                if probability >= 0.6:
                    st.markdown(
                        '<div class="risk-badge-high">⚠️ HIGH RISK — Immediate Action Required</div>',
                        unsafe_allow_html=True
                    )
                elif probability >= 0.3:
                    st.markdown(
                        '<div class="risk-badge-medium">⚡ MEDIUM RISK — Proactive Engagement Needed</div>',
                        unsafe_allow_html=True
                    )
                else:
                    st.markdown(
                        '<div class="risk-badge-low">✅ LOW RISK — Customer Likely to Stay</div>',
                        unsafe_allow_html=True
                    )
            
            with res2:
                # Radar chart
                st.markdown("**Risk Profile Breakdown**")
                radar = create_radar_chart(input_data)
                st.plotly_chart(radar, use_container_width=True)
            
            # --- Recommendations ---
            st.markdown("")
            st.markdown('<div class="section-header">💡 Recommended Actions</div>',
                        unsafe_allow_html=True)
            
            if probability >= 0.6:
                recs = [
                    "🎯 Offer a discounted 1-year contract upgrade immediately",
                    "📞 Schedule a personal call from account manager within 48 hours",
                    "🎁 Provide a loyalty bonus (free month or service upgrade)",
                    "🔍 Review and proactively resolve any open service tickets"
                ]
            elif probability >= 0.3:
                recs = [
                    "📧 Send a personalized satisfaction survey",
                    "💰 Offer a bundled service discount",
                    "📋 Highlight unused service benefits via email campaign",
                    "📱 Schedule a quarterly check-in call"
                ]
            else:
                recs = [
                    "📈 Consider upsell opportunities for premium services",
                    "⭐ Request a referral or online review",
                    "🎯 Include in loyalty rewards program",
                    "✅ Continue standard engagement — customer is satisfied"
                ]
            
            for rec in recs:
                st.markdown(f'<div class="rec-card">{rec}</div>', 
                           unsafe_allow_html=True)
            
            # --- Risk Factors ---
            st.markdown("")
            st.markdown('<div class="section-header">🔍 Key Factors</div>',
                        unsafe_allow_html=True)
            
            neg_factors = []
            pos_factors = []
            
            if contract == "Month-to-month":
                neg_factors.append("Month-to-month contract")
            if internet == "Fiber optic":
                neg_factors.append("Fiber optic (high churn segment)")
            if payment == "Electronic check":
                neg_factors.append("Electronic check payment")
            if tenure <= 12:
                neg_factors.append(f"New customer ({tenure} months)")
            if monthly > 70:
                neg_factors.append(f"High charges (${monthly:.0f}/mo)")
            if security == "No":
                neg_factors.append("No online security")
            if tech == "No":
                neg_factors.append("No tech support")
            
            if contract == "Two year":
                pos_factors.append("Two-year contract")
            if contract == "One year":
                pos_factors.append("Annual contract")
            if tenure > 48:
                pos_factors.append(f"Long-term customer ({tenure} months)")
            if tenure > 24:
                pos_factors.append("Established customer")
            if security == "Yes":
                pos_factors.append("Has online security")
            if tech == "Yes":
                pos_factors.append("Has tech support")
            if payment in ["Bank transfer (automatic)", "Credit card (automatic)"]:
                pos_factors.append("Automatic payment")
            
            f1, f2 = st.columns(2)
            with f1:
                st.markdown("**Risk Factors:**")
                if neg_factors:
                    html = " ".join([f'<span class="factor-negative">❌ {f}</span>' 
                                    for f in neg_factors])
                    st.markdown(html, unsafe_allow_html=True)
                else:
                    st.markdown("None identified ✅")
            
            with f2:
                st.markdown("**Protective Factors:**")
                if pos_factors:
                    html = " ".join([f'<span class="factor-positive">✅ {f}</span>' 
                                    for f in pos_factors])
                    st.markdown(html, unsafe_allow_html=True)
                else:
                    st.markdown("None identified ⚠️")
                    
        except Exception as e:
            st.error(f"Prediction error: {e}")


# =============================================================================
# TAB 2: BATCH UPLOAD (CUSTOM DATASET SUPPORT)
# =============================================================================
with tab2:
    st.markdown('<div class="section-header">📁 Batch Prediction — Upload Your Dataset</div>',
                unsafe_allow_html=True)
    
    st.markdown("""
    Upload a CSV file with customer data to get churn predictions for **all customers at once**.
    Your dataset should have the same columns as the IBM Telco dataset.
    """)
    
    # Show required columns
    with st.expander("📋 Required Columns (click to expand)"):
        req_cols = pd.DataFrame({
            'Column': ['customerID', 'gender', 'SeniorCitizen', 'Partner', 
                       'Dependents', 'tenure', 'PhoneService', 'MultipleLines',
                       'InternetService', 'OnlineSecurity', 'OnlineBackup',
                       'DeviceProtection', 'TechSupport', 'StreamingTV',
                       'StreamingMovies', 'Contract', 'PaperlessBilling',
                       'PaymentMethod', 'MonthlyCharges', 'TotalCharges'],
            'Type': ['text', 'Male/Female', '0/1', 'Yes/No',
                     'Yes/No', 'integer (0-72)', 'Yes/No', 'Yes/No/No phone service',
                     'DSL/Fiber optic/No', 'Yes/No/No internet service', 
                     'Yes/No/No internet service', 'Yes/No/No internet service',
                     'Yes/No/No internet service', 'Yes/No/No internet service',
                     'Yes/No/No internet service', 'Month-to-month/One year/Two year',
                     'Yes/No', 'Electronic check/Mailed check/Bank transfer/Credit card',
                     'float', 'float'],
            'Required': ['Optional'] + ['Yes'] * 19
        })
        st.dataframe(req_cols, use_container_width=True, hide_index=True)
        
        # Download template
        template = pd.DataFrame({
            'customerID': ['CUST001', 'CUST002'],
            'gender': ['Male', 'Female'],
            'SeniorCitizen': [0, 1],
            'Partner': ['Yes', 'No'],
            'Dependents': ['No', 'No'],
            'tenure': [12, 48],
            'PhoneService': ['Yes', 'Yes'],
            'MultipleLines': ['No', 'Yes'],
            'InternetService': ['Fiber optic', 'DSL'],
            'OnlineSecurity': ['No', 'Yes'],
            'OnlineBackup': ['No', 'Yes'],
            'DeviceProtection': ['No', 'Yes'],
            'TechSupport': ['No', 'Yes'],
            'StreamingTV': ['Yes', 'No'],
            'StreamingMovies': ['Yes', 'No'],
            'Contract': ['Month-to-month', 'Two year'],
            'PaperlessBilling': ['Yes', 'No'],
            'PaymentMethod': ['Electronic check', 'Credit card (automatic)'],
            'MonthlyCharges': [89.95, 45.50],
            'TotalCharges': [1079.40, 2184.00]
        })
        
        st.download_button(
            "📥 Download CSV Template",
            template.to_csv(index=False),
            "churn_template.csv",
            "text/csv",
            use_container_width=True
        )
    
    # Upload area
    st.markdown("")
    uploaded_file = st.file_uploader(
        "Upload your customer CSV file",
        type=['csv'],
        help="Upload a CSV with the columns shown above"
    )
    
    if uploaded_file is not None and model_loaded:
        try:
            # Read uploaded data
            df_upload = pd.read_csv(uploaded_file)
            st.success(f"✅ Loaded {len(df_upload):,} customers from {uploaded_file.name}")
            
            # Show preview
            with st.expander("👀 Data Preview (first 5 rows)"):
                st.dataframe(df_upload.head(), use_container_width=True)
            
            # Check for required columns
            required = [
                'gender', 'SeniorCitizen', 'Partner', 'Dependents', 'tenure',
                'PhoneService', 'MultipleLines', 'InternetService', 'OnlineSecurity',
                'OnlineBackup', 'DeviceProtection', 'TechSupport', 'StreamingTV',
                'StreamingMovies', 'Contract', 'PaperlessBilling', 'PaymentMethod',
                'MonthlyCharges', 'TotalCharges'
            ]
            
            missing_cols = [c for c in required if c not in df_upload.columns]
            
            if missing_cols:
                st.error(f"❌ Missing columns: {', '.join(missing_cols)}")
                st.info("Your dataset must have the same column names as the IBM Telco dataset.")
            else:
                # Run batch prediction
                if st.button("🚀 Run Batch Prediction", type="primary", 
                             use_container_width=True):
                    
                    progress = st.progress(0, text="Processing customers...")
                    
                    num_features = [
                        'tenure', 'MonthlyCharges', 'TotalCharges',
                        'revenue_per_month', 'num_services',
                        'has_partner_dependents', 'charges_tenure_ratio',
                        'SeniorCitizen'
                    ]
                    cat_features = [
                        'gender', 'Partner', 'Dependents', 'PhoneService',
                        'MultipleLines', 'InternetService', 'OnlineSecurity',
                        'OnlineBackup', 'DeviceProtection', 'TechSupport',
                        'StreamingTV', 'StreamingMovies', 'Contract',
                        'PaperlessBilling', 'PaymentMethod', 'tenure_band'
                    ]
                    
                    # Process each customer
                    results = []
                    total = len(df_upload)
                    
                    for idx, row in df_upload.iterrows():
                        row_dict = row.to_dict()
                        df_eng = engineer_features(row_dict)
                        
                        try:
                            X = df_eng[num_features + cat_features]
                            X_proc = preprocessor.transform(X)
                            prob = model.predict_proba(X_proc)[0][1]
                            pred = "Yes" if prob >= 0.5 else "No"
                            
                            risk = "🔴 High" if prob >= 0.6 else "🟡 Medium" if prob >= 0.3 else "🟢 Low"
                            
                            results.append({
                                'Customer': row_dict.get('customerID', f'Customer_{idx+1}'),
                                'Churn_Probability': round(prob * 100, 1),
                                'Prediction': pred,
                                'Risk_Level': risk,
                                'Contract': row_dict.get('Contract', 'N/A'),
                                'MonthlyCharges': row_dict.get('MonthlyCharges', 0),
                                'Tenure': row_dict.get('tenure', 0)
                            })
                        except Exception as e:
                            results.append({
                                'Customer': row_dict.get('customerID', f'Customer_{idx+1}'),
                                'Churn_Probability': None,
                                'Prediction': 'Error',
                                'Risk_Level': f'Error: {str(e)[:50]}',
                                'Contract': row_dict.get('Contract', 'N/A'),
                                'MonthlyCharges': row_dict.get('MonthlyCharges', 0),
                                'Tenure': row_dict.get('tenure', 0)
                            })
                        
                        progress.progress((idx + 1) / total, 
                                         text=f"Processing {idx+1}/{total}...")
                    
                    progress.empty()
                    df_results = pd.DataFrame(results)
                    
                    # --- Results Summary ---
                    st.markdown("---")
                    st.markdown('<div class="section-header">📊 Batch Results</div>',
                                unsafe_allow_html=True)
                    
                    # Summary metrics
                    valid = df_results[df_results['Churn_Probability'].notna()]
                    
                    m1, m2, m3, m4 = st.columns(4)
                    
                    total_customers = len(valid)
                    high_risk = len(valid[valid['Churn_Probability'] >= 60])
                    med_risk = len(valid[(valid['Churn_Probability'] >= 30) & 
                                        (valid['Churn_Probability'] < 60)])
                    low_risk = len(valid[valid['Churn_Probability'] < 30])
                    
                    m1.markdown(f"""
                    <div class="metric-card">
                        <div class="metric-value">{total_customers}</div>
                        <div class="metric-label">Total Processed</div>
                    </div>
                    """, unsafe_allow_html=True)
                    
                    m2.markdown(f"""
                    <div class="metric-card">
                        <div class="metric-value" style="-webkit-text-fill-color:#e74c3c">{high_risk}</div>
                        <div class="metric-label">High Risk</div>
                    </div>
                    """, unsafe_allow_html=True)
                    
                    m3.markdown(f"""
                    <div class="metric-card">
                        <div class="metric-value" style="-webkit-text-fill-color:#f39c12">{med_risk}</div>
                        <div class="metric-label">Medium Risk</div>
                    </div>
                    """, unsafe_allow_html=True)
                    
                    m4.markdown(f"""
                    <div class="metric-card">
                        <div class="metric-value" style="-webkit-text-fill-color:#2ecc71">{low_risk}</div>
                        <div class="metric-label">Low Risk</div>
                    </div>
                    """, unsafe_allow_html=True)
                    
                    st.markdown("")
                    
                    # Distribution chart
                    fig = px.histogram(
                        valid, x='Churn_Probability', nbins=20,
                        color_discrete_sequence=['#667eea'],
                        labels={'Churn_Probability': 'Churn Probability (%)'},
                        title='Distribution of Churn Probabilities'
                    )
                    fig.add_vline(x=30, line_dash="dash", line_color="#f39c12",
                                 annotation_text="Medium Risk")
                    fig.add_vline(x=60, line_dash="dash", line_color="#e74c3c",
                                 annotation_text="High Risk")
                    fig.update_layout(height=350)
                    st.plotly_chart(fig, use_container_width=True)
                    
                    # Full results table
                    st.markdown("**Detailed Results:**")
                    st.dataframe(
                        df_results.sort_values('Churn_Probability', ascending=False),
                        use_container_width=True,
                        hide_index=True
                    )
                    
                    # Download results
                    st.download_button(
                        "📥 Download Results as CSV",
                        df_results.to_csv(index=False),
                        "churn_predictions.csv",
                        "text/csv",
                        use_container_width=True
                    )
                    
        except Exception as e:
            st.error(f"Error reading file: {e}")


# =============================================================================
# TAB 3: DATA INSIGHTS
# =============================================================================
with tab3:
    st.markdown('<div class="section-header">📊 Data Insights Dashboard</div>',
                unsafe_allow_html=True)
    
    try:
        df = load_data()
        churn_rate = df['Churn'].map({'Yes': 1, 'No': 0}).mean()
        
        # Metric cards
        m1, m2, m3, m4 = st.columns(4)
        
        m1.markdown(f"""
        <div class="metric-card">
            <div class="metric-value">{len(df):,}</div>
            <div class="metric-label">Total Customers</div>
        </div>
        """, unsafe_allow_html=True)
        
        m2.markdown(f"""
        <div class="metric-card">
            <div class="metric-value">{churn_rate*100:.1f}%</div>
            <div class="metric-label">Churn Rate</div>
        </div>
        """, unsafe_allow_html=True)
        
        m3.markdown(f"""
        <div class="metric-card">
            <div class="metric-value">${df['MonthlyCharges'].mean():.0f}</div>
            <div class="metric-label">Avg Monthly Charge</div>
        </div>
        """, unsafe_allow_html=True)
        
        m4.markdown(f"""
        <div class="metric-card">
            <div class="metric-value">{df['tenure'].mean():.0f} mo</div>
            <div class="metric-label">Avg Tenure</div>
        </div>
        """, unsafe_allow_html=True)
        
        st.markdown("")
        
        # Charts row 1
        c1, c2 = st.columns(2)
        
        with c1:
            st.markdown('<div class="insight-card">', unsafe_allow_html=True)
            contract_churn = df.groupby('Contract')['Churn'].apply(
                lambda x: (x == 'Yes').mean() * 100
            ).reset_index()
            contract_churn.columns = ['Contract', 'Churn Rate (%)']
            
            fig = px.bar(contract_churn, x='Contract', y='Churn Rate (%)',
                        color='Churn Rate (%)',
                        color_continuous_scale=['#2ecc71', '#f39c12', '#e74c3c'],
                        text='Churn Rate (%)',
                        title='Churn Rate by Contract Type')
            fig.update_traces(texttemplate='%{text:.1f}%', textposition='outside')
            fig.update_layout(height=400, showlegend=False,
                            paper_bgcolor='rgba(0,0,0,0)',
                            plot_bgcolor='rgba(0,0,0,0)')
            st.plotly_chart(fig, use_container_width=True)
            st.markdown('</div>', unsafe_allow_html=True)
        
        with c2:
            st.markdown('<div class="insight-card">', unsafe_allow_html=True)
            internet_churn = df.groupby('InternetService')['Churn'].apply(
                lambda x: (x == 'Yes').mean() * 100
            ).reset_index()
            internet_churn.columns = ['Internet', 'Churn Rate (%)']
            
            fig = px.bar(internet_churn, x='Internet', y='Churn Rate (%)',
                        color='Churn Rate (%)',
                        color_continuous_scale=['#2ecc71', '#f39c12', '#e74c3c'],
                        text='Churn Rate (%)',
                        title='Churn Rate by Internet Service')
            fig.update_traces(texttemplate='%{text:.1f}%', textposition='outside')
            fig.update_layout(height=400, showlegend=False,
                            paper_bgcolor='rgba(0,0,0,0)',
                            plot_bgcolor='rgba(0,0,0,0)')
            st.plotly_chart(fig, use_container_width=True)
            st.markdown('</div>', unsafe_allow_html=True)
        
        # Charts row 2
        c3, c4 = st.columns(2)
        
        with c3:
            st.markdown('<div class="insight-card">', unsafe_allow_html=True)
            fig = px.histogram(df, x='MonthlyCharges', color='Churn',
                             barmode='overlay', opacity=0.7,
                             color_discrete_map={'No': '#2ecc71', 'Yes': '#e74c3c'},
                             title='Monthly Charges Distribution',
                             nbins=40)
            fig.update_layout(height=400, paper_bgcolor='rgba(0,0,0,0)',
                            plot_bgcolor='rgba(0,0,0,0)')
            st.plotly_chart(fig, use_container_width=True)
            st.markdown('</div>', unsafe_allow_html=True)
        
        with c4:
            st.markdown('<div class="insight-card">', unsafe_allow_html=True)
            fig = px.histogram(df, x='tenure', color='Churn',
                             barmode='overlay', opacity=0.7,
                             color_discrete_map={'No': '#2ecc71', 'Yes': '#e74c3c'},
                             title='Tenure Distribution',
                             nbins=40)
            fig.update_layout(height=400, paper_bgcolor='rgba(0,0,0,0)',
                            plot_bgcolor='rgba(0,0,0,0)')
            st.plotly_chart(fig, use_container_width=True)
            st.markdown('</div>', unsafe_allow_html=True)
        
        # Payment method
        st.markdown('<div class="insight-card">', unsafe_allow_html=True)
        pay_churn = df.groupby('PaymentMethod')['Churn'].apply(
            lambda x: (x == 'Yes').mean() * 100
        ).reset_index()
        pay_churn.columns = ['Payment Method', 'Churn Rate (%)']
        
        fig = px.bar(pay_churn, x='Payment Method', y='Churn Rate (%)',
                    color='Churn Rate (%)',
                    color_continuous_scale=['#2ecc71', '#f39c12', '#e74c3c'],
                    text='Churn Rate (%)',
                    title='Churn Rate by Payment Method')
        fig.update_traces(texttemplate='%{text:.1f}%', textposition='outside')
        fig.update_layout(height=400, showlegend=False,
                        paper_bgcolor='rgba(0,0,0,0)',
                        plot_bgcolor='rgba(0,0,0,0)')
        st.plotly_chart(fig, use_container_width=True)
        st.markdown('</div>', unsafe_allow_html=True)
        
        # Key insights
        st.markdown("---")
        st.markdown('<div class="section-header">💡 Key Business Insights</div>',
                    unsafe_allow_html=True)
        
        i1, i2 = st.columns(2)
        
        with i1:
            st.markdown("""
            <div class="insight-card">
                <h4 style="color: #e74c3c;">⚠️ Risk Factors</h4>
                <ul>
                    <li>Month-to-month contracts: <strong>~43% churn</strong></li>
                    <li>Fiber optic internet: <strong>~42% churn</strong></li>
                    <li>Electronic check payment: <strong>~45% churn</strong></li>
                    <li>New customers (&lt;12 months): <strong>highest risk</strong></li>
                    <li>No security/support services: <strong>higher churn</strong></li>
                </ul>
            </div>
            """, unsafe_allow_html=True)
        
        with i2:
            st.markdown("""
            <div class="insight-card">
                <h4 style="color: #2ecc71;">✅ Protective Factors</h4>
                <ul>
                    <li>Two-year contracts: <strong>~3% churn</strong></li>
                    <li>Long tenure (&gt;48 months): <strong>very low risk</strong></li>
                    <li>Automatic payments: <strong>much lower churn</strong></li>
                    <li>Online security + tech support: <strong>reduces risk</strong></li>
                    <li>Having partner/dependents: <strong>more stable</strong></li>
                </ul>
            </div>
            """, unsafe_allow_html=True)
            
    except Exception as e:
        st.error(f"Error loading data: {e}")


# =============================================================================
# TAB 4: MODEL PERFORMANCE
# =============================================================================
with tab4:
    st.markdown('<div class="section-header">🏆 Model Performance Comparison</div>',
                unsafe_allow_html=True)
    
    comparison = load_comparison()
    
    if comparison is not None:
        # Comparison table
        st.markdown('<div class="insight-card">', unsafe_allow_html=True)
        st.dataframe(
            comparison.style.format({
                col: '{:.4f}' for col in comparison.columns if col != 'Model'
            }).highlight_max(
                axis=0, color='#d5f5e3',
                subset=[c for c in comparison.columns if c != 'Model']
            ),
            use_container_width=True,
            hide_index=True
        )
        st.markdown('</div>', unsafe_allow_html=True)
        
        # Bar chart
        st.markdown("")
        metrics_plot = ['ROC-AUC', 'Recall', 'F1-Score', 'Precision', 'Accuracy']
        available = [m for m in metrics_plot if m in comparison.columns]
        
        if available:
            plot_data = comparison.melt(
                id_vars=['Model'], value_vars=available,
                var_name='Metric', value_name='Score'
            )
            
            fig = px.bar(plot_data, x='Metric', y='Score', color='Model',
                        barmode='group', text='Score',
                        color_discrete_sequence=['#3498db', '#2ecc71', '#e74c3c'],
                        title='Model Performance Across All Metrics')
            fig.update_traces(texttemplate='%{text:.3f}', textposition='outside')
            fig.update_layout(height=500, yaxis_range=[0, 1.15],
                            paper_bgcolor='rgba(0,0,0,0)',
                            plot_bgcolor='rgba(0,0,0,0)')
            st.plotly_chart(fig, use_container_width=True)
    else:
        st.warning("Run notebook 03 to generate model comparison data.")
    
    # Targets
    st.markdown("---")
    st.markdown('<div class="section-header">🎯 Performance Targets</div>',
                unsafe_allow_html=True)
    
    t1, t2, t3, t4 = st.columns(4)
    
    t1.markdown("""
    <div class="metric-card">
        <div class="metric-value">&gt; 0.80</div>
        <div class="metric-label">ROC-AUC Target</div>
    </div>
    """, unsafe_allow_html=True)
    
    t2.markdown("""
    <div class="metric-card">
        <div class="metric-value">&gt; 0.75</div>
        <div class="metric-label">Recall Target</div>
    </div>
    """, unsafe_allow_html=True)
    
    t3.markdown("""
    <div class="metric-card">
        <div class="metric-value">&gt; 0.70</div>
        <div class="metric-label">F1-Score Target</div>
    </div>
    """, unsafe_allow_html=True)
    
    t4.markdown("""
    <div class="metric-card">
        <div class="metric-value">&gt; 0.65</div>
        <div class="metric-label">Precision Target</div>
    </div>
    """, unsafe_allow_html=True)
    
    st.markdown("")
    st.markdown("""
    <div class="insight-card">
        <h4>📐 Methodology</h4>
        <ol>
            <li><strong>Data:</strong> IBM Telco Customer Churn — 7,043 customers, 21 features</li>
            <li><strong>Preprocessing:</strong> One-hot encoding, standard scaling (LR), 5 engineered features</li>
            <li><strong>Imbalance:</strong> class_weight='balanced' / scale_pos_weight</li>
            <li><strong>Models:</strong> Logistic Regression, Random Forest (GridSearchCV), XGBoost (GridSearchCV)</li>
            <li><strong>Validation:</strong> 5-fold stratified CV + 80/20 holdout test</li>
            <li><strong>Explainability:</strong> SHAP values for feature importance</li>
        </ol>
        <p><strong>Why Recall matters most:</strong> Missing a churner (false negative) costs more than a false alarm.
        Acquiring a new customer costs <strong>5-7x more</strong> than retention.</p>
    </div>
    """, unsafe_allow_html=True)


# =============================================================================
# FOOTER
# =============================================================================
st.markdown("""
<div class="custom-footer">
    📱 Churn Predictor Pro — Built by BSc Data Science Student<br>
    Data: IBM Telco Customer Churn | Model: XGBoost | Framework: Streamlit<br>
    <a href="https://github.com/yourusername/churn-prediction">GitHub Repository</a>
</div>
""", unsafe_allow_html=True)