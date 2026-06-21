from backend.app.services.rules import AgronomicRulesEngine

def test_soil_health_perfect():
    # Test soil health with ideal conditions
    res = AgronomicRulesEngine.calculate_soil_health(
        n=90.0, p=50.0, k=50.0, ph=6.5, moisture=45.0
    )
    assert res["score"] == 100.0
    assert res["category"] == "Optimal"
    assert "outstanding" in res["explanation"].lower()
    assert len(res["improvements"]) == 1

def test_soil_health_poor():
    # Test soil health under high acid and low NPK
    res = AgronomicRulesEngine.calculate_soil_health(
        n=10.0, p=5.0, k=12.0, ph=4.2, moisture=12.0
    )
    assert res["score"] < 40.0
    assert res["category"] == "Poor"
    assert len(res["improvements"]) > 2

def test_irrigation_critical():
    res = AgronomicRulesEngine.calculate_irrigation(
        moisture=10.0, temp=32.0, humidity=40.0, rainfall=0.0
    )
    assert res["requirement"] == "High"
    assert res["urgency"] == "Critical"
    assert "immediately" in res["schedule"].lower()

def test_irrigation_sufficient_rainfall():
    res = AgronomicRulesEngine.calculate_irrigation(
        moisture=12.0, temp=24.0, humidity=80.0, rainfall=35.0
    )
    assert "suspend" in res["schedule"].lower()
    assert "0 Liters" in res["volume"]

def test_telemetry_anomalies_dry_and_acidic():
    reading = {"moisture": 12.0, "ph": 4.1, "temperature": 28.0}
    alerts = AgronomicRulesEngine.check_telemetry_anomalies(reading)
    alert_types = [a["type"] for a in alerts]
    assert "Low moisture" in alert_types
    assert "Extreme pH" in alert_types
    assert "Extreme temperature" not in alert_types
