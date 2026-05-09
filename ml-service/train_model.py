import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score
import joblib
import os

def generate_synthetic_data(num_samples=2000):
    np.random.seed(42)
    
    # Features
    days_until_due_date = np.random.randint(-5, 30, num_samples)
    status_change_frequency = np.random.randint(0, 10, num_samples)
    assignee_role = np.random.choice([0, 1], num_samples) # 0 = Member, 1 = Admin
    project_member_count = np.random.randint(1, 20, num_samples)
    
    # Logic to create Target (is_overdue): 0 or 1
    # If days_until_due_date is low, high chance of overdue
    # If status_change_frequency is high, lower chance of overdue (actively worked on)
    # If Admin, slightly lower chance
    # If more members, lower chance
    
    score = (20 - days_until_due_date) * 2 - (status_change_frequency * 1.5) - (assignee_role * 5) - (project_member_count * 0.5)
    
    # Add some noise
    noise = np.random.normal(0, 5, num_samples)
    score += noise
    
    # Threshold for overdue
    is_overdue = (score > 30).astype(int)
    
    df = pd.DataFrame({
        'days_until_due_date': days_until_due_date,
        'status_change_frequency': status_change_frequency,
        'assignee_role': assignee_role,
        'project_member_count': project_member_count,
        'is_overdue': is_overdue
    })
    
    return df

def train_and_save_model():
    print("Generating synthetic dataset...")
    df = generate_synthetic_data(5000)
    
    X = df[['days_until_due_date', 'status_change_frequency', 'assignee_role', 'project_member_count']]
    y = df['is_overdue']
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    print("Training Random Forest Classifier...")
    model = RandomForestClassifier(n_estimators=100, max_depth=10, random_state=42)
    model.fit(X_train, y_train)
    
    y_pred = model.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)
    
    print(f"Model Accuracy: {accuracy * 100:.2f}%")
    
    if accuracy < 0.85:
        print("Warning: Accuracy is below 85%. Consider tweaking synthetic data logic.")
    
    model_path = os.path.join(os.path.dirname(__file__), 'overdue_model.pkl')
    joblib.dump(model, model_path)
    print(f"Model saved to {model_path}")

if __name__ == "__main__":
    train_and_save_model()
