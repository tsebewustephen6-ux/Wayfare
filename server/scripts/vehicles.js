const base = 'https://upload.wikimedia.org/wikipedia/commons/'
export const vehicles = [
  ['Porsche', '911 Carrera', 2025, 'Convertible', 4, 'Gas', 420, 'San Francisco', ['Apple CarPlay', 'Premium Audio'], 'An open-top Carrera for a coastal drive.', '1/12/2025_Porsche_992_Carrera_convertible_DSC_7026.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=original'],
  ['Land Rover', 'Range Rover SE', 2022, 'SUV', 5, 'Hybrid', 340, 'Los Angeles', ['AWD', 'Heated Seats', 'Panoramic Roof'], 'The plug-in hybrid Range Rover blends a quiet cabin with all-wheel drive.', 'thumb/1/17/2022_Land_Rover_Range_Rover_SE_P440e_AWD_Automatic_3.0_Front.jpg/960px-2022_Land_Rover_Range_Rover_SE_P440e_AWD_Automatic_3.0_Front.jpg'],
  ['Porsche', 'Taycan 4S', 2020, 'Electric', 4, 'Electric', 260, 'Miami', ['AWD', 'GPS Navigation'], 'An electric sport sedan with dual-motor all-wheel drive.', 'thumb/d/dc/2020_Porsche_Taycan_4S_79kWh_Front.jpg/1280px-2020_Porsche_Taycan_4S_79kWh_Front.jpg'],
  ['BMW', '840d xDrive', 2019, 'Coupe', 4, 'Diesel', 210, 'Chicago', ['AWD', 'Bluetooth'], 'A diesel grand tourer with a low roofline and an all-wheel-drive chassis.', 'thumb/c/c0/2019_BMW_840d_xDrive_Automatic_3.0_Front.jpg/1920px-2019_BMW_840d_xDrive_Automatic_3.0_Front.jpg'],
  ['Audi', 'e-tron GT', 2021, 'Electric', 5, 'Electric', 285, 'New York', ['AWD', 'Apple CarPlay'], 'A four-door electric grand tourer with Quattro traction.', 'thumb/d/d5/Audi_e-tron_GT_IMG_5689.jpg/960px-Audi_e-tron_GT_IMG_5689.jpg'],
  ['Mercedes-AMG', 'GT', 2015, 'Coupe', 2, 'Gas', 490, 'Miami', ['Bluetooth', 'GPS Navigation'], 'A two-seat AMG coupe with a long hood and a twin-turbo V8.', 'thumb/a/a9/Festival_automobile_international_2015_-_Mercedes_AMG_GT_-_003.jpg/1280px-Festival_automobile_international_2015_-_Mercedes_AMG_GT_-_003.jpg'],
  ['Tesla', 'Model S', 2016, 'Sedan', 5, 'Electric', 165, 'Houston', ['Autopilot', 'GPS Navigation'], 'An electric fastback with a roomy cabin and built-in trip navigation.', '9/9e/Tesla_Model_S_%28Facelift_ab_04-2016%29_%28cropped%29.jpg'],
  ['Aston Martin', 'DB11 V8', 2018, 'Coupe', 4, 'Gas', 390, 'Los Angeles', ['Heated Seats', 'Bluetooth'], 'A V8 grand tourer with leather seating and a low, sculpted roofline.', 'thumb/9/92/2018_Aston_Martin_DB11_V8_Automatic_4.0_Front.jpg/1280px-2018_Aston_Martin_DB11_V8_Automatic_4.0_Front.jpg']
].map(([brand, model, year, category, seating_capacity, fuel_type, pricePerDay, location, features, description, path]) => ({
  brand, model, year, category, seating_capacity, fuel_type, pricePerDay, location, features, description,
  transmission: 'Automatic', image: base + path, images: [base + path]
}))
