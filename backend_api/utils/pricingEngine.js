/**
 * Calculates the dynamic price based on real-time factors.
 * @param {number} basePrice - The base price per hour.
 * @param {number} totalSlots - Total capacity of the parking lot.
 * @param {number} occupiedSlots - Currently occupied slots.
 * @param {number} distanceKm - Distance from user to lot in km.
 * @param {number} [trafficLevel=5] - Traffic level (1-10), default 5.
 * @returns {number} - The calculated final price.
 */
const calculateDynamicPrice = (basePrice, totalSlots, occupiedSlots, distanceKm, trafficLevel = 5) => {
    // 1. Calculate Occupancy %
    const occupancyRate = totalSlots > 0 ? (occupiedSlots / totalSlots) * 100 : 0;

    // 2. Base Multiplier
    let multiplier = 1.0;

    // 3. Rule A (Occupancy)
    if (occupancyRate > 90) {
        multiplier += 0.5;
    } else if (occupancyRate > 75) {
        multiplier += 0.25;
    } else if (occupancyRate < 20) {
        multiplier -= 0.1;
    }

    // 4. Rule B (Distance - ONLY if Occupancy > 80%)
    if (occupancyRate > 80) {
        if (distanceKm < 0.5) {
            multiplier += 0.3;
        } else if (distanceKm < 1.0) {
            multiplier += 0.15;
        }
    }

    // 5. Rule C (Traffic)
    if (trafficLevel > 8) {
        multiplier += 0.1;
    }

    // 6. Rule D (Time of Day)
    const currentHour = new Date().getHours();
    // 10-12 OR 17-21
    if ((currentHour >= 10 && currentHour <= 12) || (currentHour >= 17 && currentHour <= 21)) {
        multiplier += 0.15;
    }

    // 7. Rule E (Weekend)
    const dayOfWeek = new Date().getDay(); // 0 = Sunday, 6 = Saturday
    if (dayOfWeek === 0 || dayOfWeek === 6) {
        multiplier += 0.1;
    }

    // 8. Rule F (Noise/Randomness)
    // Random value between -0.05 and +0.05
    const noise = (Math.random() * 0.1) - 0.05;
    multiplier += noise;

    // 9. Business Constraint: No price lower than Base Price
    if (multiplier < 1.0) {
        multiplier = 1.0;
    }

    // 10. Final Calc
    return Math.round(basePrice * multiplier);
};

module.exports = { calculateDynamicPrice };
