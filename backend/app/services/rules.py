from typing import Dict, Any, List

class AgronomicRulesEngine:
    @staticmethod
    def calculate_soil_health(n: float, p: float, k: float, ph: float, moisture: float) -> Dict[str, Any]:
        """
        Calculates a Soil Health Score from 0 to 100 based on deviations from agronomic ideals:
        - N: Ideal 80-120 mg/kg
        - P: Ideal 40-70 mg/kg
        - K: Ideal 40-80 mg/kg
        - pH: Ideal 6.0 - 7.2
        - Moisture: Ideal 35% - 65%
        """
        score = 100.0
        improvements = []
        explanation_points = []

        # 1. Evaluate Nitrogen
        if n < 50:
            penalty = 15
            score -= penalty
            improvements.append("Apply nitrogen-rich compost, manure, or legume cover crops (e.g., clover) to restore nitrogen levels.")
            explanation_points.append(f"Nitrogen ({n:.0f} mg/kg) is severely deficient, which limits vegetative growth and chlorophyll production.")
        elif n < 80:
            penalty = 7
            score -= penalty
            improvements.append("Apply a balanced NPK fertilizer or minor nitrogen supplements to achieve optimal growth.")
            explanation_points.append(f"Nitrogen ({n:.0f} mg/kg) is slightly low; watch for signs of light-green or yellow leaves.")
        elif n > 150:
            penalty = 10
            score -= penalty
            improvements.append("Reduce nitrogen inputs and increase watering to leach excess nitrates from the soil root zone.")
            explanation_points.append(f"Nitrogen ({n:.0f} mg/kg) is excessively high, which can delay flowering and weaken stalks.")
        else:
            explanation_points.append("Nitrogen levels are in the optimal range for healthy foliage growth.")

        # 2. Evaluate Phosphorous
        if p < 30:
            penalty = 15
            score -= penalty
            improvements.append("Add bone meal, rock phosphate, or phosphorus-heavy fertilizers (like DAP) to stimulate root development.")
            explanation_points.append(f"Phosphorus ({p:.0f} mg/kg) is low, which delays root establishment, maturity, and fruit set.")
        elif p < 40:
            penalty = 5
            score -= penalty
            improvements.append("Slightly increase phosphorus input before planting or during early vegetative stages.")
            explanation_points.append(f"Phosphorus ({p:.0f} mg/kg) is marginal; monitor root vigor.")
        else:
            explanation_points.append("Phosphorus levels are sufficient for strong root and blossom development.")

        # 3. Evaluate Potassium
        if k < 30:
            penalty = 12
            score -= penalty
            improvements.append("Incorporate muriate of potash, greensand, or wood ash to bolster plant immunity and drought tolerance.")
            explanation_points.append(f"Potassium ({k:.0f} mg/kg) is deficient, reducing resistance to pests, drought, and temperature extremes.")
        elif k < 40:
            penalty = 4
            score -= penalty
            improvements.append("Apply organic potash supplements to reinforce cell wall structure.")
            explanation_points.append(f"Potassium ({k:.0f} mg/kg) is moderate; minor addition recommended.")
        else:
            explanation_points.append("Potassium levels are optimal for enzymatic processes and water regulation.")

        # 4. Evaluate pH
        if ph < 5.5:
            penalty = 18
            score -= penalty
            improvements.append("Apply agricultural lime (calcium carbonate) or dolomite to raise soil pH to a neutral range.")
            explanation_points.append(f"Soil is highly acidic (pH {ph:.1f}). Nutrient lock-out may occur, blocking plants from absorbing available minerals.")
        elif ph < 6.0:
            penalty = 8
            score -= penalty
            improvements.append("Apply small amounts of lime or wood ashes to nudge soil pH towards neutral.")
            explanation_points.append(f"Soil is slightly acidic (pH {ph:.1f}). Suitable for acid-loving crops but sub-optimal for general farming.")
        elif ph > 7.8:
            penalty = 15
            score -= penalty
            improvements.append("Apply elemental sulfur, iron sulfate, or organic mulches (like pine needles) to lower soil pH.")
            explanation_points.append(f"Soil is alkaline (pH {ph:.1f}). This can bind iron, manganese, and phosphorus, making them unavailable.")
        else:
            explanation_points.append("Soil pH is in the optimal range (6.0-7.2), ensuring high nutrient bioavailability.")

        # 5. Evaluate Moisture
        if moisture < 25:
            penalty = 15
            score -= penalty
            improvements.append("Increase irrigation frequency and apply organic mulch to trap moisture and prevent evaporation.")
            explanation_points.append(f"Soil moisture ({moisture:.1f}%) is dangerously dry, inducing crop water stress and wilting.")
        elif moisture > 80:
            penalty = 15
            score -= penalty
            improvements.append("Improve field drainage channels and reduce irrigation to prevent root rot and anaerobic conditions.")
            explanation_points.append(f"Soil moisture ({moisture:.1f}%) is oversaturated, creating waterlogged conditions that drown root cells.")
        else:
            explanation_points.append("Soil moisture levels represent healthy, aerobic, well-aerated conditions.")

        # Clip score
        score = max(0.0, min(100.0, score))

        # Categorize
        if score >= 90:
            category = "Optimal"
            explanation = "Your soil health is outstanding. Nutrient balances, moisture, and pH are fully aligned for high-yield productivity. Maintain organic inputs."
        elif score >= 70:
            category = "Good"
            explanation = "Your soil health is good, supporting normal crop cycles. Minor pH adjustments or micro-nutrient additions will push it to optimal."
        elif score >= 50:
            category = "Fair"
            explanation = "Your soil health is fair but sub-optimal. Noticeable nutrient deficits or pH imbalances are putting crops under mild physiological stress."
        else:
            category = "Poor"
            explanation = "Soil health is poor. Severe nutrient deficiencies, high acidity/alkalinity, or moisture stress require immediate remediation to prevent crop failure."

        # Aggregate explanation
        detailed_explanation = " ".join(explanation_points) + " " + explanation

        if not improvements:
            improvements.append("No immediate improvements required. Continue soil testing every crop cycle.")

        return {
            "score": round(score, 1),
            "category": category,
            "explanation": detailed_explanation,
            "improvements": improvements
        }

    @staticmethod
    def calculate_irrigation(moisture: float, temp: float, humidity: float, rainfall: float) -> Dict[str, Any]:
        """
        Irrigation calculation based on moisture, temperature, humidity, and rainfall.
        """
        # Base volume: 1500 liters/hectare for minor watering, up to 6000 for dry soil
        if rainfall >= 25.0: # Significant rainfall
            return {
                "requirement": "Low (None)",
                "urgency": "Low",
                "schedule": "Suspend irrigation. Let soil drain.",
                "volume": "0 Liters (Natural rainfall sufficient)"
            }
        
        if moisture >= 60.0:
            return {
                "requirement": "Low",
                "urgency": "Low",
                "schedule": "Skip watering. Check soil moisture in 48 hours.",
                "volume": "0 Liters"
            }
        elif moisture >= 40.0:
            # Moderate moisture
            if temp > 35.0:
                return {
                    "requirement": "Moderate",
                    "urgency": "Medium",
                    "schedule": "Irrigate lightly tomorrow morning.",
                    "volume": "1,500 Liters/hectare"
                }
            else:
                return {
                    "requirement": "Low",
                    "urgency": "Low",
                    "schedule": "Irrigate in 2 to 3 days.",
                    "volume": "1,000 Liters/hectare"
                }
        elif moisture >= 20.0:
            # Low moisture
            volume = 3000 if temp < 30.0 else 4500
            return {
                "requirement": "Moderate to High",
                "urgency": "High",
                "schedule": "Irrigate within 12 hours (preferably early morning or evening).",
                "volume": f"{volume:,} Liters/hectare"
            }
        else:
            # Extremely dry
            volume = 5000 if temp < 30.0 else 6500
            return {
                "requirement": "High",
                "urgency": "Critical",
                "schedule": "Irrigate immediately. Roots are experiencing extreme water deficit.",
                "volume": f"{volume:,} Liters/hectare"
            }

    @staticmethod
    def check_telemetry_anomalies(reading: Dict[str, Any]) -> List[Dict[str, Any]]:
        """
        Checks for agricultural safety range violations and returns alert dicts if triggered.
        """
        alerts = []
        moisture = reading.get("moisture")
        ph = reading.get("ph")
        temp = reading.get("temperature")

        if moisture is not None:
            if moisture < 20.0:
                alerts.append({
                    "type": "Low moisture",
                    "message": f"Critical low soil moisture detected: {moisture:.1f}%. Soil is dangerously dry.",
                    "severity": "critical"
                })
            elif moisture > 85.0:
                alerts.append({
                    "type": "High moisture",
                    "message": f"Excessive soil moisture detected: {moisture:.1f}%. Risk of root waterlogging.",
                    "severity": "warning"
                })

        if ph is not None:
            if ph < 5.2 or ph > 8.2:
                alerts.append({
                    "type": "Extreme pH",
                    "message": f"Out-of-range pH value detected: {ph:.2f}. Extreme acidity/alkalinity limits nutrient intake.",
                    "severity": "critical"
                })

        if temp is not None:
            if temp < 5.0:
                alerts.append({
                    "type": "Extreme temperature",
                    "message": f"Frost risk! Extreme low temperature: {temp:.1f}°C.",
                    "severity": "warning"
                })
            elif temp > 40.0:
                alerts.append({
                    "type": "Extreme temperature",
                    "message": f"Heatwave warning! Extreme high temperature: {temp:.1f}°C can cause heat stress.",
                    "severity": "warning"
                })

        return alerts
