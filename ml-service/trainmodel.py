import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import RandomForestClassifier
from sklearn.pipeline import Pipeline
import joblib
import os

# Path to dataset
DATA_PATH = os.path.join("dataset", "pcos_prediction_dataset.csv")

# Load dataset
df = pd.read_csv(DATA_PATH)

# Strip whitespace from column names
df.columns = df.columns.str.strip()

# Map string features to numeric
df['BMI'] = df['BMI'].map({
    'Underweight': 0,
    'Normal': 1,
    'Overweight': 2,
    'Obese': 3
})

df['Menstrual Regularity'] = df['Menstrual Regularity'].map({
    'Regular': 0,
    'Irregular': 1
})

df['Hirsutism'] = df['Hirsutism'].map({
    'No': 0,
    'Yes': 1
})

df['Acne Severity'] = df['Acne Severity'].map({
    'None': 0,
    'Mild': 1,
    'Moderate': 2,
    'Severe': 3
})

df['Family History of PCOS'] = df['Family History of PCOS'].map({
    'No': 0,
    'Yes': 1
})

# Target column: 0 = No PCOS, 1 = PCOS
df['Diagnosis'] = df['Diagnosis'].map({
    'No': 0,
    'Yes': 1
})

# Features and target
FEATURE_COLUMNS = [
    "Age",
    "BMI",
    "Menstrual Regularity",
    "Hirsutism",
    "Acne Severity",
    "Family History of PCOS"
]
TARGET_COLUMN = "Diagnosis"

# Check for missing columns
missing_cols = [c for c in FEATURE_COLUMNS + [TARGET_COLUMN] if c not in df.columns]
if missing_cols:
    raise ValueError(f"Missing columns in CSV: {missing_cols}")

# Drop any rows with NaNs (in case mapping produced NaNs)
df = df.dropna(subset=FEATURE_COLUMNS + [TARGET_COLUMN])

X = df[FEATURE_COLUMNS]
y = df[TARGET_COLUMN]

# Split dataset
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# Create pipeline
pipeline = Pipeline([
    ("scaler", StandardScaler()),
    ("model", RandomForestClassifier(n_estimators=200, random_state=42))
])

# Train model
pipeline.fit(X_train, y_train)

# Save model
joblib.dump(pipeline, "pcos_model.pkl")
print("PCOS model trained and saved as pcos_model.pkl")
