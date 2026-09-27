import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import GradientBoostingClassifier
from sklearn.metrics import classification_report, confusion_matrix, accuracy_score
import joblib

RANDOM_STATE = 42


def main():
    print("Loading feature datasets...")
    hc3_df = pd.read_csv("data/hc3_features.csv")
    essays_df = pd.read_csv("data/essays_features.csv")

    df = pd.concat([hc3_df, essays_df], ignore_index=True)
    print(f"Combined dataset: {len(df)} samples ({len(hc3_df)} HC3 + {len(essays_df)} essays)")

    X = df.drop(columns=["label"])
    y = df["label"]

    print(f"Feature matrix shape: {X.shape}")
    print(f"Label distribution:\n{y.value_counts()}")

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=RANDOM_STATE, stratify=y
    )
    print(f"\nTrain size: {len(X_train)}, Test size: {len(X_test)}")

    print("\nScaling features...")
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)

    print("\n--- Training Logistic Regression ---")
    log_reg = LogisticRegression(max_iter=1000, random_state=RANDOM_STATE)
    log_reg.fit(X_train_scaled, y_train)
    evaluate_model(log_reg, X_test_scaled, y_test, "Logistic Regression")

    print("\n--- Training Gradient Boosting ---")
    gb = GradientBoostingClassifier(random_state=RANDOM_STATE)
    gb.fit(X_train_scaled, y_train)
    evaluate_model(gb, X_test_scaled, y_test, "Gradient Boosting")

    log_reg_acc = accuracy_score(y_test, log_reg.predict(X_test_scaled))
    gb_acc = accuracy_score(y_test, gb.predict(X_test_scaled))

    if log_reg_acc >= gb_acc:
        best_model, best_name = log_reg, "Logistic Regression"
    else:
        best_model, best_name = gb, "Gradient Boosting"

    print(f"\nBest model: {best_name} (accuracy: {max(log_reg_acc, gb_acc):.4f})")
    print("Saving best model and scaler...")
    joblib.dump(best_model, "models/classifier.joblib")
    joblib.dump(scaler, "models/scaler.joblib")
    joblib.dump(list(X.columns), "models/feature_columns.joblib")
    print("Saved to models/")


def evaluate_model(model, X_test, y_test, name):
    predictions = model.predict(X_test)
    accuracy = accuracy_score(y_test, predictions)

    print(f"\n{name} Results:")
    print(f"Accuracy: {accuracy:.4f}")
    print("\nClassification Report:")
    print(classification_report(y_test, predictions))
    print("Confusion Matrix:")
    print(confusion_matrix(y_test, predictions))


if __name__ == "__main__":
    main()