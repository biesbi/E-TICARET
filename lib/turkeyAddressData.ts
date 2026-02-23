import { cityNames, cityList, districtsByCityCode, cityCodes, neighbourhoodsByDistrictAndCityCode } from 'turkey-neighbourhoods';

export const cities = cityNames;

export const districtsByCity: Record<string, string[]> = {};
cityNames.forEach(city => {
    // Find city code
    const cityCode = cityList.find(c => c.name === city)?.code;
    if (cityCode) {
        // @ts-ignore
        districtsByCity[city] = districtsByCityCode[cityCode] || [];
    }
});

// Helper to get neighborhoods
export const getNeighborhoods = (city: string, district: string) => {
    const cityCode = cityList.find(c => c.name === city)?.code;
    if (!cityCode) return [];

    // The library has neighbourhoodsByDistrictAndCityCode[cityCode][district]
    // @ts-ignore
    return neighbourhoodsByDistrictAndCityCode[cityCode]?.[district] || [];
};

// We will export a Proxy for neighborhoodsByDistrict to handle the dynamic lookup nicely without changing the component strictly
export const neighborhoodsByDistrict = new Proxy({}, {
    get: (target, district: string) => {
        // This is tricky because we need the city to be unique. 
        // The previous implementation assumed unique districts or didn't care.
        // Let's try to find the district in ALL cities.
        // This is inefficient but compatible with the current simple component structure.

        for (const cityCode of cityCodes) {
            // @ts-ignore
            const districtData = neighbourhoodsByDistrictAndCityCode[cityCode];
            if (districtData && districtData[district]) {
                return districtData[district];
            }
        }
        return [];
    }
});
