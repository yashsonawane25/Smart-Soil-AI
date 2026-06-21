from backend.app.services.inference import inference_engine

def test_crop_prediction():
    # Test typical rice conditions: high N, high humidity, high rainfall
    res = inference_engine.predict_crop(
        n=90.0, p=42.0, k=43.0, ph=6.5, temp=22.0, humidity=82.0, rainfall=200.0
    )
    assert "crop" in res
    assert "confidence" in res
    assert "explanation" in res
    assert res["confidence"] >= 0.0 and res["confidence"] <= 1.0

def test_fertilizer_prediction():
    # Test standard maize conditions requiring fertilizer
    res = inference_engine.predict_fertilizer(
        temp=28.0, humidity=60.0, moisture=35.0,
        soil_type="Loamy", crop_type="Maize",
        n=30.0, k=10.0, p=12.0
    )
    assert "fertilizer" in res
    assert "quantity" in res
    assert "method" in res
    assert "reasoning" in res
    assert res["fertilizer"] in ['10-26-26', '14-35-14', '17-17-17', '20-20', '28-28', 'DAP', 'Urea']
