import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.linear_model import LinearRegression
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
import joblib
import json
import sys
import os

# ─────────────────────────────────────────────
# SYNTHETIC DATA GENERATION
# ─────────────────────────────────────────────
def generate_dataset(n=2000):
    np.random.seed(42)
    
    carbon      = np.random.uniform(0.05, 1.5,  n)
    chromium    = np.random.uniform(0,    18,   n)
    nickel      = np.random.uniform(0,    10,   n)
    manganese   = np.random.uniform(0.2,  2.0,  n)

    temp        = np.random.uniform(700,  1200, n)
    cooling     = np.random.choice([0, 1, 2], n)   # 0=slow,1=medium,2=fast
    duration    = np.random.uniform(10,   180,  n)

    exposure    = np.random.uniform(0,    365,  n)  # days
    env_type    = np.random.choice([0, 1, 2], n)    # 0=air,1=humid,2=saltwater
    ph          = np.random.uniform(2,    12,   n)
    env_temp    = np.random.uniform(5,    60,   n)

    # Physics-inspired formulas
    base_yield     = (300 + 400*carbon + 8*chromium + 5*nickel + 40*manganese
                      + 0.15*temp + 30*cooling - 0.3*duration
                      + np.random.normal(0, 15, n))

    base_tensile   = base_yield * np.random.uniform(1.2, 1.6, n)

    base_hardness  = (80 + 200*carbon + 5*chromium + 3*nickel
                      + 0.1*temp + 20*cooling - 0.1*duration
                      + np.random.normal(0, 8, n))

    base_ductility = (40 - 15*carbon + 0.5*nickel - 0.02*temp
                      + 0.2*duration - 5*cooling
                      + np.random.normal(0, 3, n)).clip(2, 50)

    # Corrosion degradation factors
    env_factor  = 1 + env_type * 0.5          # air=1, humid=1.5, salt=2
    ph_factor   = 1 + np.where(ph < 7, (7-ph)*0.03, 0)
    time_factor = 1 + (exposure / 365) * 0.25 * env_factor * ph_factor
    temp_corr   = 1 + (env_temp - 20) * 0.002

    corr_factor = time_factor * temp_corr

    yield_str   = (base_yield   / corr_factor).clip(50, 2000)
    tensile     = (base_tensile / corr_factor).clip(100, 2500)
    hardness    = (base_hardness/ corr_factor).clip(20, 800)
    ductility   = (base_ductility * (1 - 0.1*(corr_factor-1))).clip(1, 50)

    df = pd.DataFrame({
        'carbon': carbon, 'chromium': chromium,
        'nickel': nickel, 'manganese': manganese,
        'temp': temp, 'cooling': cooling, 'duration': duration,
        'exposure': exposure, 'env_type': env_type,
        'ph': ph, 'env_temp': env_temp,
        'yield_strength': yield_str, 'tensile_strength': tensile,
        'hardness': hardness, 'ductility': ductility
    })
    return df

# ─────────────────────────────────────────────
# TRAIN & SAVE
# ─────────────────────────────────────────────
def train_models():
    print("Generating dataset...", file=sys.stderr)
    df = generate_dataset(2000)

    features = ['carbon','chromium','nickel','manganese',
                'temp','cooling','duration',
                'exposure','env_type','ph','env_temp']
    targets  = ['yield_strength','tensile_strength','hardness','ductility']
    save_dir = os.path.join(os.path.dirname(__file__), 'saved_models')
    X = df[features]
    os.makedirs(save_dir, exist_ok=True)

    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)
    joblib.dump(scaler, os.path.join(save_dir, 'scaler.pkl'))
    models = {}
    for t in targets:
        y = df[t]
        X_tr, X_te, y_tr, y_te = train_test_split(X_scaled, y, test_size=0.2, random_state=42)
        m = RandomForestRegressor(n_estimators=100, random_state=42, n_jobs=-1)
        m.fit(X_tr, y_tr)
        score = m.score(X_te, y_te)
        print(f"  {t}: R² = {score:.4f}", file=sys.stderr)
        joblib.dump(m, os.path.join(save_dir, f'{t}.pkl'))        
        models[t] = m  
    print("Models saved!", file=sys.stderr)
    return scaler, models

# ─────────────────────────────────────────────
# CORROSION ADJUSTMENT (rule-based fallback)
# ─────────────────────────────────────────────
def corrosion_adjustment(predictions, exposure, env_type, ph, env_temp):
    env_map    = {'air': 0, 'humid': 1, 'saltwater': 2}
    env_val    = env_map.get(str(env_type).lower(), int(env_type) if str(env_type).isdigit() else 0)
    
    env_factor = 1 + env_val * 0.5
    ph_factor  = 1 + max(0, (7 - float(ph))) * 0.03
    time_factor= 1 + (float(exposure) / 365) * 0.25 * env_factor * ph_factor
    temp_corr  = 1 + (float(env_temp) - 20) * 0.002
    total_deg  = time_factor * temp_corr

    adjusted = {
        'yield_strength'  : round(predictions['yield_strength']   / total_deg, 2),
        'tensile_strength': round(predictions['tensile_strength']  / total_deg, 2),
        'hardness'        : round(predictions['hardness']          / total_deg, 2),
        'ductility'       : round(predictions['ductility'] * (1 - 0.1*(total_deg-1)), 2),
    }
    return adjusted, round((total_deg - 1) * 100, 2)

# ─────────────────────────────────────────────
# PREDICT (called at runtime)
# ─────────────────────────────────────────────
def predict(input_data):
    env_map = {'air': 0, 'humid': 1, 'saltwater': 2}
    env_val = env_map.get(str(input_data.get('env_type','')).lower(), 0)
    cool_map= {'slow': 0, 'medium': 1, 'fast': 2}
    cool_val= cool_map.get(str(input_data.get('cooling_rate','')).lower(), 1)

    features = np.array([[
        float(input_data['carbon']),
        float(input_data['chromium']),
        float(input_data['nickel']),
        float(input_data['manganese']),
        float(input_data['heat_temp']),
        cool_val,
        float(input_data['duration']),
        float(input_data['exposure_time']),
        env_val,
        float(input_data['ph']),
        float(input_data['env_temp']),
    ]])

    model_dir = os.path.join(os.path.dirname(__file__), 'saved_models')
    scaler    = joblib.load(f'{model_dir}/scaler.pkl')
    X_scaled  = scaler.transform(features)

    targets = ['yield_strength','tensile_strength','hardness','ductility']
    raw_predictions = {}
    for t in targets:
        m = joblib.load(f'{model_dir}/{t}.pkl')
        raw_predictions[t] = round(float(m.predict(X_scaled)[0]), 2)

    # Base (no corrosion) – zero out corrosion params
    feat_no_corr = features.copy()
    feat_no_corr[0][7] = 0   # exposure = 0
    feat_no_corr[0][8] = 0   # env = air
    feat_no_corr[0][9] = 7   # ph = neutral
    feat_no_corr[0][10] = 20 # env_temp = room
    X_no_corr = scaler.transform(feat_no_corr)
    base_predictions = {}
    for t in targets:
        m = joblib.load(f'{model_dir}/{t}.pkl')
        base_predictions[t] = round(float(m.predict(X_no_corr)[0]), 2)

    _, degradation_pct = corrosion_adjustment(
        base_predictions,
        input_data['exposure_time'],
        input_data['env_type'],
        input_data['ph'],
        input_data['env_temp']
    )

    return {
        'base': base_predictions,
        'corroded': raw_predictions,
        'degradation_pct': degradation_pct,
        'units': {
            'yield_strength'  : 'MPa',
            'tensile_strength': 'MPa',
            'hardness'        : 'HB',
            'ductility'       : '%'
        }
    }

# ─────────────────────────────────────────────
# ENTRY POINT
# ─────────────────────────────────────────────
if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == 'train':
        train_models()
    else:
        raw   = sys.stdin.read()
        data  = json.loads(raw)
        result= predict(data)
        print(json.dumps(result))
