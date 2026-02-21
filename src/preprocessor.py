"""
src/preprocessor.py
Reusable preprocessing module for the Telecom Churn Prediction project.

Usage:
    from src.preprocessor import ChurnPreprocessor
    preprocessor = ChurnPreprocessor()
    X_train_processed, X_test_processed, y_train, y_test = preprocessor.fit_transform_split(df)
"""

import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
import joblib


class ChurnPreprocessor:
    """
    End-to-end preprocessing pipeline for Telco Churn data.
    Handles cleaning, feature engineering, encoding, scaling, and splitting.
    """

    CATEGORICAL_FEATURES = [
        'gender', 'Partner', 'Dependents', 'PhoneService',
        'MultipleLines', 'InternetService', 'OnlineSecurity',
        'OnlineBackup', 'DeviceProtection', 'TechSupport',
        'StreamingTV', 'StreamingMovies', 'Contract',
        'PaperlessBilling', 'PaymentMethod', 'tenure_band'
    ]

    NUMERICAL_FEATURES = [
        'tenure', 'MonthlyCharges', 'TotalCharges',
        'revenue_per_month', 'num_services',
        'has_partner_dependents', 'charges_tenure_ratio',
        'SeniorCitizen'
    ]

    SERVICE_COLUMNS = [
        'PhoneService', 'MultipleLines', 'OnlineSecurity', 'OnlineBackup',
        'DeviceProtection', 'TechSupport', 'StreamingTV', 'StreamingMovies'
    ]

    def __init__(self, scale_numeric=True, test_size=0.2, random_state=42):
        self.scale_numeric = scale_numeric
        self.test_size = test_size
        self.random_state = random_state
        self.preprocessor = None
        self.feature_names = None
        self._is_fitted = False

    def clean(self, df):
        """Clean raw dataset: handle TotalCharges blanks, encode target."""
        df = df.copy()
        df['TotalCharges'] = pd.to_numeric(
            df['TotalCharges'], errors='coerce'
        ).fillna(0)
        df['Churn_binary'] = df['Churn'].map({'Yes': 1, 'No': 0})
        return df

    def engineer_features(self, df):
        """Create engineered features from cleaned data."""
        df = df.copy()

        # Tenure bands
        df['tenure_band'] = pd.cut(
            df['tenure'],
            bins=[-1, 12, 24, 48, 72],
            labels=['0-12', '13-24', '25-48', '49-72']
        ).astype(str)

        # Revenue per month
        df['revenue_per_month'] = np.where(
            df['tenure'] > 0,
            df['TotalCharges'] / df['tenure'],
            df['MonthlyCharges']
        )

        # Number of services
        df['num_services'] = sum(
            (df[col] == 'Yes').astype(int) for col in self.SERVICE_COLUMNS
        )

        # Household flag
        df['has_partner_dependents'] = (
            (df['Partner'] == 'Yes') | (df['Dependents'] == 'Yes')
        ).astype(int)

        # Charges to tenure ratio
        df['charges_tenure_ratio'] = df['MonthlyCharges'] / (df['tenure'] + 1)

        return df

    def build_preprocessor(self):
        """Build a ColumnTransformer preprocessing pipeline."""
        if self.scale_numeric:
            num_pipeline = Pipeline([
                ('imputer', SimpleImputer(strategy='median')),
                ('scaler', StandardScaler())
            ])
        else:
            num_pipeline = Pipeline([
                ('imputer', SimpleImputer(strategy='median'))
            ])

        cat_pipeline = Pipeline([
            ('imputer', SimpleImputer(strategy='most_frequent')),
            ('onehot', OneHotEncoder(
                drop='first', sparse_output=False, handle_unknown='ignore'
            ))
        ])

        self.preprocessor = ColumnTransformer(
            transformers=[
                ('num', num_pipeline, self.NUMERICAL_FEATURES),
                ('cat', cat_pipeline, self.CATEGORICAL_FEATURES)
            ],
            remainder='drop'
        )
        return self.preprocessor

    def fit_transform_split(self, df):
        """
        Full pipeline: clean -> engineer -> split -> preprocess.
        Returns: X_train, X_test, y_train, y_test (all numpy arrays)
        """
        df = self.clean(df)
        df = self.engineer_features(df)

        X = df[self.NUMERICAL_FEATURES + self.CATEGORICAL_FEATURES]
        y = df['Churn_binary']

        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=self.test_size,
            random_state=self.random_state, stratify=y
        )

        self.build_preprocessor()
        X_train_processed = self.preprocessor.fit_transform(X_train)
        X_test_processed = self.preprocessor.transform(X_test)

        cat_features = self.preprocessor.named_transformers_['cat'] \
            .named_steps['onehot'].get_feature_names_out(
                self.CATEGORICAL_FEATURES
            )
        self.feature_names = list(self.NUMERICAL_FEATURES) + list(cat_features)
        self._is_fitted = True

        return X_train_processed, X_test_processed, y_train, y_test

    def transform_single(self, input_dict):
        """
        Transform a single customer profile (dict) for prediction.
        Used by the Streamlit app.
        """
        if not self._is_fitted:
            raise ValueError(
                "Preprocessor not fitted. Call fit_transform_split first."
            )

        df_single = pd.DataFrame([input_dict])
        df_single = self.engineer_features(df_single)
        X = df_single[self.NUMERICAL_FEATURES + self.CATEGORICAL_FEATURES]
        return self.preprocessor.transform(X)

    def save(self, filepath):
        """Save the fitted preprocessor to disk."""
        joblib.dump({
            'preprocessor': self.preprocessor,
            'feature_names': self.feature_names,
            'scale_numeric': self.scale_numeric,
            '_is_fitted': self._is_fitted
        }, filepath)
        print(f"Preprocessor saved to {filepath}")

    def load(self, filepath):
        """Load a fitted preprocessor from disk."""
        artifacts = joblib.load(filepath)
        self.preprocessor = artifacts['preprocessor']
        self.feature_names = artifacts['feature_names']
        self.scale_numeric = artifacts['scale_numeric']
        self._is_fitted = artifacts['_is_fitted']
        print(f"Preprocessor loaded from {filepath}")
        return self