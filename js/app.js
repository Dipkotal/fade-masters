(async () => {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }

  const servicePhotos = {
    Hair: "/assets/images/salon-lounge-cover.jpg",
    Beard: "/assets/images/mens-beard-shave.jpg",
    Face: "/assets/images/womens-facial-glow.jpg",
    Threading: "/assets/images/womens-facial-glow.jpg",
    Waxing: "/assets/images/womens-facial-glow.jpg",
    Nails: "/assets/images/womens-nails-pedicure.jpg",
    Makeup: "/assets/images/womens-bridal-makeup.jpg",
    Spa: "/assets/images/mens-facial-spa.jpg",
    "Bridal & Events": "/assets/images/womens-bridal-makeup.jpg",
    Care: "/assets/images/mens-facial-spa.jpg",
    Combos: "/assets/images/mens-fade-haircut.jpg",
  };

  const facilityWings = {
    male: [
      {
        title: "Skin Fade & Precision Barbershop",
        sub: "Zero-gap fades, taper trims, crop textures & crisp razor line-ups",
        price: "From ₹249",
        duration: "30–50 min",
        photo: "/assets/images/mens-fade-haircut.jpg",
        category: "Hair",
        badge: "Most Booked",
      },
      {
        title: "Royal Hot Towel Beard & Shave",
        sub: "Aromatic eucalyptus steam towels, straight-razor sculpt & beard balm",
        price: "From ₹99",
        duration: "15–30 min",
        photo: "/assets/images/mens-beard-shave.jpg",
        category: "Beard",
        badge: "Signature",
      },
      {
        title: "Charcoal Detox & De-Tan Facial",
        sub: "Activated charcoal deep cleanse, pore extraction & brightening mask",
        price: "From ₹349",
        duration: "30–45 min",
        photo: "/assets/images/mens-facial-spa.jpg",
        category: "Face",
        badge: "Skin Care",
      },
      {
        title: "Moroccan Oil Scalp Spa & Keratin",
        sub: "Warm argan oil mist dome, neck massage & men's frizz-control keratin",
        price: "From ₹549",
        duration: "40–75 min",
        photo: "/assets/images/mens-fade-haircut.jpg",
        category: "Spa",
        badge: "Relaxation",
      },
      {
        title: "Executive Men's Foot Spa & Pedicure",
        sub: "Callus smoothing, sea-salt exfoliation, nail care & reflexology massage",
        price: "From ₹549",
        duration: "45 min",
        photo: "/assets/images/mens-facial-spa.jpg",
        category: "Care",
        badge: "Executive",
      },
      {
        title: "Royal Groom VIP Lounge Package",
        sub: "Skin fade, hot-towel beard sculpt, charcoal facial & private lounge brew",
        price: "₹1,499",
        duration: "105 min",
        photo: "/assets/images/salon-lounge-cover.jpg",
        category: "Combos",
        badge: "Groom VIP",
      },
    ],
    female: [
      {
        title: "Signature Layers, Butterfly & Blowout",
        sub: "Face-framing butterfly cuts, wolf cuts, curtain bangs & mirror blow-dry",
        price: "From ₹499",
        duration: "45–70 min",
        photo: "/assets/images/womens-hair-styling.jpg",
        category: "Hair",
        badge: "Trending",
      },
      {
        title: "Hydra-Glow Facial & Brow Bar",
        sub: "Aqua-peel hydra glow, deep cleanse facial, precision threading & tint",
        price: "From ₹149",
        duration: "20–60 min",
        photo: "/assets/images/womens-facial-glow.jpg",
        category: "Face",
        badge: "Glow Suite",
      },
      {
        title: "Gel Nails, Nail Art & Rose Spa Pedicure",
        sub: "UV gel extensions, chrome nail art & botanical rosewater foot spa",
        price: "From ₹399",
        duration: "40–100 min",
        photo: "/assets/images/womens-nails-pedicure.jpg",
        category: "Nails",
        badge: "Nail Bar",
      },
      {
        title: "Bridal Trial & HD Soft Glam Vanity",
        sub: "HD airbrush bridal makeup, floral hair updo & occasion styling",
        price: "From ₹899",
        duration: "60–150 min",
        photo: "/assets/images/womens-bridal-makeup.jpg",
        category: "Bridal & Events",
        badge: "Bridal VIP",
      },
      {
        title: "Global Balayage & Silk Keratin Therapy",
        sub: "Hand-painted dimensional colour, bond repair & frizz-free hair botox",
        price: "From ₹699",
        duration: "60–150 min",
        photo: "/assets/images/womens-hair-styling.jpg",
        category: "Spa",
        badge: "Luxe Hair",
      },
      {
        title: "Private Women's Wing & Rica Wax Spa",
        sub: "Curtained luxury suites, Italian Rica roll-on wax & body polish rituals",
        price: "From ₹249",
        duration: "25–75 min",
        photo: "/assets/images/salon-lounge-cover.jpg",
        category: "Waxing",
        badge: "Private Suite",
      },
    ],
  };

  const studioAmenities = [
    ["UV Tool Sterilization", "Fresh blades & sanitized tools per visit"],
    ["Private Women's Wing", "Dedicated enclosed suites & female stylists"],
    ["Instant Check-in PIN", "4-digit chair verification with zero waiting"],
    ["Complimentary Brews", "Fresh espresso, green tea & warm face towels"],
    ["Branded Formulations", "Dermat-tested serums, Rica wax & Moroccan oils"],
    ["Digital GST Invoices", "Verified pricing & downloadable visit receipts"],
  ];

  const indiaRegions = [
    "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
    "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka",
    "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram",
    "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
    "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
    "Andaman and Nicobar Islands", "Chandigarh",
    "Dadra and Nagar Haveli and Daman and Diu", "Jammu and Kashmir",
    "Ladakh", "Lakshadweep", "Delhi", "Puducherry",
  ];

  const indiaDistrictsByState = {
    "Andhra Pradesh": ["Alluri Sitharama Raju", "Anakapalli", "Ananthapuramu", "Annamayya", "Bapatla", "Chittoor", "Dr. B.R. Ambedkar Konaseema", "East Godavari", "Eluru", "Guntur", "Kakinada", "Krishna", "Kurnool", "Nandyal", "NTR", "Palnadu", "Parvathipuram Manyam", "Prakasam", "Sri Potti Sriramulu Nellore", "Sri Sathya Sai", "Srikakulam", "Tirupati", "Visakhapatnam", "Vizianagaram", "West Godavari", "YSR Kadapa"],
    "Arunachal Pradesh": ["Anjaw", "Bichom", "Changlang", "Dibang Valley", "East Kameng", "East Siang", "Kamle", "Keyi Panyor", "Kra Daadi", "Kurung Kumey", "Lepa Rada", "Lohit", "Longding", "Lower Dibang Valley", "Lower Siang", "Lower Subansiri", "Namsai", "Pakke Kessang", "Papum Pare", "Shi Yomi", "Siang", "Tawang", "Tirap", "Upper Siang", "Upper Subansiri", "West Kameng", "West Siang"],
    "Assam": ["Baksa", "Bajali", "Barpeta", "Biswanath", "Bongaigaon", "Cachar", "Charaideo", "Chirang", "Darrang", "Dhemaji", "Dhubri", "Dibrugarh", "Dima Hasao", "Goalpara", "Golaghat", "Hailakandi", "Hojai", "Jorhat", "Kamrup", "Kamrup Metropolitan", "Karbi Anglong", "Karimganj", "Kokrajhar", "Lakhimpur", "Majuli", "Morigaon", "Nagaon", "Nalbari", "Sivasagar", "Sonitpur", "South Salmara-Mankachar", "Tamulpur", "Tinsukia", "Udalguri", "West Karbi Anglong"],
    "Bihar": ["Araria", "Arwal", "Aurangabad", "Banka", "Begusarai", "Bhagalpur", "Bhojpur", "Buxar", "Darbhanga", "East Champaran", "Gaya", "Gopalganj", "Jamui", "Jehanabad", "Kaimur", "Katihar", "Khagaria", "Kishanganj", "Lakhisarai", "Madhepura", "Madhubani", "Munger", "Muzaffarpur", "Nalanda", "Nawada", "Patna", "Purnia", "Rohtas", "Saharsa", "Samastipur", "Saran", "Sheikhpura", "Sheohar", "Sitamarhi", "Siwan", "Supaul", "Vaishali", "West Champaran"],
    "Chhattisgarh": ["Balod", "Baloda Bazar", "Balrampur", "Bastar", "Bemetara", "Bijapur", "Bilaspur", "Dantewada", "Dhamtari", "Durg", "Gariaband", "Gaurela-Pendra-Marwahi", "Janjgir-Champa", "Jashpur", "Kabirdham", "Kanker", "Khairagarh-Chhuikhadan-Gandai", "Kondagaon", "Korba", "Korea", "Mahasamund", "Manendragarh-Chirmiri-Bharatpur", "Mohla-Manpur-Ambagarh Chowki", "Mungeli", "Narayanpur", "Raigarh", "Raipur", "Rajnandgaon", "Sakti", "Sarangarh-Bilaigarh", "Sukma", "Surajpur", "Surguja"],
    "Goa": ["North Goa", "South Goa"],
    "Gujarat": ["Ahmedabad", "Amreli", "Anand", "Aravalli", "Banaskantha", "Bharuch", "Bhavnagar", "Botad", "Chhota Udaipur", "Dahod", "Dang", "Devbhoomi Dwarka", "Gandhinagar", "Gir Somnath", "Jamnagar", "Junagadh", "Kheda", "Kutch", "Mahisagar", "Mehsana", "Morbi", "Narmada", "Navsari", "Panchmahal", "Patan", "Porbandar", "Rajkot", "Sabarkantha", "Surat", "Surendranagar", "Tapi", "Vadodara", "Valsad"],
    "Haryana": ["Ambala", "Bhiwani", "Charkhi Dadri", "Faridabad", "Fatehabad", "Gurugram", "Hisar", "Jhajjar", "Jind", "Kaithal", "Karnal", "Kurukshetra", "Mahendragarh", "Nuh", "Palwal", "Panchkula", "Panipat", "Rewari", "Rohtak", "Sirsa", "Sonipat", "Yamunanagar"],
    "Himachal Pradesh": ["Bilaspur", "Chamba", "Hamirpur", "Kangra", "Kinnaur", "Kullu", "Lahaul and Spiti", "Mandi", "Shimla", "Sirmaur", "Solan", "Una"],
    "Jharkhand": ["Bokaro", "Chatra", "Deoghar", "Dhanbad", "Dumka", "East Singhbhum", "Garhwa", "Giridih", "Godda", "Gumla", "Hazaribagh", "Jamtara", "Khunti", "Koderma", "Latehar", "Lohardaga", "Pakur", "Palamu", "Ramgarh", "Ranchi", "Sahibganj", "Seraikela Kharsawan", "Simdega", "West Singhbhum"],
    "Karnataka": ["Bagalkot", "Ballari", "Belagavi", "Bengaluru Rural", "Bengaluru Urban", "Bidar", "Chamarajanagar", "Chikkaballapura", "Chikkamagaluru", "Chitradurga", "Dakshina Kannada", "Davanagere", "Dharwad", "Gadag", "Hassan", "Haveri", "Kalaburagi", "Kodagu", "Kolar", "Koppal", "Mandya", "Mysuru", "Raichur", "Ramanagara", "Shivamogga", "Tumakuru", "Udupi", "Uttara Kannada", "Vijayanagara", "Vijayapura", "Yadgir"],
    "Kerala": ["Alappuzha", "Ernakulam", "Idukki", "Kannur", "Kasaragod", "Kollam", "Kottayam", "Kozhikode", "Malappuram", "Palakkad", "Pathanamthitta", "Thiruvananthapuram", "Thrissur", "Wayanad"],
    "Madhya Pradesh": ["Agar Malwa", "Alirajpur", "Anuppur", "Ashoknagar", "Balaghat", "Barwani", "Betul", "Bhind", "Bhopal", "Burhanpur", "Chhatarpur", "Chhindwara", "Damoh", "Datia", "Dewas", "Dhar", "Dindori", "Guna", "Gwalior", "Harda", "Indore", "Jabalpur", "Jhabua", "Katni", "Khandwa", "Khargone", "Maihar", "Mandla", "Mandsaur", "Mauganj", "Morena", "Narmadapuram", "Narsinghpur", "Neemuch", "Niwari", "Pandhurna", "Panna", "Raisen", "Rajgarh", "Ratlam", "Rewa", "Sagar", "Satna", "Sehore", "Seoni", "Shahdol", "Shajapur", "Sheopur", "Shivpuri", "Sidhi", "Singrauli", "Tikamgarh", "Ujjain", "Umaria", "Vidisha"],
    "Maharashtra": ["Ahmednagar", "Akola", "Amravati", "Aurangabad (Chhatrapati Sambhajinagar)", "Beed", "Bhandara", "Buldhana", "Chandrapur", "Dhule", "Gadchiroli", "Gondia", "Hingoli", "Jalgaon", "Jalna", "Kolhapur", "Latur", "Mumbai City", "Mumbai Suburban", "Nagpur", "Nanded", "Nandurbar", "Nashik", "Osmanabad (Dharashiv)", "Palghar", "Parbhani", "Pune", "Raigad", "Ratnagiri", "Sangli", "Satara", "Sindhudurg", "Solapur", "Thane", "Wardha", "Washim", "Yavatmal"],
    "Manipur": ["Bishnupur", "Chandel", "Churachandpur", "Imphal East", "Imphal West", "Jiribam", "Kakching", "Kamjong", "Kangpokpi", "Noney", "Pherzawl", "Senapati", "Tamenglong", "Tengnoupal", "Thoubal", "Ukhrul"],
    "Meghalaya": ["East Garo Hills", "East Jaintia Hills", "East Khasi Hills", "Eastern West Khasi Hills", "North Garo Hills", "Ri Bhoi", "South Garo Hills", "South West Garo Hills", "South West Khasi Hills", "West Garo Hills", "West Jaintia Hills", "West Khasi Hills"],
    "Mizoram": ["Aizawl", "Champhai", "Hnahthial", "Khawzawl", "Kolasib", "Lawngtlai", "Lunglei", "Mamit", "Saitual", "Serchhip", "Siaha"],
    "Nagaland": ["Chumoukedima", "Dimapur", "Kiphire", "Kohima", "Longleng", "Mokokchung", "Mon", "Niuland", "Noklak", "Peren", "Phek", "Shamator", "Tseminyu", "Tuensang", "Wokha", "Zunheboto"],
    "Odisha": ["Angul", "Balangir", "Balasore", "Bargarh", "Bhadrak", "Boudh", "Cuttack", "Deogarh", "Dhenkanal", "Gajapati", "Ganjam", "Jagatsinghpur", "Jajpur", "Jharsuguda", "Kalahandi", "Kandhamal", "Kendrapara", "Kendujhar", "Khordha", "Koraput", "Malkangiri", "Mayurbhanj", "Nabarangpur", "Nayagarh", "Nuapada", "Puri", "Rayagada", "Sambalpur", "Subarnapur", "Sundargarh"],
    "Punjab": ["Amritsar", "Barnala", "Bathinda", "Faridkot", "Fatehgarh Sahib", "Fazilka", "Ferozepur", "Gurdaspur", "Hoshiarpur", "Jalandhar", "Kapurthala", "Ludhiana", "Malerkotla", "Mansa", "Moga", "Pathankot", "Patiala", "Rupnagar", "Sahibzada Ajit Singh Nagar", "Sangrur", "Shahid Bhagat Singh Nagar", "Sri Muktsar Sahib", "Tarn Taran"],
    "Rajasthan": ["Ajmer", "Alwar", "Anupgarh", "Balotra", "Banswara", "Baran", "Barmer", "Beawar", "Bharatpur", "Bhilwara", "Bikaner", "Bundi", "Chittorgarh", "Churu", "Dausa", "Deeg", "Dholpur", "Didwana-Kuchaman", "Dudu", "Dungarpur", "Gangapur City", "Hanumangarh", "Jaipur", "Jaipur Rural", "Jaisalmer", "Jalore", "Jhalawar", "Jhunjhunu", "Jodhpur", "Jodhpur Rural", "Karauli", "Kekri", "Khairthal-Tijara", "Kota", "Kotputli-Behror", "Nagaur", "Neem Ka Thana", "Pali", "Phalodi", "Pratapgarh", "Rajsamand", "Salumbar", "Sanchore", "Sawai Madhopur", "Shahpura", "Sikar", "Sirohi", "Sri Ganganagar", "Tonk", "Udaipur"],
    "Sikkim": ["Gangtok", "Gyalshing", "Mangan", "Namchi", "Pakyong", "Soreng"],
    "Tamil Nadu": ["Ariyalur", "Chengalpattu", "Chennai", "Coimbatore", "Cuddalore", "Dharmapuri", "Dindigul", "Erode", "Kallakurichi", "Kanchipuram", "Kanyakumari", "Karur", "Krishnagiri", "Madurai", "Mayiladuthurai", "Nagapattinam", "Namakkal", "Nilgiris", "Perambalur", "Pudukkottai", "Ramanathapuram", "Ranipet", "Salem", "Sivaganga", "Tenkasi", "Thanjavur", "Theni", "Thoothukudi", "Tiruchirappalli", "Tirunelveli", "Tirupathur", "Tiruppur", "Tiruvallur", "Tiruvannamalai", "Tiruvarur", "Vellore", "Viluppuram", "Virudhunagar"],
    "Telangana": ["Adilabad", "Bhadradri Kothagudem", "Hanumakonda", "Hyderabad", "Jagtial", "Jangaon", "Jayashankar Bhupalpally", "Jogulamba Gadwal", "Kamareddy", "Karimnagar", "Khammam", "Kumuram Bheem Asifabad", "Mahabubabad", "Mahabubnagar", "Mancherial", "Medak", "Medchal-Malkajgiri", "Mulugu", "Nagarkurnool", "Nalgonda", "Narayanpet", "Nirmal", "Nizamabad", "Peddapalli", "Rajanna Sircilla", "Rangareddy", "Sangareddy", "Siddipet", "Suryapet", "Vikarabad", "Wanaparthy", "Warangal", "Yadadri Bhuvanagiri"],
    "Tripura": ["Dhalai", "Gomati", "Khowai", "North Tripura", "Sepahijala", "South Tripura", "Unakoti", "West Tripura"],
    "Uttar Pradesh": ["Agra", "Aligarh", "Ambedkar Nagar", "Amethi", "Amroha", "Auraiya", "Ayodhya", "Azamgarh", "Baghpat", "Bahraich", "Ballia", "Balrampur", "Banda", "Barabanki", "Bareilly", "Basti", "Bhadohi", "Bijnor", "Budaun", "Bulandshahr", "Chandauli", "Chitrakoot", "Deoria", "Etah", "Etawah", "Farrukhabad", "Fatehpur", "Firozabad", "Gautam Buddha Nagar", "Ghaziabad", "Ghazipur", "Gonda", "Gorakhpur", "Hamirpur", "Hapur", "Hardoi", "Hathras", "Jalaun", "Jaunpur", "Jhansi", "Kannauj", "Kanpur Dehat", "Kanpur Nagar", "Kasganj", "Kaushambi", "Kushinagar", "Lakhimpur Kheri", "Lalitpur", "Lucknow", "Maharajganj", "Mahoba", "Mainpuri", "Mathura", "Mau", "Meerut", "Mirzapur", "Moradabad", "Muzaffarnagar", "Pilibhit", "Pratapgarh", "Prayagraj", "Raebareli", "Rampur", "Saharanpur", "Sambhal", "Sant Kabir Nagar", "Shahjahanpur", "Shamli", "Shravasti", "Siddharthnagar", "Sitapur", "Sonbhadra", "Sultanpur", "Unnao", "Varanasi"],
    "Uttarakhand": ["Almora", "Bageshwar", "Chamoli", "Champawat", "Dehradun", "Haridwar", "Nainital", "Pauri Garhwal", "Pithoragarh", "Rudraprayag", "Tehri Garhwal", "Udham Singh Nagar", "Uttarkashi"],
    "West Bengal": ["Alipurduar", "Bankura", "Birbhum", "Cooch Behar", "Dakshin Dinajpur", "Darjeeling", "Hooghly", "Howrah", "Jalpaiguri", "Jhargram", "Kalimpong", "Kolkata", "Malda", "Murshidabad", "Nadia", "North 24 Parganas", "Paschim Bardhaman", "Paschim Medinipur", "Purba Bardhaman", "Purba Medinipur", "Purulia", "South 24 Parganas", "Uttar Dinajpur"],
    "Andaman and Nicobar Islands": ["Nicobar", "North and Middle Andaman", "South Andaman"],
    "Chandigarh": ["Chandigarh"],
    "Dadra and Nagar Haveli and Daman and Diu": ["Dadra and Nagar Haveli", "Daman", "Diu"],
    "Jammu and Kashmir": ["Anantnag", "Bandipora", "Baramulla", "Budgam", "Doda", "Ganderbal", "Jammu", "Kathua", "Kishtwar", "Kulgam", "Kupwara", "Poonch", "Pulwama", "Rajouri", "Ramban", "Reasi", "Samba", "Shopian", "Srinagar", "Udhampur"],
    "Ladakh": ["Kargil", "Leh"],
    "Lakshadweep": ["Lakshadweep"],
    "Delhi": ["Central Delhi", "East Delhi", "New Delhi", "North Delhi", "North East Delhi", "North West Delhi", "Shahdara", "South Delhi", "South East Delhi", "South West Delhi", "West Delhi"],
    "Puducherry": ["Karaikal", "Mahe", "Puducherry", "Yanam"],
  };

  const districtsForState = (stateName) =>
    indiaDistrictsByState[stateName] || [stateName || "Central District"];

  function populateDistrictSelect(stateName, districtSelectEl, preferredValue = "") {
    if (!districtSelectEl) return;
    const list = districtsForState(stateName);
    const matched = preferredValue && list.includes(preferredValue) ? preferredValue : list[0];
    districtSelectEl.innerHTML = list
      .map((d) => `<option value="${escapeHtml(d)}" ${d === matched ? "selected" : ""}>${escapeHtml(d)}</option>`)
      .join("");
    districtSelectEl.value = matched;
  }

  const cityPresets = {
    "Delhi NCR": { lat: 28.6139, lng: 77.209, region: "Delhi" },
    Mumbai: { lat: 19.076, lng: 72.8777, region: "Maharashtra" },
    Bengaluru: { lat: 12.9716, lng: 77.5946, region: "Karnataka" },
    Chennai: { lat: 13.0827, lng: 80.2707, region: "Tamil Nadu" },
    Hyderabad: { lat: 17.385, lng: 78.4867, region: "Telangana" },
    Pune: { lat: 18.5204, lng: 73.8567, region: "Maharashtra" },
    Jaipur: { lat: 26.9124, lng: 75.7873, region: "Rajasthan" },
    Kolkata: { lat: 22.5726, lng: 88.3639, region: "West Bengal" },
  };

  const femaleServiceIds = new Set([
    "layercut", "wolfcut", "butterflycut", "curtainfringe", "blowdry",
    "haircolor", "threading", "browdesign", "waxing", "fullarmswax",
    "manicure", "pedicure", "nailart", "nailextensions", "deepcleanse",
    "makeup", "bridaltrial", "partyhair", "bodypolish",
    "womens_hydrafacial", "womens_balayage", "womens_keratin",
    "womens_spapedi", "womens_ricawax", "womens_bridal_lounge",
  ]);
  const maleServiceIds = new Set([
    "haircut", "fade", "taper", "texturedcrop", "frenchcrop", "buzz",
    "pompadour", "colour", "beardshape", "boxedbeard", "stubble",
    "hotshave", "beardtrim", "cutbeard", "grooming",
    "mens_keratin", "mens_charcoal_facial", "mens_detan",
    "mens_scalp_ritual", "mens_pedicure", "mens_groom_vip",
  ]);

  const membershipPlan = { name: "Fresh Monthly", price: 499 };
  const emptyCustomer = {
    id: "", name: "", email: "", phone: "", gender: "",
    preferredBarberGender: "any", location: "", state: "", photo: "",
  };

  let services = [];
  let shops = [];
  let barbers = [];
  let state = {
    appointments: [], customers: [], customer: { ...emptyCustomer },
    owners: [], shops: [], shopOverrides: {}, payrollPaid: {},
    memberships: [], reviews: [], favorites: [], notifications: [],
    selectedCity: "", selectedState: "All India", barbers: [],
    promotions: [], shopStaff: {}, ownerSettings: {}, customServices: [],
    commissionRate: 3, incentivePlan: 2500, incentiveTarget: 20,
  };

  let backendReady = false;
  let backendError = "";
  let saveQueue = Promise.resolve();
  let placesEnabled = false;
  let emailConfigured = false;
  let emailDrivers = [];
  let ownerMailDiagnostics = null;
  let nearbyShopIds = null;
  let placesResults = [];
  const invitePasswords = new Map();
  let lastCreatedBarberInvite = null;
  let pendingArrivalScan = null;
  let arrivalBaselineLoaded = false;
  const knownArrivedIds = new Set();
  let activeQrStream = null;
  let activeQrTimer = null;
  let kioskPollTimer = null;

  function stopQrScanner() {
    if (activeQrTimer) {
      clearTimeout(activeQrTimer);
      activeQrTimer = null;
    }
    if (activeQrStream) {
      activeQrStream.getTracks().forEach((t) => t.stop());
      activeQrStream = null;
    }
  }

  function stopKioskPolling() {
    if (kioskPollTimer) {
      clearInterval(kioskPollTimer);
      kioskPollTimer = null;
    }
  }

  const content = document.getElementById("app-content");
  const modal = document.getElementById("booking-modal");
  const secondaryModal = document.getElementById("secondary-modal");
  const bookingForm = document.getElementById("booking-form");
  const toast = document.getElementById("toast");

  let currentView = "shops";
  let authScreenOpen = true;
  let lastCheckoutBillTotal = 0;
  let savedServicesBeforeCustom = null;
  let activeSegment = "all";
  let searchScope = "all";
  let cmdkScope = "all";
  let themeMode = (() => {
    try {
      return localStorage.getItem("fm_theme") === "light" ? "light" : "dark";
    } catch {
      return "dark";
    }
  })();
  let appointmentFilter = "all";
  let barberFilter = "all";
  let ownerTab = "overview";
  let ownerSubTab = "overview-desk";
  let ownerOpenGroup = "overview";
  const OWNER_MENU_GROUPS = [
    {
      id: "overview",
      label: "Overview & Orders",
      items: [
        ["overview-desk", "Live Stats & Controls"],
        ["overview-analytics", "7-Day Analytics"],
        ["overview-orders", "Appointments & Requests"],
      ],
    },
    {
      id: "shop",
      label: "Shop & Menu",
      items: [
        ["shop-hours", "Hours & Schedule"],
        ["shop-profile", "Profile & Services"],
        ["shop-portfolio", "Before & After Photos"],
        ["shop-pricing", "Prices & Custom Service"],
        ["shop-rules", "Happy Hour & Peak QR"],
        ["shop-register", "Register New Shop"],
      ],
    },
    {
      id: "team",
      label: "Team & Shifts",
      items: [
        ["team-add", "Add Barber & Gmail"],
        ["team-staff", "Barber Team & Shifts"],
      ],
    },
    {
      id: "promos",
      label: "Offers & Promos",
      items: [
        ["promos-create", "Create Promo Code"],
        ["promos-list", "Active Offers"],
      ],
    },
    {
      id: "payroll",
      label: "Payroll & Finance",
      items: [
        ["payroll-eod", "EOD Closing Register"],
        ["payroll-staff", "Barber Payroll & Bonus"],
        ["payroll-billing", "Commission & Plan"],
        ["payroll-incentive", "Incentive Target"],
      ],
    },
  ];
  let loginRole = "customer";
  let authMode = "signin";
  let currentUser = null;
  let signedInOwnerId = "";
  let signedInBarberId = "";
  let currentOwnerShopId = "";
  let selectedShopId = "";
  let selectedShopDetailId = null;
  let locationCoordinates = null;
  let capturedLocation = null;
  let pincodeQuery = "";
  let directoryListings = [];
  let demoSeedEnabled = false;
  let razorpayEnabled = false;
  let directoryMeta = { liveSource: "curated_fallback", count: 0, loading: false };
  let directorySegment = "all";
  let pendingClaimDirectory = null;
  let shopSearch = "";
  let stateFilter = "All India";
  let districtFilter = "";
  let manualAllIndiaSelected = false;
  let hadSavedLoc = false;
  let serviceCategory = "All";
  let discoveryCategory = "All";
  let discoveryShortcut = ""; // feature 4: active category shortcut
  let dirRatings = {}; // feature 1: { listingId: { avg, count } }
  let lastDirectorySearchQuery = "";
  let discoveryFilters = {
    minRating: 0,
    offersOnly: false,
    openNow: false,
    maxPrice: 0,
    favoritesOnly: false,
    maxDistanceKm: 0,
    verifiedPhoneOnly: false,
    specialtyChip: "",
    sort: "recommended",
    viewMode: "grid",
  };
  let selectedMapShopId = "";
  let bookingCart = { shopId: "", serviceIds: [], promoCode: "" };
  let availableSlotsCache = [];
  let toastTimer;
  let searchTimer;
  let eventSource = null;
  let sseRefreshTimer = null;

  function tr(key, fallback) {
    return window.FM_I18N?.t ? window.FM_I18N.t(key, fallback) : fallback || key;
  }

  function initLanguageSwitchers() {
    window.FM_I18N?.applyDomTranslations();
  }

  function saveLocationPrefs() {
    try {
      const payload = {
        locationCoordinates,
        capturedLocation,
        pincodeQuery,
        stateFilter,
        districtFilter,
        manualAllIndiaSelected,
      };
      localStorage.setItem("fm_saved_location", JSON.stringify(payload));
    } catch {}
  }

  function clearSavedLocationPrefs() {
    try {
      localStorage.removeItem("fm_saved_location");
    } catch {}
  }

  function loadSavedLocationPrefs() {
    try {
      const raw = localStorage.getItem("fm_saved_location");
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        if (parsed.locationCoordinates && Number.isFinite(Number(parsed.locationCoordinates.latitude)) && Number.isFinite(Number(parsed.locationCoordinates.longitude))) {
          locationCoordinates = parsed.locationCoordinates;
        }
        if (parsed.capturedLocation && typeof parsed.capturedLocation === "object") {
          capturedLocation = parsed.capturedLocation;
        }
        if (typeof parsed.pincodeQuery === "string") pincodeQuery = parsed.pincodeQuery;
        if (typeof parsed.stateFilter === "string" && parsed.stateFilter) stateFilter = parsed.stateFilter;
        if (typeof parsed.districtFilter === "string") districtFilter = parsed.districtFilter;
        manualAllIndiaSelected = Boolean(parsed.manualAllIndiaSelected);
        return Boolean(
          locationCoordinates ||
          capturedLocation ||
          pincodeQuery ||
          (stateFilter && stateFilter !== "All India") ||
          manualAllIndiaSelected
        );
      }
    } catch {}
    return false;
  }

  function updateTopbarLocationPill() {
    const label = document.getElementById("topbar-location-text");
    if (!label) return;
    if (capturedLocation?.city || capturedLocation?.area) {
      const place = capturedLocation.area && capturedLocation.city && capturedLocation.area !== capturedLocation.city
        ? `${capturedLocation.area}, ${capturedLocation.city}`
        : (capturedLocation.city || capturedLocation.area);
      const pin = capturedLocation.pincode ? ` · ${capturedLocation.pincode}` : "";
      label.textContent = `${place}${pin}`;
      return;
    }
    if (locationCoordinates) {
      label.textContent = `GPS ${locationCoordinates.latitude.toFixed(3)}, ${locationCoordinates.longitude.toFixed(3)}`;
      return;
    }
    if (stateFilter && stateFilter !== "All India") {
      label.textContent = `${districtFilter ? `${districtFilter}, ${stateFilter}` : stateFilter} · Change PIN`;
      return;
    }
    label.textContent = "All India · Set GPS / PIN";
  }

  const dateOffset = (days) => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 10);
  };

  async function apiRequest(url, options = {}) {
    const headers = { Accept: "application/json", ...(options.headers || {}) };
    if (options.body !== undefined) headers["Content-Type"] = "application/json";
    const response = await fetch(url, {
      ...options,
      headers,
      credentials: "same-origin",
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const err = new Error(data.error || `Request failed (${response.status}).`);
      err.status = response.status;
      err.data = data;
      throw err;
    }
    return data;
  }

  function resolvedServicePhoto(service) {
    if (service.photo) return service.photo;
    const aud = serviceAudience(service);
    if (aud === "male") {
      if (service.category === "Beard") return "/assets/images/mens-beard-shave.jpg";
      if (["Face", "Spa", "Care"].includes(service.category)) return "/assets/images/mens-facial-spa.jpg";
      return "/assets/images/mens-fade-haircut.jpg";
    }
    if (aud === "female") {
      if (service.category === "Nails") return "/assets/images/womens-nails-pedicure.jpg";
      if (["Makeup", "Bridal & Events"].includes(service.category)) return "/assets/images/womens-bridal-makeup.jpg";
      if (["Face", "Threading", "Waxing"].includes(service.category)) return "/assets/images/womens-facial-glow.jpg";
      return "/assets/images/womens-hair-styling.jpg";
    }
    return servicePhotos[service.category] || "/assets/images/salon-lounge-cover.jpg";
  }

  function applyTheme(mode) {
    themeMode = mode === "dark" ? "dark" : "light";
    document.documentElement.dataset.theme = themeMode;
    try {
      localStorage.setItem("fm_theme", themeMode);
    } catch {}
    const btn = document.getElementById("theme-toggle");
    if (btn) {
      btn.title = themeMode === "dark" ? "Switch to Light mode" : "Switch to Dark mode";
      btn.setAttribute("aria-pressed", String(themeMode === "dark"));
      btn.innerHTML =
        themeMode === "dark"
          ? '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="1.7"/><path d="M12 3v2m0 14v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M3 12h2m14 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>'
          : '<svg viewBox="0 0 24 24" fill="none"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 7 7 0 1 0 20 14.5Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>';
    }
  }
  applyTheme(themeMode);

  function openAuthScreen(role = "customer", mode = "signin", toastMessage = "") {
    authScreenOpen = true;
    selectLoginRole(role);
    if (mode && (mode === "signup" || mode === "owner-signup" || mode === "signin")) {
      setAuthMode(mode);
    }
    render();
    const shell = document.getElementById("login-shell");
    if (shell) {
      shell.classList.remove("anim-play");
      void shell.offsetWidth;
      shell.classList.add("anim-play");
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (toastMessage) showToast(toastMessage);
  }

  function closeAuthScreen() {
    authScreenOpen = false;
    render();
  }

  function applyBootstrap(data) {
    const previousShopId = selectedShopId;
    const previousOwnerShopId = currentOwnerShopId;
    state = data.state;
    state.customer = state.customer || { ...emptyCustomer };
    state.customers = state.customers || [];
    state.owners = state.owners || [];
    state.shopStaff = state.shopStaff || {};
    state.customServices = state.customServices || [];
    state.reviews = state.reviews || [];
    state.favorites = state.favorites || [];
    state.notifications = state.notifications || [];
    shops = state.shops || [];
    barbers = state.barbers || [];
    const catalog = (data.catalog || []).map((service) => ({
      ...service,
      photo: resolvedServicePhoto(service),
    }));
    const custom = state.customServices.map((service) => ({
      ...service,
      photo: resolvedServicePhoto(service),
    }));
    services = [...catalog, ...custom];
    backendReady = true;
    backendError = "";
    placesEnabled = Boolean(data.placesEnabled);
    emailConfigured = Boolean(data.emailConfigured);
    emailDrivers = Array.isArray(data.emailDrivers) ? data.emailDrivers : [];
    demoSeedEnabled = Boolean(data.demoSeedEnabled);
    razorpayEnabled = Boolean(data.razorpayEnabled);
    currentUser = data.user?.role || null;
    if (currentUser) authScreenOpen = false;
    signedInOwnerId = data.user?.role === "owner" ? data.user.id : "";
    signedInBarberId = data.user?.role === "barber" ? data.user.id : "";
    if (currentUser === "barber" || currentUser === "owner") {
      const arrivedNow = (state.appointments || []).filter((a) => a.arrivedAt && a.status === "confirmed");
      if (arrivalBaselineLoaded) {
        const newlyArrived = arrivedNow.filter((a) => !knownArrivedIds.has(a.id));
        if (newlyArrived.length) {
          playArrivalChime();
          const first = newlyArrived[0];
          showToast(`${first.customer} arrived at the shop${first.arrivalMethod === "qr" ? " (QR)" : ""}! Ready to start chair.`);
        }
      }
      knownArrivedIds.clear();
      arrivedNow.forEach((a) => knownArrivedIds.add(a.id));
      arrivalBaselineLoaded = true;
    } else {
      knownArrivedIds.clear();
      arrivalBaselineLoaded = false;
    }
    const ownerShopIds = state.owners[0]?.shopIds || [];
    currentOwnerShopId = ownerShopIds.includes(previousOwnerShopId)
      ? previousOwnerShopId
      : ownerShopIds[0] || "";
    selectedShopId = shops.some((shop) => shop.id === previousShopId)
      ? previousShopId
      : shops[0]?.id || "";
    if (currentUser === "customer") {
      if (!manualAllIndiaSelected && !hadSavedLoc) {
        if ((!stateFilter || stateFilter === "All India") && state.customer.state) {
          stateFilter = state.customer.state;
        }
        if (
          !districtFilter &&
          !locationCoordinates &&
          !capturedLocation &&
          state.customer.location &&
          stateFilter === state.customer.state
        ) {
          districtFilter = state.customer.location;
        }
      }
    } else if (!manualAllIndiaSelected && (!stateFilter || stateFilter === "All India")) {
      stateFilter = state.customer.state || state.selectedState || "All India";
    }
    if (currentUser) connectEvents();
    else disconnectEvents();
  }

  function connectEvents() {
    if (eventSource || typeof EventSource === "undefined") return;
    eventSource = new EventSource("/api/events");
    const refresh = () => {
      clearTimeout(sseRefreshTimer);
      sseRefreshTimer = setTimeout(async () => {
        try {
          const data = await apiRequest("/api/bootstrap");
          applyBootstrap(data);
          render();
        } catch {}
      }, 220);
    };
    eventSource.addEventListener("booking.created", refresh);
    eventSource.addEventListener("booking.updated", refresh);
    eventSource.addEventListener("review.created", refresh);
    eventSource.addEventListener("membership.updated", refresh);
    eventSource.addEventListener("notification", (evt) => {
      try {
        const notif = JSON.parse(evt.data);
        if (notif?.title) showToast(`${notif.title}: ${notif.body}`);
      } catch {}
      refresh();
    });
    eventSource.onerror = () => {
      const pill = document.getElementById("live-sync-pill");
      if (pill) pill.title = "Reconnecting live sync…";
    };
    eventSource.onopen = () => {
      const pill = document.getElementById("live-sync-pill");
      if (pill) pill.title = "Real-time updates active";
    };
  }

  function disconnectEvents() {
    clearTimeout(sseRefreshTimer);
    sseRefreshTimer = 0;
    if (eventSource) {
      eventSource.close();
      eventSource = null;
    }
  }

  const escapeHtml = (value) =>
    String(value ?? "").replace(/[&<>"']/g, (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]),
    );

  const safeImageUrl = (value) => {
    const raw = String(value || "").trim();
    if (!raw) return "";
    if (/^\/(uploads|assets\/images)\/[a-zA-Z0-9._-]+$/.test(raw)) return raw;
    if (/^data:image\/(?:png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/i.test(raw)) return raw;
    try {
      const url = new URL(raw, window.location.href);
      return url.protocol === "https:" || url.origin === window.location.origin ? url.href : "";
    } catch {
      return "";
    }
  };

  const shopCoverPhoto = (shop) =>
    safeImageUrl(shop?.photo) || "/assets/images/salon-lounge-cover.jpg";

  const imageFrame = (url, className, alt, fallback) => {
    const src = safeImageUrl(url);
    return `<div class="photo-frame ${className}"><span class="photo-fallback">${escapeHtml(fallback)}</span>${
      src
        ? `<img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.hidden=true">`
        : ""
    }</div>`;
  };

  const ownerShops = () => shops.filter((shop) => shop.ownerId === signedInOwnerId);
  const ownerBarbers = () =>
    barbers.filter(
      (barber) =>
        barber.active !== false &&
        (barber.ownerId === signedInOwnerId ||
          ownerShops().some((shop) => shopBarberIds(shop).includes(barber.id))),
    );

  const signupStateEl = document.getElementById("signup-state");
  const signupDistrictEl = document.getElementById("signup-location");
  if (signupStateEl) {
    signupStateEl.innerHTML = indiaRegions
      .map((region) => `<option value="${escapeHtml(region)}">${escapeHtml(region)}</option>`)
      .join("");
    signupStateEl.value = "West Bengal";
    populateDistrictSelect(signupStateEl.value, signupDistrictEl, "Kolkata");
  }

  const serviceFor = (id, shopId) => {
    const service = services.find((item) => item.id === id) || services[0] || {
      id, name: id, price: 0, duration: 30, category: "Hair", description: "",
    };
    const shop = shopId ? shops.find((item) => item.id === shopId) : null;
    const price =
      shop && shop.servicePrices && Number.isFinite(Number(shop.servicePrices[id]))
        ? Number(shop.servicePrices[id])
        : service.price;
    return { ...service, price };
  };

  const appointmentServices = (appointment) => {
    const ids =
      Array.isArray(appointment.serviceIds) && appointment.serviceIds.length
        ? appointment.serviceIds
        : [appointment.serviceId];
    return ids.map((id) =>
      id === "custom-cut"
        ? {
            id: "custom-cut",
            name: appointment.referenceLabel || "Custom Cut",
            price: Number(appointment.price) || 0,
            duration: Number(appointment.durationMinutes) || 45,
            category: "Custom",
            description: "Custom style quoted by barber",
          }
        : serviceFor(id, appointment.shopId),
    );
  };

  const appointmentAmount = (appointment) =>
    Number.isFinite(Number(appointment.price))
      ? Number(appointment.price)
      : serviceFor(appointment.serviceId, appointment.shopId).price;

  const servicesForShop = (shop) => {
    if (!shop) return [];
    const custom = (state.customServices || []).filter((service) => service.shopId === shop.id);
    const customIds = new Set(custom.map((service) => service.id));
    return [
      ...services.filter(
        (service) => (shop.services || []).includes(service.id) && !customIds.has(service.id),
      ),
      ...custom,
    ];
  };

  const serviceAudience = (service) => {
    if (["male", "female", "all"].includes(service.audience)) return service.audience;
    if (
      femaleServiceIds.has(service.id) ||
      ["threading", "waxing", "nails", "makeup", "bridal"].includes(
        String(service.category).toLowerCase(),
      )
    )
      return "female";
    if (maleServiceIds.has(service.id) || String(service.category).toLowerCase() === "beard")
      return "male";
    return "all";
  };

  const activeBrowseGender = () => {
    if (currentUser === "customer" && ["male", "female", "nonbinary", "unspecified"].includes(state.customer.gender)) {
      return state.customer.gender;
    }
    return activeSegment === "male" || activeSegment === "female" ? activeSegment : "all";
  };

  const servicesForGender = (list, gender = activeBrowseGender()) => {
    if (gender === "all" || gender === "nonbinary" || gender === "unspecified") return list;
    if (gender === "male" || gender === "female") {
      return list.filter(
        (service) => serviceAudience(service) === gender || serviceAudience(service) === "all",
      );
    }
    return list;
  };

  const servicesForCustomer = (shop) => servicesForGender(servicesForShop(shop));
  const genderCatalogLabel = () => {
    const g = activeBrowseGender();
    return g === "female"
      ? "women's"
      : g === "male"
        ? "men's"
        : g === "nonbinary" || g === "unspecified" || g === "all"
          ? "men's & women's"
          : "";
  };

  const customerShopListings = () => {
    const g = activeBrowseGender();
    return shops.filter(
      (shop) => !["male", "female"].includes(g) || servicesForCustomer(shop).length > 0,
    );
  };

  function shopSupportsWing(shop, wing) {
    if (!wing || wing === "all" || wing === "registered") return true;
    const explicitAud = String(shop?.audience || "").toLowerCase();
    if (explicitAud === "male") return wing === "male";
    if (explicitAud === "female") return wing === "female";
    const svcs = servicesForShop(shop);
    const hasTarget = svcs.some((s) => serviceAudience(s) === wing);
    const hasOpposite = svcs.some((s) => serviceAudience(s) === (wing === "male" ? "female" : "male"));
    const hasUnisex = svcs.some((s) => serviceAudience(s) === "all");
    return hasTarget || (!hasOpposite && hasUnisex);
  }

  function normalizeAreaToken(val) {
    return String(val || "")
      .toLowerCase()
      .replace(/\b(urban|rural|suburban|city|district|metropolitan|ncr)\b/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function shopMatchesLocalArea(shop, areaName) {
    const raw = String(areaName || "").trim().toLowerCase();
    if (!raw) return false;
    const haystack = `${shop.area || ""} ${shop.city || ""} ${shop.address || ""} ${shop.region || ""}`.toLowerCase();
    if (haystack.includes(raw)) return true;
    const norm = normalizeAreaToken(raw);
    if (norm.length >= 3 && haystack.includes(norm)) return true;
    const shopCityNorm = normalizeAreaToken(shop.city || "");
    if (shopCityNorm.length >= 3 && raw.includes(shopCityNorm)) return true;
    const stopWords = new Set(["east", "west", "north", "south", "central", "new", "old", "upper", "lower"]);
    const words = norm.split(/\s+/).filter((w) => w.length >= 4 && !stopWords.has(w));
    return words.some((w) => haystack.includes(w));
  }

  function currentLocalAreaLabel() {
    if (capturedLocation?.area || capturedLocation?.city || capturedLocation?.district) {
      const place = capturedLocation.area && capturedLocation.city && capturedLocation.area !== capturedLocation.city
        ? `${capturedLocation.area}, ${capturedLocation.city}`
        : (capturedLocation.city || capturedLocation.district || capturedLocation.area);
      return capturedLocation.pincode ? `${place} (${capturedLocation.pincode})` : place;
    }
    if (capturedLocation?.pincode) return `PIN ${capturedLocation.pincode}`;
    if (locationCoordinates) return "your GPS area";
    if (manualAllIndiaSelected || (stateFilter === "All India" && !districtFilter && !locationCoordinates && !capturedLocation)) {
      return "All India";
    }
    if (districtFilter && stateFilter !== "All India") return `${districtFilter}, ${stateFilter}`;
    if (stateFilter && stateFilter !== "All India") return stateFilter;
    return "All India";
  }

  const barberFor = (id) =>
    barbers.find((barber) => barber.id === id) || {
      id: "", name: "Barber", initials: "FM", specialty: "", gender: "", rating: "New", reviews: 0,
    };

  const shopFor = (id) =>
    shops.find((shop) => shop.id === id) || {
      id: "", name: "Registered shop", city: "", area: "", region: "",
      services: [], barberIds: [], servicePrices: {}, closedDays: [],
    };

  const shopBarberIds = (shop) => {
    if (!shop) return [];
    const ids =
      state.shopStaff && Array.isArray(state.shopStaff[shop.id])
        ? state.shopStaff[shop.id]
        : shop.barberIds || [];
    return ids.filter((id) =>
      barbers.some((barber) => barber.id === id && barber.active !== false),
    );
  };

  const barbersForShop = (shop, gender = state.customer.preferredBarberGender || "any") => {
    const team = shopBarberIds(shop).map(barberFor);
    if (gender === "any") return team;
    const matched = team.filter((barber) => barber.gender === gender);
    // Never lock customers out when shop barbers don't specify a gender or none match strictly
    return matched.length ? matched : team;
  };

  const shopForAppointment = (appointment) =>
    shops.find((shop) => shop.id === appointment.shopId) ||
    shops.find((shop) => (shop.barberIds || []).includes(appointment.barberId)) || {
      id: "", name: "Registered shop", city: "",
    };

  const regionForCity = (city) => {
    const preset = {
      "Delhi NCR": "Delhi", Mumbai: "Maharashtra", Bengaluru: "Karnataka",
      Chennai: "Tamil Nadu", Hyderabad: "Telangana", Pune: "Maharashtra",
    }[city];
    if (preset) return preset;
    const found = indiaRegions.find((stateName) => districtsForState(stateName).includes(city));
    return found || "Delhi";
  };

  const isOwner = () => currentUser === "owner" || currentUser === "admin";
  const currentRoleLabel = () =>
    currentUser === "customer" ? "Customer" : currentUser === "barber" ? "Barber" : "Shop owner";

  const activePromotionsForShop = (shopId) => {
    const today = dateOffset(0);
    return (state.promotions || []).filter(
      (p) => p.shopId === shopId && (!p.ends || p.ends >= today),
    );
  };

  const isShopOpenNow = (shop) => {
    const now = new Date();
    const dayName = now.toLocaleDateString("en-US", { weekday: "short" }).toLowerCase();
    const closed = Array.isArray(shop.closedDays) ? shop.closedDays.map((d) => String(d).toLowerCase()) : [];
    if (closed.includes(dayName)) return false;
    const toMin = (hhmm) => {
      const [h, m] = String(hhmm || "09:00").split(":").map(Number);
      return h * 60 + m;
    };
    const nowMin = now.getHours() * 60 + now.getMinutes();
    return nowMin >= toMin(shop.openTime || "09:00") && nowMin < toMin(shop.closeTime || "20:30");
  };

  // Feature 2: smart hours parser for directory/unlisted cards (24h, AM/PM, 24/7, overnight)
  const isDirectoryOpenNow = (openHoursStr) => {
    const str = String(openHoursStr || "09:30–20:30").trim();
    if (!str || /24\s*\/\s*7/i.test(str)) return true;
    const now = new Date();
    const dayTwo = ["su", "mo", "tu", "we", "th", "fr", "sa"][now.getDay()];
    if (new RegExp(`\\b${dayTwo}\\s+off\\b`, "i").test(str)) return false;
    const match = str.match(/(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)\s*[–—\-~]\s*(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)/i);
    if (!match) return true;
    const toMin = (token) => {
      const m = String(token).trim().match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/i);
      if (!m) return null;
      let h = Number(m[1]);
      const min = Number(m[2] || 0);
      const mer = (m[3] || "").toLowerCase();
      if (mer === "pm" && h < 12) h += 12;
      if (mer === "am" && h === 12) h = 0;
      return h * 60 + min;
    };
    const startMin = toMin(match[1]);
    const endMin = toMin(match[2]);
    if (startMin === null || endMin === null) return true;
    const nowMin = now.getHours() * 60 + now.getMinutes();
    if (endMin < startMin) return nowMin >= startMin || nowMin < endMin;
    return nowMin >= startMin && nowMin < endMin;
  };

  // Feature 4: unified category shortcut matcher across registered & directory listings
  const DISCOVERY_SHORTCUTS = [
    { key: "", icon: "✨", label: "All Salons" },
    { key: "haircut", icon: "✂️", label: "Haircut" },
    { key: "beard", icon: "🧔", label: "Beard" },
    { key: "facial", icon: "💆", label: "Facial & Spa" },
    { key: "bridal", icon: "💍", label: "Bridal" },
    { key: "makeup", icon: "💄", label: "Makeup" },
    { key: "nails", icon: "💅", label: "Nails" },
  ];

  const SHORTCUT_RULES = {
    haircut: { rx: /(hair|cut|fade|trim|blowout|blow|style|layer|salon|saloon|barber|unisex)/ },
    beard: { excludeAud: "female", rx: /(beard|shave|moustache|gents|barber|unisex)/ },
    facial: { rx: /(facial|face|glow|skin|spa|clean|detox|hydra|massage|beauty\s*parl)/ },
    bridal: { excludeAud: "male", matchAud: "female", rx: /(bridal|bride|wedding|mehendi|ladies|women|beauty\s*parl)/ },
    makeup: { excludeAud: "male", matchAud: "female", rx: /(makeup|make.up|cosmetic|glam|ladies|beauty\s*parl)/ },
    nails: { rx: /(nail|pedicure|manicure)/ },
  };

  function matchesDiscoveryShortcut(blob, audience, shortcutKey) {
    if (!shortcutKey) return true;
    const rule = SHORTCUT_RULES[shortcutKey];
    if (!rule) return true;
    if (rule.excludeAud && audience === rule.excludeAud) return false;
    if (rule.matchAud && audience === rule.matchAud) return true;
    return rule.rx.test(String(blob || "").toLowerCase());
  }

  function ratingForDirectoryItem(item) {
    const cached = dirRatings[item.id];
    if (cached && cached.count > 0) return cached;
    if (Number(item.ratingCount) > 0 && Number.isFinite(Number(item.rating))) {
      return { avg: Number(item.rating), count: Number(item.ratingCount) };
    }
    return null;
  }

  const completedVisitsThisMonth = (barberId) => {
    const month = new Date().toISOString().slice(0, 7);
    return state.appointments.filter(
      (item) =>
        item.barberId === barberId &&
        item.status === "completed" &&
        item.date.slice(0, 7) === month,
    ).length;
  };

  const currentOwnerSettings = () =>
    (state.ownerSettings && state.ownerSettings[signedInOwnerId]) || {
      amount: state.incentivePlan || 2500,
      target: state.incentiveTarget || 20,
    };

  const barberIncentive = (barberId) => {
    const settings = currentOwnerSettings();
    return completedVisitsThisMonth(barberId) >= Number(settings.target || 0)
      ? Number(settings.amount || 0)
      : 0;
  };

  const money = (value) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency", currency: "INR", maximumFractionDigits: 0,
    }).format(Number(value) || 0);

  const initials = (name) =>
    String(name || "")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0] || "")
      .join("")
      .toUpperCase();

  const localDate = (date) => new Date(`${date}T12:00:00`);
  const displayDate = (date) =>
    localDate(date).toLocaleDateString("en-IN", {
      weekday: "short", month: "short", day: "numeric",
    });

  const dateTile = (date) =>
    `<div class="date-tile"><strong>${localDate(date).getDate()}</strong><span>${localDate(date).toLocaleDateString("en-IN", { month: "short" })}</span></div>`;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 3200);
  }

  function statusPill(status) {
    const labels = {
      pending: "Requested",
      quote_sent: "Price Quoted",
      confirmed: "Confirmed",
      in_progress: "In Chair",
      completed: "Completed",
      cancelled: "Cancelled",
    };
    return `<span class="status status-${escapeHtml(status)}">${escapeHtml(labels[status] || status)}</span>`;
  }

  function barberGenderLabel(gender) {
    return (
      { female: "Woman barber", male: "Man barber", nonbinary: "Non-binary barber" }[gender] ||
      "Gender not shared"
    );
  }

  function saveState() {
    if (!backendReady) {
      showToast(backendError || "Server unavailable. Changes were not saved.");
      return Promise.resolve(false);
    }
    const snapshot = JSON.parse(JSON.stringify(state));
    saveQueue = saveQueue
      .catch(() => false)
      .then(async () => {
        const result = await apiRequest("/api/state", {
          method: "PUT",
          body: { state: snapshot },
        });
        applyBootstrap(result);
        render();
        return true;
      })
      .catch(async (error) => {
        showToast(error.message || "Could not save changes.");
        try {
          applyBootstrap(await apiRequest("/api/bootstrap"));
          render();
        } catch (refreshError) {
          backendReady = false;
          backendError = refreshError.message;
        }
        return false;
      });
    return saveQueue;
  }

  function updateCartBar() {
    const bar = document.getElementById("booking-cart-bar");
    if (!bar) return;
    const active =
      currentUser === "customer" &&
      modal.hidden &&
      secondaryModal.hidden &&
      cmdkModal.hidden &&
      bookingCart.shopId &&
      bookingCart.serviceIds.length > 0 &&
      (currentView === "services" || Boolean(selectedShopDetailId));
    bar.hidden = !active;
    document.body.classList.toggle("has-cart", active);
    if (!active) return;
    const shop = shopFor(bookingCart.shopId);
    const items = bookingCart.serviceIds.map((id) => serviceFor(id, shop.id));
    const total = items.reduce((s, item) => s + item.price, 0);
    const duration = items.reduce((s, item) => s + (Number(item.duration) || 30), 0);
    document.getElementById("cart-bar-summary").textContent =
      `${items.length} ${items.length === 1 ? "service" : "services"} · ${duration} min · ${money(total)}`;
    document.getElementById("cart-bar-sub").textContent =
      `${shop.name}${bookingCart.promoCode ? ` · Promo ${bookingCart.promoCode}` : ""}`;
    window.FadeLuxury3D?.onCartSync?.();
  }

  function renderNotifications() {
    const unread = (state.notifications || []).filter((n) => !n.read).length;
    const badge = document.getElementById("notif-badge");
    const drawer = document.getElementById("notif-drawer");
    if (badge) {
      badge.textContent = String(unread);
      badge.hidden = unread === 0;
    }
    if (drawer) {
      const list = state.notifications || [];
      drawer.innerHTML = `
        <div class="notif-head">
          <strong>Notifications</strong>
          ${list.length ? `<button class="text-button" type="button" data-mark-notif-read>Mark all read</button>` : ""}
        </div>
        <div class="notif-list">
          ${
            list.length
              ? list
                  .map(
                    (n) => `<div class="notif-item ${n.read ? "" : "unread"}">
                      <strong>${escapeHtml(n.title)}</strong>
                      <p>${escapeHtml(n.body)}</p>
                      <small>${new Date(n.createdAt).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}</small>
                    </div>`,
                  )
                  .join("")
              : `<div class="empty-state" style="padding:18px">No notifications yet.</div>`
          }
        </div>
      `;
    }
  }

  function setView(view) {
    if (!currentUser && (view === "customer" || view === "barber")) {
      openAuthScreen(
        view === "barber" ? "owner" : "customer",
        "signin",
        view === "barber"
          ? "Sign in as a partner or barber to open your dashboard."
          : "Sign in or join free to view your bookings and check-in PINs.",
      );
      return;
    }
    if (isOwner() || currentUser === "barber") view = "barber";
    else if (view === "barber") return;
    if (view === "services" && !selectedShopDetailId) {
      if (selectedShopId) {
        selectedShopDetailId = selectedShopId;
      } else {
        currentView = "shops";
        render();
        showToast("Choose a shop first to see its services and barber team.");
        return;
      }
    }
    const keepShopSelection = view === "services";
    selectedShopDetailId = keepShopSelection ? selectedShopId : null;
    currentView = ["services", "customer", "barber", "facilities"].includes(view) ? view : "shops";
    document.querySelectorAll(".nav [data-view], #mobile-bottom-nav [data-view]").forEach((button) =>
      button.classList.toggle("active", button.dataset.view === currentView),
    );
    render();
    window.scrollTo(0, 0);
  }

  function render() {
    const signedIn = Boolean(currentUser);
    const showAuth = !signedIn && authScreenOpen;
    document.getElementById("login-shell").hidden = !showAuth;
    document.getElementById("shop-app").hidden = showAuth;
    if (showAuth) {
      updateCartBar();
      window.FM_I18N?.applyDomTranslations();
      syncAuthCopyForRole(loginRole);
      return;
    }
    const browseMode = !signedIn || currentUser === "customer";
    document.getElementById("crumb").textContent =
      isOwner() || currentUser === "barber" || currentView === "barber"
        ? `${currentRoleLabel()} dashboard`
        : currentView === "facilities"
          ? "Men's & Women's Facilities"
          : currentView === "services"
            ? "Services"
            : currentView === "customer"
              ? "My bookings"
              : selectedShopDetailId
                ? shopFor(selectedShopDetailId).name
                : "Explore";

    document.querySelector('.nav [data-view="shops"]').hidden = !browseMode;
    document.querySelector('.nav [data-view="facilities"]').hidden = !browseMode;
    document.querySelector('.nav [data-view="customer"]').hidden = !signedIn || currentUser !== "customer";
    document.querySelector('.nav [data-view="services"]').hidden = !browseMode || !selectedShopDetailId;
    document.querySelector('.nav [data-view="barber"]').hidden = !signedIn || currentUser === "customer" || isOwner();

    const ownerNavHost = document.getElementById("owner-sidebar-menu");
    if (ownerNavHost) {
      if (isOwner()) {
        ownerNavHost.hidden = false;
        const ownedCount = ownerShops().length;
        if (ownedCount === 0 && ownerSubTab === "overview-desk") {
          ownerTab = "shop";
          ownerSubTab = "shop-register";
          ownerOpenGroup = "shop";
        }
        ownerNavHost.innerHTML = OWNER_MENU_GROUPS.map((group) => {
          const isOpen = ownerOpenGroup === group.id || ownerTab === group.id;
          return `<div class="owner-nav-group ${isOpen ? "is-open" : ""}" data-owner-group="${escapeHtml(group.id)}">
            <button class="owner-nav-trigger ${ownerTab === group.id ? "active" : ""}" type="button" data-owner-group-toggle="${escapeHtml(group.id)}" aria-expanded="${isOpen ? "true" : "false"}">
              <span>${escapeHtml(group.label)}</span>
              <span class="owner-nav-caret" aria-hidden="true">${isOpen ? "▾" : "▸"}</span>
            </button>
            <div class="owner-nav-sublist" ${isOpen ? "" : "hidden"}>
              ${group.items
                .map(
                  ([subId, subLabel]) => `<button class="owner-sub-btn ${ownerSubTab === subId ? "active" : ""}" type="button" data-owner-nav="${escapeHtml(group.id)}:${escapeHtml(subId)}">${escapeHtml(subLabel)}</button>`,
                )
                .join("")}
            </div>
          </div>`;
        }).join("");
      } else {
        ownerNavHost.hidden = true;
        ownerNavHost.innerHTML = "";
      }
    }

    const signedInBarber = barbers.find((barber) => barber.id === signedInBarberId);
    document.getElementById("profile-name").textContent = !signedIn
      ? "Guest Explorer"
      : currentUser === "customer"
        ? state.customer.name
        : currentUser === "barber"
          ? signedInBarber?.name || "Barber"
          : state.owners.find((owner) => owner.id === signedInOwnerId)?.name || "Shop owner";
    document.getElementById("profile-role").textContent = signedIn ? currentRoleLabel() : "Browse menus & shops";
    const avatarEl = document.getElementById("profile-avatar");
    const avatarInitials = !signedIn
      ? "FM"
      : currentUser === "customer"
        ? initials(state.customer.name) || "FM"
        : signedInBarber?.initials || "FM";
    const customerAvatarUrl = currentUser === "customer" ? safeImageUrl(state.customer?.photo) : "";
    if (avatarEl) {
      if (customerAvatarUrl) {
        avatarEl.classList.add("has-photo");
        avatarEl.innerHTML = `<img src="${escapeHtml(customerAvatarUrl)}" alt="${escapeHtml(state.customer.name || "Profile")}" referrerpolicy="no-referrer" />`;
        const avatarImg = avatarEl.querySelector("img");
        if (avatarImg) {
          avatarImg.addEventListener("error", () => {
            avatarEl.classList.remove("has-photo");
            avatarEl.textContent = avatarInitials;
          });
        }
      } else {
        avatarEl.classList.remove("has-photo");
        avatarEl.textContent = avatarInitials;
      }
    }
    const sidebarProfileEl = document.querySelector(".sidebar .profile");
    if (sidebarProfileEl) {
      const clickable = currentUser === "customer";
      sidebarProfileEl.classList.toggle("is-clickable", clickable);
      sidebarProfileEl.setAttribute("role", clickable ? "button" : "presentation");
      sidebarProfileEl.setAttribute("tabindex", clickable ? "0" : "-1");
      sidebarProfileEl.title = clickable ? "Open profile menu & settings" : "";
    }
    const sessionRoleEl = document.getElementById("session-role");
    if (sessionRoleEl) {
      sessionRoleEl.textContent = signedIn
        ? currentRoleLabel()
        : tr("topbar.guestBrowsing", "Guest browsing");
      const clickable = currentUser === "customer";
      sessionRoleEl.classList.toggle("is-clickable", clickable);
      sessionRoleEl.title = clickable ? "Open profile menu & settings" : "";
    }

    document.getElementById("account-button").hidden = currentUser !== "customer";
    document.getElementById("logout-button").hidden = !signedIn;
    document.getElementById("notif-wrap").hidden = !signedIn;
    document.getElementById("live-sync-pill").hidden = !signedIn;
    const signInCtaBtn = document.getElementById("signin-cta-button");
    const partnerLoginBtn = document.getElementById("partner-login-button");
    if (signInCtaBtn) signInCtaBtn.hidden = signedIn;
    if (partnerLoginBtn) partnerLoginBtn.hidden = signedIn;

    const mobileBookingsBtn = document.getElementById("mobile-bookings-btn");
    const mobileAccountLabel = document.getElementById("mobile-account-label");
    if (mobileBookingsBtn) mobileBookingsBtn.hidden = !browseMode;
    if (mobileAccountLabel) {
      mobileAccountLabel.textContent = !signedIn
        ? tr("topbar.signIn", "Sign in")
        : currentUser === "customer"
          ? "Profile"
          : "Dashboard";
    }
    const navMatchView = currentView === "services" ? "shops" : currentView;
    document.querySelectorAll(".nav [data-view], #mobile-bottom-nav [data-view]").forEach((button) =>
      button.classList.toggle("active", button.dataset.view === navMatchView),
    );

    const pendingCount = state.appointments.filter((a) => a.status === "pending").length;
    document.getElementById("pending-badge").textContent = String(pendingCount);
    document.getElementById("pending-badge").hidden = pendingCount === 0;

    renderNotifications();
    updateTopbarLocationPill();

    if (isOwner()) {
      renderOwner();
    } else if (currentUser === "barber") {
      renderBarber();
    } else if (selectedShopDetailId) {
      renderShopDetail(shopFor(selectedShopDetailId));
    } else if (currentView === "facilities") {
      renderFacilitiesView();
    } else if (currentView === "shops") {
      renderShops();
    } else if (currentView === "services") {
      renderServices();
    } else {
      renderCustomer();
      content.insertAdjacentHTML("beforeend", membershipPanel());
    }
    updateCartBar();
    window.FM_I18N?.applyDomTranslations();
    syncLuxury3D();
  }

  function syncLuxury3D(viewOverride = "") {
    const resolvedView =
      viewOverride ||
      (isOwner()
        ? "owner"
        : currentUser === "barber"
          ? "barber"
          : selectedShopDetailId
            ? "shop-detail"
            : currentView);
    window.FadeLuxury3D?.onRender?.({
      view: resolvedView,
      currentUser,
      customerGender: state.customer?.gender,
      activeSegment,
      maxDistanceKm: discoveryFilters.maxDistanceKm,
    });
  }

  function welcome(eyebrow, title, copy, button = true) {
    return `<div class="welcome"><div><div class="eyebrow">${eyebrow}</div><h1>${title}</h1><p>${copy}</p></div>${
      button
        ? `<button class="button-primary" type="button" data-book><svg viewBox="0 0 24 24" fill="none"><path d="M12 5v14m-7-7h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>Book a visit</button>`
        : ""
    }</div>`;
  }

  function stat(label, value, note, icon) {
    return `<div class="stat-card"><div class="stat-top"><span>${label}</span><span class="stat-icon">${icon}</span></div><strong class="stat-value">${value}</strong><div class="stat-note">${note}</div></div>`;
  }

  const icons = {
    calendar: '<svg viewBox="0 0 24 24" fill="none"><rect x="3.5" y="5" width="17" height="16" rx="2" stroke="currentColor" stroke-width="1.7"/><path d="M7.5 3v4m9-4v4M4 9.5h16" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none"><path d="m5 12.5 4.4 4.4L19.5 7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    coin: '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.7"/><path d="M15 8.5c-.6-.7-1.6-1-2.8-1-1.6 0-2.7.8-2.7 2s1 1.7 2.7 2c1.7.3 2.8.8 2.8 2 0 1.3-1.2 2.2-3 2.2-1.2 0-2.3-.4-3-1.1M12 6v12" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="none"><path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
  };

  function playArrivalChime() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      [660, 880].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + i * 0.12);
        gain.gain.setValueAtTime(0.08, now + i * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 0.22);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.12);
        osc.stop(now + i * 0.12 + 0.24);
      });
    } catch {}
  }

  function barberServiceSpeed(barberId, serviceId) {
    return state?.barberServiceStats?.[`${barberId}::${serviceId}`] || null;
  }

  function barberOverallSpeed(barberId) {
    return state?.barberSpeedSummary?.[barberId] || null;
  }

  function speedBadgeHtml(statObj, compact = false) {
    if (!statObj) return "";
    const tag = statObj.speedTag || statObj.tag || "ontime";
    const cls = tag === "express" ? "is-express" : tag === "detail" ? "is-detail" : "";
    const icon = tag === "express" ? "⚡" : tag === "detail" ? "✨" : "✓";
    const avg = Number(statObj.avgMinutes) || 0;
    const sampleCount = Number(statObj.sampleCount || statObj.count || statObj.totalCompleted) || 0;
    const text = compact
      ? `${icon} Barber avg ~${avg}m`
      : tag === "express"
        ? `${icon} Express · ~${avg}m avg`
        : tag === "detail"
          ? `${icon} Detail Craft · ~${avg}m avg`
          : `${icon} On-Time Pace · ~${avg}m avg`;
    const title = sampleCount ? `Based on ${sampleCount} completed visits` : "Historical barber pace";
    return `<span class="speed-badge ${cls}" title="${escapeHtml(title)}">${escapeHtml(text)}</span>`;
  }

  function shopDeskCheckinInfo(shopId) {
    return state?.shopCheckinCodes?.[shopId] || null;
  }

  function shopDeskBannerHtml(shop) {
    if (!shop) return "";
    const info = shopDeskCheckinInfo(shop.id);
    if (!info) return "";
    const signedBarber = currentUser === "barber" ? barbers.find((b) => b.id === signedInBarberId) : null;
    const bufferMins = Number(signedBarber?.delayBufferMinutes) || 0;
    return `
      <div class="desk-checkin-card">
        <div class="desk-checkin-info">
          <strong>Permanent Shop QR &amp; Digital Backup Code · ${escapeHtml(shop.name)}</strong>
          <p>Print the permanent QR sticker once &amp; stick at your counter. Backup code stays digital here — share verbally only if a camera won't scan.</p>
        </div>
        <div class="desk-checkin-right">
          <div class="desk-code-pill">
            <small>Today's Backup Code</small>
            <span class="desk-code-digits">${escapeHtml(info.deskCode)}</span>
          </div>
          <button class="button-primary" type="button" data-open-shop-qr="${escapeHtml(shop.id)}">Print Permanent QR</button>
          <button class="button-secondary" type="button" data-open-kiosk="${escapeHtml(shop.id)}">Counter Kiosk</button>
          <button class="button-secondary" type="button" data-open-walkin="${escapeHtml(shop.id)}">+ Walk-In</button>
          <button class="${shop.hygieneVerifiedToday ? "button-quiet" : "button-secondary"}" type="button" data-hygiene-check="${escapeHtml(shop.id)}">${shop.hygieneVerifiedToday ? "🧼 Hygiene Verified ✓" : "🧼 Morning Hygiene Check"}</button>
          ${
            currentUser === "barber"
              ? `<button class="button-secondary" type="button" data-open-portfolio-upload="">📸 Post Cut Look</button>
                 <button class="${bufferMins > 0 ? "button-quiet" : "button-secondary"}" type="button" data-barber-buffer="${bufferMins > 0 ? "0" : "15"}">${bufferMins > 0 ? `Buffer +${bufferMins}m (Reset)` : "+15m Delay Buffer"}</button>`
              : ""
          }
        </div>
      </div>
    `;
  }

  function appointmentDisplayState(appointment) {
    if (
      appointment?.status === "pending" &&
      appointment?.isCustomCut &&
      appointment?.customPriceStatus === "quoted_pending_customer"
    ) {
      return "quote_sent";
    }
    return appointment?.status || "pending";
  }

  function liveBookingStepper(appointment) {
    if (appointment.status === "cancelled") return "";
    const uiStatus = appointmentDisplayState(appointment);
    const stages = appointment.isCustomCut
      ? [
          { key: "pending", label: "Photo Sent" },
          { key: "quote_sent", label: "Price Quoted" },
          { key: "confirmed", label: "Accepted" },
          { key: "in_progress", label: "In Chair" },
          { key: "completed", label: "Completed" },
        ]
      : [
          { key: "pending", label: "Requested" },
          { key: "confirmed", label: "Confirmed" },
          { key: "in_progress", label: "In Chair" },
          { key: "completed", label: "Completed" },
        ];
    const currentIndex = stages.findIndex((s) => s.key === uiStatus);
    return `<div class="booking-stepper" aria-label="Booking progress">${stages
      .map((stage, idx) => {
        const cls = idx < currentIndex ? "done" : idx === currentIndex ? "active" : "";
        return `<span class="stepper-step ${cls}"><i></i>${stage.label}</span>`;
      })
      .join("")}</div>`;
  }

  function appointmentCard(appointment, manager = false) {
    const svcs = appointmentServices(appointment);
    const serviceLabel = svcs.map((s) => s.name).join(" + ");
    const barber = barberFor(appointment.barberId);
    const shop = shopForAppointment(appointment);
    const customer = escapeHtml(appointment.customer);
    const uiStatus = appointmentDisplayState(appointment);
    const priceLabel = appointment.isCustomCut && uiStatus === "pending"
      ? "Quote Pending"
      : appointment.isCustomCut && uiStatus === "quote_sent"
        ? `${money(appointment.price)} (Quote)`
        : appointment.membershipBenefit
          ? "Included"
          : money(appointmentAmount(appointment));

    let actions = "";
    const isArrivedConfirmed = Boolean(appointment.arrivedAt && appointment.status === "confirmed");
    const digitsPhone = String(appointment.customerPhone || "").replace(/\D/g, "");
    const waPhone = digitsPhone.length === 10 ? `91${digitsPhone}` : digitsPhone;
    const waHref =
      waPhone.length >= 10
        ? `https://wa.me/${waPhone}?text=${encodeURIComponent(`Hi ${appointment.customer}, your chair at ${shop.name} (${appointment.time}) is nearly ready! Please scan the shop QR when you walk in.`)}`
        : "";
    if (manager) {
      actions = `
        ${
          uiStatus === "pending"
            ? appointment.isCustomCut
              ? `<button class="button-primary" data-open-quote="${escapeHtml(appointment.id)}" type="button">💰 Quote Price &amp; Confirm</button>`
              : `<button class="button-quiet" data-action="approve" data-id="${escapeHtml(appointment.id)}" type="button">Approve</button>`
            : ""
        }
        ${
          uiStatus === "quote_sent"
            ? `<button class="button-secondary" data-open-quote="${escapeHtml(appointment.id)}" type="button">Edit Quote (${money(appointment.price)})</button>
               <span class="hold-badge">Waiting customer acceptance</span>`
            : ""
        }
        ${
          appointment.status === "confirmed"
            ? isArrivedConfirmed
              ? `<button class="button-primary" data-checkin-id="${escapeHtml(appointment.id)}" data-arrived-checkin="1" type="button">Start Chair ✓</button>`
              : `<div class="pin-verify-inline">
                  <input type="text" inputmode="numeric" maxlength="4" placeholder="PIN" class="pin-input" data-pin-input="${escapeHtml(appointment.id)}" aria-label="Customer 4-digit check-in PIN" />
                  <button class="button-quiet" data-checkin-id="${escapeHtml(appointment.id)}" type="button">Check in</button>
                </div>
                <div class="hold-actions-row">
                  <button class="button-secondary" data-hold-id="${escapeHtml(appointment.id)}" data-hold-minutes="5" type="button">Hold 5m</button>
                  <button class="button-secondary" data-hold-id="${escapeHtml(appointment.id)}" data-hold-minutes="10" type="button">Hold 10m</button>
                  <button class="button-secondary" data-bump-id="${escapeHtml(appointment.id)}" type="button" title="Shift late customer right behind active chair">Shift Next</button>
                  <button class="button-danger" data-noshow-id="${escapeHtml(appointment.id)}" type="button">No-Show</button>
                </div>`
            : ""
        }
        ${appointment.status === "in_progress" || appointment.status === "completed" ? `<button class="button-secondary" data-style-note-id="${escapeHtml(appointment.id)}" type="button">${appointment.styleNote ? "Edit Cut Note" : "+ Cut Note"}</button>` : ""}
        ${waHref && ["pending", "confirmed"].includes(appointment.status) ? `<a class="button-secondary" href="${waHref}" target="_blank" rel="noopener noreferrer">WhatsApp</a>` : ""}
        ${appointment.status === "cancelled" && appointment.noShow && appointment.lateRecoveryStatus === "requested" ? `<button class="button-primary" data-accept-recovery-id="${escapeHtml(appointment.id)}" type="button">Accept Late Return ✓</button>` : ""}
        ${appointment.status === "in_progress" || appointment.status === "confirmed" ? `<button class="button-secondary" data-action="complete" data-id="${escapeHtml(appointment.id)}" type="button">Complete</button>` : ""}
        ${appointment.status !== "cancelled" && appointment.status !== "completed" && appointment.status !== "in_progress" ? `<button class="button-danger" data-action="cancel" data-id="${escapeHtml(appointment.id)}" type="button">Cancel</button>` : ""}
        ${appointment.status === "completed" && appointment.paymentStatus !== "paid" && !appointment.membershipBenefit ? `<button class="button-quiet" data-action="paid" data-id="${escapeHtml(appointment.id)}" type="button">Record payment</button>` : ""}
        ${appointment.status === "completed" ? `<button class="button-secondary" data-receipt-id="${escapeHtml(appointment.id)}" type="button">Receipt</button><button class="button-secondary" data-open-portfolio-upload="${escapeHtml(appointment.id)}" type="button">📸 Post Look</button>` : ""}
      `;
    } else {
      if (appointment.status === "confirmed") {
        actions = `
          ${
            !appointment.arrivedAt
              ? `<button class="button-primary" data-open-qr-scanner="${escapeHtml(appointment.id)}" type="button">📷 Scan QR</button>
                 <button class="button-secondary" data-arrive-id="${escapeHtml(appointment.id)}" type="button">I'm at Shop (Code)</button>
                 <div class="arrival-eta-row">
                   <button class="button-secondary" data-onway-id="${escapeHtml(appointment.id)}" data-eta-minutes="5" type="button">On my way +5m</button>
                   <button class="button-secondary" data-onway-id="${escapeHtml(appointment.id)}" data-eta-minutes="10" type="button">+10m</button>
                 </div>`
              : ""
          }
          <button class="button-quiet" data-reschedule-id="${escapeHtml(appointment.id)}" type="button">Reschedule</button>
          <button class="button-danger" data-action="cancel" data-id="${escapeHtml(appointment.id)}" type="button">Cancel</button>
        `;
      } else if (uiStatus === "quote_sent") {
        actions = `
          <button class="button-primary" data-accept-quote="${escapeHtml(appointment.id)}" type="button">✓ Accept ${money(appointment.price)} &amp; Confirm</button>
          <button class="button-danger" data-action="cancel" data-id="${escapeHtml(appointment.id)}" type="button">Decline &amp; Cancel</button>
        `;
      } else if (uiStatus === "pending") {
        actions = `
          <button class="button-quiet" data-reschedule-id="${escapeHtml(appointment.id)}" type="button">Reschedule</button>
          <button class="button-danger" data-action="cancel" data-id="${escapeHtml(appointment.id)}" type="button">Cancel</button>
        `;
      } else if (appointment.status === "cancelled" && appointment.noShow && appointment.date === dateOffset(0)) {
        actions = appointment.lateRecoveryStatus === "requested"
          ? `<span class="hold-badge">Requested Next Chair — Waiting Barber</span>`
          : `<button class="button-primary" data-late-recover-id="${escapeHtml(appointment.id)}" type="button">Just Arrived? Request Next Chair</button>`;
      } else if (appointment.status === "completed") {
        actions = `
          ${!appointment.reviewed ? `<button class="button-quiet" data-review-id="${escapeHtml(appointment.id)}" type="button">Rate &amp; review ★</button>` : `<span class="tier-chip">★ ${escapeHtml(appointment.reviewRating)} reviewed</span>`}
          ${
            Number(appointment.tipAmount || 0) > 0
              ? `<span class="eta-badge">💛 Tipped ${money(appointment.tipAmount)}</span>`
              : `<div class="tip-chip-row" aria-label="1-tap digital tip jar">
                   <button class="button-secondary" type="button" data-tip-id="${escapeHtml(appointment.id)}" data-tip-amount="20">+₹20 Tip</button>
                   <button class="button-secondary" type="button" data-tip-id="${escapeHtml(appointment.id)}" data-tip-amount="50">+₹50</button>
                   <button class="button-secondary" type="button" data-tip-id="${escapeHtml(appointment.id)}" data-tip-amount="100">+₹100</button>
                 </div>`
          }
          <button class="button-secondary" data-receipt-id="${escapeHtml(appointment.id)}" type="button">Receipt</button>
          <button class="button-secondary" data-rebook-id="${escapeHtml(appointment.id)}" type="button">Rebook</button>
        `;
      }
    }

    const paymentLabel = appointment.membershipBenefit
      ? "Fresh Monthly benefit"
      : appointment.paymentStatus === "paid"
        ? `Paid (${appointment.paymentMethod === "upi_intent" ? "UPI preview" : "studio"})`
        : appointment.status === "completed"
          ? "Payment due"
          : appointment.promoCode
            ? `Code ${appointment.promoCode} (-${money(appointment.discountAmount)})`
            : manager
              ? `Note: ${appointment.note ? escapeHtml(appointment.note) : "—"}`
              : appointment.paymentMethod === "upi_intent"
                ? "UPI intent · pay at studio"
                : "Pay at studio";

    const pinChip =
      !manager && appointment.checkinCode && ["pending", "confirmed"].includes(appointment.status)
        ? `<span class="pin-chip" title="Share this PIN with your barber at the chair">Check-in PIN: <strong>${escapeHtml(appointment.checkinCode)}</strong><button class="pin-copy-btn" type="button" data-copy-pin="${escapeHtml(appointment.checkinCode)}">Copy</button></span>`
        : "";
    const inChairBadge =
      appointment.status === "in_progress" && appointment.checkedInAt
        ? `<span class="next-slot-badge">Started ${new Date(appointment.checkedInAt).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}</span>`
        : "";
    const arrivalBadge =
      appointment.arrivedAt && appointment.status === "confirmed"
        ? `<span class="arrival-badge">✓ ${manager ? "In shop waiting" : "At shop"}${appointment.arrivalMethod === "qr" ? " · QR" : appointment.arrivalMethod === "desk_code" ? " · Code" : ""}</span>`
        : "";
    const holdBadge =
      !appointment.arrivedAt && appointment.holdUntil && appointment.status === "confirmed"
        ? `<span class="hold-badge">⏳ Held ${Number(appointment.holdMinutes || 5)}m (till ${new Date(appointment.holdUntil).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })})</span>`
        : "";
    const onWayBadge =
      !appointment.arrivedAt && appointment.onMyWayAt && appointment.status === "confirmed"
        ? `<span class="onway-badge">🛵 On the way (+${Number(appointment.etaDelayMinutes || 5)} min)</span>`
        : "";
    let queueBadge = "";
    if (!manager && appointment.queueInfo && appointment.status === "confirmed") {
      const q = appointment.queueInfo;
      const aheadText = q.aheadCount === 0 ? "You're next" : `${q.aheadCount} ahead · ~${q.estimatedWaitMinutes}m wait`;
      const deltaText = q.deltaMinutes <= -3 ? ` · ⚡ ${Math.abs(q.deltaMinutes)}m early` : q.deltaMinutes >= 3 ? ` · ~${q.deltaMinutes}m behind` : "";
      const qCls = q.deltaMinutes <= -3 ? "is-early" : q.deltaMinutes >= 3 ? "is-late" : "";
      queueBadge = `<span class="queue-pill ${qCls}">${escapeHtml(`${aheadText}${deltaText}`)}</span>`;
    }
    const primaryStat = svcs.length === 1 ? barberServiceSpeed(appointment.barberId, svcs[0].id) : barberOverallSpeed(appointment.barberId);
    const timingBadge =
      appointment.status === "completed" && appointment.actualMinutes
        ? `<span class="speed-badge">Completed in ${Number(appointment.actualMinutes)} min</span>`
        : appointment.status !== "cancelled" && primaryStat
          ? speedBadgeHtml(primaryStat, true)
          : "";

    return `<article class="${manager ? "barber-appointment" : "appointment"}${isArrivedConfirmed ? " is-arrived" : ""}">
      ${dateTile(appointment.date)}
      <div class="appointment-info">
        ${
          manager
            ? `<div class="customer-line"><span class="customer-initial">${escapeHtml(initials(appointment.customer))}</span><strong>${customer}</strong></div>`
            : `<strong>${escapeHtml(serviceLabel)}</strong>`
        }
        <p>${
          manager
            ? `${escapeHtml(serviceLabel)} · ${escapeHtml(barber.name)}`
            : `${escapeHtml(barber.name)} · ${escapeHtml(appointment.time)}`
        } · ${escapeHtml(shop.name)}${manager ? ` · ${escapeHtml(appointment.time)}` : ""} (${appointment.durationMinutes || 30} min)</p>
        <div class="appointment-meta">
          ${statusPill(uiStatus)}
          ${appointment.isWalkin ? `<span class="queue-pill">🚶 Walk-In Queue</span>` : ""}
          ${appointment.bumpedFromTime ? `<span class="onway-badge">↪ Shifted from ${escapeHtml(appointment.bumpedFromTime)}</span>` : ""}
          ${arrivalBadge}
          ${holdBadge}
          ${onWayBadge}
          ${queueBadge}
          ${timingBadge}
          ${Number(appointment.guestCount) > 1 ? `<span class="squad-badge">👥 ${Number(appointment.guestCount)} guests${appointment.groupLabel ? ` · ${escapeHtml(appointment.groupLabel)}` : ""}</span>` : ""}
          ${appointment.splitGroupId ? `<span class="eta-badge">⚡ Split-Chair Twin Slot</span>` : ""}
          ${appointment.isHomeVisit ? `<span class="home-visit-badge">🏠 Home Visit (+${money(appointment.travelFee || 299)})</span>` : ""}
          ${appointment.isCustomCut ? `<span class="squad-badge">✂ Custom Cut Quote</span>` : ""}
          ${Number(appointment.peakTokenAmount || 0) > 0 ? `<span class="tier-chip">🔒 Peak Token ${money(appointment.peakTokenAmount)}</span>` : ""}
          ${appointment.packId ? `<span class="pack-badge">🎫 Prepaid Pass</span>` : ""}
          <span class="payment-label">${escapeHtml(paymentLabel)}</span>
          ${pinChip}
          ${inChairBadge}
        </div>
        ${appointment.isHomeVisit && appointment.homeAddress && manager ? `<p class="style-memory-note">🏠 Address: <strong>${escapeHtml(appointment.homeAddress)}</strong></p>` : ""}
        ${appointment.referencePhoto || appointment.referenceLabel ? `<p class="style-memory-note">${safeImageUrl(appointment.referencePhoto) ? `<a href="${escapeHtml(safeImageUrl(appointment.referencePhoto))}" target="_blank" rel="noopener noreferrer" title="View full cut photo"><img class="ref-look-thumb" src="${escapeHtml(safeImageUrl(appointment.referencePhoto))}" alt="Desired style reference" style="vertical-align:middle;margin-right:8px" onerror="this.hidden=true"></a>` : ""}🎯 Target Look: <strong>${escapeHtml(appointment.referenceLabel || "Photo reference attached")}</strong></p>` : ""}
        ${uiStatus === "quote_sent" && !manager ? `<div class="custom-quote-box"><strong>✂ Barber's Custom Quote: ${money(appointment.price)} (${appointment.durationMinutes || 30} min)</strong><span style="font-size:12px;display:block;margin-top:3px">${escapeHtml(appointment.customQuoteNote || "Confirm this price to lock your chair and receive your Check-in PIN.")}</span></div>` : ""}
        ${uiStatus === "quote_sent" && manager && appointment.customQuoteNote ? `<p class="style-memory-note">💰 Quote Note: <strong>${escapeHtml(appointment.customQuoteNote)}</strong></p>` : ""}
        ${appointment.styleNote ? `<p class="style-memory-note">✂ Style saved: <strong>${escapeHtml(appointment.styleNote)}</strong></p>` : manager && appointment.lastStyleNote ? `<p class="style-memory-note">✂ Usual cut: ${escapeHtml(appointment.lastStyleNote)}</p>` : ""}
        ${!manager ? liveBookingStepper(appointment) : ""}
      </div>
      <div class="appointment-side">
        <strong class="appointment-price">${priceLabel}</strong>
        ${actions ? `<div class="appointment-actions">${actions}</div>` : ""}
      </div>
    </article>`;
  }

  function renderCustomer() {
    const mine = state.appointments
      .filter((a) => a.email.toLowerCase() === state.customer.email.toLowerCase())
      .sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`));
    const future = mine.filter(
      (a) => a.date >= dateOffset(0) && !["completed", "cancelled"].includes(a.status),
    );
    const completed = mine.filter((a) => a.status === "completed").length;
    const next = [...future].sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))[0];
    const list = mine.length
      ? mine.map((a) => appointmentCard(a)).join("")
      : `<div class="empty-state"><strong>Nothing on the books just yet.</strong>Explore nearby salons and add services to book your chair.</div>`;
    const membership = membershipForCustomer();

    const nudge = state.overdueNudge;
    const overdueBannerHtml = nudge
      ? `<div class="notice" style="margin-bottom:16px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px">
           <div><strong>⏰ Fresh Trim Reminder:</strong> It's been <strong>${Number(nudge.daysSince)} days</strong> since your ${escapeHtml(nudge.serviceName)} at ${escapeHtml(nudge.shopName)}. Lock your chair before weekend rush!</div>
           <button class="button-primary" type="button" data-book-shop="${escapeHtml(nudge.shopId)}" data-book="${escapeHtml(nudge.serviceId)}">Rebook Now →</button>
         </div>`
      : "";
    const activePacks = (state.visitPacks || []).filter((p) => Number(p.remainingVisits) > 0 && p.status !== "cancelled");
    const punchCardsHtml = activePacks.length
      ? activePacks
          .map((pack) => {
            const used = Math.max(0, Number(pack.totalVisits) - Number(pack.remainingVisits));
            const dots = Array.from({ length: Number(pack.totalVisits) || 5 }, (_, idx) => `<span class="punch-dot ${idx < used ? "used" : ""}"></span>`).join("");
            const isPending = pack.status === "pending";
            return `<div class="panel" style="padding:12px 14px;margin-top:12px">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
                <strong>🎫 ${escapeHtml(pack.serviceName || pack.title || serviceFor(pack.serviceId, pack.shopId).name)} Pass</strong>
                <span class="pack-badge">${isPending ? "Pending salon approval" : `${Number(pack.remainingVisits)}/${Number(pack.totalVisits)} left`}</span>
              </div>
              <p style="margin:4px 0 8px;font-size:12px;color:var(--muted)">${escapeHtml(pack.shopName || shopFor(pack.shopId).name)} · ${isPending ? "Pay at salon counter to activate this pass" : "Redeem automatically at checkout"}</p>
              <div class="punch-dots">${dots}</div>
            </div>`;
          })
          .join("")
      : "";

    content.innerHTML = `
      ${welcome(
        "Your bookings & live status",
        `Good to see you, ${escapeHtml(state.customer.name.split(" ")[0] || "friend")}.`,
        `Track live appointment status, share your 4-digit check-in PIN at the salon, and review completed visits.`,
      )}
      ${overdueBannerHtml}
      <div class="stats">
        ${stat("UPCOMING VISITS", future.length, "Active & confirmed bookings", icons.calendar)}
        ${stat("VISITS COMPLETED", completed, "Rate visits to unlock insights", icons.check)}
        ${stat("MEMBERSHIP", membership ? (membership.status === "active" ? "Active" : "Pending") : "Guest", membership ? (membership.status === "active" ? "Fresh Monthly ready" : "Awaiting shop approval") : "Monthly savings plan", icons.star)}
        ${stat("TOTAL STUDIO SPEND", completed ? money(mine.filter((i) => i.status === "completed").reduce((sum, i) => sum + appointmentAmount(i), 0)) : "—", "Completed visits total", icons.coin)}
      </div>
      <div class="columns">
        <section>
          <div class="section-heading">
            <div><h2>Your appointments</h2><p>Live progress stepper, in-app QR arrival &amp; check-in PINs.</p></div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
              <button class="button-primary" type="button" data-open-qr-scanner="" style="min-height:38px;padding:0 13px;font-size:12px">📷 Scan Shop QR</button>
              <button class="section-link" type="button" data-view="shops">Explore salons →</button>
            </div>
          </div>
          <div class="panel">
            <div class="panel-heading"><strong>Appointment history</strong><span>${mine.length} ${mine.length === 1 ? "visit" : "visits"}</span></div>
            <div class="appointment-list">${list}</div>
          </div>
        </section>
        <aside>
          <div class="next-visit">
            <div class="eyebrow">${next ? "Live next visit" : "Ready for a fresh cut?"}</div>
            <h3>${next ? escapeHtml(displayDate(next.date)) : "Your chair is waiting."}</h3>
            <p>${
              next
                ? `${escapeHtml(next.time)} · ${escapeHtml(appointmentServices(next).map((s) => s.name).join(" + "))}<br>With ${escapeHtml(barberFor(next.barberId).name)}${next.checkinCode ? `<br>Check-in PIN: <strong>${escapeHtml(next.checkinCode)}</strong>` : ""}`
                : "Discover top-rated salons nearby and bundle services in one visit."
            }</p>
            <button class="button-secondary" type="button" ${next ? `data-view="customer"` : 'data-view="shops"'}>${next ? "Live status active" : "Explore nearby salons"}</button>
          </div>
          <div class="loyalty-card">
            <div class="loyalty-icon">${icons.star}</div>
            <div class="loyalty-copy">
              <strong>Verified-Visit Rewards · ${Number(state.customer?.loyaltyPoints) || 0} pts</strong>
              <span>Complete QR-verified visits (+20 pts each). Reach 100 pts to save ₹50 at checkout! ${
                membershipBenefitIds().length
                  ? `Fresh Monthly: ${membershipBenefitIds().map((id) => serviceFor(id).name).join(", ")} (${money(membershipPlan.price)}/mo).`
                  : ""
              }</span>
            </div>
          </div>
          ${
            state.customer?.referralCode
              ? `<div class="referral-box" style="margin-top:12px">
                   <strong>🎁 Give ₹50, Get ₹50 · Invite Friends</strong>
                   <p style="margin:4px 0 0;font-size:12px;color:var(--muted)">Both of you unlock +100 pts (₹50) automatically after their 1st QR/chair-verified cut.</p>
                   <div class="referral-code-row">
                     <code>${escapeHtml(state.customer.referralCode)}</code>
                     <button class="button-secondary" type="button" data-copy-referral="${escapeHtml(state.customer.referralCode)}">Copy Code</button>
                   </div>
                 </div>`
              : ""
          }
          ${punchCardsHtml}
        </aside>
      </div>
    `;
  }

  function distanceBetween(lat1, lng1, lat2, lng2) {
    const toRad = (v) => (v * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
    return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function fuzzyContains(haystack, query) {
    if (!query) return true;
    const h = haystack.toLowerCase();
    const q = query.trim().toLowerCase();
    if (h.includes(q)) return true;
    return q.split(/\s+/).every((tok) => {
      if (h.includes(tok)) return true;
      if (tok.length < 4) return false;
      return h.split(/[^a-z0-9]+/).some((word) => {
        if (Math.abs(word.length - tok.length) > 2) return false;
        let diff = 0;
        for (let i = 0; i < Math.max(word.length, tok.length); i += 1) {
          if (word[i] !== tok[i]) diff += 1;
          if (diff > 2) return false;
        }
        return true;
      });
    });
  }

  function visibleShops() {
    const query = shopSearch.trim().toLowerCase();
    const favSet = new Set(state.favorites || []);
    const activePin = String(capturedLocation?.pincode || (/^\d{6}$/.test(pincodeQuery.trim()) ? pincodeQuery.trim() : "")).trim();
    const activeAreaHint = districtFilter || capturedLocation?.city || capturedLocation?.district || capturedLocation?.area || (currentUser === "customer" ? state.customer?.location : "") || "";

    let results = customerShopListings().filter((shop) => {
      const pinMatch = Boolean(activePin && shop.pincode && String(shop.pincode).trim() === activePin);
      if (locationCoordinates) {
        if (nearbyShopIds && !nearbyShopIds.has(shop.id) && !pinMatch) return false;
      } else if (!query) {
        if (activePin && capturedLocation) {
          const sameState = stateFilter === "All India" || shop.region === stateFilter;
          const areaHit = shopMatchesLocalArea(shop, capturedLocation.city || capturedLocation.district || capturedLocation.area);
          if (!pinMatch && !(sameState && areaHit)) return false;
        } else if (stateFilter !== "All India") {
          if (shop.region !== stateFilter) return false;
          if (districtFilter && !shopMatchesLocalArea(shop, districtFilter)) return false;
        }
      }
      const svcs = servicesForCustomer(shop).map((s) => serviceFor(s.id, shop.id));
      const minPrice = svcs.length ? Math.min(...svcs.map((s) => s.price)) : 999999;
      if (discoveryCategory !== "All" && !svcs.some((s) => s.category === discoveryCategory))
        return false;
      if (discoveryFilters.minRating > 0 && (Number(shop.rating) || 0) < discoveryFilters.minRating)
        return false;
      if (discoveryFilters.offersOnly && activePromotionsForShop(shop.id).length === 0)
        return false;
      if (discoveryFilters.openNow && !isShopOpenNow(shop)) return false;
      if (discoveryFilters.maxPrice > 0 && minPrice > discoveryFilters.maxPrice) return false;
      if (discoveryFilters.favoritesOnly && !favSet.has(shop.id)) return false;
      if (discoveryFilters.verifiedPhoneOnly && !String(shop.phone || "").trim()) return false;
      if (discoveryFilters.specialtyChip === "bridal") {
        const text = `${shop.name} ${shop.tag} ${svcs.map((s) => `${s.name} ${s.category}`).join(" ")}`.toLowerCase();
        if (!/(bridal|glow|hydra|facial|makeup|wax|nail|women|parlour)/.test(text)) return false;
      } else if (discoveryFilters.specialtyChip === "fade") {
        const text = `${shop.name} ${shop.tag} ${svcs.map((s) => `${s.name} ${s.category}`).join(" ")}`.toLowerCase();
        if (!/(fade|beard|shave|haircut|groom|men|barber)/.test(text)) return false;
      }
      if (discoveryShortcut) {
        const blob = `${shop.name} ${shop.tag} ${svcs.map((s) => `${s.name} ${s.category}`).join(" ")}`;
        const seg = activeSegment === "male" || activeSegment === "female" ? activeSegment : "all";
        if (!matchesDiscoveryShortcut(blob, seg, discoveryShortcut)) return false;
      }
      if (!query) return true;
      const shopBlob = [
        shop.name, shop.area, shop.city, shop.region, shop.address, shop.tag, shop.pincode || "",
        "salon", "parlour", "barber shop", "grooming",
      ].join(" ");
      const svcBlob = svcs.map((s) => `${s.name} ${s.category} ${s.description || ""}`).join(" ");
      if (searchScope === "shop") return fuzzyContains(shopBlob, query);
      if (searchScope === "service") return svcs.some((s) => fuzzyContains(`${s.name} ${s.category} ${s.description || ""}`, query));
      return fuzzyContains(`${shopBlob} ${svcBlob}`, query);
    });

    results = results.map((shop) => {
      const svcs = servicesForCustomer(shop).map((s) => serviceFor(s.id, shop.id));
      const matchedServices =
        query && searchScope !== "shop"
          ? svcs.filter((s) => fuzzyContains(`${s.name} ${s.category} ${s.description || ""}`, query))
          : [];
      const minPrice = svcs.length ? Math.min(...svcs.map((s) => s.price)) : 999999;
      const distanceKm =
        locationCoordinates && Number.isFinite(shop.lat) && Number.isFinite(shop.lng)
          ? distanceBetween(
              locationCoordinates.latitude,
              locationCoordinates.longitude,
              shop.lat,
              shop.lng,
            )
          : shop.distanceKm ?? null;
      const pinHit = Boolean(activePin && shop.pincode && String(shop.pincode).trim() === activePin);
      const areaHit = Boolean(activeAreaHint && shopMatchesLocalArea(shop, activeAreaHint));
      const localPriority = pinHit ? 2 : areaHit ? 1 : 0;
      return { ...shop, minPrice, distanceKm, matchedServices, localPriority };
    });

    if (locationCoordinates) {
      const limitKm = discoveryFilters.maxDistanceKm > 0 ? discoveryFilters.maxDistanceKm : 40;
      results = results.filter((s) => s.localPriority >= 2 || s.distanceKm === null || s.distanceKm <= limitKm);
    }

    results.sort((a, b) => {
      if (discoveryFilters.sort === "distance") {
        if (b.localPriority !== a.localPriority && !locationCoordinates) return b.localPriority - a.localPriority;
        return (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999);
      }
      if (discoveryFilters.sort === "rating")
        return (Number(b.rating) || 0) - (Number(a.rating) || 0);
      if (discoveryFilters.sort === "price_asc") return a.minPrice - b.minPrice;
      if (locationCoordinates) {
        if (b.localPriority !== a.localPriority && b.localPriority === 2) return 1;
        if (a.localPriority !== b.localPriority && a.localPriority === 2) return -1;
        return (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999);
      }
      if (b.localPriority !== a.localPriority) return b.localPriority - a.localPriority;
      return (Number(b.rating) || 0) - (Number(a.rating) || 0);
    });
    return results;
  }

  function customerShopDescription(shop) {
    if (currentUser === "customer" && !["male", "female", "nonbinary", "unspecified"].includes(state.customer.gender)) {
      return "Independent Fade Masters listing. Set your gender in profile to personalize menus and prices.";
    }
    const serviceNames = servicesForCustomer(shop).slice(0, 3).map((s) => s.name);
    if (!serviceNames.length) return shop.description || shop.tag || "Independent studio";
    return `${shop.tag || "Independent studio"} · ${serviceNames.join(", ")}${
      servicesForCustomer(shop).length > serviceNames.length ? " and more" : ""
    }`;
  }

  function googleMapsSearchUrl() {
    const location = locationCoordinates
      ? `${locationCoordinates.latitude}, ${locationCoordinates.longitude}`
      : [capturedLocation?.pincode, capturedLocation?.city, shopSearch, stateFilter === "All India" ? "" : stateFilter, "India"]
          .filter(Boolean)
          .join(", ");
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `salons, barber shops and beauty parlours near ${location}`,
    )}`;
  }

  function shopCard(shop, wingOverride = "") {
    const rawServices = wingOverride
      ? servicesForGender(servicesForShop(shop), wingOverride)
      : servicesForCustomer(shop);
    const availableServices = rawServices.map((s) => serviceFor(s.id, shop.id));
    const serviceNames = availableServices.slice(0, 2).map((s) => s.name);
    const hasDist = Number.isFinite(Number(shop.distanceKm));
    const distance = hasDist
      ? `${Number(shop.distanceKm).toFixed(1)} km away`
      : shop.city;
    const etaMins = hasDist ? Math.max(4, Math.round(Number(shop.distanceKm) * 3.2)) : null;
    const distOverlay = hasDist
      ? `<span class="dir-distance-pill">${Number(shop.distanceKm).toFixed(1)} km · ~${etaMins} min</span>`
      : "";
    const mapUrl = shortestDirectionsUrl(shop.lat, shop.lng, "", `${shop.name} ${shop.address}`);
    const startingPrice = availableServices.length
      ? `Services from <strong>${money(Math.min(...availableServices.map((s) => s.price)))}</strong>`
      : "Set gender in profile for prices";
    const promos = activePromotionsForShop(shop.id);
    const topPromo = promos[0];
    const fav = (state.favorites || []).includes(shop.id);
    const openNow = isShopOpenNow(shop);
    const staffCount = shopBarberIds(shop).length;
    const avail = shop.availability || {};
    const hasTodaySlot = String(avail.nextSlotLabel || "").startsWith("Today");
    const waitBadgeText = hasTodaySlot
      ? `${Number(avail.waitMinutes) <= 30 ? "Next today" : `~${avail.waitMinutes}m wait`} · ${avail.nextSlotLabel}`
      : avail.nextSlotLabel
        ? `Next: ${avail.nextSlotLabel}`
        : "";
    const nextHint =
      staffCount > 0
        ? waitBadgeText ||
          (openNow
            ? `⚡ Book today · ${staffCount} ${staffCount === 1 ? "chair" : "chairs"}`
            : `Opens ${escapeHtml(shop.openTime || "09:00")}`)
        : "Setting up chairs";

    const qInsight = state?.shopQueueInsights?.[shop.id];
    const qPill =
      staffCount > 0 && qInsight
        ? qInsight.status === "free_now"
          ? `<span class="eta-badge">🟢 Chair free now</span>`
          : qInsight.status === "wait"
            ? `<span class="next-slot-badge">⏱ ${escapeHtml(qInsight.label)}</span>`
            : ""
        : "";
    const hhPill = shop.happyHour?.enabled
      ? `<span class="squad-badge">🌙 Happy Hour -${Number(shop.happyHour.discount || 20)}%</span>`
      : "";
    const hygienePill = shop.hygieneVerifiedToday
      ? `<span class="hygiene-badge">🧼 Hygiene Verified</span>`
      : "";
    const homeVisitPill = shop.pricingRules?.homeVisitEnabled
      ? `<span class="home-visit-badge">🏠 Home Visit +${money(shop.pricingRules.homeVisitFee || 299)}</span>`
      : "";

    return `<article class="shop-card is-registered" data-registered-shop="${escapeHtml(shop.id)}">
      <div class="shop-card-media">
        ${imageFrame(shopCoverPhoto(shop), "shop-photo", `${shop.name} studio`, shop.name)}
        <button class="fav-btn ${fav ? "active" : ""}" type="button" data-toggle-fav="${escapeHtml(shop.id)}" aria-label="${fav ? "Remove from saved" : "Save salon"}" title="${fav ? "Saved" : "Save salon"}">${fav ? "♥" : "♡"}</button>
        ${topPromo ? `<div class="offer-ribbon">${escapeHtml(topPromo.discount)}% OFF${topPromo.code ? ` · ${escapeHtml(topPromo.code)}` : ""}</div>` : ""}
        ${distOverlay}
      </div>
      <div class="shop-card-body">
        <div class="shop-card-head">
          <div>
            <div class="shop-badges-row">
              <span class="badge-registered-gold">★ Registered · Book Online</span>
              ${shop.claimStatus === "pending_review" ? `<span class="badge-pending-review">Claim verification pending</span>` : ""}
              <span class="open-badge ${openNow ? "is-open" : "is-closed"}">${openNow ? "Open now" : "Closed now"}</span>
              <span class="${hasTodaySlot ? "eta-badge" : "next-slot-badge"}">${escapeHtml(nextHint)}</span>
              ${qPill}
              ${hhPill}
              ${hygienePill}
              ${homeVisitPill}
            </div>
            <h3>${escapeHtml(shop.name)}</h3>
            <p>${escapeHtml(shop.area)} · ${escapeHtml(shop.city)}, ${escapeHtml(shop.region)}${shop.pincode ? ` · PIN ${escapeHtml(shop.pincode)}` : ""}</p>
          </div>
          <span class="rating-pill">★ ${escapeHtml(shop.rating || "New")} <span style="font-weight:400">(${shop.reviews ? shop.reviews : "new"})</span></span>
        </div>
        <p class="shop-blurb">${escapeHtml(customerShopDescription(shop))}</p>
        ${
          shop.matchedServices?.length
            ? `<div class="service-match-pill">Matches menu: ${shop.matchedServices
                .slice(0, 3)
                .map((s) => `${escapeHtml(s.name)} (${money(s.price)})`)
                .join(" · ")}</div>`
            : ""
        }
        <div class="shop-meta">
          <span>${staffCount} ${staffCount === 1 ? "barber" : "barbers"}</span>
          ${serviceNames.map((n) => `<span>${escapeHtml(n)}</span>`).join("")}
        </div>
        <div class="shop-card-foot">
          <div class="shop-price">
            ${startingPrice}
            <div class="shop-distance">${escapeHtml(distance)}</div>
            <a class="maps-link" href="${mapUrl}" target="_blank" rel="noopener noreferrer">Google Maps ↗</a>
          </div>
          <div class="appointment-actions">
            <button class="button-primary" type="button" data-shop-detail="${escapeHtml(shop.id)}">${escapeHtml(tr("card.viewBook", "View menu & book"))}</button>
          </div>
        </div>
      </div>
    </article>`;
  }

  function renderInteractiveMap(results) {
    const geoShops = results.filter(
      (s) => Number.isFinite(Number(s.lat)) && Number.isFinite(Number(s.lng)),
    );
    if (!geoShops.length) {
      return `<div class="empty-search"><strong>No shops in this filter have map coordinates yet.</strong><br>Ask shop owners to add latitude/longitude coordinates, or switch back to Grid View.</div>`;
    }
    const lats = geoShops.map((s) => Number(s.lat));
    const lngs = geoShops.map((s) => Number(s.lng));
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);
    const latSpan = Math.max(0.04, maxLat - minLat);
    const lngSpan = Math.max(0.04, maxLng - minLng);

    if (!geoShops.some((s) => s.id === selectedMapShopId)) {
      selectedMapShopId = geoShops[0].id;
    }
    const activeShop = geoShops.find((s) => s.id === selectedMapShopId) || geoShops[0];
    const pins = geoShops
      .map((shop) => {
        const x = 14 + (((Number(shop.lng) - minLng) / lngSpan) * 72);
        const y = 84 - (((Number(shop.lat) - minLat) / latSpan) * 68);
        const minP = shop.minPrice && shop.minPrice < 999999 ? money(shop.minPrice) : "Menu";
        return `<button class="map-pin ${shop.id === activeShop.id ? "active" : ""}" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%" type="button" data-map-select="${escapeHtml(shop.id)}">
          <span>★ ${escapeHtml(shop.rating || "New")}</span>
          <strong>${escapeHtml(minP)}</strong>
        </button>`;
      })
      .join("");

    return `<div class="map-explorer">
      <div class="map-canvas" role="region" aria-label="Interactive salon map">
        <div class="map-grid-lines"></div>
        <div class="map-legend">Interactive Locality Map · ${geoShops.length} pinned salons</div>
        ${pins}
      </div>
      <div class="map-preview">${shopCard(activeShop)}</div>
    </div>`;
  }

  function wingShopsList(wingKey) {
    const visibleIds = new Set(visibleShops().map((s) => s.id));
    const favSet = new Set(state.favorites || []);
    const refLat = locationCoordinates?.latitude ?? capturedLocation?.lat ?? null;
    const refLng = locationCoordinates?.longitude ?? capturedLocation?.lng ?? null;
    const hasRef = hasFiniteCoord(refLat) && hasFiniteCoord(refLng);

    const matches = shops.filter((shop) => {
      if (!shopSupportsWing(shop, wingKey)) return false;
      const wingSvcs = servicesForGender(servicesForShop(shop), wingKey).map((s) => serviceFor(s.id, shop.id));
      const minPrice = wingSvcs.length ? Math.min(...wingSvcs.map((s) => s.price)) : 999999;

      if (discoveryCategory !== "All" && !wingSvcs.some((s) => s.category === discoveryCategory)) {
        return false;
      }
      if (discoveryFilters.minRating > 0 && (Number(shop.rating) || 0) < discoveryFilters.minRating) {
        return false;
      }
      if (discoveryFilters.offersOnly && activePromotionsForShop(shop.id).length === 0) {
        return false;
      }
      if (discoveryFilters.openNow && !isShopOpenNow(shop)) {
        return false;
      }
      if (discoveryFilters.maxPrice > 0 && minPrice > discoveryFilters.maxPrice) {
        return false;
      }
      if (discoveryFilters.favoritesOnly && !favSet.has(shop.id)) {
        return false;
      }
      if (discoveryFilters.verifiedPhoneOnly && !String(shop.phone || "").trim()) {
        return false;
      }
      if (discoveryFilters.specialtyChip === "bridal") {
        const text = `${shop.name} ${shop.tag} ${wingSvcs.map((s) => `${s.name} ${s.category}`).join(" ")}`.toLowerCase();
        if (!/(bridal|glow|hydra|facial|makeup|wax|nail|women|parlour)/.test(text)) return false;
      } else if (discoveryFilters.specialtyChip === "fade") {
        const text = `${shop.name} ${shop.tag} ${wingSvcs.map((s) => `${s.name} ${s.category}`).join(" ")}`.toLowerCase();
        if (!/(fade|beard|shave|haircut|groom|men|barber)/.test(text)) return false;
      }
      if (discoveryFilters.maxDistanceKm > 0) {
        let dist = hasFiniteCoord(shop.distanceKm) ? Number(shop.distanceKm) : null;
        if (dist === null && hasRef && hasFiniteCoord(shop.lat) && hasFiniteCoord(shop.lng)) {
          dist = distanceBetween(Number(refLat), Number(refLng), Number(shop.lat), Number(shop.lng));
          shop.distanceKm = dist;
        }
        if (dist !== null && dist > discoveryFilters.maxDistanceKm) return false;
      }
      return true;
    });

    matches.sort((a, b) => {
      if (discoveryFilters.sort === "rating") {
        return (Number(b.rating) || 0) - (Number(a.rating) || 0);
      }
      if (discoveryFilters.sort === "price_asc") {
        const minA = servicesForGender(servicesForShop(a), wingKey).map((s) => serviceFor(s.id, a.id).price);
        const minB = servicesForGender(servicesForShop(b), wingKey).map((s) => serviceFor(s.id, b.id).price);
        return (minA.length ? Math.min(...minA) : 999999) - (minB.length ? Math.min(...minB) : 999999);
      }
      if (discoveryFilters.sort === "distance") {
        return (Number(a.distanceKm) || 99999) - (Number(b.distanceKm) || 99999);
      }
      const aVis = visibleIds.has(a.id) ? 1 : 0;
      const bVis = visibleIds.has(b.id) ? 1 : 0;
      if (bVis !== aVis) return bVis - aVis;
      return (Number(b.rating) || 0) - (Number(a.rating) || 0);
    });
    return matches;
  }

  function facilityWingSection(wingKey, title, subtitle, eyebrowText, options = {}) {
    const { maxCards = 0 } = options;
    const allWingShops = wingShopsList(wingKey);
    const displayShops = maxCards > 0 ? allWingShops.slice(0, maxCards) : allWingShops;
    const catalogServices = services
      .filter((s) => serviceAudience(s) === wingKey)
      .slice(0, 12);

    const actionBtn =
      maxCards > 0
        ? `<button class="section-link" type="button" data-wing-select="${wingKey}">See all ${wingKey === "male" ? "Men's" : "Women's"} (${allWingShops.length}) →</button>`
        : `<button class="section-link" type="button" data-segment="${wingKey === "male" ? "male" : "female"}" data-scroll-shops>Open in Explore (${allWingShops.length}) →</button>`;

    const cardsMarkup = displayShops.length
      ? displayShops.map((shop) => shopCard(shop, wingKey)).join("")
      : `<div class="empty-state"><strong>No ${wingKey === "male" ? "Men's" : "Women's"} salons listed yet.</strong>Partner studios serving ${wingKey === "male" ? "men" : "women"} appear here automatically.</div>`;

    return `<section class="facility-wing" data-facility-section="${wingKey}">
      <div class="section-heading">
        <div>
          <div class="eyebrow">${escapeHtml(eyebrowText)}</div>
          <h2>${escapeHtml(title)}</h2>
          <p>${escapeHtml(subtitle)}</p>
        </div>
        ${actionBtn}
      </div>
      <div class="wing-shops-grid ${maxCards > 0 ? "is-row-of-3" : ""}">
        ${cardsMarkup}
      </div>
      <div class="facility-menu-strip">
        <div class="facility-menu-head">
          <strong>${wingKey === "male" ? "Complete Men's Service & Price Directory" : "Complete Women's Beauty & Glow Directory"}</strong>
          <span>${catalogServices.length} curated services ready to book</span>
        </div>
        <div class="facility-menu-grid">
          ${catalogServices
            .map(
              (svc) => `<div class="facility-menu-card">
                <img src="${escapeHtml(safeImageUrl(svc.photo) || "/assets/images/salon-lounge-cover.jpg")}" alt="${escapeHtml(svc.name)}" loading="lazy" />
                <div class="facility-menu-info">
                  <strong>${escapeHtml(svc.name)}</strong>
                  <span>${escapeHtml(svc.category)} · ${svc.duration} min</span>
                </div>
                <div class="facility-menu-right">
                  <b>${money(svc.price)}</b>
                  <button class="button-quiet" type="button" data-facility-filter="${escapeHtml(svc.category)}" data-facility-segment="${wingKey}">Find shop</button>
                </div>
              </div>`,
            )
            .join("")}
        </div>
      </div>
    </section>`;
  }

  function renderFacilitiesShowcase(segment = activeSegment) {
    const showFemale = segment === "all" || segment === "female";
    const showMale = segment === "all" || segment === "male";
    const capRow = segment === "all" ? 3 : 0;
    return `
      <section class="facilities-hub" id="facilities-hub">
        <div class="segment-bar">
          <div>
            <div class="eyebrow">Curated Men's &amp; Women's Wings</div>
            <h2>Explore Salon Facilities &amp; Suites</h2>
          </div>
          <div class="segment-switcher" role="group" aria-label="Choose salon wing">
            <button class="segment-pill ${segment === "all" ? "active" : ""}" type="button" data-segment="all">All Studios</button>
            <button class="segment-pill ${segment === "male" ? "active" : ""}" type="button" data-segment="male">Men's Section</button>
            <button class="segment-pill ${segment === "female" ? "active" : ""}" type="button" data-segment="female">Women's Section</button>
          </div>
        </div>
        ${showFemale ? facilityWingSection("female", "Women's Salons & Beauty Parlours", "Layered cuts, hydra-glow facials, nail art, rose spa & bridal glam studios.", segment === "all" ? "Row 1 · Women's Section" : "Women's Section · All Matching Salons", { maxCards: capRow }) : ""}
        ${showMale ? facilityWingSection("male", "Men's Grooming Salons", "Signature skin fades, hot-towel beard sculpting, charcoal facials & scalp spa.", segment === "all" ? "Row 2 · Men's Section" : "Men's Section · All Matching Salons", { maxCards: capRow }) : ""}
        <section class="amenities-panel">
          <div class="section-heading" style="margin-top:0">
            <div>
              <div class="eyebrow">Every Partner Studio</div>
              <h2>Verified Hygiene &amp; Lounge Facilities</h2>
            </div>
          </div>
          <div class="amenities-grid">
            ${studioAmenities
              .map(
                ([name, desc]) => `<div class="amenity-card">
                  <span class="amenity-dot">✓</span>
                  <div><strong>${escapeHtml(name)}</strong><span>${escapeHtml(desc)}</span></div>
                </div>`,
              )
              .join("")}
          </div>
        </section>
      </section>
    `;
  }

  function renderFacilitiesView() {
    content.innerHTML = `
      <section class="market-hero">
        <div class="market-hero-media" aria-hidden="true">
          <img src="/assets/images/salon-lounge-cover.jpg" alt="" fetchpriority="high" decoding="async" />
        </div>
        <div class="market-hero-copy">
          <div class="eyebrow">Men's &amp; Women's Salon Directory</div>
          <h1>Dedicated Grooming &amp; Beauty Suites.</h1>
          <p>Inspect curated Men's and Women's salon facilities, transparent ₹ pricing, and verified hygiene standards before you book.</p>
        </div>
      </section>
      ${renderFacilitiesShowcase(activeSegment)}
    `;
  }

  function renderQuickRebookBanner() {
    if (currentUser !== "customer") return "";
    const lastCompleted = (state.appointments || []).find((a) => a.status === "completed");
    if (!lastCompleted) return "";
    const shop = shopFor(lastCompleted.shopId);
    const svcNames = appointmentServices(lastCompleted).map((s) => s.name).join(" + ");
    return `<section class="rebook-banner">
      <div>
        <div class="eyebrow">1-Tap Repeat Visit</div>
        <strong>Book your usual at ${escapeHtml(shop.name)}</strong>
        <span>${escapeHtml(svcNames)} · with ${escapeHtml(barberFor(lastCompleted.barberId).name)}</span>
      </div>
      <button class="button-primary" type="button" data-rebook-id="${escapeHtml(lastCompleted.id)}">Book again →</button>
    </section>`;
  }

  function renderGpsCapturedCard() {
    if (!capturedLocation && !locationCoordinates) return "";
    const loc = capturedLocation || {
      fullAddress: `GPS coordinates (${locationCoordinates.latitude.toFixed(5)}, ${locationCoordinates.longitude.toFixed(5)})`,
      area: "",
      city: "",
      district: "",
      state: "",
      pincode: "",
      lat: locationCoordinates.latitude,
      lng: locationCoordinates.longitude,
      accuracyMeters: locationCoordinates.accuracyMeters || null,
      postOffices: [],
      source: "browser-gps",
    };
    const coordStr =
      Number.isFinite(Number(loc.lat)) && Number.isFinite(Number(loc.lng))
        ? `${Number(loc.lat).toFixed(5)}, ${Number(loc.lng).toFixed(5)}`
        : "District center";
    const accuracyText = loc.accuracyMeters ? ` · ±${loc.accuracyMeters}m accuracy` : "";
    const badgeText = locationCoordinates
      ? `GPS Location Captured${accuracyText}`
      : `Location Resolved (${escapeHtml(loc.source || "india-pincode")})`;
    const postOfficeNote =
      Array.isArray(loc.postOffices) && loc.postOffices.length
        ? `<p class="gps-postoffices">Post offices in PIN ${escapeHtml(loc.pincode || "")}: ${escapeHtml(loc.postOffices.join(", "))}</p>`
        : "";
    return `<section class="gps-captured-card" id="gps-captured-card" aria-live="polite">
      <div class="gps-captured-top">
        <span class="gps-captured-badge">◎ ${badgeText}</span>
        <button class="button-quiet" type="button" data-clear-location>Clear location</button>
      </div>
      <div class="gps-captured-address" id="gps-full-address">${escapeHtml(loc.fullAddress || [loc.area, loc.city, loc.state, loc.pincode].filter(Boolean).join(", "))}</div>
      <div class="gps-captured-meta">
        <div class="gps-meta-cell"><span>Locality / Street</span><strong>${escapeHtml(loc.street || loc.area || "Captured area")}</strong></div>
        <div class="gps-meta-cell"><span>City / District</span><strong>${escapeHtml([loc.city, loc.district].filter((v, i, a) => v && a.indexOf(v) === i).join(", ") || "—")}</strong></div>
        <div class="gps-meta-cell"><span>State &amp; Pincode</span><strong>${escapeHtml([loc.state, loc.pincode ? `PIN ${loc.pincode}` : ""].filter(Boolean).join(" · ") || "India")}</strong></div>
        <div class="gps-meta-cell"><span>Coordinates</span><strong>${escapeHtml(coordStr)}</strong></div>
      </div>
      ${postOfficeNote}
    </section>`;
  }

  function shortestDirectionsUrl(lat, lng, fallbackUrl, label) {
    const hasDest = Number.isFinite(Number(lat)) && Number.isFinite(Number(lng));
    const hasOrigin =
      locationCoordinates &&
      Number.isFinite(Number(locationCoordinates.latitude)) &&
      Number.isFinite(Number(locationCoordinates.longitude));
    if (hasDest) {
      const params = new URLSearchParams({
        api: "1",
        destination: `${Number(lat)},${Number(lng)}`,
        travelmode: "driving",
      });
      if (hasOrigin) {
        params.set("origin", `${locationCoordinates.latitude},${locationCoordinates.longitude}`);
      }
      return `https://www.google.com/maps/dir/?${params.toString()}`;
    }
    if (fallbackUrl) return fallbackUrl;
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(label || "Salon")}`;
  }

  function directoryCard(item) {
    const primaryPhoto = safeImageUrl(item.photo || item.fallbackPhoto) || "/assets/images/salon-lounge-cover.jpg";
    const fallbackPhoto = safeImageUrl(item.fallbackPhoto) || "/assets/images/salon-lounge-cover.jpg";
    const badgeClass = item.audience === "female" ? "female" : item.audience === "male" ? "male" : "all";
    const hasDist = Number.isFinite(Number(item.distanceKm));
    const etaMins = hasDist ? Math.max(4, Math.round(Number(item.distanceKm) * 3.2)) : null;
    const distPill = hasDist
      ? `<span class="dir-distance-pill">${Number(item.distanceKm).toFixed(1)} km · ~${etaMins} min</span>`
      : "";
    const openNow = isDirectoryOpenNow(item.open);
    const openPill = `<span class="dir-open-pill ${openNow ? "open" : "closed"}">${openNow ? "Open Now" : "Closed"}</span>`;
    const hoursLabel = item.open ? `<span>🕒 ${escapeHtml(item.open)}</span>` : "";
    const phoneLabel = item.phone ? `<span>📞 ${escapeHtml(item.phone)}</span>` : "";
    const sourceBadge = item.source === "community"
      ? `<span class="dir-community-pill">✓ Added Local</span>`
      : `<span>${
          item.source === "google_places"
            ? "Google Maps"
            : item.source === "openstreetmap"
              ? "Local Area"
              : "India Directory"
        }</span>`;
    const dirUrl = shortestDirectionsUrl(item.lat, item.lng, item.mapsUrl, `${item.name} ${item.address}`);
    const ratingData = ratingForDirectoryItem(item);
    const hasRating = Boolean(ratingData && ratingData.count > 0);
    const starDisplay = hasRating
      ? `<span class="dir-star-avg">★ ${ratingData.avg.toFixed(1)}</span><span class="dir-star-count">(${ratingData.count})</span>`
      : `<span class="dir-star-avg dir-star-none">☆ Rate</span>`;
    const starRow = `<button class="dir-rating-row" type="button" data-rate-dir="${escapeHtml(item.id)}">${starDisplay}<span class="dir-star-tap-hint">Tap to rate</span></button>`;
    const cleanTel = String(item.phone || "").split(/[;,/]/)[0].replace(/[^+\d]/g, "");
    const callBtn = cleanTel.length >= 6
      ? `<a class="button-quiet" href="tel:${escapeHtml(cleanTel)}">📞 Call</a>`
      : "";
    return `<article class="directory-card" data-directory-id="${escapeHtml(item.id)}">
      <div class="directory-media">
        <span class="photo-fallback">${escapeHtml(item.typeLabel || "Salon Listing")}</span>
        <img src="${escapeHtml(primaryPhoto)}" data-fallback="${escapeHtml(fallbackPhoto)}" alt="${escapeHtml(item.name)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.onerror=null;if(this.dataset.fallback&&this.src!==this.dataset.fallback){this.src=this.dataset.fallback;}else{this.hidden=true;}" />
        <div class="directory-media-badges">
          <span class="dir-type-badge ${badgeClass}">${escapeHtml(item.typeLabel || "Salon & Parlour")}</span>
          <span class="dir-status-badge">Listing Only · Not Registered</span>
        </div>
        ${distPill}
        ${openPill}
      </div>
      <div class="directory-body">
        <div class="directory-head">
          <h3>${escapeHtml(item.name)}</h3>
          ${item.pincode ? `<span class="directory-pin">PIN ${escapeHtml(item.pincode)}</span>` : ""}
        </div>
        <p class="directory-sub">${escapeHtml(item.address || [item.area, item.city, item.region].filter(Boolean).join(", "))}</p>
        ${starRow}
        <div class="directory-meta-row">
          <span>${escapeHtml(item.region || "India")}</span>
          ${hoursLabel}
          ${phoneLabel}
          ${sourceBadge}
        </div>
        <p class="claim-note">Public listing only — online slot booking, menus, promos &amp; 4-digit check-in unlock once owner registers.</p>
        <div class="directory-actions">
          <button class="button-primary" type="button" data-claim-directory="${escapeHtml(item.id)}">${escapeHtml(tr("card.claimRegister", "Claim & Register →"))}</button>
          <a class="button-quiet" href="${escapeHtml(dirUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(tr("card.directions", "Directions ↗"))}</a>
          ${callBtn}
          <button class="dir-report-btn" type="button" data-report-dir="${escapeHtml(item.id)}" title="Report duplicate, closed, or spam listing">${escapeHtml(tr("card.report", "⚑ Report"))}</button>
        </div>
      </div>
    </article>`;
  }

  const hasFiniteCoord = (v) =>
    v !== null && v !== undefined && v !== "" && Number.isFinite(Number(v));

  function unifiedNearbyItems(registeredResults = visibleShops()) {
    const refLat = locationCoordinates?.latitude ?? capturedLocation?.lat ?? null;
    const refLng = locationCoordinates?.longitude ?? capturedLocation?.lng ?? null;
    const hasRef = hasFiniteCoord(refLat) && hasFiniteCoord(refLng);
    const seg = directorySegment === "female" || directorySegment === "male" ? directorySegment : "all";

    const items = [];
    for (const shop of registeredResults) {
      if (!shopSupportsWing(shop, seg)) continue;
      let dist = hasFiniteCoord(shop.distanceKm) ? Number(shop.distanceKm) : null;
      if (dist === null && hasRef && hasFiniteCoord(shop.lat) && hasFiniteCoord(shop.lng)) {
        dist = distanceBetween(Number(refLat), Number(refLng), Number(shop.lat), Number(shop.lng));
      }
      if (dist !== null) shop.distanceKm = dist;
      if (discoveryFilters.maxDistanceKm > 0 && dist !== null && dist > discoveryFilters.maxDistanceKm) continue;
      items.push({ kind: "registered", dist, item: shop });
    }

    if (discoveryFilters.sort === "rating") {
      items.sort((a, b) => (Number(b.item.rating) || 0) - (Number(a.item.rating) || 0));
    } else if (discoveryFilters.sort === "price_asc") {
      items.sort((a, b) => (a.item.minPrice ?? 999999) - (b.item.minPrice ?? 999999));
    } else if (hasRef || discoveryFilters.sort === "distance") {
      items.sort((a, b) => {
        if ((b.item.localPriority || 0) !== (a.item.localPriority || 0) && (b.item.localPriority === 2 || a.item.localPriority === 2)) {
          return (b.item.localPriority || 0) - (a.item.localPriority || 0);
        }
        return (a.dist ?? 99999) - (b.dist ?? 99999);
      });
    } else {
      items.sort((a, b) => {
        if ((b.item.localPriority || 0) !== (a.item.localPriority || 0)) {
          return (b.item.localPriority || 0) - (a.item.localPriority || 0);
        }
        return (Number(b.item.rating) || 0) - (Number(a.item.rating) || 0);
      });
    }
    return items.slice(0, 40);
  }

  async function openRateDirectoryModal(listingId) {
    const item = directoryListings.find((d) => d.id === listingId);
    if (!item) return;
    const currentRating = ratingForDirectoryItem(item);
    const renderStars = (val) =>
      [1, 2, 3, 4, 5]
        .map(
          (n) => `<button type="button" class="star-pick-btn ${n <= val ? "active" : ""}" data-pick-star="${n}" aria-label="${n} star">★</button>`,
        )
        .join("");
    secondaryModal.innerHTML = `<form class="modal" id="rate-directory-form" data-listing-id="${escapeHtml(listingId)}">
      <div class="modal-header">
        <div>
          <h2>Rate ${escapeHtml(item.name)}</h2>
          <p>${escapeHtml([item.area, item.city, item.pincode ? `PIN ${item.pincode}` : ""].filter(Boolean).join(" · "))}</p>
        </div>
        <button class="close-button" data-close-secondary type="button" aria-label="Close">×</button>
      </div>
      <div class="form-grid">
        <div class="field full">
          <label>Your rating (1–5 stars)</label>
          <input type="hidden" name="stars" id="dir-rating-stars-input" value="5" />
          <div class="star-picker-row" id="dir-star-picker">${renderStars(5)}</div>
        </div>
        <div class="field full">
          <label for="dir-rating-comment">Short review <span style="font-weight:400">(optional)</span></label>
          <textarea id="dir-rating-comment" name="comment" maxlength="300" placeholder="Share cleanliness, service quality, pricing, or crowd info…"></textarea>
        </div>
        <div class="field full">
          <label>Community Reviews ${currentRating ? `(★ ${currentRating.avg.toFixed(1)} · ${currentRating.count})` : ""}</label>
          <div class="dir-reviews-list" id="dir-reviews-list"><span style="color:var(--muted);font-size:12px">Loading reviews…</span></div>
        </div>
      </div>
      <div class="modal-actions">
        <button class="button-secondary" data-close-secondary type="button">Cancel</button>
        <button class="button-primary" type="submit">Save rating</button>
      </div>
    </form>`;
    secondaryModal.hidden = false;
    try {
      const res = await apiRequest(`/api/directory/ratings?listingId=${encodeURIComponent(listingId)}`);
      const listEl = document.getElementById("dir-reviews-list");
      if (!listEl) return;
      const rows = Array.isArray(res.ratings) ? res.ratings : [];
      listEl.innerHTML = rows.length
        ? rows
            .map(
              (r) => `<div class="dir-review-item"><span><strong>${"★".repeat(r.stars)}${"☆".repeat(5 - r.stars)}</strong>${r.comment ? ` — ${escapeHtml(r.comment)}` : " · Rated"}</span><button class="dir-report-btn" type="button" data-report-rating="${escapeHtml(r.id)}" title="Report abusive or spam review">⚑</button></div>`,
            )
            .join("")
        : `<span style="color:var(--muted);font-size:12px">No written reviews yet — be the first to rate!</span>`;
    } catch {
      const listEl = document.getElementById("dir-reviews-list");
      if (listEl) listEl.innerHTML = `<span style="color:var(--muted);font-size:12px">Could not load past reviews.</span>`;
    }
  }

  function openReportModal(targetType, targetId, label) {
    secondaryModal.innerHTML = `<form class="modal" id="report-target-form" data-report-type="${escapeHtml(targetType)}" data-report-id="${escapeHtml(targetId)}">
      <div class="modal-header">
        <div>
          <h2>Report ${escapeHtml(label || (targetType === "rating" ? "Review" : "Listing"))}</h2>
          <p>Flag spam, fake listings, wrong phone numbers, or permanently closed studios.</p>
        </div>
        <button class="close-button" data-close-secondary type="button" aria-label="Close">×</button>
      </div>
      <div class="form-grid">
        <div class="field full">
          <label for="report-reason-select">Reason</label>
          <select id="report-reason-select" name="reason" required>
            <option value="Fake or spam entry">Fake or spam entry</option>
            <option value="Permanently closed studio">Permanently closed studio</option>
            <option value="Duplicate listing">Duplicate listing</option>
            <option value="Wrong phone or address">Wrong phone or address</option>
            <option value="Abusive or inappropriate content">Abusive or inappropriate content</option>
          </select>
        </div>
        <div class="field full">
          <label for="report-notes">Additional details <span style="font-weight:400">(optional)</span></label>
          <textarea id="report-notes" name="details" maxlength="120" placeholder="Add context for moderators…"></textarea>
        </div>
      </div>
      <div class="modal-actions">
        <button class="button-secondary" data-close-secondary type="button">Cancel</button>
        <button class="button-primary" type="submit">Submit report</button>
      </div>
    </form>`;
    secondaryModal.hidden = false;
  }

  function googleMapsNearbySalonsUrl() {
    const refLat = locationCoordinates?.latitude ?? capturedLocation?.lat ?? null;
    const refLng = locationCoordinates?.longitude ?? capturedLocation?.lng ?? null;
    if (Number.isFinite(Number(refLat)) && Number.isFinite(Number(refLng))) {
      return `https://www.google.com/maps/search/salons+and+beauty+parlours/@${Number(refLat)},${Number(refLng)},14z`;
    }
    const q = [capturedLocation?.area, capturedLocation?.city, capturedLocation?.pincode, "India"]
      .filter(Boolean)
      .join(" ");
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`salons and beauty parlours near ${q || "India"}`)}`;
  }

  function renderDirectoryCardsMarkup(registeredResults = visibleShops()) {
    const items = unifiedNearbyItems(registeredResults);
    if (!items.length) {
      const areaLabel = currentLocalAreaLabel();
      return `<div class="empty-search">
        <strong>No registered salons in ${escapeHtml(areaLabel)} match this filter yet.</strong>
        <p style="margin:6px 0 12px">Try clearing your search filters or view all registered studios across India.</p>
        <div class="empty-launch-actions" style="margin-top:10px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
          ${districtFilter && stateFilter !== "All India" ? `<button class="button-secondary" type="button" data-show-state-only="${escapeHtml(stateFilter)}">Show all in ${escapeHtml(stateFilter)}</button>` : ""}
          <button class="button-primary" type="button" data-show-all-india>Show All India</button>
        </div>
      </div>`;
    }
    return `<div class="unified-results-list">${items
      .map((entry) => shopCard(entry.item))
      .join("")}</div>`;
  }

  function renderDirectorySection(registeredResults = visibleShops()) {
    if (directorySegment === "registered") directorySegment = "all";
    const unified = unifiedNearbyItems(registeredResults);
    const regCount = unified.length;
    const areaLabel = currentLocalAreaLabel();
    const headingText = `Registered Salons in ${escapeHtml(areaLabel)}`;
    const sourceCopy = capturedLocation || locationCoordinates
      ? `Sorted nearest-first within ${discoveryFilters.maxDistanceKm || 40} km (${regCount} registered ${regCount === 1 ? "studio" : "studios"} · instant online booking).`
      : areaLabel === "All India"
        ? `Showing ${regCount} registered ${regCount === 1 ? "studio" : "studios"} across India · share GPS or pick State & District.`
        : `Showing ${regCount} registered ${regCount === 1 ? "studio" : "studios"} in ${areaLabel} · instant online booking.`;

    return `<section class="directory-section" id="directory-section">
      <div class="discovery-summary">
        <div>
          <h2>${headingText}</h2>
          <p id="directory-source-copy">${escapeHtml(sourceCopy)}</p>
        </div>
        <span class="shop-count" id="directory-count-pill">${regCount} ${regCount === 1 ? "studio" : "studios"}</span>
      </div>
      <div class="directory-controls">
        <div class="directory-tabs" role="group" aria-label="Filter registered salons">
          <button class="filter-button ${directorySegment === "all" ? "active" : ""}" type="button" data-dir-segment="all">All Studios</button>
          <button class="filter-button ${directorySegment === "female" ? "active" : ""}" type="button" data-dir-segment="female">Women's Wing</button>
          <button class="filter-button ${directorySegment === "male" ? "active" : ""}" type="button" data-dir-segment="male">Men's Wing</button>
        </div>
      </div>
      <div id="directory-grid-wrap">${renderDirectoryCardsMarkup(registeredResults)}</div>
    </section>`;
  }

  function openAddMissingSalonModal() {
    const loc = capturedLocation || {};
    const defaultPin = loc.pincode || (/^\d{6}$/.test(pincodeQuery.trim()) ? pincodeQuery.trim() : "");
    const defaultState = (loc.state && indiaRegions.includes(loc.state))
      ? loc.state
      : (stateFilter !== "All India" && indiaRegions.includes(stateFilter) ? stateFilter : "West Bengal");
    const defaultCoords = locationCoordinates
      ? `${Number(locationCoordinates.latitude).toFixed(5)}, ${Number(locationCoordinates.longitude).toFixed(5)}`
      : (Number.isFinite(Number(loc.lat)) && Number.isFinite(Number(loc.lng))
          ? `${Number(loc.lat).toFixed(5)}, ${Number(loc.lng).toFixed(5)}`
          : "");
    const regionOpts = indiaRegions
      .map((r) => `<option value="${escapeHtml(r)}" ${r === defaultState ? "selected" : ""}>${escapeHtml(r)}</option>`)
      .join("");
    const defaultSeg = directorySegment === "female" ? "female" : directorySegment === "male" ? "male" : "all";

    secondaryModal.innerHTML = `<form class="modal" id="add-missing-salon-form">
      <div class="modal-header">
        <div>
          <h2>Add Missing Local Salon / Beauty Parlour</h2>
          <p>List any town, market, or village barber shop or Women's Beauty Parlour in your pincode (listed publicly until the owner registers).</p>
        </div>
        <button class="close-button" data-close-secondary type="button" aria-label="Close">×</button>
      </div>
      <div class="form-grid">
        <div class="field full">
          <label for="missing-name">Salon or Beauty Parlour name</label>
          <input id="missing-name" name="name" required minlength="2" maxlength="100" placeholder="e.g. Shanti Ladies Beauty Parlour" />
        </div>
        <div class="field">
          <label for="missing-audience">Type</label>
          <select id="missing-audience" name="audience" required>
            <option value="female" ${defaultSeg === "female" ? "selected" : ""}>Women's Beauty Parlour</option>
            <option value="male" ${defaultSeg === "male" ? "selected" : ""}>Men's Barber Studio</option>
            <option value="all" ${defaultSeg === "all" ? "selected" : ""}>Unisex Salon &amp; Parlour</option>
          </select>
        </div>
        <div class="field">
          <label for="missing-pincode">6-digit Pincode</label>
          <input id="missing-pincode" name="pincode" inputmode="numeric" maxlength="6" pattern="\\d{6}" required value="${escapeHtml(defaultPin)}" placeholder="e.g. 713408" />
        </div>
        <div class="field">
          <label for="missing-area">Village / Locality / Market</label>
          <input id="missing-area" name="area" required minlength="2" value="${escapeHtml(loc.area || loc.street || "")}" placeholder="e.g. Jamalpur Bazar" />
        </div>
        <div class="field">
          <label for="missing-city">City / Block / Town</label>
          <input id="missing-city" name="city" required minlength="2" value="${escapeHtml(loc.city || loc.district || "")}" placeholder="e.g. Jamalpur" />
        </div>
        <div class="field">
          <label for="missing-region">State / Union Territory</label>
          <select id="missing-region" name="region" required>${regionOpts}</select>
        </div>
        <div class="field">
          <label for="missing-phone">Phone (optional)</label>
          <input id="missing-phone" name="phone" type="tel" maxlength="30" placeholder="+91 98..." />
        </div>
        <div class="field full">
          <label for="missing-address">Street / Full Address / Landmark</label>
          <input id="missing-address" name="address" required minlength="4" maxlength="240" value="${escapeHtml(loc.fullAddress || "")}" placeholder="Near Bus Stand, Main Road, Jamalpur..." />
        </div>
        <div class="field">
          <label for="missing-hours">Hours (optional)</label>
          <input id="missing-hours" name="open" value="09:30–20:30" maxlength="60" />
        </div>
        <div class="field full">
          <label for="missing-photo">Shop photo (optional · upload real image)</label>
          <div class="upload-row" style="display:flex;gap:8px;align-items:center">
            <label class="upload-btn">📷 Upload Image<input type="file" accept="image/png,image/jpeg,image/webp" data-upload-target="photo" hidden /></label>
            <img class="ref-look-thumb" data-upload-preview="photo" alt="Shop photo preview" hidden />
            <input id="missing-photo" name="photo" type="text" placeholder="Auto studio photo if blank (or link)" />
          </div>
        </div>
        <div class="field full">
          <label for="missing-coords">Shop GPS Coordinates (for shortest turn-by-turn directions)</label>
          <div class="pincode-row">
            <input id="missing-coords" name="coordinates" value="${escapeHtml(defaultCoords)}" placeholder="Auto-filled from pincode or tap Capture GPS" />
            <button class="button-quiet" type="button" data-fill-missing-gps>📍 Use Current GPS</button>
          </div>
          <small class="promo-feedback" id="missing-gps-status"></small>
        </div>
      </div>
      <div class="modal-actions">
        <button class="button-secondary" data-close-secondary type="button">Cancel</button>
        <button class="button-primary" type="submit">Add Listing Free →</button>
      </div>
    </form>`;
    secondaryModal.hidden = false;
  }

  function locationHelperSummary() {
    if (capturedLocation?.fullAddress) {
      return `📍 ${escapeHtml(capturedLocation.fullAddress)}`;
    }
    if (locationCoordinates) {
      return `📍 GPS (${locationCoordinates.latitude.toFixed(4)}, ${locationCoordinates.longitude.toFixed(4)})`;
    }
    return `${escapeHtml(districtFilter && stateFilter !== "All India" ? `${districtFilter}, ${stateFilter}` : stateFilter)} · Detect GPS or enter any 6-digit Indian pincode`;
  }

  function renderLocationModalBody() {
    const regionOptions = `<option value="All India" ${!locationCoordinates && stateFilter === "All India" ? "selected" : ""}>All India</option>${indiaRegions
      .map((region) => `<option ${!locationCoordinates && stateFilter === region ? "selected" : ""} value="${escapeHtml(region)}">${escapeHtml(region)}</option>`)
      .join("")}`;
    const districtOptions =
      !locationCoordinates && stateFilter !== "All India"
        ? `<option value="" ${!districtFilter ? "selected" : ""}>All Districts</option>${districtsForState(stateFilter)
            .map((d) => `<option value="${escapeHtml(d)}" ${districtFilter === d ? "selected" : ""}>${escapeHtml(d)}</option>`)
            .join("")}`
        : `<option value="">All Districts</option>`;

    return `
      <div class="modal-header">
        <div>
          <h2>Choose Location &amp; Area</h2>
          <p id="location-helper">${locationHelperSummary()}</p>
        </div>
        <button class="close-button" data-close-secondary type="button" aria-label="Close">×</button>
      </div>
      <div class="location-modal-actions-row">
        <button class="button-secondary" data-locate type="button">${escapeHtml(tr("search.useGps", "◎ Use GPS"))}</button>
        <button class="button-quiet" type="button" data-show-all-india>Show All India</button>
      </div>
      ${renderGpsCapturedCard()}
      <div class="form-grid">
        <div class="field full">
          <label for="pincode-input">${escapeHtml(tr("search.pincode", "6-digit Pincode / Town"))}</label>
          <div class="pincode-row">
            <input id="pincode-input" type="text" inputmode="search" value="${escapeHtml(pincodeQuery)}" placeholder="e.g. 721101, 560038, Bardhaman" />
            <button class="button-primary" id="pincode-lookup-btn" type="button">${escapeHtml(tr("search.locatePin", "Locate PIN"))}</button>
          </div>
        </div>
        <div class="field">
          <label for="state-filter">${escapeHtml(tr("search.state", "Location / State"))}</label>
          <select id="state-filter">${regionOptions}</select>
        </div>
        <div class="field">
          <label for="district-filter">District / Area</label>
          <select id="district-filter" ${locationCoordinates || stateFilter === "All India" ? "disabled" : ""}>${districtOptions}</select>
        </div>
      </div>
      <div class="modal-actions">
        <button class="button-primary" data-close-secondary type="button">Done</button>
      </div>
    `;
  }

  function openLocationModal() {
    secondaryModal.innerHTML = `<form class="modal modal-wide location-modal" id="location-modal-form">${renderLocationModalBody()}</form>`;
    secondaryModal.hidden = false;
  }

  function refreshLocationModalIfOpen() {
    const form = document.getElementById("location-modal-form");
    if (!form || secondaryModal.hidden) return;
    form.innerHTML = renderLocationModalBody();
  }

  function refreshLocationViews() {
    updateTopbarLocationPill();
    refreshLocationModalIfOpen();
    if (currentView === "shops" && !selectedShopDetailId) renderShops();
    else if (currentView === "customer" && !selectedShopDetailId) render();
  }

  function renderShops() {
    const results = visibleShops();
    const genderSelected = !currentUser || ["male", "female", "nonbinary"].includes(state.customer.gender);

    const storyThumb = (cat) => {
      if (cat === "All") return "/assets/images/salon-lounge-cover.jpg";
      if (activeSegment === "male" && cat === "Hair") return "/assets/images/mens-fade-haircut.jpg";
      if (activeSegment === "female" && cat === "Hair") return "/assets/images/womens-hair-styling.jpg";
      if (activeSegment === "male" && cat === "Face") return "/assets/images/mens-facial-spa.jpg";
      return servicePhotos[cat] || "/assets/images/salon-lounge-cover.jpg";
    };
    const visibleCategories = new Set(servicesForGender(services).map((s) => s.category));
    const categoryPills = ["All", ...visibleCategories].map(
      (cat) =>
        `<button class="cat-story ${discoveryCategory === cat ? "active" : ""}" type="button" data-discovery-cat="${escapeHtml(cat)}"><img src="${escapeHtml(storyThumb(cat))}" alt="" loading="lazy" /><span>${escapeHtml(cat)}</span></button>`,
    ).join("");

    const noGenderMessage = genderSelected
      ? ""
      : `<div class="salon-note"><strong>Select a gender in your profile to filter personalized menus, prices, and category pills.</strong> <button class="section-link" type="button" data-edit-profile>Edit profile</button></div>`;

    content.innerHTML = `
      <section class="market-hero">
        <div class="market-hero-media" aria-hidden="true">
          <img src="/assets/images/salon-lounge-cover.jpg" alt="" fetchpriority="high" decoding="async" />
        </div>
        <div class="market-hero-copy">
          <div class="eyebrow">${escapeHtml(tr("hero.eyebrow", "India's Grooming & Salon Marketplace"))}</div>
          <h1>${escapeHtml(tr("hero.title", "Discover Salons & Beauty Parlours Around You."))}</h1>
          <p>${escapeHtml(tr("hero.subtitle", "Tap Use GPS or search any 6-digit Indian pincode to browse nearby Men's Salons & Women's Beauty Parlours, sorted nearest-first with instant booking for registered studios."))}</p>
        </div>
        <div class="hero-highlights">
          <div class="hero-stat-chip"><strong>25 km Live</strong><span>GPS &amp; Pincode</span></div>
          <div class="hero-stat-chip"><strong>Registered</strong><span>Book Online</span></div>
        </div>
      </section>

      ${renderQuickRebookBanner()}

      <div class="cat-story-rail" role="group" aria-label="Service categories">${categoryPills}</div>

      <div class="filter-bar">
        <div class="filter-chips">
          <button class="filter-chip ${discoveryFilters.maxDistanceKm === 5 ? "active" : ""}" type="button" data-filter-chip="dist5">${escapeHtml(tr("filter.dist5", "Within 5 km"))}</button>
          <button class="filter-chip ${discoveryFilters.maxDistanceKm === 15 ? "active" : ""}" type="button" data-filter-chip="dist15">${escapeHtml(tr("filter.dist15", "Within 15 km"))}</button>
          <button class="filter-chip ${discoveryFilters.verifiedPhoneOnly ? "active" : ""}" type="button" data-filter-chip="verifiedPhone">${escapeHtml(tr("filter.verifiedPhone", "Verified Phone"))}</button>
          <button class="filter-chip ${discoveryFilters.specialtyChip === "bridal" ? "active" : ""}" type="button" data-filter-chip="bridal">${escapeHtml(tr("filter.bridal", "Bridal & Glow"))}</button>
          <button class="filter-chip ${discoveryFilters.specialtyChip === "fade" ? "active" : ""}" type="button" data-filter-chip="fade">${escapeHtml(tr("filter.fade", "Fade & Beard"))}</button>
          <button class="filter-chip ${discoveryFilters.openNow ? "active" : ""}" type="button" data-filter-chip="openNow">${escapeHtml(tr("filter.openNow", "Open now"))}</button>
          <button class="filter-chip ${discoveryFilters.minRating === 4 ? "active" : ""}" type="button" data-filter-chip="rating4">★ 4.0+</button>
          <button class="filter-chip ${discoveryFilters.offersOnly ? "active" : ""}" type="button" data-filter-chip="offersOnly">${escapeHtml(tr("filter.offers", "Offers"))}</button>
          <button class="filter-chip ${discoveryFilters.maxPrice === 300 ? "active" : ""}" type="button" data-filter-chip="under300">${escapeHtml(tr("filter.under300", "Under ₹300"))}</button>
          <button class="filter-chip ${discoveryFilters.favoritesOnly ? "active" : ""}" type="button" data-filter-chip="favoritesOnly">${escapeHtml(tr("filter.saved", "Saved ♥"))}</button>
        </div>
        <div class="filter-right">
          <select id="discovery-sort" aria-label="Sort salons">
            <option value="recommended" ${discoveryFilters.sort === "recommended" ? "selected" : ""}>${escapeHtml(tr("sort.recommended", "Sort: Recommended"))}</option>
            <option value="rating" ${discoveryFilters.sort === "rating" ? "selected" : ""}>${escapeHtml(tr("sort.rating", "Sort: Top Rated"))}</option>
            <option value="price_asc" ${discoveryFilters.sort === "price_asc" ? "selected" : ""}>${escapeHtml(tr("sort.priceAsc", "Sort: Price Low → High"))}</option>
            <option value="distance" ${discoveryFilters.sort === "distance" ? "selected" : ""}>${escapeHtml(tr("sort.distance", "Sort: Nearest"))}</option>
          </select>
        </div>
      </div>

      ${noGenderMessage}

      ${renderFacilitiesShowcase(activeSegment)}
    `;
    syncLuxury3D("shops");
  }

  function serviceCards(list = services, shopId = selectedShopId) {
    const art = [
      '<svg viewBox="0 0 48 48" fill="none"><path d="M15 10v28M33 10v28M15 18h18M15 30h18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="15" cy="18" r="4" stroke="currentColor" stroke-width="2"/><circle cx="33" cy="30" r="4" stroke="currentColor" stroke-width="2"/></svg>',
      '<svg viewBox="0 0 48 48" fill="none"><path d="M12 13c4 0 7 3 8 7 3 10 6 14 12 14 5 0 8-4 8-9 0-4-3-7-7-7-3 0-5 2-6 5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
      '<svg viewBox="0 0 48 48" fill="none"><path d="M12 15h24M15 15l2 23h14l2-23M20 15l2-5h4l2 5M19 22v10m10-10v10" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    ];
    return list
      .map((service, index) => {
        const inCart = bookingCart.shopId === shopId && bookingCart.serviceIds.includes(service.id);
        return `<article class="service-card">
          <div class="service-art photo-frame" data-category="${escapeHtml(service.category)}">
            <span class="photo-fallback">${escapeHtml(service.category)}</span>
            ${safeImageUrl(service.photo) ? `<img src="${escapeHtml(safeImageUrl(service.photo))}" alt="${escapeHtml(service.name)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.hidden=true">` : ""}
            ${art[index % art.length]}
            <span class="eyebrow">${escapeHtml(service.category)}</span>
          </div>
          <div>
            <div class="service-title"><strong>${escapeHtml(service.name)}</strong><b>${money(service.price)}</b></div>
            <p>${escapeHtml(service.description)}</p>
            <div class="service-foot">
              <span>${service.duration} min</span>
              <div class="service-card-btns">
                <button class="button-secondary ${inCart ? "is-added" : ""}" data-cart-toggle="${escapeHtml(service.id)}" data-cart-shop="${escapeHtml(shopId)}" type="button">${inCart ? "✓ Added" : "+ Add"}</button>
                <button class="button-quiet" data-book="${escapeHtml(service.id)}" data-book-shop="${escapeHtml(shopId)}" type="button">Book</button>
              </div>
            </div>
          </div>
        </article>`;
      })
      .join("");
  }

  function portfolioGalleryHtml(posts, shop, { includeBookBtn = false, showShopTag = false } = {}) {
    if (!posts.length) return "";
    return `<div class="portfolio-grid">${posts
      .map((post) => {
        const canManage = (currentUser === "barber" && post.barberId === signedInBarberId) || isOwner();
        const postShop = shop || shopFor(post.shopId);
        const svcName = post.serviceName || (post.serviceId ? serviceFor(post.serviceId, post.shopId)?.name : "") || "Signature Cut";
        return `<article class="portfolio-card">
          <div class="portfolio-photos">
            ${safeImageUrl(post.beforePhoto) ? `<img src="${escapeHtml(safeImageUrl(post.beforePhoto))}" alt="Before cut" class="${post.hideFace ? "blur-face" : ""}" loading="lazy">` : ""}
            <img src="${escapeHtml(safeImageUrl(post.afterPhoto) || "")}" alt="${escapeHtml(post.caption || "Haircut look")}" class="${post.hideFace ? "blur-face" : ""}" loading="lazy">
          </div>
          <div class="portfolio-body">
            <div class="portfolio-meta"><strong>${escapeHtml(post.barberName || barberFor(post.barberId).name)}</strong><span>· ${escapeHtml(svcName)}${showShopTag && postShop?.name ? ` · ${escapeHtml(postShop.name)}` : ""}</span></div>
            <p style="margin:0;font-size:12px">${escapeHtml(post.caption || "")}</p>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px">
              ${
                includeBookBtn && postShop
                  ? `<button class="button-quiet" type="button" data-book-look-shop="${escapeHtml(postShop.id)}" data-book-look-barber="${escapeHtml(post.barberId)}" data-book-look-service="${escapeHtml(post.serviceId || "")}" data-book-look-photo="${escapeHtml(post.afterPhoto || "")}" data-book-look-label="${escapeHtml(post.caption || svcName)}">Book This Exact Look</button>`
                  : ""
              }
              ${canManage ? `<button class="button-secondary" type="button" data-edit-portfolio="${escapeHtml(post.id)}" style="min-height:34px;padding:0 12px">Edit</button>` : ""}
              ${canManage ? `<button class="button-danger" type="button" data-delete-portfolio="${escapeHtml(post.id)}" style="min-height:34px;padding:0 10px">Delete</button>` : ""}
            </div>
          </div>
        </article>`;
      })
      .join("")}</div>`;
  }

  function renderShopDetail(shop) {
    const shopTeam = shopBarberIds(shop).map((id) => barberFor(id));
    const availableBarbers = barbersForShop(shop);
    const barberRows =
      availableBarbers
        .map(
          (barber) =>
            `<div class="barber-row">
              ${imageFrame(barber.photo, "barber-photo-image", `${barber.name}`, barber.initials)}
              <div class="barber-info">
                <strong>${escapeHtml(barber.name)}</strong>
                <span>${escapeHtml(barber.specialty)} · ${escapeHtml(barber.duties || "")}</span>
                <div class="barber-chips">
                  <span class="gender-chip">${escapeHtml(barberGenderLabel(barber.gender))}</span>
                  <span class="tier-chip">${escapeHtml(barber.tier || "regular")}</span>
                  ${speedBadgeHtml(barberOverallSpeed(barber.id))}
                </div>
              </div>
              <span class="barber-rating">★ ${escapeHtml(barber.rating || "New")}${barber.reviews ? ` (${barber.reviews})` : ""}</span>
              <button class="button-quiet" data-book-barber="${escapeHtml(barber.id)}" data-book-shop="${escapeHtml(shop.id)}" type="button">Book</button>
              ${
                (barber.workPhotos || []).length
                  ? `<div class="work-gallery">${barber.workPhotos
                      .slice(0, 3)
                      .map((p, idx) =>
                        imageFrame(
                          typeof p === "string" ? p : p.url,
                          "work-photo",
                          `${barber.name} work ${idx + 1}`,
                          "Work",
                        ),
                      )
                      .join("")}</div>`
                  : ""
              }
            </div>`,
        )
        .join("") ||
      `<div class="empty-state">${shopTeam.length ? "No barbers match this gender filter. Choose Any gender." : "No active barbers at this shop yet."}</div>`;

    const servicesAtShop = servicesForCustomer(shop).map((s) => serviceFor(s.id, shop.id));
    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(shop.address)}`;
    const gallery = (shop.workPhotos || [])
      .map((p, idx) => imageFrame(p.url || p, "work-photo", `${shop.name} work ${idx + 1}`, "Shop work"))
      .join("");
    const barberPreference = state.customer.preferredBarberGender || "any";
    const preferenceOptions = [
      ["any", "Any gender"], ["female", "Women barbers"],
      ["male", "Men barbers"], ["nonbinary", "Non-binary barbers"],
    ];
    const genderNotice = currentUser === "customer" && !["male", "female", "nonbinary", "unspecified"].includes(state.customer.gender)
      ? `<div class="salon-note">Set your gender in profile to view matching services. <button class="section-link" type="button" data-edit-profile>Edit profile</button></div>`
      : "";
    const prefGender = state.customer.preferredBarberGender || "any";
    const prefFallbackNotice =
      prefGender !== "any" &&
      shopTeam.length > 0 &&
      !shopTeam.some((b) => b.gender === prefGender)
        ? `<div class="salon-note" style="margin-bottom:10px">Showing all active barbers at ${escapeHtml(shop.name)} (none tagged strictly for your saved barber preference).</div>`
        : "";
    const guestSegmentBar = !currentUser
      ? `<div class="segment-switcher" style="margin:0 0 12px" role="group" aria-label="Filter menu by section">
          <button class="segment-pill ${activeSegment === "all" ? "active" : ""}" type="button" data-segment="all">All Services</button>
          <button class="segment-pill ${activeSegment === "male" ? "active" : ""}" type="button" data-segment="male">Men's Menu</button>
          <button class="segment-pill ${activeSegment === "female" ? "active" : ""}" type="button" data-segment="female">Women's Menu</button>
        </div>`
      : "";
    const serviceMenu = servicesAtShop.length
      ? serviceCards(servicesAtShop, shop.id)
      : `<div class="empty-state">${genderNotice ? "Select a gender in your profile first." : "No services matching this filter yet."}</div>`;

    const promos = activePromotionsForShop(shop.id);
    const shopReviews = (state.reviews || []).filter((r) => r.shopId === shop.id);
    const fav = (state.favorites || []).includes(shop.id);
    const openNow = isShopOpenNow(shop);
    const shopPortfolio = (state.portfolioPosts || []).filter((p) => p.shopId === shop.id);
    const hygieneBannerHtml = shop.hygieneVerifiedToday
      ? `<div class="notice" style="margin-bottom:14px;display:flex;flex-wrap:wrap;align-items:center;gap:8px">
           <span class="hygiene-badge">🧼 Fresh Blade &amp; Chair Hygiene Verified Today</span>
           <span style="font-size:12px;color:var(--muted)">Sanitized tools, UV sterilizer &amp; fresh cape logged by studio team.</span>
         </div>`
      : "";
    const prepaidPackStripHtml =
      currentUser === "customer" && servicesAtShop.length
        ? `<div class="panel" style="padding:14px 16px;margin-bottom:16px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px">
             <div>
               <span class="pack-badge">🎫 Prepaid 5-Visit Punch Card · Buy 4, Get 1 Free (20% Off)</span>
               <p style="margin:5px 0 0;font-size:12px;color:var(--muted)">Lock in 5 visits at ${escapeHtml(shop.name)} and skip per-visit payment next 5 cuts.</p>
             </div>
             <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
               <select id="shop-pack-service" aria-label="Choose service for 5-Visit Punch Card" style="min-height:38px;border-radius:10px;padding:0 10px;border:1px solid var(--line);background:var(--surface);color:var(--ink)">
                 ${servicesAtShop.map((s) => `<option value="${escapeHtml(s.id)}">${escapeHtml(s.name)} · 5 cuts for ${money(s.price * 4)}</option>`).join("")}
               </select>
               <button class="button-primary" type="button" data-buy-pack="${escapeHtml(shop.id)}">Buy 5-Visit Pass</button>
             </div>
           </div>`
        : "";
    const portfolioHtml = shopPortfolio.length
      ? `<div class="section-heading"><div><h2>Before &amp; After Transformation Lookbook</h2><p>Real studio results — tap any look to book the exact barber &amp; cut.</p></div></div>
         ${portfolioGalleryHtml(shopPortfolio, shop, { includeBookBtn: true })}`
      : "";

    content.innerHTML = `
      <div class="shop-detail-hero">
        ${imageFrame(shopCoverPhoto(shop), "shop-photo", `${shop.name}`, shop.name)}
        <div>
          <button class="button-secondary" data-view="shops" type="button">← Back to explore</button>
          <div class="eyebrow" style="margin-top:16px">${escapeHtml(shop.area)} · ${escapeHtml(shop.city)}, ${escapeHtml(shop.region)} · ${openNow ? "OPEN NOW" : "CLOSED"} (${escapeHtml(shop.openTime || "09:00")}–${escapeHtml(shop.closeTime || "20:30")})</div>
          <h1>${escapeHtml(shop.name)}</h1>
          <p>${escapeHtml(customerShopDescription(shop))}</p>
          <p>${escapeHtml(shop.address)}${shop.phone ? ` · ${escapeHtml(shop.phone)}` : ""} · ★ ${escapeHtml(shop.rating || "New")} (${shop.reviews || 0} verified reviews)</p>
          <div class="hero-actions">
            <button class="button-primary" data-book-shop="${escapeHtml(shop.id)}" ${availableBarbers.length && servicesAtShop.length ? "" : "disabled"}>Checkout &amp; book</button>
            <button class="button-secondary" type="button" data-book-shop="${escapeHtml(shop.id)}" data-book-group="2" ${availableBarbers.length && servicesAtShop.length ? "" : "disabled"}>⚡ Twin / Split-Chair (2)</button>
            <button class="button-secondary" type="button" data-book-shop="${escapeHtml(shop.id)}" data-book-group="3" ${availableBarbers.length && servicesAtShop.length ? "" : "disabled"}>${escapeHtml(tr("card.groupBook", "Wedding / Group booking"))}</button>
            <button class="button-secondary" type="button" data-toggle-fav="${escapeHtml(shop.id)}">${fav ? "♥ Saved" : "♡ Save salon"}</button>
            <a class="maps-link" href="${mapsUrl}" target="_blank" rel="noopener noreferrer" style="color:#f5e1a4">Google Maps ↗</a>
          </div>
        </div>
      </div>

      ${hygieneBannerHtml}
      ${prepaidPackStripHtml}
      ${portfolioHtml}

      ${
        promos.length
          ? `<div class="promo-strip">${promos
              .map(
                (p) => `<div class="promo-pill">
                  <div><strong>${escapeHtml(p.discount)}% OFF</strong> · ${escapeHtml(p.name)}${p.minSpend ? ` (Min ${money(p.minSpend)})` : ""}</div>
                  ${
                    p.code
                      ? `<button class="button-quiet" type="button" data-apply-shop-promo="${escapeHtml(p.code)}" data-promo-shop="${escapeHtml(shop.id)}">Use ${escapeHtml(p.code)}</button>`
                      : ""
                  }
                </div>`,
              )
              .join("")}</div>`
          : ""
      }

      ${gallery ? `<div class="section-heading"><div><h2>Work gallery</h2><p>Portfolio photos shared by the shop.</p></div></div><div class="work-gallery">${gallery}</div>` : ""}

      <div class="columns">
        <section>
          <div class="section-heading">
            <div>
              <h2>${genderCatalogLabel() ? `${genderCatalogLabel()} service menu` : "Service menu"}</h2>
              <p>Tap <strong>+ Add</strong> to bundle multiple services into one appointment.</p>
            </div>
          </div>
          ${genderNotice}
          ${prefFallbackNotice}
          ${guestSegmentBar}
          <div class="services-grid">${serviceMenu}</div>

          <div class="section-heading">
            <div><h2>Verified customer reviews</h2><p>${shopReviews.length} verified post-visit reviews</p></div>
          </div>
          <div class="panel">
            ${
              shopReviews.length
                ? (() => {
                    const avgHygiene = (
                      shopReviews.reduce((s, r) => s + (r.hygieneRating || 5), 0) / shopReviews.length
                    ).toFixed(1);
                    const avgPunct = (
                      shopReviews.reduce((s, r) => s + (r.punctualityRating || 5), 0) / shopReviews.length
                    ).toFixed(1);
                    const bars = [5, 4, 3, 2, 1]
                      .map((star) => {
                        const count = shopReviews.filter((r) => r.rating === star).length;
                        const pct = Math.round((count / shopReviews.length) * 100);
                        return `<div class="dist-row"><span>${star} ★</span><div class="dist-track"><div class="dist-fill" style="width:${pct}%"></div></div><span>${count}</span></div>`;
                      })
                      .join("");
                    return `<div class="rating-summary-card">
                      <div class="rating-big">
                        <strong>★ ${escapeHtml(shop.rating)}</strong>
                        <span>${shopReviews.length} verified ${shopReviews.length === 1 ? "review" : "reviews"}<br>Hygiene ${avgHygiene}/5 · Punctuality ${avgPunct}/5</span>
                      </div>
                      <div class="rating-bars">${bars}</div>
                    </div>`;
                  })()
                : ""
            }
            <div class="appointment-list">
              ${
                shopReviews.length
                  ? shopReviews
                      .map(
                        (r) => `<article class="review-row">
                          <div class="review-head">
                            <strong>${escapeHtml(r.customerName)}</strong>
                            <span class="rating-pill">★ ${r.rating}.0</span>
                          </div>
                          <div class="review-sub">Hygiene ${r.hygieneRating}/5 · Punctuality ${r.punctualityRating}/5 · ${new Date(r.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</div>
                          ${r.comment ? `<p class="review-comment">${escapeHtml(r.comment)}</p>` : ""}
                          ${(r.tags || []).length ? `<div class="review-tags">${r.tags.map((t) => `<span class="tier-chip">${escapeHtml(t)}</span>`).join("")}</div>` : ""}
                        </article>`,
                      )
                      .join("")
                  : `<div class="empty-state">No verified reviews yet. Complete a visit here to leave the first rating.</div>`
              }
            </div>
          </div>
        </section>
        <aside>
          <div class="panel">
            <div class="panel-heading"><strong>The team</strong><span>${availableBarbers.length} of ${shopTeam.length} shown</span></div>
            <div class="gender-preference">
              <div class="field">
                <label for="barber-gender-filter">Preferred barber gender</label>
                <select id="barber-gender-filter">${preferenceOptions
                  .map(([v, l]) => `<option value="${v}" ${barberPreference === v ? "selected" : ""}>${l}</option>`)
                  .join("")}</select>
              </div>
            </div>
            <div class="appointment-list">${barberRows}</div>
          </div>
          <div class="shop-note">${escapeHtml(shop.open || "Shop hours vary")} · All prices in INR.</div>
        </aside>
      </div>
    `;
  }

  function renderServices() {
    const currentShop = shopFor(selectedShopId);
    const shopServices = servicesForCustomer(currentShop).map((s) => serviceFor(s.id, currentShop.id));
    const categories = ["All", ...new Set(shopServices.map((s) => s.category))];
    if (!categories.includes(serviceCategory)) serviceCategory = "All";
    const filteredServices =
      serviceCategory === "All"
        ? shopServices
        : shopServices.filter((s) => s.category === serviceCategory);

    content.innerHTML = `
      ${welcome("Service menu", escapeHtml(currentShop.name), `Add one or multiple services to your cart and pick an open slot.`)}
      <div class="filter-tabs" role="group" aria-label="Filter by category" style="margin-bottom:14px">
        ${categories
          .map(
            (cat) => `<button class="filter-button ${serviceCategory === cat ? "active" : ""}" type="button" data-service-category="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`,
          )
          .join("")}
      </div>
      <div class="services-grid">${
        filteredServices.length
          ? serviceCards(filteredServices, currentShop.id)
          : `<div class="empty-state">No matching services registered at this shop.</div>`
      }</div>
    `;
  }

  function generatedEmployeeId() {
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "";
    const bytes = new Uint8Array(4);
    (window.crypto || globalThis.crypto)?.getRandomValues?.(bytes);
    for (let i = 0; i < 4; i += 1) {
      code += alphabet[(bytes[i] || Math.floor(Math.random() * 256)) % alphabet.length];
    }
    return `FM-${code}-${Date.now().toString().slice(-4)}`;
  }

  function generatedTemporaryPassword() {
    const chars = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const bytes = new Uint8Array(9);
    (window.crypto || globalThis.crypto)?.getRandomValues?.(bytes);
    let body = "";
    for (let i = 0; i < 9; i += 1) {
      body += chars[(bytes[i] || Math.floor(Math.random() * 256)) % chars.length];
    }
    return `Fm${body}!`;
  }

  function selectedOwnerShop() {
    const owned = ownerShops();
    if (!owned.some((s) => s.id === currentOwnerShopId)) currentOwnerShopId = owned[0]?.id || "";
    return owned.find((s) => s.id === currentOwnerShopId) || null;
  }

  function defaultServiceIdsForAudience(aud = "unisex") {
    if (aud === "female") {
      return ["layercut", "wolfcut", "threading", "waxing", "manicure", "pedicure", "womens_hydrafacial", "womens_keratin", "bridaltrial"];
    }
    if (aud === "male") {
      return ["haircut", "fade", "taper", "beardshape", "hotshave", "mens_charcoal_facial", "mens_scalp_ritual"];
    }
    return ["haircut", "fade", "beardshape", "faceclean", "layercut", "threading", "manicure", "cleanup"];
  }

  function renderShopAudienceSelector(activeAudience = "unisex") {
    const opts = [
      ["male", "Male", "Men's Salons & Grooming"],
      ["female", "Female", "Women's Beauty Parlours"],
      ["unisex", "Unisex", "Both Men's & Women's Wings"],
    ];
    return `<div class="audience-radio-row" role="radiogroup" aria-label="Shop type">
      ${opts
        .map(
          ([val, label, hint]) => `<label class="audience-radio-pill ${activeAudience === val ? "is-checked" : ""}">
            <input type="radio" name="audience" value="${val}" data-shop-audience-radio ${activeAudience === val ? "checked" : ""} />
            <span><strong>${label}</strong><small>${hint}</small></span>
          </label>`,
        )
        .join("")}
    </div>`;
  }

  function renderGenderSplitServicePicker(selectedIds, extraCustomServices = [], shopIdForPrice = "", audienceFilter = "unisex") {
    const selectedSet = new Set(Array.isArray(selectedIds) ? selectedIds : []);
    const baseServices = services.filter(
      (s) => !(state.customServices || []).some((c) => c.id === s.id),
    );
    const allItems = [...baseServices, ...extraCustomServices];
    const menServices = allItems.filter((s) => serviceAudience(s) !== "female");
    const womenServices = allItems.filter((s) => serviceAudience(s) === "female");

    const renderGroup = (partNum, title, subtitle, list) => `
      <div class="service-split-box">
        <div class="service-split-head">
          <div>
            <strong>${escapeHtml(partNum)}. ${escapeHtml(title)}</strong>
            <span>${escapeHtml(subtitle)}</span>
          </div>
          <span class="shop-count">${list.length} services</span>
        </div>
        <div class="facility-picker">
          ${list
            .map((s) => {
              const displayPrice = shopIdForPrice ? serviceFor(s.id, shopIdForPrice).price : s.price;
              return `<label><input type="checkbox" name="services" value="${escapeHtml(s.id)}" ${
                selectedSet.has(s.id) ? "checked" : ""
              }>${escapeHtml(s.name)} · ${money(displayPrice)}</label>`;
            })
            .join("")}
        </div>
      </div>`;

    const showMen = audienceFilter !== "female";
    const showWomen = audienceFilter !== "male";
    return `<div class="service-split-grid">
      ${showMen ? renderGroup("1", "Men's Services", "Haircuts, fades, beard care, shaves & shared grooming", menServices) : ""}
      ${showWomen ? renderGroup(showMen ? "2" : "1", "Women's Services", "Layered cuts, facials, threading, waxing, nails & bridal", womenServices) : ""}
    </div>`;
  }

  function renderShopRegistrationForm() {
    const claim = pendingClaimDirectory;
    const initialAudience = claim?.audience === "female" ? "female" : claim?.audience === "male" ? "male" : "unisex";
    const defaultServiceIds = defaultServiceIdsForAudience(initialAudience);
    const serviceSplitHtml = renderGenderSplitServicePicker(defaultServiceIds, [], "", initialAudience);
    const claimRegion = claim?.region && indiaRegions.includes(claim.region) ? claim.region : "";
    const regionOptions = indiaRegions
      .map((r) => `<option value="${escapeHtml(r)}" ${r === claimRegion ? "selected" : ""}>${escapeHtml(r)}</option>`)
      .join("");
    const presetButtons = Object.entries(cityPresets)
      .map(
        ([city, data]) =>
          `<button class="button-quiet" type="button" data-fill-city="${escapeHtml(city)}">${escapeHtml(city)}</button>`,
      )
      .join("");
    const claimCoords =
      claim && Number.isFinite(Number(claim.lat)) && Number.isFinite(Number(claim.lng))
        ? `${Number(claim.lat).toFixed(5)}, ${Number(claim.lng).toFixed(5)}`
        : "";
    const claimBanner = claim
      ? `<div class="salon-note full"><div><strong>Claiming directory listing: ${escapeHtml(claim.name)}</strong><br><span>${escapeHtml([claim.city, claim.region, claim.pincode ? `PIN ${claim.pincode}` : ""].filter(Boolean).join(" · "))} — submit below to unlock live bookings, menus, promos &amp; receipts.</span></div><button class="button-quiet" type="button" data-cancel-claim>Clear prefill</button></div>`
      : "";
    const claimDesc = claim
      ? `${claim.name} (${claim.typeLabel || "Salon & Beauty Parlour"}) in ${claim.area || claim.city}${claim.pincode ? `, PIN ${claim.pincode}` : ""}. Book online on Fade Masters.`
      : "";

    return `<form class="panel shop-details-form" id="shop-form">
      ${claimBanner}
      <input type="hidden" name="directoryId" value="${escapeHtml(claim?.id || "")}" />
      <div class="field"><label>Shop name</label><input name="name" required minlength="2" value="${escapeHtml(claim?.name || "")}" /></div>
      <div class="field"><label>City</label><input name="city" required placeholder="Jaipur" value="${escapeHtml(claim?.city || "")}" /></div>
      <div class="field"><label>District / neighborhood</label><input name="area" required value="${escapeHtml(claim?.area || claim?.city || "")}" /></div>
      <div class="field"><label>State / Union Territory</label><select name="region" required>${regionOptions}</select></div>
      <div class="field"><label>Pincode (6 digits)</label><input name="pincode" inputmode="numeric" maxlength="6" pattern="\\d{6}" placeholder="e.g. 721101" value="${escapeHtml(claim?.pincode || "")}" /></div>
      <div class="field"><label>Contact phone</label><input name="phone" type="tel" value="${escapeHtml(claim?.phone || "")}" /></div>
      ${claim ? `<div class="field full"><label>Owner verification (UPI ID, GSTIN, or Google Maps proof · optional)</label><input name="claimProof" maxlength="300" placeholder="Needed only if your phone differs from the directory phone (${escapeHtml(claim?.phone || "unlisted")})" /></div>` : ""}
      <div class="field full"><label>Full address</label><input name="address" required value="${escapeHtml(claim?.address || "")}" /></div>
      <div class="field">
        <label>Shop photo (upload original image)</label>
        <div class="upload-row" style="display:flex;gap:8px;align-items:center">
          <label class="upload-btn">📷 Upload Image<input type="file" accept="image/png,image/jpeg,image/webp" data-upload-target="photo" hidden /></label>
          <img class="ref-look-thumb" data-upload-preview="photo" alt="Shop photo preview" ${safeImageUrl(claim?.photo || claim?.fallbackPhoto) ? `src="${escapeHtml(safeImageUrl(claim?.photo || claim?.fallbackPhoto))}"` : "hidden"} />
          <input name="photo" type="text" placeholder="Upload or paste image link" value="${escapeHtml(claim?.photo || claim?.fallbackPhoto || "")}" />
        </div>
      </div>
      <div class="field full">
        <label>Gallery photo (optional · upload original image)</label>
        <div class="upload-row" style="display:flex;gap:8px;align-items:center">
          <label class="upload-btn">📷 Upload Image<input type="file" accept="image/png,image/jpeg,image/webp" data-upload-target="workPhoto" hidden /></label>
          <img class="ref-look-thumb" data-upload-preview="workPhoto" alt="Gallery photo preview" ${safeImageUrl(claim?.fallbackPhoto) ? `src="${escapeHtml(safeImageUrl(claim?.fallbackPhoto))}"` : "hidden"} />
          <input name="workPhoto" type="text" placeholder="Upload or paste image link" value="${escapeHtml(claim?.fallbackPhoto || "")}" />
        </div>
      </div>
      <div class="field full"><label>Description</label><textarea name="description" required maxlength="500">${escapeHtml(claimDesc)}</textarea></div>
      <div class="field full">
        <label>Map coordinates (latitude, longitude)</label>
        <input name="coordinates" placeholder="26.9124, 75.7873" value="${escapeHtml(claimCoords)}" />
        <div class="preset-row">Quick presets: ${presetButtons}</div>
      </div>
      <div class="field full"><label>Shop category</label>${renderShopAudienceSelector(initialAudience)}</div>
      <div class="field full"><label>Initial services</label><div data-service-split-container>${serviceSplitHtml}</div></div>
      <button class="button-primary full" type="submit">${claim ? "Claim & Activate My Shop →" : "Register my shop"}</button>
    </form>`;
  }

  function renderOwnerAnalytics(ownerAppointments) {
    const activeAppts = ownerAppointments.filter((a) => a.status !== "cancelled");
    const days = Array.from({ length: 7 }, (_, i) => {
      const dateStr = dateOffset(i - 6);
      const dayAppts = activeAppts.filter((a) => a.date === dateStr);
      const revenue = dayAppts.reduce((sum, a) => sum + appointmentAmount(a), 0);
      const label = localDate(dateStr).toLocaleDateString("en-IN", { weekday: "short" });
      return { dateStr, label, count: dayAppts.length, revenue };
    });
    const maxRev = Math.max(1000, ...days.map((d) => d.revenue));
    const serviceCounts = new Map();
    const hourCounts = new Map();
    for (const appt of activeAppts) {
      for (const svc of appointmentServices(appt)) {
        serviceCounts.set(svc.name, (serviceCounts.get(svc.name) || 0) + 1);
      }
      const hr = Number(String(appt.time || "10:00").slice(0, 2));
      if (Number.isFinite(hr)) hourCounts.set(hr, (hourCounts.get(hr) || 0) + 1);
    }
    const topService = [...serviceCounts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || "No visits yet";
    const peakHourEntry = [...hourCounts.entries()].sort((a, b) => b[1] - a[1])[0];
    const peakHour = peakHourEntry
      ? `${peakHourEntry[0] % 12 || 12}:00 ${peakHourEntry[0] >= 12 ? "PM" : "AM"}`
      : "—";
    const weekTotal = days.reduce((s, d) => s + d.revenue, 0);

    return `<section class="panel analytics-panel">
      <div class="panel-heading">
        <strong>7-Day Revenue &amp; Demand Analytics</strong>
        <span>Last 7 days: ${money(weekTotal)}</span>
      </div>
      <div class="analytics-body">
        <div class="analytics-bars" role="img" aria-label="7 day revenue bar chart">
          ${days
            .map((d) => {
              const pct = d.revenue > 0 ? Math.max(12, Math.round((d.revenue / maxRev) * 100)) : 6;
              return `<div class="analytics-bar-col">
                <small class="analytics-val">${d.revenue ? money(d.revenue) : "₹0"}</small>
                <div class="analytics-bar-track"><div class="analytics-bar-fill ${d.revenue > 0 ? "has-data" : ""}" style="height:${pct}%"></div></div>
                <span>${escapeHtml(d.label)}</span>
              </div>`;
            })
            .join("")}
        </div>
        <div class="analytics-insights">
          <div class="analytics-kpi"><span>Top service</span><strong>${escapeHtml(topService)}</strong></div>
          <div class="analytics-kpi"><span>Peak hour</span><strong>${escapeHtml(peakHour)}</strong></div>
          <div class="analytics-kpi"><span>Active visits</span><strong>${activeAppts.length}</strong></div>
        </div>
      </div>
    </section>`;
  }

  function renderOwner() {
    const owned = ownerShops();
    const shop = selectedOwnerShop();
    const shopBarbers = shop ? shopBarberIds(shop).map(barberFor) : [];
    const allOwnedBarbers = ownerBarbers();
    const ownedIds = new Set(owned.map((i) => i.id));
    const ownerAppointments = state.appointments
      .filter((a) => ownedIds.has(a.shopId))
      .sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`));
    const filteredAppointments =
      appointmentFilter === "all"
        ? ownerAppointments
        : appointmentFilter === "upcoming"
          ? ownerAppointments.filter((a) => ["pending", "quote_sent", "confirmed", "in_progress"].includes(a.status))
          : appointmentFilter === "pending"
            ? ownerAppointments.filter((a) => ["pending", "quote_sent"].includes(a.status))
            : ownerAppointments.filter((a) => a.status === appointmentFilter);

    const attributed = ownerAppointments.filter(
      (i) => !i.membershipBenefit && (i.status === "completed" || i.paymentStatus === "paid"),
    );
    const gross = attributed.reduce((sum, i) => sum + appointmentAmount(i), 0);
    const rate = Math.min(5, Math.max(1, Number(state.commissionRate) || 3));
    const fee = Math.round((gross * rate) / 100);
    const shopOptions = owned
      .map((i) => `<option value="${escapeHtml(i.id)}" ${i.id === shop?.id ? "selected" : ""}>${escapeHtml(i.name)} · ${escapeHtml(i.city)}</option>`)
      .join("");

    const activeGroupMeta = OWNER_MENU_GROUPS.find((g) => g.id === ownerTab) || OWNER_MENU_GROUPS[0];
    const validSubs = new Set(activeGroupMeta.items.map(([id]) => id));
    if (!validSubs.has(ownerSubTab)) ownerSubTab = activeGroupMeta.items[0][0];
    const activeSubLabel = activeGroupMeta.items.find(([id]) => id === ownerSubTab)?.[1] || activeGroupMeta.label;
    const statsCardsHtml = `<div class="stats">
      ${stat("YOUR SHOPS", owned.length, "Active partner listings", icons.star)}
      ${stat("BARBER TEAM", allOwnedBarbers.length, "Active staff", icons.check)}
      ${stat("ATTRIBUTED SALES", money(gross), "Completed / paid bookings", icons.coin)}
      ${stat(`PLATFORM FEE · ${rate}%`, money(fee), `${attributed.length} bookings`, icons.calendar)}
    </div>`;

    let tabHtml = "";
    if (ownerTab === "overview") {
      if (ownerSubTab === "overview-analytics") {
        tabHtml = renderOwnerAnalytics(ownerAppointments);
      } else if (ownerSubTab === "overview-orders") {
        tabHtml = `
          <div class="section-heading"><div><h2>Live Appointment Desk</h2><p>Approve bookings, see instant shop arrivals, hold delayed slots, and complete visits.</p></div></div>
          <div class="panel">
            <div class="panel-heading"><strong>Bookings across your shops</strong><span>${ownerAppointments.length} total</span></div>
            <div class="appointment-list">
              <div class="management-toolbar" style="padding:13px 0 5px">
                <div class="filter-tabs">
                  ${[["all", "All"], ["pending", "Requests"], ["upcoming", "Active"], ["completed", "Completed"]]
                    .map(([k, l]) => `<button type="button" class="filter-button ${appointmentFilter === k ? "active" : ""}" data-filter="${k}">${l}</button>`)
                    .join("")}
                </div>
              </div>
              ${
                filteredAppointments.length
                  ? filteredAppointments.map((a) => appointmentCard(a, true)).join("")
                  : `<div class="empty-state"><strong>No bookings in this view.</strong>New customer bookings appear here in real time.</div>`
              }
            </div>
          </div>
          ${membershipRequestsPanel()}
        `;
      } else {
        tabHtml = `
          ${statsCardsHtml}
          ${shopDeskBannerHtml(shop)}
        `;
      }
    } else if (ownerTab === "shop") {
      const days = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
      const shopHeaderBar = shop
        ? `<section class="owner-shop-overview panel">${imageFrame(shop.photo, "shop-photo", shop.name, "Your shop")}<div class="shop-card-body"><div class="eyebrow">${escapeHtml(shop.area)} · ${escapeHtml(shop.city)}</div><h2>${escapeHtml(shop.name)}</h2><p class="shop-blurb">${escapeHtml(shop.description || "")}</p><p class="shop-blurb">${escapeHtml(shop.address)} · ★ ${escapeHtml(shop.rating || "New")} (${shop.reviews || 0} reviews)</p></div></section>`
        : `<div class="empty-state">Register your first shop below to configure hours and services.</div>`;

      if (ownerSubTab === "shop-register") {
        tabHtml = `
          <div class="section-heading"><div><h2>Register a new shop</h2><p>Add a new salon branch or claim an existing directory studio.</p></div></div>
          ${renderShopRegistrationForm()}
        `;
      } else if (!shop) {
        tabHtml = `${shopHeaderBar}${renderShopRegistrationForm()}`;
      } else if (ownerSubTab === "shop-hours") {
        tabHtml = `
          ${shopHeaderBar}
          <div class="section-heading"><div><h2>Opening hours &amp; closed days</h2><p>Controls real-time open/closed status and customer booking slots.</p></div></div>
          <form class="panel management-form" id="shop-schedule-form">
            <input type="hidden" name="shop" value="${escapeHtml(shop.id)}" />
            <div class="field"><label>Opening time</label><input type="time" name="openTime" value="${escapeHtml(shop.openTime || "09:00")}" required /></div>
            <div class="field"><label>Closing time</label><input type="time" name="closeTime" value="${escapeHtml(shop.closeTime || "20:30")}" required /></div>
            <div class="field full"><label>Weekly closed days</label><div class="facility-picker">${days
              .map(
                (d) => `<label><input type="checkbox" name="closedDays" value="${d}" ${(shop.closedDays || []).includes(d) ? "checked" : ""}>${d.toUpperCase()}</label>`,
              )
              .join("")}</div></div>
            <button class="button-primary full" type="submit">Save shop schedule</button>
          </form>
        `;
      } else if (ownerSubTab === "shop-profile") {
        const customForShop = (state.customServices || []).filter((s) => s.shopId === shop.id);
        const shopAud = ["male", "female", "unisex"].includes(shop.audience) ? shop.audience : "unisex";
        tabHtml = `
          <div class="section-heading"><div><h2>Shop profile &amp; services</h2><p>Update photos, category, description, and Men's &amp; Women's catalog services.</p></div></div>
          <form class="panel management-form" id="shop-settings-form">
            <input type="hidden" name="shop" value="${escapeHtml(shop.id)}" />
            <div class="field"><label>Shop name</label><input name="name" value="${escapeHtml(shop.name)}" required /></div>
            <div class="field"><label>Contact phone</label><input name="phone" value="${escapeHtml(shop.phone || "")}" /></div>
            <div class="field full"><label>Shop photo (upload original image)</label><div class="upload-row" style="display:flex;gap:8px;align-items:center"><label class="upload-btn">📷 Upload Image<input type="file" accept="image/png,image/jpeg,image/webp" data-upload-target="photo" hidden /></label><img class="ref-look-thumb" data-upload-preview="photo" alt="Shop photo preview" ${safeImageUrl(shop.photo) ? `src="${escapeHtml(safeImageUrl(shop.photo))}"` : "hidden"} /><input name="photo" type="text" placeholder="Upload or paste image link" value="${escapeHtml(shop.photo || "")}" /></div></div>
            <div class="field full"><label>Description</label><textarea name="description" required maxlength="500">${escapeHtml(shop.description || "")}</textarea></div>
            <div class="field full"><label>Shop category</label>${renderShopAudienceSelector(shopAud)}</div>
            <div class="field full"><label>Facilities &amp; services</label><div data-service-split-container>${renderGenderSplitServicePicker(shop.services, customForShop, shop.id, shopAud)}</div></div>
            <button class="button-primary full" type="submit">Save shop settings</button>
          </form>
          <div class="panel danger-zone-card">
            <div>
              <strong>Delete ${escapeHtml(shop.name)}</strong>
              <p>Permanently remove this shop listing, menu, promos, and gallery from Fade Masters (requires reason checklist).</p>
            </div>
            <button class="button-danger" type="button" data-open-delete-shop="${escapeHtml(shop.id)}">Delete Shop</button>
          </div>
        `;
      } else if (ownerSubTab === "shop-portfolio") {
        const shopLooks = (state.portfolioPosts || []).filter((p) => p.shopId === shop.id);
        tabHtml = `
          <div class="section-heading">
            <div><h2>Before &amp; After Transformation Photos · ${escapeHtml(shop.name)}</h2><p>Upload, edit captions or swap photos, or remove lookbook transformations.</p></div>
            <button class="button-primary" type="button" data-open-owner-portfolio="${escapeHtml(shop.id)}">📸 Upload Before &amp; After</button>
          </div>
          ${
            shopLooks.length
              ? portfolioGalleryHtml(shopLooks, shop)
              : `<div class="empty-state"><strong>No Before &amp; After photos uploaded for ${escapeHtml(shop.name)} yet.</strong>Upload your first transformation using the button above or from Barber Desk.</div>`
          }
        `;
      } else if (ownerSubTab === "shop-pricing") {
        tabHtml = `
          <div class="section-heading"><div><h2>Adjust service price</h2></div></div>
          <form class="panel management-form" id="service-price-form">
            <input type="hidden" name="shop" value="${escapeHtml(shop.id)}" />
            <div class="field"><label>Service</label><select name="service">${servicesForShop(shop).map((s) => `<option value="${escapeHtml(s.id)}">${escapeHtml(s.name)}</option>`).join("")}</select></div>
            <div class="field"><label>New price (₹)</label><input name="price" type="number" min="0" step="1" value="${Number(serviceFor(servicesForShop(shop)[0]?.id, shop.id).price)}" required /></div>
            <button class="button-primary full" type="submit">Update shop price</button>
          </form>
          <div class="section-heading"><div><h2>Add custom service</h2></div></div>
          <form class="panel management-form" id="custom-service-form">
            <input type="hidden" name="shop" value="${escapeHtml(shop.id)}" />
            <div class="field"><label>Service name</label><input name="name" required maxlength="60" placeholder="e.g. Modern mullet cut" /></div>
            <div class="field"><label>Category</label><select name="category"><option>Hair</option><option>Beard</option><option>Face</option><option>Threading</option><option>Waxing</option><option>Nails</option><option>Makeup</option><option>Spa</option><option>Care</option><option>Combos</option></select></div>
            <div class="field"><label>Catalog</label><select name="audience"><option value="all">All genders</option><option value="male">Men's</option><option value="female">Women's</option></select></div>
            <div class="field"><label>Price (₹)</label><input name="price" type="number" min="0" required /></div>
            <div class="field"><label>Duration (min)</label><input name="duration" type="number" min="5" max="240" step="5" value="30" required /></div>
            <div class="field full"><label>Description</label><input name="description" maxlength="160" /></div>
            <button class="button-primary full" type="submit">Add service</button>
          </form>
        `;
      } else {
        tabHtml = `
          <div class="section-heading"><div><h2>Off-Peak Happy Hour &amp; Wall QR Security</h2><p>Fill quiet afternoon chairs automatically or reset a lost printed wall QR.</p></div></div>
          <form class="panel management-form" id="shop-happyhour-form">
            <input type="hidden" name="shop" value="${escapeHtml(shop.id)}" />
            <div class="field"><label>Auto Happy Hour</label><select name="enabled"><option value="1" ${shop.happyHour?.enabled ? "selected" : ""}>Enabled</option><option value="0" ${!shop.happyHour?.enabled ? "selected" : ""}>Off</option></select></div>
            <div class="field"><label>Discount (%)</label><input name="discount" type="number" min="5" max="70" value="${Number(shop.happyHour?.discount || 20)}" required /></div>
            <div class="field"><label>Starts at</label><input type="time" name="start" value="${escapeHtml(shop.happyHour?.start || "12:00")}" required /></div>
            <div class="field"><label>Ends at</label><input type="time" name="end" value="${escapeHtml(shop.happyHour?.end || "16:00")}" required /></div>
            <div class="field full"><label>Happy Hour Days</label><div class="facility-picker">${days
              .map(
                (d) => `<label><input type="checkbox" name="days" value="${d}" ${(shop.happyHour?.days || ["tue", "wed", "thu"]).includes(d) ? "checked" : ""}>${d.toUpperCase()}</label>`,
              )
              .join("")}</div></div>
            <button class="button-primary full" type="submit">Save Happy Hour rules</button>
          </form>
          <div class="section-heading"><div><h2>Tiered Specialist, Peak Token &amp; Home Visits</h2><p>Boost margin with senior stylist surcharges, peak anti-no-show token, and doorstep grooming fees.</p></div></div>
          <form class="panel management-form" id="shop-pricing-rules-form">
            <input type="hidden" name="shop" value="${escapeHtml(shop.id)}" />
            <div class="field"><label>Specialist tier surcharge</label><select name="tierPricingEnabled"><option value="1" ${shop.pricingRules?.tierPricingEnabled ? "selected" : ""}>Enabled</option><option value="0" ${!shop.pricingRules?.tierPricingEnabled ? "selected" : ""}>Off</option></select></div>
            <div class="field"><label>Specialist surcharge (₹)</label><input name="tierSurchargeSpecialist" type="number" min="0" max="1000" step="10" value="${Number(shop.pricingRules?.tierSurchargeSpecialist ?? 100)}" required /></div>
            <div class="field"><label>Peak-Hour Token Lock (Fri/Sat/Sun)</label><select name="peakTokenEnabled"><option value="1" ${shop.pricingRules?.peakTokenEnabled ? "selected" : ""}>Enabled</option><option value="0" ${!shop.pricingRules?.peakTokenEnabled ? "selected" : ""}>Off</option></select></div>
            <div class="field"><label>Peak token deposit (₹)</label><input name="peakTokenAmount" type="number" min="10" max="500" step="10" value="${Number(shop.pricingRules?.peakTokenAmount ?? 50)}" required /></div>
            <div class="field"><label>At-Home / Bridal Grooming</label><select name="homeVisitEnabled"><option value="1" ${shop.pricingRules?.homeVisitEnabled ? "selected" : ""}>Available</option><option value="0" ${!shop.pricingRules?.homeVisitEnabled ? "selected" : ""}>Studio only</option></select></div>
            <div class="field"><label>Home travel fee (₹)</label><input name="homeVisitFee" type="number" min="0" max="3000" step="1" value="${Number(shop.pricingRules?.homeVisitFee ?? 299)}" required /></div>
            <button class="button-primary full" type="submit">Save dynamic pricing rules</button>
          </form>
          <div class="panel" style="margin-top:12px;padding:14px 16px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px">
            <div><strong>Lost or damaged Wall QR sticker?</strong><p style="margin:3px 0 0;font-size:12px;color:var(--muted)">Rotate your permanent QR token so an old stolen poster stops checking in.</p></div>
            <button class="button-danger" type="button" data-reset-shop-qr="${escapeHtml(shop.id)}">Rotate Shop QR</button>
          </div>
        `;
      }
    } else if (ownerTab === "team") {
      const credsBanner = lastCreatedBarberInvite
        ? `<div class="salon-note" style="margin-bottom:14px">
            <div>
              <strong>Barber login ready for ${escapeHtml(lastCreatedBarberInvite.name)}</strong><br>
              <span>Employee ID: <code>${escapeHtml(lastCreatedBarberInvite.employeeId)}</code> · Email: <code>${escapeHtml(lastCreatedBarberInvite.email)}</code> · Password: <code>${escapeHtml(lastCreatedBarberInvite.temporaryPassword)}</code></span>
            </div>
            <button class="button-primary" type="button" data-copy-barber-creds>Copy login</button>
          </div>`
        : "";
      const driverLabel = emailConfigured
        ? `Mail Active: ${emailDrivers.length ? emailDrivers.join(" → ").toUpperCase() : "Connected"}`
        : "Mail: Preview Only (Set BREVO_API_KEY / GMAIL_WEBHOOK_URL)";
      const diagRowsHtml = ownerMailDiagnostics?.recentOutbox?.length
        ? ownerMailDiagnostics.recentOutbox
            .slice(0, 8)
            .map(
              (row) => `<div style="display:flex;justify-content:space-between;gap:8px;padding:6px 0;border-bottom:1px solid var(--line);font-size:12px;flex-wrap:wrap">
                <div><strong>${escapeHtml(row.toEmail)}</strong> · <span>${escapeHtml(row.kind)}</span>${row.errorMessage ? `<div style="color:var(--coral);margin-top:2px">${escapeHtml(row.errorMessage)}</div>` : ""}</div>
                <span class="status status-${row.status === "sent" ? "completed" : row.status === "failed" ? "cancelled" : "pending"}">${escapeHtml(row.status)}</span>
              </div>`,
            )
            .join("")
        : ownerMailDiagnostics
          ? `<div style="font-size:12px;color:var(--muted);padding-top:6px">No owner or barber emails logged yet.</div>`
          : "";
      const mailDiagPanel = `<div class="panel" style="padding:14px 16px;margin-bottom:14px">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
          <div>
            <strong>Gmail &amp; Barber Booking Alert Status</strong>
            <div style="font-size:12px;color:var(--muted)">${escapeHtml(driverLabel)}</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="button-secondary" type="button" data-check-mail-log>Check Delivery Log</button>
            <button class="button-primary" type="button" data-test-mail>Send Test Mail to Me</button>
          </div>
        </div>
        ${diagRowsHtml ? `<div style="margin-top:10px">${diagRowsHtml}</div>` : ""}
      </div>`;
      const staffGridHtml = `
        <div class="section-heading"><div><h2>Barber Team &amp; Shifts (${shop ? escapeHtml(shop.name) : "your shop"})</h2><p>Edit specializations, shifts, breaks, passwords, or test booking Gmail alerts.</p></div></div>
        <div class="staff-grid" style="margin-top:12px">
          ${
            shopBarbers
              .map(
                (barber) => `<article class="staff-card">
                  ${imageFrame(barber.photo, "barber-photo-image", barber.name, barber.initials)}
                  <h3 style="margin-top:9px">${escapeHtml(barber.name)} <span class="tier-chip">${escapeHtml(barber.tier || "regular")}</span> <span class="rating-pill">★ ${escapeHtml(barber.rating || "New")}</span></h3>
                  <p>${escapeHtml(barber.specialty)}<br>Employee ID: <strong>${escapeHtml(barber.employeeId || "Legacy")}</strong> · Email: <code>${escapeHtml(barber.email || "Not set")}</code><br>Shift ${escapeHtml(barber.shiftStart || "09:00")}–${escapeHtml(barber.shiftEnd || "20:30")}${barber.breakStart && barber.breakEnd ? ` · Break ${escapeHtml(barber.breakStart)}–${escapeHtml(barber.breakEnd)}` : ""}<br>Base ${money(barber.base)} · Commission ${money(barber.commission)}</p>
                  <div class="staff-card-actions">
                    <a class="button-quiet" href="mailto:${encodeURIComponent(barber.email || "")}?subject=${encodeURIComponent("Fade Masters barber access")}&body=${encodeURIComponent(`Employee ID: ${barber.employeeId || ""} Temp password: ${invitePasswords.get(barber.id) || "(shared by owner)"}`)}">Email draft</a>
                    <button class="button-secondary" type="button" data-test-barber-mail="${escapeHtml(barber.id)}">Test Gmail</button>
                    <button class="button-danger" type="button" data-remove-barber="${escapeHtml(barber.id)}">Remove</button>
                  </div>
                  <details><summary>Edit details &amp; shift</summary>
                    <form class="management-form" data-edit-barber-form="${escapeHtml(barber.id)}">
                      <div class="field"><label>Name</label><input name="name" value="${escapeHtml(barber.name)}" required /></div>
                      <div class="field"><label>Barber Gmail / Email</label><input name="email" type="email" value="${escapeHtml(barber.email || "")}" required /></div>
                      <div class="field"><label>Specialty</label><input name="specialty" value="${escapeHtml(barber.specialty)}" required /></div>
                      <div class="field"><label>Tier</label><select name="tier"><option value="intern" ${barber.tier === "intern" ? "selected" : ""}>Intern</option><option value="regular" ${barber.tier === "regular" ? "selected" : ""}>Regular</option><option value="specialist" ${barber.tier === "specialist" ? "selected" : ""}>Specialist</option></select></div>
                      <div class="field"><label>Gender</label><select name="gender"><option value="" ${!barber.gender ? "selected" : ""}>Not shared</option><option value="female" ${barber.gender === "female" ? "selected" : ""}>Woman</option><option value="male" ${barber.gender === "male" ? "selected" : ""}>Man</option><option value="nonbinary" ${barber.gender === "nonbinary" ? "selected" : ""}>Non-binary</option></select></div>
                      <div class="field"><label>Base ₹</label><input name="base" type="number" min="0" value="${Number(barber.base)}" required /></div>
                      <div class="field"><label>Commission ₹</label><input name="commission" type="number" min="0" value="${Number(barber.commission)}" required /></div>
                      <div class="field"><label>Break start</label><input name="breakStart" type="time" value="${escapeHtml(barber.breakStart || "")}" /></div>
                      <div class="field"><label>Break end</label><input name="breakEnd" type="time" value="${escapeHtml(barber.breakEnd || "")}" /></div>
                      <div class="field"><label>Reset password (optional, 10+ chars)</label><input name="newPassword" type="text" minlength="10" maxlength="100" placeholder="Leave blank to keep current" /></div>
                      <div class="field"><label>Photo URL</label><input name="photo" type="text" value="${escapeHtml(barber.photo || "")}" /></div>
                      <button class="button-primary full" type="submit">Save barber</button>
                    </form>
                  </details>
                </article>`,
              )
              .join("") || `<div class="empty-state">No barbers assigned to this shop yet.</div>`
          }
        </div>`;
      if (ownerSubTab === "team-staff") {
        tabHtml = `${credsBanner}${staffGridHtml}`;
      } else {
        tabHtml = `
          ${credsBanner}
          ${mailDiagPanel}
          <div class="section-heading"><div><h2>Add barber to ${shop ? escapeHtml(shop.name) : "your shop"}</h2><p>Generates an employee ID &amp; temporary password and emails them to the barber's personal Gmail.</p></div><span class="tier-chip">${escapeHtml(driverLabel)}</span></div>
          <form class="panel management-form" id="staff-form">
            <div class="field"><label>Barber name</label><input name="name" required minlength="2" /></div>
            <div class="field"><label>Personal email</label><input name="email" type="email" required /></div>
            <div class="field"><label>Employee ID</label><div class="password-control"><input name="employeeId" value="${escapeHtml(generatedEmployeeId())}" readonly required /><button class="password-toggle" data-generate-staff type="button">Regenerate</button></div></div>
            <div class="field"><label>Temporary password (10+ chars)</label><input name="password" minlength="10" maxlength="100" value="${escapeHtml(generatedTemporaryPassword())}" required /></div>
            <div class="field"><label>Specialization</label><input name="specialty" required placeholder="Skin fades, beard design" /></div>
            <div class="field"><label>Tier</label><select name="tier"><option value="intern">Intern</option><option value="regular">Regular</option><option value="specialist">Specialist</option></select></div>
            <div class="field"><label>Gender (optional)</label><select name="gender"><option value="">Prefer not to say</option><option value="female">Woman</option><option value="male">Man</option><option value="nonbinary">Non-binary</option></select></div>
            <div class="field"><label>Assigned shop</label><select name="shop" ${shopOptions ? "required" : "disabled"}>${shopOptions}</select></div>
            <div class="field"><label>Base salary (₹)</label><input name="base" type="number" min="0" step="500" value="18000" required /></div>
            <div class="field"><label>Commission (₹)</label><input name="commission" type="number" min="0" step="500" value="3000" required /></div>
            <div class="field full"><label>Profile photo (upload original image)</label><div class="upload-row" style="display:flex;gap:8px;align-items:center"><label class="upload-btn">📷 Upload Image<input type="file" accept="image/png,image/jpeg,image/webp" data-upload-target="photo" hidden /></label><img class="ref-look-thumb" data-upload-preview="photo" alt="Barber photo preview" hidden /><input name="photo" type="text" placeholder="Upload or paste image link" /></div></div>
            <button class="button-primary full" type="submit" ${shopOptions ? "" : "disabled"}>Add barber &amp; create login</button>
          </form>
        `;
      }
    } else if (ownerTab === "promos") {
      const myPromos = (state.promotions || []).filter((p) => ownedIds.has(p.shopId));
      if (ownerSubTab === "promos-list") {
        tabHtml = `
          <div class="section-heading"><div><h2>Active Promos &amp; Offers</h2><p>Manage running discounts across your shops.</p></div></div>
          <div class="staff-grid" style="margin-top:12px">
            ${
              myPromos
                .map(
                  (p) => `<article class="staff-card">
                    <span class="tier-chip">${p.discount}% OFF${p.code ? ` · ${escapeHtml(p.code)}` : ""}</span>
                    <h3 style="margin-top:8px">${escapeHtml(p.name)}</h3>
                    <p>${escapeHtml(shopFor(p.shopId).name)} · ${escapeHtml(p.description)}${p.minSpend ? `<br>Min order: ${money(p.minSpend)}` : ""}${p.ends ? ` · Ends ${escapeHtml(p.ends)}` : ""}</p>
                    <button class="button-danger" type="button" data-delete-promo="${escapeHtml(p.id)}">Remove offer</button>
                  </article>`,
                )
                .join("") || `<div class="empty-state">No active offers yet. Use "Create Promo Code" in the left menu to publish one.</div>`
            }
          </div>
        `;
      } else {
        tabHtml = `
          <div class="section-heading"><div><h2>Create promo code &amp; offer</h2><p>Customers can apply these codes during checkout.</p></div></div>
          <form class="panel management-form" id="promo-form">
            <div class="field"><label>Shop</label><select name="shop" required>${shopOptions}</select></div>
            <div class="field"><label>Offer title</label><input name="name" required placeholder="First Fade Special" /></div>
            <div class="field"><label>Promo code</label><input name="code" placeholder="FADE20" style="text-transform:uppercase" /></div>
            <div class="field"><label>Discount (%)</label><input name="discount" type="number" min="1" max="90" value="20" required /></div>
            <div class="field"><label>Min spend (₹)</label><input name="minSpend" type="number" min="0" value="250" /></div>
            <div class="field"><label>Valid until</label><input name="ends" type="date" /></div>
            <div class="field full"><label>Offer details</label><input name="description" required placeholder="20% off orders above ₹250" /></div>
            <button class="button-primary full" type="submit" ${shopOptions ? "" : "disabled"}>Publish offer</button>
          </form>
        `;
      }
    } else {
      const payrollRows = allOwnedBarbers
        .map((b) => {
          const paid = Boolean(state.payrollPaid[b.id]);
          return `<tr><td><div class="customer-line"><span class="customer-initial">${escapeHtml(b.initials)}</span><strong>${escapeHtml(b.name)}</strong></div></td><td><span class="tier-chip">${escapeHtml(b.tier || "regular")}</span></td><td>${money(b.base)}</td><td>${money(b.commission)}</td><td class="salary-total">${money(b.base + b.commission + barberIncentive(b.id))}</td><td><span class="payroll-status ${paid ? "" : "unpaid"}">${paid ? "Paid" : "Ready"}</span></td><td><button class="${paid ? "button-secondary" : "button-quiet"}" type="button" data-payroll="${escapeHtml(b.id)}">${paid ? "Undo" : "Mark paid"}</button></td></tr>`;
        })
        .join("");
      const billing = state.ownerBilling || {
        billingPlan: "per_booking",
        rate,
        creditLimit: 500,
        cashCommissionOwed: 0,
        onlinePayoutCredit: 0,
        netBalanceDue: 0,
        payAtSalonPaused: false,
        integrityStats: { totalArrived: 0, postArrivalCancelled: 0, integrityRate: 100, alert: false },
        ledger: [],
      };
      const ledgerHtml = (billing.ledger || []).length
        ? billing.ledger
            .slice(0, 12)
            .map(
              (entry) => `<tr><td>${escapeHtml(entry.createdAt.slice(0, 10))}</td><td><span class="tier-chip">${escapeHtml(entry.entryType)}</span></td><td>${escapeHtml(entry.note)}</td><td style="font-weight:700;color:${entry.amount > 0 ? "#b45309" : "#15803d"}">${entry.amount > 0 ? `+${money(entry.amount)} owed` : `${money(Math.abs(entry.amount))} credit`}</td></tr>`,
            )
            .join("")
        : `<tr><td colspan="4" style="text-align:center;color:var(--muted)">No completed commission entries yet.</td></tr>`;

      const eod = state.eodRegister || { date: dateOffset(0), completedCount: 0, totalBookings: 0, walkinCount: 0, cashCollected: 0, onlineCollected: 0, tipsTotal: 0, commissionToday: 0, platformFeesToday: 0, netToShop: 0, byBarber: [] };
      const eodCuts = Number(eod.totalBookings ?? eod.completedCount ?? 0);
      const eodFee = Number(eod.platformFeesToday ?? eod.commissionToday ?? 0);
      const eodBarberHtml = (eod.byBarber || []).length
        ? eod.byBarber.map((b) => `<tr><td><strong>${escapeHtml(b.barberName || b.name || "Barber")}</strong></td><td>${Number(b.cuts ?? b.visits ?? 0)}</td><td>${money(b.revenue)}</td><td>${money(b.tips)}</td></tr>`).join("")
        : `<tr><td colspan="4" style="text-align:center;color:var(--muted)">No completed cuts recorded today (${escapeHtml(eod.date)}).</td></tr>`;

      if (ownerSubTab === "payroll-staff") {
        tabHtml = `
          <div class="section-heading"><div><h2>Barber payroll &amp; incentives</h2></div><button class="button-secondary" type="button" data-export-payroll>Export CSV</button></div>
          <div class="panel" style="overflow-x:auto"><table class="salary-table"><thead><tr><th>Barber</th><th>Tier</th><th>Base</th><th>Commission</th><th>Total incl. bonus</th><th>Status</th><th></th></tr></thead><tbody>${payrollRows}</tbody></table></div>
        `;
      } else if (ownerSubTab === "payroll-billing") {
        tabHtml = `
          <div class="section-heading"><div><h2>Partner Commission Wallet &amp; Billing Plan</h2><p>Online payments auto-offset Pay-at-Shop commission. Switch anytime between 3% per cut or Flat ₹299/mo Pro Pass.</p></div></div>
          ${billing.payAtSalonPaused ? `<div class="notice" style="margin-bottom:12px;border-color:#dc2626"><strong>⚠ Pay at Salon Paused:</strong> Net Pay-at-Shop commission (${money(billing.netBalanceDue)}) exceeded your ${money(billing.creditLimit)} credit limit. Online payments still work; settle dues below to re-enable Cash / Pay at Salon.</div>` : ""}
          ${billing.integrityStats?.alert ? `<div class="notice" style="margin-bottom:12px"><strong>QR Check-in Integrity Watch:</strong> ${billing.integrityStats.postArrivalCancelled} bookings cancelled after customer QR arrival (${billing.integrityStats.integrityRate}% completion rate).</div>` : ""}
          <div class="stats" style="margin-bottom:14px">
            ${stat("ACTIVE BILLING PLAN", billing.billingPlan === "monthly_pro" ? "Pro ₹299/mo" : `${billing.rate}% / Cut`, billing.billingPlan === "monthly_pro" ? `0% fee till ${billing.proPaidUntil}` : "Per-booking model", icons.star)}
            ${stat("PAY-AT-SHOP FEES", money(billing.cashCommissionOwed), "Accumulated cash commissions", icons.coin)}
            ${stat("ONLINE CREDIT OFFSET", money(billing.onlinePayoutCredit), "Prepaid online offsets", icons.check)}
            ${stat("NET PLATFORM BALANCE", billing.netBalanceDue > 0 ? `${money(billing.netBalanceDue)} Due` : `${money(Math.abs(billing.netBalanceDue))} Credit`, `Limit ${money(billing.creditLimit)} · QR Integrity ${billing.integrityStats?.integrityRate ?? 100}%`, icons.calendar)}
          </div>
          <div class="panel" style="padding:16px;margin-bottom:12px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px">
            <div>
              <strong>${billing.netBalanceDue > 0 ? `Settle Outstanding Platform Fee (${money(billing.netBalanceDue)})` : "Your commission balance is clear ✓"}</strong>
              <p style="margin:3px 0 0;font-size:12px;color:var(--muted)">Online customer checkouts automatically offset Pay-at-Shop fees. Settle remaining dues via UPI/Razorpay.</p>
            </div>
            ${billing.netBalanceDue > 0 ? `<button class="button-primary" type="button" data-settle-commission="${billing.netBalanceDue}">Settle ${money(billing.netBalanceDue)} Now ✓</button>` : `<span class="arrival-badge">✓ Up to Date</span>`}
          </div>
          <form class="panel management-form" id="billing-plan-form" style="margin-bottom:12px">
            <div class="field"><label>Billing plan</label><select name="billingPlan"><option value="per_booking" ${billing.billingPlan === "per_booking" ? "selected" : ""}>Starter · Per Booking (${rate}% fee)</option><option value="monthly_pro" ${billing.billingPlan === "monthly_pro" ? "selected" : ""}>Pro Partner Pass · ₹299/mo (0% fee)</option></select></div>
            <div class="field"><label>Starter fee rate (Platform-set)</label><input value="${rate}% per completed booking" readonly /></div>
            <div class="field"><label>Pay-at-Shop Credit Limit (Platform-set)</label><input value="${money(billing.creditLimit || 500)}" readonly /></div>
            <div class="field"><label>Gross Sales Overview</label><input value="${escapeHtml(`${attributed.length} visits · ${money(gross)}`)}" readonly /></div>
            <button class="button-primary full" type="submit">Update billing plan</button>
          </form>
          <div class="panel" style="overflow-x:auto;margin-bottom:12px">
            <div class="panel-heading"><strong>Recent Commission Ledger</strong><span>${(billing.ledger || []).length} entries</span></div>
            <table class="salary-table"><thead><tr><th>Date</th><th>Type</th><th>Description</th><th>Amount</th></tr></thead><tbody>${ledgerHtml}</tbody></table>
          </div>
        `;
      } else if (ownerSubTab === "payroll-incentive") {
        tabHtml = `
          <div class="section-heading"><div><h2>Barber Incentive Target</h2></div></div>
          <form class="panel management-form" id="incentive-form">
            <div class="field"><label>Monthly bonus (₹)</label><input name="amount" type="number" min="0" step="500" value="${Number(currentOwnerSettings().amount)}" required /></div>
            <div class="field"><label>Completed visits target</label><input name="target" type="number" min="1" value="${Number(currentOwnerSettings().target)}" required /></div>
            <button class="button-primary full" type="submit">Save incentive plan</button>
          </form>
        `;
      } else {
        tabHtml = `
          <div class="section-heading"><div><h2>1-Tap End-of-Day Closing Register · ${escapeHtml(eod.date)}</h2><p>Live daily drawer reconciliation across Cash, UPI, Tips &amp; Net Studio Take-Home.</p></div></div>
          <div class="stats" style="margin-bottom:14px">
            ${stat("TODAY CASH IN DRAWER", money(eod.cashCollected), `${eodCuts} cuts · ${Number(eod.walkinCount || 0)} walk-ins`, icons.coin)}
            ${stat("TODAY ONLINE PAID", money(eod.onlineCollected), "Auto-settled to platform offset", icons.check)}
            ${stat("BARBER DIGITAL TIPS", money(eod.tipsTotal), "100% pass-through to staff", icons.star)}
            ${stat("NET TAKE-HOME TO SHOP", money(eod.netToShop), `After ${money(eodFee)} platform fee`, icons.calendar)}
          </div>
          <div class="panel" style="overflow-x:auto;margin-bottom:18px">
            <div class="panel-heading"><strong>Today's Barber Drawer Breakdown</strong><span>${(eod.byBarber || []).length} active barbers</span></div>
            <table class="salary-table"><thead><tr><th>Barber</th><th>Cuts</th><th>Service Revenue</th><th>Tips (100%)</th></tr></thead><tbody>${eodBarberHtml}</tbody></table>
          </div>
        `;
      }
    }

    const mobileOptionsHtml = OWNER_MENU_GROUPS.map(
      (g) => `<optgroup label="${escapeHtml(g.label)}">${g.items
        .map(([sId, sLabel]) => `<option value="${escapeHtml(`${g.id}:${sId}`)}" ${ownerTab === g.id && ownerSubTab === sId ? "selected" : ""}>${escapeHtml(sLabel)}</option>`)
        .join("")}</optgroup>`,
    ).join("");

    content.innerHTML = `
      ${welcome("Partner Console", `Welcome, ${escapeHtml(state.owners.find((o) => o.id === signedInOwnerId)?.name || "owner")}.`, `${activeGroupMeta.label} · ${activeSubLabel}`, false)}
      <div class="partner-top-row">
        ${owned.length ? `<div class="field" style="max-width:340px"><label for="owner-shop-select">Managing shop</label><select id="owner-shop-select">${shopOptions}</select></div>` : ""}
        <div class="owner-active-trail"><span class="tier-chip">${escapeHtml(activeGroupMeta.label)}</span><strong>${escapeHtml(activeSubLabel)}</strong></div>
        <div class="field owner-mobile-nav-wrap"><label for="owner-mobile-nav-select">Menu section</label><select id="owner-mobile-nav-select">${mobileOptionsHtml}</select></div>
      </div>
      ${owned.length || ownerSubTab === "shop-register" ? tabHtml : `${statsCardsHtml}<div class="empty-state">Register your first shop below to unlock barbers, offers, and finance.</div>${renderShopRegistrationForm()}`}
    `;
  }

  function renderBarber() {
    const barber = barbers.find((item) => item.id === signedInBarberId) || barbers[0];
    if (!barber) {
      content.innerHTML = `<div class="empty-state">Barber profile not found.</div>`;
      return;
    }
    const todayMonth = new Date().toISOString().slice(0, 7);
    const visits = state.appointments.filter(
      (item) => item.barberId === barber.id && item.date.slice(0, 7) === todayMonth,
    );
    const filtered =
      barberFilter === "all"
        ? visits
        : barberFilter === "pending"
          ? visits.filter((v) => ["pending", "quote_sent"].includes(v.status))
          : visits.filter((v) => v.status === barberFilter);
    const upcomingCount = visits.filter((i) =>
      ["pending", "quote_sent", "confirmed", "in_progress"].includes(i.status),
    ).length;
    const monthlyEarnings = visits
      .filter((i) => i.status === "completed" || i.paymentStatus === "paid")
      .reduce((sum, i) => sum + appointmentAmount(i), 0);

    const rows = filtered.length
      ? filtered
          .map((item) => appointmentCard(item, true))
          .join("")
      : `<div class="empty-state"><strong>No appointments in this tab.</strong>Incoming customer bookings appear here live.</div>`;

    const myReviews = (state.reviews || []).filter((r) => r.barberId === barber.id);
    const barberShopIdsList = Object.keys(state?.shopCheckinCodes || {});
    const barberShop = barberShopIdsList.length ? shopFor(barberShopIdsList[0]) : null;

    content.innerHTML = `
      ${welcome("Barber Desk", `Welcome, ${escapeHtml(barber.name.split(" ")[0])}.`, "Accept bookings, see instant shop QR arrivals, hold 5-10 min if delayed, and start chairs in one tap.", false)}
      <div class="stats">
        ${stat("MONTHLY SERVICE INCOME", money(monthlyEarnings), "Completed or paid visits", icons.coin)}
        ${stat("BASE SALARY", money(barber.base), "Owner-set monthly pay", icons.star)}
        ${stat("RATING", `★ ${barber.rating || "New"}`, `${barber.reviews || 0} verified reviews`, icons.check)}
        ${stat("ACTIVE QUEUE", upcomingCount, "Pending, confirmed & in chair", icons.calendar)}
      </div>
      ${shopDeskBannerHtml(barberShop)}
      <div class="panel">
        <div class="panel-heading"><strong>My queue</strong><span>${visits.length} this month</span></div>
        <div class="appointment-list">
          <div class="management-toolbar" style="padding:13px 0 5px">
            <div class="filter-tabs">
              ${[["all", "All"], ["pending", "Requests"], ["confirmed", "Confirmed"], ["in_progress", "In Chair"], ["completed", "Completed"]]
                .map(([k, l]) => `<button type="button" class="filter-button ${barberFilter === k ? "active" : ""}" data-barber-filter="${k}">${l}</button>`)
                .join("")}
            </div>
          </div>
          ${rows}
        </div>
      </div>

      <div class="section-heading">
        <div><h2>My Before &amp; After Photos</h2><p>Edit, swap Before/After photos, or delete any uploaded cut transformation.</p></div>
        <button class="button-primary" type="button" data-open-portfolio-upload="">📸 Post Cut Transformation</button>
      </div>
      ${
        (() => {
          const myLooks = (state.portfolioPosts || []).filter((p) => p.barberId === barber.id);
          return myLooks.length
            ? portfolioGalleryHtml(myLooks, barberShop)
            : `<div class="empty-state"><strong>No Before &amp; After transformations posted yet.</strong>Tap &ldquo;Post Cut Transformation&rdquo; or post directly from any completed visit above.</div>`;
        })()
      }

      <div class="section-heading"><div><h2>My shift, breaks &amp; days off</h2><p>Controls which time slots customers can book with you.</p></div></div>
      <form class="panel management-form" id="barber-schedule-form">
        <div class="field"><label>Shift start</label><input type="time" name="shiftStart" value="${escapeHtml(barber.shiftStart || "09:00")}" required /></div>
        <div class="field"><label>Shift end</label><input type="time" name="shiftEnd" value="${escapeHtml(barber.shiftEnd || "20:30")}" required /></div>
        <div class="field"><label>Daily break start (optional)</label><input type="time" name="breakStart" value="${escapeHtml(barber.breakStart || "")}" /></div>
        <div class="field"><label>Daily break end (optional)</label><input type="time" name="breakEnd" value="${escapeHtml(barber.breakEnd || "")}" /></div>
        <div class="field full"><label>Days off (comma-separated YYYY-MM-DD)</label><input name="offDates" value="${escapeHtml((barber.offDates || []).join(", "))}" placeholder="2026-12-01, 2026-12-15" /></div>
        <button class="button-primary full" type="submit">Update my shift</button>
      </form>

      ${
        (state.overdueClients || []).length
          ? `<div class="section-heading"><div><h2>Comeback Regulars (25+ Days Overdue)</h2><p>Re-engage clients due for their routine trim in 1 tap.</p></div></div>
             <div class="panel" style="margin-bottom:14px"><div class="appointment-list">${state.overdueClients
               .map((oc) => {
                 const digits = String(oc.customerPhone || "").replace(/\D/g, "");
                 const wa = digits.length === 10 ? `91${digits}` : digits;
                 const msg = encodeURIComponent(`Hi ${oc.customerName}, it's been ${oc.daysSince} days since your last ${oc.serviceName}! Ready for a fresh trim this week?`);
                 return `<div class="review-row" style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
                   <div><strong>${escapeHtml(oc.customerName)}</strong><div class="review-sub">${Number(oc.daysSince)} days ago · ${escapeHtml(oc.serviceName)}</div></div>
                   ${wa.length >= 10 ? `<a class="button-secondary" href="https://wa.me/${wa}?text=${msg}" target="_blank" rel="noopener noreferrer">WhatsApp Nudge</a>` : `<span class="tier-chip">${escapeHtml(oc.lastDate)}</span>`}
                 </div>`;
               })
               .join("")}</div></div>`
          : ""
      }
      ${
        myReviews.length
          ? `<div class="section-heading"><div><h2>Recent customer reviews</h2></div></div>
             <div class="panel"><div class="appointment-list">${myReviews
               .slice(0, 5)
               .map(
                 (r) => `<article class="review-row"><div class="review-head"><strong>${escapeHtml(r.customerName)}</strong><span class="rating-pill">★ ${r.rating}.0</span></div>${r.comment ? `<p class="review-comment">${escapeHtml(r.comment)}</p>` : ""}</article>`,
               )
               .join("")}</div></div>`
          : ""
      }
    `;
  }

  function membershipForCustomer() {
    return state.memberships.find(
      (item) =>
        item.email.toLowerCase() === state.customer.email.toLowerCase() &&
        (item.status === "pending" || item.status === "active"),
    );
  }

  function membershipBenefitIds() {
    if (state.customer.gender === "female") return ["layercut", "browdesign", "cleanup"];
    if (state.customer.gender === "male") return ["haircut", "beardshape", "faceclean"];
    if (state.customer.gender === "nonbinary") return ["hairspa", "cleanup", "headmassage"];
    return [];
  }

  function membershipPanel() {
    const membership = membershipForCustomer();
    const benefitIds = membershipBenefitIds();
    const benefitNames = benefitIds.map((id) => serviceFor(id).name);
    const membershipShop = customerShopListings().find(
      (shop) =>
        benefitIds.length &&
        benefitIds.every((id) => servicesForCustomer(shop).some((s) => s.id === id)),
    );
    const canRequest = !membership && Boolean(membershipShop);
    const statusText = membership
      ? membership.status === "active"
        ? "Membership approved · benefits are ready in studio."
        : "Request sent · awaiting shop confirmation."
      : "";
    return `<div class="section-heading"><div><h2>Fresh Monthly membership</h2><p>Bundle monthly essentials.</p></div></div><section class="membership-card"><div><span class="eyebrow">Monthly plan</span><h3>Fresh Monthly</h3><p>${benefitNames.length ? "Matched to your profile." : "Set gender in profile to view benefits."}</p><div class="membership-benefits">${benefitNames.map((n) => `<span>${escapeHtml(n)}</span>`).join("")}</div>${membership ? `<p class="membership-status">${escapeHtml(statusText)}</p>` : ""}</div><div><div class="membership-price">${money(membershipPlan.price)}<small style="font-size:9px;font-weight:500"> / month</small></div>${
      canRequest
        ? `<button class="button-quiet" style="margin-top:11px" data-membership-request data-membership-shop="${escapeHtml(membershipShop.id)}" type="button">Request membership</button>`
        : ""
    }</div></section>`;
  }

  function membershipRequestsPanel() {
    const ownerShopIds = new Set(ownerShops().map((s) => s.id));
    const visibleRequests = [...state.memberships]
      .filter((item) => ownerShopIds.has(item.shopId))
      .sort((a, b) => b.requestedAt.localeCompare(a.requestedAt));
    const rows = visibleRequests.length
      ? visibleRequests
          .map(
            (item) => `<div class="membership-request"><div><strong>${escapeHtml(item.customer)} · ${money(membershipPlan.price)}/month</strong><span>${escapeHtml(shopFor(item.shopId).name)} · ${escapeHtml(item.email)} · ${escapeHtml(item.status)}</span></div><div class="appointment-actions">${
              item.status === "pending"
                ? `<button class="button-quiet" data-membership-action="approve" data-id="${escapeHtml(item.id)}" type="button">Approve</button><button class="button-danger" data-membership-action="cancel" data-id="${escapeHtml(item.id)}" type="button">Decline</button>`
                : statusPill(item.status)
            }</div></div>`,
          )
          .join("")
      : `<div class="empty-state">No membership requests for your shops.</div>`;
    const visiblePacks = [...(state.visitPacks || [])]
      .filter((pack) => ownerShopIds.has(pack.shopId))
      .sort((a, b) => String(b.purchasedAt || "").localeCompare(String(a.purchasedAt || "")));
    const packRows = visiblePacks.length
      ? visiblePacks
          .map(
            (pack) => `<div class="membership-request"><div><strong>🎫 ${escapeHtml(pack.customerName || "Customer")} · ${escapeHtml(pack.title || pack.serviceName)} (${money(pack.price)})</strong><span>${escapeHtml(shopFor(pack.shopId).name)} · ${Number(pack.remainingVisits)}/${Number(pack.totalVisits)} left · ${escapeHtml(pack.status)}</span></div><div class="appointment-actions">${
              pack.status === "pending"
                ? `<button class="button-quiet" data-pack-action="approve" data-id="${escapeHtml(pack.id)}" type="button">Approve Paid Pack</button><button class="button-danger" data-pack-action="cancel" data-id="${escapeHtml(pack.id)}" type="button">Decline</button>`
                : statusPill(pack.status)
            }</div></div>`,
          )
          .join("")
      : `<div class="empty-state">No prepaid 5-visit pack requests yet.</div>`;
    return `<div class="section-heading"><div><h2>Membership requests</h2></div></div><section class="panel"><div class="membership-requests">${rows}</div></section><div class="section-heading"><div><h2>Prepaid 5-Visit Pack Approvals</h2></div></div><section class="panel"><div class="membership-requests">${packRows}</div></section>`;
  }

  function selectedGuestCount() {
    const raw = Number(document.getElementById("booking-guest-count")?.value || 1);
    return Number.isFinite(raw) ? Math.min(5, Math.max(1, Math.trunc(raw))) : 1;
  }

  function renderCheckoutCart() {
    const shopId = document.getElementById("booking-shop").value || selectedShopId;
    const barberId = document.getElementById("booking-barber")?.value || "";
    const listEl = document.getElementById("checkout-cart-list");
    const billEl = document.getElementById("checkout-bill");
    const durEl = document.getElementById("cart-total-duration");
    const guestCount = selectedGuestCount();
    const isSplitChair =
      guestCount === 2 &&
      Boolean(document.getElementById("booking-split-chair")?.checked) &&
      Boolean(document.getElementById("booking-second-barber")?.value) &&
      document.getElementById("booking-second-barber").value !== barberId;
    const isCustomCut = Boolean(document.getElementById("booking-custom-cut")?.checked);
    const effectiveDurGuests = isSplitChair ? 1 : guestCount;
    const items = bookingCart.serviceIds.map((id) => serviceFor(id, shopId));
    const perGuestDuration = items.length ? items.reduce((s, i) => s + (Number(i.duration) || 30), 0) : isCustomCut ? 45 : 0;
    const totalDuration = items.length || isCustomCut ? Math.min(480, Math.max(15, perGuestDuration * effectiveDurGuests)) : 0;
    let hasBarberStats = false;
    const avgPerGuest = items.reduce((sum, i) => {
      const stat = barberId ? barberServiceSpeed(barberId, i.id) : null;
      if (stat) {
        hasBarberStats = true;
        return sum + stat.avgMinutes;
      }
      return sum + (Number(i.duration) || 30);
    }, 0);
    const totalAvg = Math.min(480, Math.max(10, avgPerGuest * effectiveDurGuests));
    const avgLabel =
      hasBarberStats && Math.abs(totalAvg - totalDuration) >= 2
        ? ` · ⚡ Barber avg ~${totalAvg} min`
        : "";
    durEl.textContent = !items.length && isCustomCut
      ? `${totalDuration} min (Custom Cut Est.)`
      : isSplitChair
        ? `${totalDuration} min (⚡ 2 Barbers Twin-Chair)${avgLabel}`
        : guestCount > 1
          ? `${totalDuration} min · ${guestCount} guests${avgLabel}`
          : `${totalDuration} min${avgLabel}`;

    listEl.innerHTML = items.length
      ? items
          .map((item) => {
            const stat = barberId ? barberServiceSpeed(barberId, item.id) : null;
            const itemAvg = stat ? ` · ${(stat.speedTag || stat.tag) === "express" ? "⚡" : (stat.speedTag || stat.tag) === "detail" ? "✨" : "✓"} avg ~${stat.avgMinutes}m` : "";
            return `<div class="checkout-cart-item">
              <span><strong>${escapeHtml(item.name)}</strong> <small>(${item.duration} min${guestCount > 1 ? ` × ${guestCount}` : ""}${escapeHtml(itemAvg)})</small></span>
              <div><strong>${money(item.price * guestCount)}</strong> <button class="cart-remove-btn" type="button" data-remove-cart-item="${escapeHtml(item.id)}" aria-label="Remove ${escapeHtml(item.name)}">×</button></div>
            </div>`;
          })
          .join("")
      : isCustomCut
        ? `<div class="notice" style="padding:10px 12px">✂ <strong>Pure Custom Cut Request</strong> — no default menu cut needed (add optional extras below only if wanted).</div>`
        : `<div class="empty-state" style="padding:10px">Add at least one service below.</div>`;

    const shopObj = shopFor(shopId);
    const chosenBarberObj = barberId ? barberFor(barberId) : null;
    const secondBarberId = document.getElementById("booking-second-barber")?.value || "";
    const secondBarberObj = isSplitChair && secondBarberId ? barberFor(secondBarberId) : null;
    const useBenefit = guestCount === 1 && document.getElementById("booking-benefit").value === "use";
    const selectedPackId = !useBenefit ? document.getElementById("booking-pack")?.value || "" : "";
    const activePack = selectedPackId ? (state.visitPacks || []).find((p) => p.id === selectedPackId) : null;
    const specRate = !useBenefit && !activePack && shopObj.pricingRules?.tierPricingEnabled
      ? Math.max(0, Number(shopObj.pricingRules?.tierSurchargeSpecialist ?? 100))
      : 0;
    const tierSurcharge = isSplitChair
      ? (chosenBarberObj?.tier === "specialist" ? specRate : 0) + (secondBarberObj?.tier === "specialist" ? specRate : 0)
      : (chosenBarberObj?.tier === "specialist" ? specRate * guestCount : 0);
    const isHomeVisit = Boolean(document.getElementById("booking-home-visit")?.checked && shopObj.pricingRules?.homeVisitEnabled);
    const travelFee = isHomeVisit ? Math.max(0, Number(shopObj.pricingRules?.homeVisitFee ?? 299)) : 0;
    const baseSubtotal = items.reduce((s, i) => s + i.price, 0) * guestCount;
    const subtotal = baseSubtotal + tierSurcharge + travelFee;
    const groupDiscount = !useBenefit && !activePack && guestCount >= 3 ? Math.round(subtotal * 0.1) : 0;
    const bDate = document.getElementById("booking-date")?.value || "";
    const bTime = document.getElementById("booking-time")?.value || "";
    const peakDay = bDate
      ? ["sat", "sun"].includes(new Date(`${bDate}T12:00:00`).toLocaleDateString("en-US", { weekday: "short" }).toLowerCase())
      : false;
    const peakHour = bTime >= "17:00" && bTime <= "21:00";
    const peakTokenAmount =
      shopObj.pricingRules?.peakTokenEnabled && (peakDay || peakHour)
        ? Math.max(20, Math.min(500, Number(shopObj.pricingRules?.peakTokenAmount ?? 50)))
        : 0;
    let happyHourDiscount = 0;
    let happyHourPct = 0;
    if (!useBenefit && !activePack && shopObj.happyHour?.enabled && bDate && bTime) {
      const dayName = new Date(`${bDate}T12:00:00`).toLocaleDateString("en-US", { weekday: "short" }).toLowerCase();
      const days = shopObj.happyHour.days || [];
      if ((!days.length || days.includes(dayName)) && bTime >= (shopObj.happyHour.start || "12:00") && bTime < (shopObj.happyHour.end || "16:00")) {
        happyHourPct = Number(shopObj.happyHour.discount || 20);
        happyHourDiscount = Math.round(((subtotal - groupDiscount) * happyHourPct) / 100);
      }
    }

    let promoDiscount = 0;
    const feedback = document.getElementById("promo-feedback");
    if (!useBenefit && !activePack && !happyHourDiscount && bookingCart.promoCode) {
      const promo = activePromotionsForShop(shopId).find(
        (p) => (p.code || "").toUpperCase() === bookingCart.promoCode.toUpperCase(),
      );
      if (promo && subtotal >= (promo.minSpend || 0)) {
        promoDiscount = Math.round(((subtotal - groupDiscount) * promo.discount) / 100);
        feedback.textContent = `Applied ${promo.code} (${promo.discount}% off)`;
        feedback.dataset.state = "success";
      } else if (promo) {
        feedback.textContent = `Add ${money((promo.minSpend || 0) - subtotal)} more to use ${promo.code}.`;
        feedback.dataset.state = "error";
      } else {
        feedback.textContent = "Invalid promo code for this shop.";
        feedback.dataset.state = "error";
      }
    } else if (happyHourDiscount) {
      feedback.textContent = `🌙 Happy Hour ${happyHourPct}% off applied automatically!`;
      feedback.dataset.state = "success";
    } else {
      feedback.textContent = "";
    }

    const useLoyalty = !isCustomCut && !useBenefit && !activePack && document.getElementById("booking-loyalty")?.value === "1" && (Number(state.customer?.loyaltyPoints) || 0) >= 100;
    const preLoyalty = Math.max(0, subtotal - groupDiscount - happyHourDiscount - promoDiscount);
    const loyaltyDiscount = useLoyalty ? Math.min(50, preLoyalty) : 0;
    const total = isCustomCut || useBenefit || activePack ? 0 : Math.max(0, preLoyalty - loyaltyDiscount);
    lastCheckoutBillTotal = total;
    if (isCustomCut) {
      billEl.innerHTML = `
        <div><span>✂ Custom Cut Quote Request</span><span>Barber decides price</span></div>
        <div class="bill-total"><span>Payable on confirmation</span><strong>Pending Quote</strong></div>
        <div style="font-size:11px;color:var(--muted);margin-top:4px">Slot is reserved while the barber reviews your cut photo and quotes a custom price. You choose whether to accept or decline before confirming.</div>
      `;
      const payMethodSel = document.getElementById("booking-payment-method");
      if (payMethodSel && payMethodSel.value === "razorpay") payMethodSel.value = "at_salon";
    } else {
      billEl.innerHTML = `
        <div><span>Subtotal (${items.length} services${guestCount > 1 ? ` × ${guestCount} guests` : ""})</span><span>${money(baseSubtotal)}</span></div>
        ${tierSurcharge ? `<div><span>★ Specialist Stylist tier (${guestCount}×)</span><span>+${money(tierSurcharge)}</span></div>` : ""}
        ${travelFee ? `<div><span>🏠 At-Home / Bridal travel fee</span><span>+${money(travelFee)}</span></div>` : ""}
        ${groupDiscount ? `<div class="discount-row"><span>${escapeHtml(tr("squad.discountRow", "Wedding Squad / Group discount (10% off 3+)"))}</span><span>-${money(groupDiscount)}</span></div>` : ""}
        ${happyHourDiscount ? `<div class="discount-row"><span>🌙 Happy Hour (${happyHourPct}% off)</span><span>-${money(happyHourDiscount)}</span></div>` : ""}
        ${promoDiscount ? `<div class="discount-row"><span>Promo discount (${escapeHtml(bookingCart.promoCode)})</span><span>-${money(promoDiscount)}</span></div>` : ""}
        ${loyaltyDiscount ? `<div class="discount-row"><span>Loyalty reward (100 pts)</span><span>-${money(loyaltyDiscount)}</span></div>` : ""}
        ${useBenefit ? `<div class="discount-row"><span>Fresh Monthly benefit</span><span>-${money(subtotal)}</span></div>` : ""}
        ${activePack ? `<div class="discount-row"><span>🎫 Prepaid 5-Visit Pass (${Number(activePack.remainingVisits)} left)</span><span>-${money(subtotal)}</span></div>` : ""}
        <div class="bill-total"><span>Total payable</span><strong>${money(total)}</strong></div>
        ${peakTokenAmount ? `<div style="font-size:11px;color:var(--accent);margin-top:4px">🔒 Peak weekend/evening slot includes ${money(peakTokenAmount)} anti-no-show token lock.</div>` : ""}
      `;
    }
    updateCheckoutPaymentPreview(total, shopId);
  }

  function encodeQrMatrix(text) {
    // Compact ISO-18004 Byte Mode QR encoder (Versions 1-6, EC Level L) for real phone camera & BarcodeDetector scanning
    const bytes = new TextEncoder().encode(String(text || ""));
    const specs = [
      [1, 19, 7, []],
      [2, 34, 10, [6, 18]],
      [3, 55, 15, [6, 22]],
      [4, 80, 20, [6, 26]],
      [5, 108, 26, [6, 30]],
      [6, 136, 36, [6, 34]],
    ];
    let ver = specs.find((s) => bytes.length + 2 <= s[1]);
    if (!ver) ver = specs[specs.length - 1];
    const [version, dataCap, ecCount, alignPos] = ver;
    const maxPayload = Math.min(bytes.length, dataCap - 2);
    const size = version * 4 + 17;

    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i -= 1) bits.push((val >> i) & 1);
    };
    pushBits(0b0100, 4);
    pushBits(maxPayload, 8);
    for (let i = 0; i < maxPayload; i += 1) pushBits(bytes[i], 8);
    pushBits(0, Math.min(4, dataCap * 8 - bits.length));
    while (bits.length % 8) bits.push(0);
    const pads = [0xec, 0x11];
    let pIdx = 0;
    while (bits.length < dataCap * 8) {
      pushBits(pads[pIdx % 2], 8);
      pIdx += 1;
    }
    const dataCw = [];
    for (let i = 0; i < dataCap; i += 1) {
      let b = 0;
      for (let k = 0; k < 8; k += 1) b = (b << 1) | bits[i * 8 + k];
      dataCw.push(b);
    }

    const gfExp = new Uint8Array(512);
    const gfLog = new Uint8Array(256);
    for (let i = 0, x = 1; i < 255; i += 1) {
      gfExp[i] = x;
      gfExp[i + 255] = x;
      gfLog[x] = i;
      x = x & 0x80 ? (x << 1) ^ 0x11d : x << 1;
    }
    const gfMul = (a, b) => (a && b ? gfExp[gfLog[a] + gfLog[b]] : 0);
    const rsDiv = (data, deg) => {
      let gen = [1];
      for (let i = 0; i < deg; i += 1) {
        const next = new Array(gen.length + 1).fill(0);
        for (let j = 0; j < gen.length; j += 1) {
          next[j] ^= gen[j];
          next[j + 1] ^= gfMul(gen[j], gfExp[i]);
        }
        gen = next;
      }
      const res = [...data, ...new Array(deg).fill(0)];
      for (let i = 0; i < data.length; i += 1) {
        const c = res[i];
        if (!c) continue;
        for (let j = 0; j < gen.length; j += 1) res[i + j] ^= gfMul(gen[j], c);
      }
      return res.slice(data.length);
    };
    const ecCw = rsDiv(dataCw, ecCount);
    const fullBits = [];
    [...dataCw, ...ecCw].forEach((b) => {
      for (let i = 7; i >= 0; i -= 1) fullBits.push((b >> i) & 1);
    });

    const m = Array.from({ length: size }, () => new Array(size).fill(-1));
    const fixed = Array.from({ length: size }, () => new Array(size).fill(false));
    const setMod = (r, c, v) => {
      if (r >= 0 && c >= 0 && r < size && c < size) {
        m[r][c] = v ? 1 : 0;
        fixed[r][c] = true;
      }
    };
    const drawFinder = (r0, c0) => {
      for (let dr = -1; dr <= 7; dr += 1) {
        for (let dc = -1; dc <= 7; dc += 1) {
          const on =
            dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6 &&
            (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
          setMod(r0 + dr, c0 + dc, on);
        }
      }
    };
    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);
    for (let i = 8; i < size - 8; i += 1) {
      setMod(6, i, i % 2 === 0);
      setMod(i, 6, i % 2 === 0);
    }
    if (alignPos.length === 2) {
      const p = alignPos[1];
      for (let dr = -2; dr <= 2; dr += 1) {
        for (let dc = -2; dc <= 2; dc += 1) {
          setMod(p + dr, p + dc, Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0));
        }
      }
    }
    setMod(size - 8, 8, 1);
    for (let i = 0; i < 9; i += 1) {
      if (!fixed[8][i]) setMod(8, i, 0);
      if (!fixed[i][8]) setMod(i, 8, 0);
    }
    for (let i = 0; i < 8; i += 1) {
      if (!fixed[8][size - 1 - i]) setMod(8, size - 1 - i, 0);
      if (!fixed[size - 1 - i][8]) setMod(size - 1 - i, 8, 0);
    }

    let bitIdx = 0;
    let dir = -1;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let step = 0; step < size; step += 1) {
        const r = dir === -1 ? size - 1 - step : step;
        for (const c of [right, right - 1]) {
          if (!fixed[r][c]) {
            const bit = bitIdx < fullBits.length ? fullBits[bitIdx++] : 0;
            // Mask 0: (r + c) % 2 === 0
            m[r][c] = bit ^ ((r + c) % 2 === 0 ? 1 : 0);
          }
        }
      }
      dir = -dir;
    }

    // Format info for EC Level L (01) + Mask 0 (000) -> 0x77c4 (15 bits pre-XORed with 101010000010010)
    const fmt = 0x77c4;
    const fBits = [];
    for (let i = 14; i >= 0; i -= 1) fBits.push((fmt >> i) & 1);
    const coords1 = [
      [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
      [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8],
    ];
    const coords2 = [
      [size - 1, 8], [size - 2, 8], [size - 3, 8], [size - 4, 8], [size - 5, 8], [size - 6, 8], [size - 7, 8],
      [8, size - 8], [8, size - 7], [8, size - 6], [8, size - 5], [8, size - 4], [8, size - 3], [8, size - 2], [8, size - 1],
    ];
    for (let i = 0; i < 15; i += 1) {
      m[coords1[i][0]][coords1[i][1]] = fBits[i];
      m[coords2[i][0]][coords2[i][1]] = fBits[i];
    }
    return m;
  }

  function upiQrSvg(payloadText, size = 108) {
    const matrix = encodeQrMatrix(payloadText);
    const n = matrix.length;
    let rects = "";
    for (let r = 0; r < n; r += 1) {
      for (let c = 0; c < n; c += 1) {
        if (matrix[r][c] === 1) rects += `<rect x="${c + 2}" y="${r + 2}" width="1" height="1" />`;
      }
    }
    const vb = n + 4;
    return `<svg viewBox="0 0 ${vb} ${vb}" width="${size}" height="${size}" class="qr-svg" role="img" aria-label="Scannable QR code"><rect x="0" y="0" width="${vb}" height="${vb}" fill="#ffffff" rx="2"/><g fill="#111827">${rects}</g></svg>`;
  }

  function updateCheckoutPaymentPreview(computedTotal = null, shopIdOverride = null) {
    const box = document.getElementById("upi-qr-preview");
    const methodSel = document.getElementById("booking-payment-method");
    if (!box || !methodSel) return;
    if (methodSel.value !== "upi_intent") {
      box.hidden = true;
      box.innerHTML = "";
      return;
    }
    const shopId = shopIdOverride || document.getElementById("booking-shop").value || selectedShopId;
    const shop = shopFor(shopId);
    const total = Math.max(0, Number(computedTotal !== null ? computedTotal : lastCheckoutBillTotal) || 0);
    if (total <= 0) {
      box.innerHTML = `
        <div class="upi-qr-copy">
          <strong>UPI QR Preview · ${money(0)}</strong>
          <span>No upfront bill due yet (custom quote / covered by pack or benefit). QR updates automatically once a bill amount is payable.</span>
        </div>
      `;
      box.hidden = false;
      return;
    }
    const amountParam = total.toFixed(2);
    const upiUri = `upi://pay?pa=fademasters@okicici&pn=${encodeURIComponent(shop.name || "Fade Masters")}&am=${amountParam}&cu=INR`;
    box.innerHTML = `
      ${upiQrSvg(upiUri, 92)}
      <div class="upi-qr-copy">
        <strong>UPI QR Preview · ${money(total)}</strong>
        <span>Merchant: <b>${escapeHtml(shop.name || "Fade Masters Studio")}</b></span>
        <span>UPI ID: <code>fademasters@okicici</code> · Amount: <b>₹${amountParam}</b></span>
      </div>
    `;
    box.hidden = false;
  }

  async function refreshCheckoutSlots(preferredTime = "") {
    const shopId = document.getElementById("booking-shop").value;
    const barberId = document.getElementById("booking-barber").value;
    const date = document.getElementById("booking-date").value;
    const guestCount = selectedGuestCount();
    const isSplitChair =
      guestCount === 2 &&
      Boolean(document.getElementById("booking-split-chair")?.checked) &&
      Boolean(document.getElementById("booking-second-barber")?.value);
    const effectiveGuests = isSplitChair ? 1 : guestCount;
    const singleDur = bookingCart.serviceIds
      .map((id) => serviceFor(id, shopId))
      .reduce((s, i) => s + (Number(i.duration) || 30), 0);
    const duration = Math.min(480, Math.max(30, singleDur * effectiveGuests));
    const chipsEl = document.getElementById("booking-slot-chips");
    const selectEl = document.getElementById("booking-time");
    if (!shopId || !barberId || !date) {
      chipsEl.innerHTML = `<span class="empty-slots">Select shop, barber, and date.</span>`;
      selectEl.innerHTML = "";
      return;
    }
    try {
      const data = await apiRequest(
        `/api/shops/${encodeURIComponent(shopId)}/slots?barberId=${encodeURIComponent(barberId)}&date=${encodeURIComponent(date)}&duration=${Math.max(30, duration)}`,
      );
      availableSlotsCache = data.slots || [];
    } catch {
      availableSlotsCache = [];
    }
    if (!availableSlotsCache.length) {
      chipsEl.innerHTML = `<span class="empty-slots">No slots available for ${Math.max(30, duration)} min on this date.</span>`;
      selectEl.innerHTML = "";
      return;
    }
    const chosen = availableSlotsCache.includes(preferredTime)
      ? preferredTime
      : availableSlotsCache[0];
    selectEl.innerHTML = availableSlotsCache
      .map((t) => `<option value="${t}" ${t === chosen ? "selected" : ""}>${t}</option>`)
      .join("");
    selectEl.value = chosen;
    chipsEl.innerHTML = availableSlotsCache
      .map((t) => {
        const label = new Date(`2000-01-01T${t}`).toLocaleTimeString("en-IN", {
          hour: "numeric", minute: "2-digit",
        });
        return `<button type="button" class="slot-chip ${t === chosen ? "active" : ""}" data-select-slot="${t}">${label}</button>`;
      })
      .join("");
  }

  function populateBooking(serviceId, barberId, preferredGuests = 1) {
    bookingForm.reset();
    const guestSel = document.getElementById("booking-guest-count");
    const groupSel = document.getElementById("booking-group-label");
    if (guestSel) guestSel.value = String(Math.min(5, Math.max(1, Number(preferredGuests) || 1)));
    if (groupSel && Number(preferredGuests) >= 3) {
      groupSel.value = "Dulha / Groom Squad";
    }
    if (!["male", "female", "nonbinary", "unspecified"].includes(state.customer.gender)) {
      showToast("Choose a gender in your profile before booking.");
      return;
    }
    const bookableShops = customerShopListings().filter(
      (s) => servicesForCustomer(s).length > 0 && barbersForShop(s).length > 0,
    );
    if (!bookableShops.length) {
      showToast("No registered shop offers matching services & barbers yet.");
      return;
    }
    const requestedShopId = bookingForm.dataset.requestedShop || bookingCart.shopId || selectedShopId;
    const initialShopId = bookableShops.some((s) => s.id === requestedShopId)
      ? requestedShopId
      : bookableShops[0].id;
    bookingForm.dataset.requestedShop = "";
    selectedShopId = initialShopId;

    if (bookingCart.shopId !== initialShopId) {
      bookingCart = { shopId: initialShopId, serviceIds: [], promoCode: "" };
    }
    if (serviceId && !bookingCart.serviceIds.includes(serviceId)) {
      bookingCart.serviceIds.push(serviceId);
    }

    document.getElementById("booking-shop").innerHTML = bookableShops
      .map(
        (s) => `<option value="${s.id}" ${s.id === initialShopId ? "selected" : ""}>${escapeHtml(s.name)} · ${escapeHtml(s.area)}, ${escapeHtml(s.city)}</option>`,
      )
      .join("");
    document.getElementById("booking-shop").value = initialShopId;
    document.getElementById("booking-promo").value = bookingCart.promoCode || "";

    updateBookingOptions(serviceId, barberId);
    document.getElementById("booking-date").min = dateOffset(0);
    document.getElementById("booking-date").value = dateOffset(1);
    document.getElementById("booking-name").value = state.customer.name;
    document.getElementById("booking-email").value = state.customer.email;
    document.getElementById("booking-email").readOnly = true;

    const rzOption = document.getElementById("booking-payment-razorpay");
    if (rzOption) {
      rzOption.hidden = !razorpayEnabled;
      rzOption.disabled = !razorpayEnabled;
    }
    const paySalonOpt = document.getElementById("booking-pay-salon-option");
    const payMethodSel = document.getElementById("booking-payment-method");
    const billingStatus = state.shopBillingStatus?.[initialShopId];
    const salonPaused = Boolean(billingStatus?.payAtSalonPaused);
    if (paySalonOpt && payMethodSel) {
      paySalonOpt.disabled = salonPaused;
      paySalonOpt.textContent = salonPaused
        ? "Pay at salon (Temporarily paused — choose online)"
        : "Pay at salon (Cash / UPI in studio)";
      if (salonPaused && payMethodSel.value === "at_salon") {
        payMethodSel.value = razorpayEnabled ? "razorpay" : "upi_intent";
      }
    }
    const loyaltyField = document.getElementById("loyalty-use-field");
    const loyaltyPtsEl = document.getElementById("loyalty-pts-label");
    const loyaltySel = document.getElementById("booking-loyalty");
    const pts = Number(state.customer?.loyaltyPoints) || 0;
    if (loyaltyField && loyaltyPtsEl && loyaltySel) {
      loyaltyPtsEl.textContent = String(pts);
      loyaltyField.hidden = pts < 100;
      if (pts < 100) loyaltySel.value = "";
    }
    const usualStyleEl = document.getElementById("booking-usual-style");
    const chosenBarberId = document.getElementById("booking-barber")?.value;
    const savedStyle = chosenBarberId ? state.customer?.styleNotes?.[chosenBarberId]?.note : "";
    if (usualStyleEl) {
      usualStyleEl.hidden = !savedStyle;
      if (savedStyle) {
        usualStyleEl.innerHTML = `<div class="notice" style="padding:8px 11px">✂ <strong>Your usual style with ${escapeHtml(barberFor(chosenBarberId).name)}:</strong> ${escapeHtml(savedStyle)}</div>`;
      }
    }
    const payNoteEl = document.getElementById("checkout-payment-note");
    if (payNoteEl) {
      payNoteEl.textContent = salonPaused
        ? "Pay at salon is paused for this studio until platform balance settles. Please complete online checkout."
        : razorpayEnabled
          ? "Your booking generates a 4-digit check-in PIN. Choose verified online checkout (Razorpay UPI / Card) or Pay at salon."
          : "Your booking generates a 4-digit check-in PIN for the barber. Choose Pay at salon to settle at the studio.";
    }

    const refPreviewEl = document.getElementById("booking-ref-preview");
    if (refPreviewEl) {
      refPreviewEl.hidden = true;
      refPreviewEl.removeAttribute("src");
    }
    const customCutEl = document.getElementById("booking-custom-cut");
    if (customCutEl) customCutEl.checked = false;
    savedServicesBeforeCustom = null;

    renderCheckoutCart();
    updateMembershipBenefit();
    refreshCheckoutSlots("");
    modal.hidden = false;
    updateCartBar();
    window.FM_I18N?.applyDomTranslations();
    window.FadeLuxury3D?.onCheckoutOpen?.({
      currentUser,
      customerGender: state.customer?.gender,
      activeSegment,
      shopAudience: shopFor(initialShopId)?.audience || "",
    });
  }

  function refreshBookingServiceLabels(shop, chosenBarberId) {
    const shopServices = servicesForCustomer(shop).map((s) => serviceFor(s.id, shop.id));
    const sel = document.getElementById("booking-service");
    const prevVal = sel.value;
    sel.innerHTML = shopServices
      .map((s) => {
        const stat = chosenBarberId ? barberServiceSpeed(chosenBarberId, s.id) : null;
        const avgText = stat ? ` (Barber avg ~${stat.avgMinutes}m)` : "";
        return `<option value="${s.id}">${escapeHtml(s.name)} · ${money(s.price)} · ${s.duration} min${escapeHtml(avgText)}</option>`;
      })
      .join("");
    if (prevVal && shopServices.some((s) => s.id === prevVal)) sel.value = prevVal;
  }

  function updateBookingOptions(preferredServiceId, preferredBarberId) {
    const shop = shopFor(document.getElementById("booking-shop").value || selectedShopId);
    selectedShopId = shop.id;
    if (bookingCart.shopId !== shop.id) {
      bookingCart = { shopId: shop.id, serviceIds: [], promoCode: "" };
    }
    const shopServices = servicesForCustomer(shop).map((s) => serviceFor(s.id, shop.id));
    if (!bookingCart.serviceIds.length && shopServices.length) {
      bookingCart.serviceIds = [
        shopServices.some((s) => s.id === preferredServiceId)
          ? preferredServiceId
          : shopServices[0].id,
      ];
    }

    const barberSelect = document.getElementById("booking-barber");
    const shopBarbers = barbersForShop(shop);
    const chosenBarber = shopBarbers.some((b) => b.id === preferredBarberId)
      ? preferredBarberId
      : shopBarbers[0]?.id || "";
    barberSelect.innerHTML = shopBarbers.length
      ? shopBarbers
          .map((b) => {
            const ov = barberOverallSpeed(b.id);
            const ovTag = ov?.speedTag || ov?.tag;
            const ovText = ov ? ` · ${ovTag === "express" ? "⚡" : ovTag === "detail" ? "✨" : "✓"} ~${ov.avgMinutes}m avg` : "";
            const specSurcharge = shop.pricingRules?.tierPricingEnabled && b.tier === "specialist" ? ` (+${money(shop.pricingRules.tierSurchargeSpecialist ?? 100)})` : "";
            return `<option value="${b.id}" ${b.id === chosenBarber ? "selected" : ""}>${escapeHtml(b.name)}${escapeHtml(specSurcharge)} · ★ ${escapeHtml(b.rating || "New")}${escapeHtml(ovText)}</option>`;
          })
          .join("")
      : `<option value="">No matching barbers at this shop</option>`;

    syncCheckoutFeatureControls(shop, shopBarbers, chosenBarber);
    refreshBookingServiceLabels(shop, chosenBarber);
    renderCheckoutCart();
    updateMembershipBenefit();
    refreshCheckoutSlots("");
  }

  function syncCheckoutFeatureControls(shop, shopBarbers = barbersForShop(shop), chosenBarber = document.getElementById("booking-barber")?.value || "") {
    const guestCount = selectedGuestCount();
    const splitField = document.getElementById("split-chair-field");
    const splitChk = document.getElementById("booking-split-chair");
    const secondSel = document.getElementById("booking-second-barber");
    const otherBarbers = (shopBarbers || []).filter((b) => b.id !== chosenBarber);
    if (splitField && splitChk && secondSel) {
      const canSplit = guestCount === 2 && otherBarbers.length > 0;
      splitField.hidden = !canSplit;
      if (!canSplit) splitChk.checked = false;
      secondSel.hidden = !canSplit || !splitChk.checked;
      secondSel.innerHTML = otherBarbers
        .map((b) => `<option value="${escapeHtml(b.id)}">2nd Chair: ${escapeHtml(b.name)} (★ ${escapeHtml(b.rating || "New")})</option>`)
        .join("");
    }

    const homeField = document.getElementById("home-visit-field");
    const homeChk = document.getElementById("booking-home-visit");
    const homeAddr = document.getElementById("booking-home-address");
    const homeFeeLbl = document.getElementById("home-visit-fee-label");
    if (homeField && homeChk && homeAddr && homeFeeLbl) {
      const hvEnabled = Boolean(shop?.pricingRules?.homeVisitEnabled);
      homeField.hidden = !hvEnabled;
      homeFeeLbl.textContent = `+${money(shop?.pricingRules?.homeVisitFee ?? 299)}`;
      if (!hvEnabled) homeChk.checked = false;
      homeAddr.hidden = !hvEnabled || !homeChk.checked;
      homeAddr.required = Boolean(hvEnabled && homeChk.checked);
    }

    const packField = document.getElementById("pack-use-field");
    const packSel = document.getElementById("booking-pack");
    if (packField && packSel) {
      const matchingPacks = (state.visitPacks || []).filter(
        (p) => p.shopId === shop?.id && p.status === "active" && Number(p.remainingVisits) > 0 && bookingCart.serviceIds.includes(p.serviceId),
      );
      const prevPack = packSel.value;
      packField.hidden = !matchingPacks.length;
      packSel.innerHTML = `<option value="">Don't use a prepaid pass</option>${matchingPacks
        .map((p) => `<option value="${escapeHtml(p.id)}">Use ${escapeHtml(p.serviceName || p.title || serviceFor(p.serviceId, shop?.id).name)} Pass (${Number(p.remainingVisits)} left)</option>`)
        .join("")}`;
      if (prevPack && matchingPacks.some((p) => p.id === prevPack)) packSel.value = prevPack;
    }
  }

  function memberBenefitAvailable(serviceId, date) {
    const member = membershipForCustomer();
    return Boolean(
      member &&
        member.status === "active" &&
        bookingCart.serviceIds.length === 1 &&
        membershipBenefitIds().includes(serviceId) &&
        !state.appointments.some(
          (i) =>
            i.email.toLowerCase() === state.customer.email.toLowerCase() &&
            i.membershipBenefit === serviceId &&
            i.date.slice(0, 7) === date.slice(0, 7) &&
            i.status !== "cancelled",
        ),
    );
  }

  function updateMembershipBenefit() {
    const date = document.getElementById("booking-date").value;
    const serviceId = bookingCart.serviceIds[0] || "";
    const guestCount = selectedGuestCount();
    const field = document.getElementById("membership-use-field");
    const select = document.getElementById("booking-benefit");
    const avail = Boolean(guestCount === 1 && date && serviceId && memberBenefitAvailable(serviceId, date));
    field.hidden = !avail;
    if (!avail) select.value = "";
    renderCheckoutCart();
  }

  function openProfile() {
    document.getElementById("profile-form")?.remove();
    document.getElementById("booking-form").hidden = true;
    const profileForm = document.createElement("form");
    profileForm.className = "modal modal-wide profile-settings-modal";
    profileForm.id = "profile-form";
    const initialState = indiaRegions.includes(state.customer.state) ? state.customer.state : "West Bengal";
    const districtOpts = districtsForState(initialState)
      .map((d) => `<option value="${escapeHtml(d)}" ${state.customer.location === d ? "selected" : ""}>${escapeHtml(d)}</option>`)
      .join("");
    const photoUrl = safeImageUrl(state.customer?.photo);
    const custInitials = initials(state.customer?.name) || "FM";
    const themeLabel = themeMode === "dark" ? "Dark" : "Light";

    profileForm.innerHTML = `
      <div class="modal-header">
        <div>
          <h2>Profile &amp; Account Settings</h2>
          <p>Update your photo, password, theme, and local salon preferences.</p>
        </div>
        <button class="close-button" data-close-modal type="button" aria-label="Close">×</button>
      </div>

      <div class="profile-modal-hero">
        <div class="profile-avatar-preview" id="profile-avatar-preview">
          <img id="profile-photo-preview" data-upload-preview="photo" src="${escapeHtml(photoUrl)}" alt="${escapeHtml(state.customer.name || "Profile picture")}" referrerpolicy="no-referrer" ${photoUrl ? "" : "hidden"} />
          <span id="profile-photo-initials" ${photoUrl ? "hidden" : ""}>${escapeHtml(custInitials)}</span>
        </div>
        <div class="profile-hero-info">
          <strong>${escapeHtml(state.customer.name || "Customer")}</strong>
          <span>${escapeHtml(state.customer.email || "")}${state.customer.location ? ` · ${escapeHtml(state.customer.location)}` : ""}</span>
          <div class="profile-avatar-actions">
            <label class="upload-btn">
              📷 Upload profile picture
              <input type="file" id="profile-photo-file" accept="image/png,image/jpeg,image/webp" data-upload-target="photo" hidden />
            </label>
            <button class="button-quiet" type="button" id="profile-remove-photo-btn" ${photoUrl ? "" : "hidden"}>Remove</button>
            <input type="hidden" name="photo" id="profile-photo-input" value="${escapeHtml(photoUrl)}" />
          </div>
        </div>
      </div>

      <div class="profile-quick-actions" role="group" aria-label="Account quick actions">
        <button class="button-secondary" type="button" id="profile-change-password-btn">🔑 Reset / Change Password</button>
        <button class="button-secondary" type="button" id="profile-theme-toggle-btn">🌓 Theme: ${themeLabel}</button>
        <button class="button-quiet profile-signout-action" type="button" id="profile-signout-btn">Sign out</button>
      </div>

      <div class="form-grid">
        <div class="field full"><label for="profile-name-input">Your name</label><input id="profile-name-input" name="name" required value="${escapeHtml(state.customer.name)}" /></div>
        <div class="field"><label for="profile-email-input">Email</label><input id="profile-email-input" name="email" type="email" required value="${escapeHtml(state.customer.email)}" /></div>
        <div class="field"><label for="profile-email-password">Current password (if changing email)</label><input id="profile-email-password" name="currentPassword" type="password" autocomplete="current-password" placeholder="Leave blank if keeping email" /></div>
        <div class="field"><label for="profile-phone-input">Mobile number</label><input id="profile-phone-input" name="phone" type="tel" value="${escapeHtml(state.customer.phone || "")}" placeholder="+91 98..." /></div>
        <div class="field"><label for="profile-gender-select">Gender</label><select id="profile-gender-select" name="gender"><option value="" ${!state.customer.gender ? "selected" : ""}>Not selected</option><option value="female" ${state.customer.gender === "female" ? "selected" : ""}>Female</option><option value="male" ${state.customer.gender === "male" ? "selected" : ""}>Male</option><option value="nonbinary" ${state.customer.gender === "nonbinary" ? "selected" : ""}>Non-binary</option><option value="unspecified" ${state.customer.gender === "unspecified" ? "selected" : ""}>Prefer not to say</option></select></div>
        <div class="field"><label for="profile-barber-pref-select">Preferred barber / stylist gender</label><select id="profile-barber-pref-select" name="barberPreference"><option value="any" ${!state.customer.preferredBarberGender || state.customer.preferredBarberGender === "any" ? "selected" : ""}>Any gender</option><option value="female" ${state.customer.preferredBarberGender === "female" ? "selected" : ""}>Women stylists</option><option value="male" ${state.customer.preferredBarberGender === "male" ? "selected" : ""}>Men barbers</option><option value="nonbinary" ${state.customer.preferredBarberGender === "nonbinary" ? "selected" : ""}>Non-binary stylists</option></select></div>
        <div class="field"><label for="profile-state-select">State / Union Territory</label><select name="state" id="profile-state-select">${indiaRegions.map((r) => `<option value="${escapeHtml(r)}" ${initialState === r ? "selected" : ""}>${escapeHtml(r)}</option>`).join("")}</select></div>
        <div class="field"><label for="profile-location-select">District</label><select name="location" id="profile-location-select">${districtOpts}</select></div>
      </div>
      <div class="modal-actions"><button class="button-secondary" data-close-modal type="button">Cancel</button><button class="button-primary" type="submit">Save details</button></div>
    `;
    modal.appendChild(profileForm);
    modal.hidden = false;
  }

  function closeModal() {
    modal.hidden = true;
    const pf = document.getElementById("profile-form");
    if (pf) pf.remove();
    bookingForm.hidden = false;
    updateCartBar();
    window.FM_I18N?.applyDomTranslations();
    syncLuxury3D();
  }

  function syncLuxury3D(viewOverride = "") {
    const resolvedView =
      viewOverride ||
      (isOwner()
        ? "owner"
        : currentUser === "barber"
          ? "barber"
          : selectedShopDetailId
            ? "shop-detail"
            : currentView);
    window.FadeLuxury3D?.onRender?.({
      view: resolvedView,
      currentUser,
      customerGender: state.customer?.gender,
      activeSegment,
      maxDistanceKm: discoveryFilters.maxDistanceKm,
    });
  }

  function closeSecondaryModal() {
    stopQrScanner();
    stopKioskPolling();
    secondaryModal.hidden = true;
    secondaryModal.innerHTML = "";
  }

  function openReviewModal(appointmentId) {
    secondaryModal.innerHTML = `<form class="modal" id="review-form" data-appointment-id="${escapeHtml(appointmentId)}">
      <div class="modal-header"><div><h2>Rate your visit</h2><p>Your verified feedback updates this salon's live rating.</p></div><button class="close-button" data-close-secondary type="button">×</button></div>
      <div class="form-grid">
        <div class="field full"><label>Overall rating (1–5 ★)</label><select name="rating" required><option value="5">★★★★★ (5 — Excellent)</option><option value="4">★★★★☆ (4 — Great)</option><option value="3">★★★☆☆ (3 — Good)</option><option value="2">★★☆☆☆ (2 — Fair)</option><option value="1">★☆☆☆☆ (1 — Poor)</option></select></div>
        <div class="field"><label>Hygiene (1–5)</label><input name="hygieneRating" type="number" min="1" max="5" value="5" required /></div>
        <div class="field"><label>Punctuality (1–5)</label><input name="punctualityRating" type="number" min="1" max="5" value="5" required /></div>
        <div class="field full"><label>Highlights</label><div class="facility-picker">${["Clean tools", "On time", "Great fade", "Friendly staff", "Good value"].map((t) => `<label><input type="checkbox" name="tags" value="${t}">${t}</label>`).join("")}</div></div>
        <div class="field full"><label>Review comment</label><textarea name="comment" maxlength="400" placeholder="How was the haircut and atmosphere?"></textarea></div>
      </div>
      <div class="modal-actions"><button class="button-secondary" data-close-secondary type="button">Cancel</button><button class="button-primary" type="submit">Submit verified review</button></div>
    </form>`;
    secondaryModal.hidden = false;
  }

  async function openRescheduleModal(appointmentId) {
    const appt = state.appointments.find((a) => a.id === appointmentId);
    if (!appt) return;
    secondaryModal.innerHTML = `<form class="modal" id="reschedule-form" data-appointment-id="${escapeHtml(appointmentId)}">
      <div class="modal-header"><div><h2>Reschedule booking</h2><p>Choose a new available slot with ${escapeHtml(barberFor(appt.barberId).name)}.</p></div><button class="close-button" data-close-secondary type="button">×</button></div>
      <div class="form-grid">
        <div class="field full"><label>New date</label><input id="resched-date" name="date" type="date" min="${dateOffset(0)}" value="${escapeHtml(appt.date)}" required /></div>
        <div class="field full"><label>Available time</label><select id="resched-time" name="time" required></select></div>
      </div>
      <div class="modal-actions"><button class="button-secondary" data-close-secondary type="button">Cancel</button><button class="button-primary" type="submit">Confirm reschedule</button></div>
    </form>`;
    secondaryModal.hidden = false;
    const loadSlots = async () => {
      const date = document.getElementById("resched-date").value;
      const sel = document.getElementById("resched-time");
      try {
        const res = await apiRequest(
          `/api/shops/${encodeURIComponent(appt.shopId)}/slots?barberId=${encodeURIComponent(appt.barberId)}&date=${encodeURIComponent(date)}&duration=${appt.durationMinutes || 30}`,
        );
        sel.innerHTML = (res.slots || []).length
          ? res.slots.map((t) => `<option value="${t}">${t}</option>`).join("")
          : `<option value="">No free slots on this date</option>`;
      } catch {
        sel.innerHTML = "";
      }
    };
    document.getElementById("resched-date").addEventListener("change", loadSlots);
    loadSlots();
  }

  async function openReceiptModal(appointmentId) {
    try {
      const { receipt } = await apiRequest(`/api/bookings/${encodeURIComponent(appointmentId)}/receipt`);
      const totalVal = Number(receipt.total) || 0;
      const gstVal = Number(receipt.gstAmount) || 0;
      const taxableVal = Number(receipt.taxableValue) || 0;
      const cgst = Math.round((gstVal / 2) * 100) / 100;
      const sgst = Math.round((gstVal - cgst) * 100) / 100;
      const lineItems = Array.isArray(receipt.items) && receipt.items.length
        ? receipt.items
        : [{ name: "Salon Service", duration: receipt.durationMinutes || 30, price: totalVal }];
      secondaryModal.innerHTML = `<div class="modal receipt-print-sheet" role="dialog" aria-label="Salon receipt">
        <div class="receipt-slip-head">
          <button class="close-button receipt-close-btn" data-close-secondary type="button" aria-label="Close receipt">×</button>
          <div class="receipt-brand-tag">FADE MASTERS · INDIA</div>
          <h2>${escapeHtml(receipt.shopName || "Fade Masters Salon")}</h2>
          ${receipt.shopAddress ? `<p class="receipt-sub">${escapeHtml(receipt.shopAddress)}</p>` : ""}
          <div class="receipt-title-pill">SERVICE RECEIPT</div>
        </div>
        <div class="receipt-dash"></div>
        <div class="receipt-meta-grid">
          <div><span>Bill No</span><strong>${escapeHtml(receipt.invoiceNumber || "—")}</strong></div>
          <div><span>Date &amp; Time</span><strong>${escapeHtml(receipt.date || "—")} · ${escapeHtml(receipt.time || "—")}</strong></div>
          <div><span>Customer</span><strong>${escapeHtml(receipt.customerName || "Customer")}</strong></div>
          <div><span>Stylist</span><strong>${escapeHtml(receipt.barberName || "Barber")}</strong></div>
        </div>
        <div class="receipt-dash"></div>
        <div class="checkout-bill receipt-items-list">
          ${lineItems.map((i) => `<div><span>${escapeHtml(i.name)} (${Number(i.duration) || 30}m)</span><span>${money(i.price)}</span></div>`).join("")}
          ${receipt.discountAmount ? `<div class="discount-row"><span>Discount (${escapeHtml(receipt.promoCode || "OFFER")})</span><span>-${money(receipt.discountAmount)}</span></div>` : ""}
        </div>
        <div class="receipt-dash"></div>
        <div class="checkout-bill receipt-totals-list">
          <div><span>Taxable Value</span><span>${money(taxableVal)}</span></div>
          <div><span>CGST (9% incl.)</span><span>${money(cgst)}</span></div>
          <div><span>SGST (9% incl.)</span><span>${money(sgst)}</span></div>
          <div class="bill-total"><strong>TOTAL PAID / DUE</strong><strong>${money(totalVal)}</strong></div>
        </div>
        <div class="receipt-dash"></div>
        <div class="receipt-stamp-row">
          <div class="receipt-pay-meta">
            <div><strong>Status:</strong> ${escapeHtml(receipt.status || "—")}</div>
            <div><strong>Pay:</strong> ${escapeHtml(receipt.paymentStatus || "—")} (${escapeHtml(receipt.paymentMethod || "at_salon")})</div>
            ${receipt.paymentRef ? `<div><strong>Ref:</strong> ${escapeHtml(receipt.paymentRef)}</div>` : ""}
          </div>
          ${upiQrSvg(`FM-INV:${receipt.invoiceNumber}:${totalVal}`, 54)}
        </div>
        <div class="modal-note receipt-foot-note">${escapeHtml(receipt.note || "Thank you for visiting!")}</div>
        <div class="modal-actions">
          <button class="button-secondary" id="print-receipt-btn" type="button">Print Receipt</button>
          <button class="button-primary" data-close-secondary type="button">Close</button>
        </div>
      </div>`;
      secondaryModal.hidden = false;
    } catch (err) {
      showToast(err.message);
    }
  }

  function openShopQrPosterModal(shopId) {
    const shop = shopFor(shopId);
    const info = shopDeskCheckinInfo(shop.id);
    if (!info) {
      showToast("Shop arrival QR details unavailable.");
      return;
    }
    const arrivalUrl = `${window.location.origin}/?arrivalShop=${encodeURIComponent(shop.id)}&token=${encodeURIComponent(info.qrToken)}`;
    secondaryModal.innerHTML = `<div class="modal qr-poster-sheet">
      <div class="modal-header">
        <div>
          <div class="eyebrow">Permanent Shop Wall Sticker · Print Once Forever</div>
          <h2>${escapeHtml(shop.name)}</h2>
          <p>${escapeHtml(shop.address || `${shop.area}, ${shop.city}`)}</p>
        </div>
        <button class="close-button" data-close-secondary type="button">×</button>
      </div>
      <div class="qr-poster-card">
        <div class="qr-poster-svg">${upiQrSvg(arrivalUrl, 192)}</div>
        <strong>Scan when you walk into ${escapeHtml(shop.name)}</strong>
        <p style="margin:0;color:var(--muted);font-size:12px">Laminate &amp; stick this permanent QR on your mirror or counter once. Customers scan to check in OR join the walk-in queue.</p>
      </div>
      <div class="modal-actions">
        <button class="button-secondary" data-copy-arrival-url="${escapeHtml(arrivalUrl)}" type="button">Copy QR Link</button>
        <button class="button-secondary" data-open-kiosk="${escapeHtml(shop.id)}" type="button">Counter Kiosk</button>
        <button class="button-secondary" id="print-receipt-btn" type="button">Print Permanent Poster</button>
        <button class="button-primary" data-close-secondary type="button">Done</button>
      </div>
    </div>`;
    secondaryModal.hidden = false;
  }

  function openCounterKioskModal(shopId) {
    const shop = shopFor(shopId);
    const info = shopDeskCheckinInfo(shop.id);
    if (!info) return;
    const arrivalUrl = `${window.location.origin}/?arrivalShop=${encodeURIComponent(shop.id)}&token=${encodeURIComponent(info.qrToken)}`;
    secondaryModal.innerHTML = `<div class="modal modal-wide qr-poster-sheet">
      <div class="modal-header">
        <div>
          <div class="eyebrow">Live Reception / Mirror Kiosk</div>
          <h2>${escapeHtml(shop.name)}</h2>
          <p>Keep this open on a counter phone or tablet — auto-refreshes every 8s.</p>
        </div>
        <button class="close-button" data-close-secondary type="button">×</button>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:14px;align-items:start">
        <div class="qr-poster-card">
          <div class="qr-poster-svg">${upiQrSvg(arrivalUrl, 176)}</div>
          <strong>Scan to Check In</strong>
          <div class="qr-poster-code"><span>BACKUP</span><strong id="kiosk-code-val">${escapeHtml(info.deskCode)}</strong></div>
        </div>
        <div class="panel" style="padding:12px">
          <strong style="display:block;margin-bottom:8px">Live Chair Queue</strong>
          <div id="kiosk-queue-list" style="display:grid;gap:8px;font-size:12px">Loading live queue...</div>
        </div>
      </div>
      <div class="modal-actions">
        <button class="button-primary" data-close-secondary type="button">Close Kiosk</button>
      </div>
    </div>`;
    secondaryModal.hidden = false;
    const refreshKiosk = async () => {
      try {
        const res = await apiRequest(`/api/kiosk?shopId=${encodeURIComponent(shop.id)}&token=${encodeURIComponent(info.qrToken)}`);
        const codeEl = document.getElementById("kiosk-code-val");
        const listEl = document.getElementById("kiosk-queue-list");
        if (codeEl) codeEl.textContent = res.deskCode || info.deskCode;
        if (listEl) {
          listEl.innerHTML = (res.queue || []).length
            ? res.queue
                .map(
                  (q) => `<div style="display:flex;justify-content:space-between;align-items:center;padding:6px 8px;border:1px solid var(--line);border-radius:8px"><span><strong>${escapeHtml(q.customerFirst)}</strong> · ${escapeHtml(q.barberName)} (${escapeHtml(q.time)})</span><span class="status status-${escapeHtml(q.status)}">${q.status === "in_progress" ? "In Chair" : q.arrived ? "In Shop ✓" : "Booked"}</span></div>`,
                )
                .join("")
            : `<span style="color:var(--muted)">No active queue — chairs ready!</span>`;
        }
      } catch {}
    };
    refreshKiosk();
    stopKioskPolling();
    kioskPollTimer = setInterval(refreshKiosk, 8000);
  }

  function openWalkinModal(shopId) {
    const shop = shopFor(shopId);
    const shopBarbers = barbersForShop(shop);
    const shopServices = servicesForShop(shop);
    secondaryModal.innerHTML = `<form class="modal" id="walkin-form" data-shop-id="${escapeHtml(shop.id)}">
      <div class="modal-header">
        <div>
          <div class="eyebrow">Walk-In Token Queue</div>
          <h2>Add Walk-In Customer</h2>
          <p>Places a walk-in straight into ${escapeHtml(shop.name)}'s live queue so booked ETAs stay accurate.</p>
        </div>
        <button class="close-button" data-close-secondary type="button">×</button>
      </div>
      <div class="form-grid">
        <div class="field"><label>Customer name</label><input name="guestName" required minlength="2" placeholder="e.g. Suresh Raina" /></div>
        <div class="field"><label>Phone (optional)</label><input name="guestPhone" type="tel" placeholder="9876543210" /></div>
        <div class="field"><label>Barber</label><select name="barberId">${shopBarbers.map((b) => `<option value="${escapeHtml(b.id)}">${escapeHtml(b.name)}</option>`).join("")}</select></div>
        <div class="field"><label>Service</label><select name="serviceId">${shopServices.map((s) => `<option value="${escapeHtml(s.id)}">${escapeHtml(s.name)} · ${money(s.price)}</option>`).join("")}</select></div>
      </div>
      <div class="modal-actions">
        <button class="button-secondary" data-close-secondary type="button">Cancel</button>
        <button class="button-primary" type="submit">Add to Live Queue ✓</button>
      </div>
    </form>`;
    secondaryModal.hidden = false;
  }

  function openStyleNoteModal(appointmentId) {
    const appt = state.appointments.find((a) => a.id === appointmentId);
    if (!appt) return;
    secondaryModal.innerHTML = `<form class="modal" id="style-note-form" data-appointment-id="${escapeHtml(appointmentId)}">
      <div class="modal-header">
        <div>
          <div class="eyebrow">Customer Style Memory</div>
          <h2>Save Cut Note · ${escapeHtml(appt.customer)}</h2>
          <p>Remember guards, razor preferences &amp; products for their next booking.</p>
        </div>
        <button class="close-button" data-close-secondary type="button">×</button>
      </div>
      <div class="form-grid">
        <div class="field full">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px">
            <label style="margin:0">Cut / beard note</label>
            <button class="voice-mic-btn" type="button" id="voice-style-note-btn">🎤 Speak Note</button>
          </div>
          <textarea name="styleNote" maxlength="240" placeholder="e.g. #1.5 mid skin fade, scissor trim top, zero razor irritation">${escapeHtml(appt.styleNote || appt.lastStyleNote || "")}</textarea>
        </div>
      </div>
      <div class="modal-actions">
        <button class="button-secondary" data-close-secondary type="button">Cancel</button>
        <button class="button-primary" type="submit">Save Style Note ✓</button>
      </div>
    </form>`;
    secondaryModal.hidden = false;
  }

  function openPortfolioUploadModal(appointmentId = "", existingPost = null, ownerShopId = "") {
    const appt = appointmentId ? state.appointments.find((a) => a.id === appointmentId) : null;
    const isEdit = Boolean(existingPost?.id);
    const activeShopId = ownerShopId || existingPost?.shopId || currentOwnerShopId || "";
    const shopObj = activeShopId ? shopFor(activeShopId) : null;
    const shopServices = shopObj ? servicesForShop(shopObj) : services;
    const preAfter = safeImageUrl(existingPost?.afterPhoto || "") || "";
    const preBefore = safeImageUrl(existingPost?.beforePhoto || "") || "";
    const preServiceId = existingPost?.serviceId || appt?.serviceId || shopServices[0]?.id || "haircut";
    const shopBarbers = activeShopId ? shopBarberIds(shopObj).map(barberFor) : [];
    const barberPickerHtml =
      !isEdit && isOwner() && shopBarbers.length
        ? `<div class="field full"><label>Credit Barber</label><select name="barberId">${shopBarbers.map((b) => `<option value="${escapeHtml(b.id)}">${escapeHtml(b.name)}</option>`).join("")}</select></div>`
        : "";

    secondaryModal.innerHTML = `<form class="modal" id="portfolio-upload-form" data-appointment-id="${escapeHtml(appointmentId)}" data-edit-portfolio-id="${escapeHtml(existingPost?.id || "")}" data-owner-shop-id="${escapeHtml(ownerShopId || "")}">
      <div class="modal-header">
        <div>
          <div class="eyebrow">Before &amp; After Portfolio</div>
          <h2>${isEdit ? "Edit Cut Transformation" : "Post Cut Transformation"}</h2>
          <p>${isEdit ? "Update your Before/After photos, service tag, caption, or privacy setting." : "Showcase real work on your salon profile so new customers can tap “Book This Exact Look”."}</p>
        </div>
        <button class="close-button" data-close-secondary type="button">×</button>
      </div>
      <div class="form-grid">
        ${barberPickerHtml}
        <div class="field full">
          <label>After Photo (required)</label>
          <div class="upload-row">
            <label class="upload-btn">📷 Upload After Photo<input type="file" accept="image/png,image/jpeg,image/webp" data-upload-target="afterPhoto" hidden /></label>
            <img class="ref-look-thumb" data-upload-preview="afterPhoto" alt="After photo preview" ${preAfter ? `src="${escapeHtml(preAfter)}"` : "hidden"} />
            <input name="afterPhoto" required value="${escapeHtml(existingPost?.afterPhoto || "")}" placeholder="Uploaded photo path or https://..." />
          </div>
        </div>
        <div class="field full">
          <label>Before Photo (optional)</label>
          <div class="upload-row">
            <label class="upload-btn">📷 Upload Before Photo<input type="file" accept="image/png,image/jpeg,image/webp" data-upload-target="beforePhoto" hidden /></label>
            <img class="ref-look-thumb" data-upload-preview="beforePhoto" alt="Before photo preview" ${preBefore ? `src="${escapeHtml(preBefore)}"` : "hidden"} />
            <input name="beforePhoto" value="${escapeHtml(existingPost?.beforePhoto || "")}" placeholder="Uploaded photo path or https://... (optional)" />
            <button class="button-quiet" type="button" data-clear-before-photo style="min-height:34px;padding:0 10px">Clear</button>
          </div>
        </div>
        <div class="field full"><label>Cut Caption / Guard Breakdown</label><input name="caption" required maxlength="120" value="${escapeHtml(existingPost?.caption || appt?.styleNote || "")}" placeholder="e.g. Mid skin fade (#1.5 -> 0) + scissor textured crop" /></div>
        <div class="field"><label>Service Tag</label><select name="serviceId">${shopServices.map((s) => `<option value="${escapeHtml(s.id)}" ${preServiceId === s.id ? "selected" : ""}>${escapeHtml(s.name)}</option>`).join("")}</select></div>
        <div class="field" style="display:flex;align-items:flex-end"><label class="checkbox-inline"><input type="checkbox" name="hideFace" value="1" ${existingPost?.hideFace ? "checked" : ""} /><span>Protect customer privacy (soft face blur)</span></label></div>
      </div>
      <div class="modal-actions">
        <button class="button-secondary" data-close-secondary type="button">Cancel</button>
        <button class="button-primary" type="submit">${isEdit ? "Save Changes ✓" : "Publish to Salon Lookbook ✓"}</button>
      </div>
    </form>`;
    secondaryModal.hidden = false;
  }

  function openDeleteShopModal(shop) {
    if (!shop) return;
    const reasons = [
      "Shop permanently closed",
      "Duplicate or test shop listing",
      "Rebranding or opening a new listing",
      "Pausing online bookings temporarily",
      "Switching to another tool",
    ];
    secondaryModal.innerHTML = `<form class="modal" id="delete-shop-form" data-delete-shop-id="${escapeHtml(shop.id)}">
      <div class="modal-header">
        <div>
          <div class="eyebrow" style="color:var(--coral)">Permanent Action</div>
          <h2>Delete ${escapeHtml(shop.name)}?</h2>
          <p>${escapeHtml([shop.area, shop.city, shop.region].filter(Boolean).join(" · "))}</p>
        </div>
        <button class="close-button" data-close-secondary type="button">×</button>
      </div>
      <div class="notice" style="margin-bottom:14px;border-color:rgba(220,38,38,0.4)">
        <strong>Please tell us why you are deleting this shop (required):</strong>
        <span style="display:block;margin-top:4px;font-size:12px;color:var(--muted)">Removing this shop deletes its listing, menu services, promos, and lookbook photos permanently.</span>
      </div>
      <div class="delete-reason-list">
        ${reasons
          .map(
            (r) => `<label class="delete-reason-item">
              <input type="checkbox" name="reasons" value="${escapeHtml(r)}" />
              <span>${escapeHtml(r)}</span>
            </label>`,
          )
          .join("")}
      </div>
      <div class="field full" style="margin-top:12px">
        <label for="delete-shop-details">Additional feedback <span style="font-weight:400">(optional)</span></label>
        <textarea id="delete-shop-details" name="details" maxlength="240" placeholder="Optional details about why you are closing this listing..."></textarea>
      </div>
      <div class="modal-actions" style="margin-top:16px">
        <button class="button-secondary" data-close-secondary type="button">Keep Shop</button>
        <button class="button-danger" type="submit">Confirm &amp; Delete Shop</button>
      </div>
    </form>`;
    secondaryModal.hidden = false;
  }

  function openCustomQuoteModal(appointmentId) {
    const appt = state.appointments.find((a) => a.id === appointmentId);
    if (!appt) return;
    const refUrl = safeImageUrl(appt.referencePhoto);
    secondaryModal.innerHTML = `<form class="modal" id="custom-quote-form" data-appointment-id="${escapeHtml(appointmentId)}">
      <div class="modal-header">
        <div>
          <div class="eyebrow">Custom Cut Quote</div>
          <h2>Set Custom Price · ${escapeHtml(appt.customer)}</h2>
          <p>Review the customer's look photo &amp; notes below. Your slot stays reserved while they accept or decline your price.</p>
        </div>
        <button class="close-button" data-close-secondary type="button">×</button>
      </div>
      ${
        refUrl
          ? `<div style="margin-bottom:14px;text-align:center">
               <a href="${escapeHtml(refUrl)}" target="_blank" rel="noopener noreferrer" title="Open full image">
                 <img src="${escapeHtml(refUrl)}" alt="Customer custom cut reference" style="max-height:220px;width:auto;max-width:100%;border-radius:12px;border:1px solid var(--line)" />
               </a>
             </div>`
          : ""
      }
      <div class="notice" style="margin-bottom:14px">
        <strong>Customer Look / Request:</strong> ${escapeHtml(appt.referenceLabel || "Photo reference")}${appt.note ? `<br><span>Note: ${escapeHtml(appt.note)}</span>` : ""}
      </div>
      <div class="form-grid">
        <div class="field"><label>Custom Cut Price (₹)</label><input name="customPrice" type="number" min="1" max="50000" step="1" required value="${Number(appt.price) > 0 ? Number(appt.price) : ""}" placeholder="e.g. 499" /></div>
        <div class="field"><label>Estimated Duration (min)</label><input name="durationMinutes" type="number" min="15" max="240" step="5" value="${Number(appt.durationMinutes || 45)}" required /></div>
        <div class="field full"><label>Quote Note to Customer <span style="font-weight:400">(optional)</span></label><textarea name="customQuoteNote" maxlength="240" placeholder="e.g. Includes scissor texturing, mid skin fade &amp; razor finish">${escapeHtml(appt.customQuoteNote || "")}</textarea></div>
      </div>
      <div class="modal-actions">
        <button class="button-secondary" data-close-secondary type="button">Cancel</button>
        <button class="button-primary" type="submit">Send Price Quote to Customer ✓</button>
      </div>
    </form>`;
    secondaryModal.hidden = false;
  }

  function openLateRecoveryModal(data) {
    secondaryModal.innerHTML = `<div class="modal">
      <div class="modal-header">
        <div>
          <div class="eyebrow">Late Arrival Recovery</div>
          <h2>Missed ${escapeHtml(data.originalTime || "")} Slot at ${escapeHtml(data.shopName || "Salon")}</h2>
          <p>${escapeHtml(data.error || "Request the next open chair right after the current customer!")}</p>
        </div>
        <button class="close-button" data-close-secondary type="button">×</button>
      </div>
      <div class="notice" style="margin-bottom:14px">Estimated priority chair opening: <strong>${escapeHtml(data.estimatedNextTime || "Next Chair")}</strong>. Your barber will be notified immediately.</div>
      <div class="modal-actions">
        <button class="button-secondary" data-close-secondary type="button">Close</button>
        <button class="button-primary" data-confirm-late-recover="${escapeHtml(data.appointmentId)}" data-recover-shop="${escapeHtml(data.shopId)}" type="button">Request Priority Next Chair ✓</button>
      </div>
    </div>`;
    secondaryModal.hidden = false;
  }

  async function openQrScannerModal(fallbackAppointmentId = "") {
    secondaryModal.innerHTML = `<div class="modal">
      <div class="modal-header">
        <div>
          <div class="eyebrow">In-App Shop Check-in</div>
          <h2>Scan Permanent Shop QR</h2>
          <p>Point your rear camera at the reception desk or mirror QR sticker.</p>
        </div>
        <button class="close-button" data-close-secondary type="button">×</button>
      </div>
      <div class="qr-poster-card">
        <video id="qr-scanner-video" autoplay playsinline muted style="width:100%;max-height:240px;border-radius:12px;background:#0b0d11;object-fit:cover"></video>
        <div id="qr-scanner-status" style="font-size:12px;color:var(--muted)">Starting camera...</div>
      </div>
      <div class="modal-actions">
        ${fallbackAppointmentId ? `<button class="button-secondary" data-arrive-id="${escapeHtml(fallbackAppointmentId)}" type="button">Enter 4-Digit Backup Code</button>` : ""}
        <button class="button-primary" data-close-secondary type="button">Close</button>
      </div>
    </div>`;
    secondaryModal.hidden = false;
    const statusEl = document.getElementById("qr-scanner-status");
    const videoEl = document.getElementById("qr-scanner-video");
    if (!navigator.mediaDevices?.getUserMedia) {
      if (statusEl) statusEl.textContent = "Camera preview unsupported in this browser — use your phone's Camera app or enter the 4-digit backup code.";
      return;
    }
    try {
      activeQrStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      if (!videoEl || secondaryModal.hidden) {
        stopQrScanner();
        return;
      }
      videoEl.srcObject = activeQrStream;
      await videoEl.play().catch(() => {});
      if (typeof window.BarcodeDetector === "undefined") {
        if (statusEl) statusEl.textContent = "Point your phone's default Camera app at the sticker OR use the 4-digit backup code shown by your barber.";
        return;
      }
      if (statusEl) statusEl.textContent = "Scanning for Fade Masters shop QR...";
      const detector = new window.BarcodeDetector({ formats: ["qr_code"] });
      const scanTick = async () => {
        if (secondaryModal.hidden || !activeQrStream) return;
        try {
          if (videoEl.readyState >= 2) {
            const codes = await detector.detect(videoEl);
            for (const c of codes) {
              try {
                const parsed = new URL(c.rawValue);
                const shopId = parsed.searchParams.get("arrivalShop");
                const token = parsed.searchParams.get("token");
                if (shopId && token) {
                  stopQrScanner();
                  closeSecondaryModal();
                  pendingArrivalScan = { shopId, token };
                  await processPendingArrivalScan();
                  return;
                }
              } catch {}
            }
          }
        } catch {}
        activeQrTimer = setTimeout(scanTick, 260);
      };
      activeQrTimer = setTimeout(scanTick, 350);
    } catch {
      if (statusEl) statusEl.textContent = "Camera permission blocked or no camera detected — ask your barber for the 4-digit backup code.";
    }
  }

  function openArriveCodeModal(appointmentId) {
    const appt = state.appointments.find((a) => a.id === appointmentId);
    if (!appt) return;
    const shop = shopForAppointment(appt);
    secondaryModal.innerHTML = `<form class="modal" id="arrive-code-form" data-appointment-id="${escapeHtml(appointmentId)}">
      <div class="modal-header">
        <div>
          <div class="eyebrow">Arrival Verification</div>
          <h2>I'm at ${escapeHtml(shop.name)}</h2>
          <p>Scan the permanent Shop QR sticker with your camera OR type today's digital 4-digit backup code.</p>
        </div>
        <button class="close-button" data-close-secondary type="button">×</button>
      </div>
      <div class="form-grid">
        <div class="field full">
          <label for="arrive-desk-code">Today's 4-digit Backup Code</label>
          <input id="arrive-desk-code" name="deskCode" type="text" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" placeholder="e.g. 4821" required />
        </div>
      </div>
      <div class="modal-actions">
        <button class="button-secondary" data-open-qr-scanner="${escapeHtml(appointmentId)}" type="button">📷 Scan QR Instead</button>
        <button class="button-secondary" data-close-secondary type="button">Cancel</button>
        <button class="button-primary" type="submit">Confirm I'm at Shop ✓</button>
      </div>
    </form>`;
    secondaryModal.hidden = false;
    document.getElementById("arrive-desk-code")?.focus();
  }

  let lastScannedTokenInfo = null;
  async function processPendingArrivalScan() {
    if (!pendingArrivalScan || currentUser !== "customer") return;
    const scan = pendingArrivalScan;
    pendingArrivalScan = null;
    lastScannedTokenInfo = scan;
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete("arrivalShop");
      url.searchParams.delete("token");
      window.history.replaceState({}, "", url.pathname + url.search);
    } catch {}
    try {
      const result = await apiRequest("/api/bookings/arrive-by-shop", {
        method: "POST",
        body: { shopId: scan.shopId, token: scan.token },
      });
      applyBootstrap(result);
      currentView = "bookings";
      render();
      showToast(`Checked in at ${result.shopName || "the shop"}! Your barber knows you're waiting.`);
    } catch (err) {
      if (err.data?.recoveryEligible) {
        openLateRecoveryModal(err.data);
      } else {
        showToast(err.message);
      }
    }
  }

  function syncAuthCopyForRole(role = loginRole) {
    const roleCopy = {
      customer: ["Find your next great salon.", "Book nearby salons, share custom cut looks & track live chairs."],
      barber: ["Welcome back to the chair.", "Sign in with the employee ID or email assigned by your shop owner."],
      owner: ["Bring your shop to Fade Masters.", "Create an owner account or sign in to manage shops, orders & staff."],
    }[role] || ["Find your next great salon.", "Book nearby salons, share custom cut looks & track live chairs."];
    const ownerCreating = authMode === "owner-signup" && role === "owner";
    const creating = authMode === "signup" || ownerCreating;
    if (role !== "customer") {
      document.getElementById("login-title").textContent = roleCopy[0];
      document.getElementById("login-intro").textContent = roleCopy[1];
    }
    const authHint = document.getElementById("customer-auth-hint");
    if (authHint) {
      authHint.textContent =
        role === "customer"
          ? "Customer accounts only"
          : role === "barber"
            ? "Barber team sign in"
            : "Shop owner sign in";
    }
    const submitBtn = document.querySelector("#login-form button[type=submit]");
    if (submitBtn) {
      submitBtn.textContent = ownerCreating
        ? "Create owner account"
        : creating
          ? "Create customer account"
          : role === "customer"
            ? tr("auth.continueCustomer", "Continue as customer")
            : `Sign in as ${role === "owner" ? "shop owner" : role}`;
    }
  }

  function selectLoginRole(role) {
    loginRole = role;
    const customer = role === "customer";
    const loginLocAction = document.getElementById("login-location-action");
    if (loginLocAction) loginLocAction.hidden = !customer;
    if (!customer) {
      locationCoordinates = null;
      nearbyShopIds = null;
      placesResults = [];
      resetLoginLocationStatus();
    }
    document.querySelectorAll("[data-login-role]").forEach((btn) =>
      btn.classList.toggle("active", btn.dataset.loginRole === role),
    );
    document.getElementById("auth-mode-switch").hidden = !customer;
    document.getElementById("login-owner-switch").classList.toggle("visible", role === "owner");
    document.getElementById("owner-name-field").hidden = true;
    setAuthMode("signin");
    syncAuthCopyForRole(role);
    document.getElementById("login-identity-label").textContent =
      role === "barber" ? "Employee ID or personal email" : tr("auth.email", "Email");
    document.getElementById("login-email").placeholder =
      role === "barber" ? "FM-AB12-3456 or barber@example.in" : "you@example.in";
  }

  function setAuthMode(mode) {
    authMode = mode;
    const creating = mode === "signup" || mode === "owner-signup";
    const ownerCreating = mode === "owner-signup" && loginRole === "owner";
    document.getElementById("signup-mode").classList.toggle("active", creating);
    document.getElementById("signin-mode").classList.toggle("active", !creating);
    document.getElementById("owner-signin-mode").classList.toggle("active", !ownerCreating);
    document.getElementById("owner-signup-mode").classList.toggle("active", ownerCreating);
    document.getElementById("signup-fields").hidden = !creating || ownerCreating;
    document.getElementById("signup-welcome").hidden = !creating;
    document.getElementById("signup-welcome").textContent = ownerCreating
      ? "Create your owner login first, then register your salons."
      : "Create your customer account to book services and save favorites.";
    document.getElementById("owner-name-field").hidden = !ownerCreating;
    document.getElementById("owner-name").required = ownerCreating;
    document.getElementById("customer-login-help").hidden = creating;
    const authHint = document.getElementById("customer-auth-hint");
    if (authHint)
      authHint.textContent =
        loginRole === "customer"
          ? "Customer accounts only"
          : loginRole === "barber"
            ? "Barber team sign in"
            : "Shop owner sign in";
    document.getElementById("login-name").required = creating && !ownerCreating;
    document.getElementById("signup-gender").required = creating && !ownerCreating;
    document.getElementById("login-email").value = "";
    document.getElementById("login-password").value = "";
    document.getElementById("login-password").placeholder = creating
      ? "Choose a password (10+ characters)"
      : "Enter your password";
    document.querySelector("#login-form button[type=submit]").textContent = ownerCreating
      ? "Create owner account"
      : creating
        ? "Create customer account"
        : loginRole === "customer"
          ? "Continue as customer"
          : `Sign in as ${loginRole === "owner" ? "shop owner" : loginRole}`;
    const error = document.getElementById("login-error");
    error.classList.remove("show");
    error.textContent = "";
  }

  function updateLoginLocationStatus(message, st) {
    const status = document.getElementById("login-location-status");
    const button = document.querySelector("[data-login-locate]");
    if (status) {
      status.textContent = message;
      status.dataset.state = st;
    }
    if (button) {
      button.disabled = st === "loading";
      button.textContent = st === "loading" ? "Finding your location…" : "Find my location";
    }
  }

  function resetLoginLocationStatus() {
    const status = document.getElementById("login-location-status");
    const button = document.querySelector("[data-login-locate]");
    if (status) {
      status.textContent =
        "Share your location to find nearby registered shops. Location is used for this search only.";
      status.removeAttribute("data-state");
    }
    if (button) {
      button.disabled = false;
      button.textContent = "Find my location";
    }
  }

  async function loadNearbyShops() {
    if (!locationCoordinates) return { shops: [], radiusKm: 40 };
    const query = new URLSearchParams({
      lat: String(locationCoordinates.latitude),
      lng: String(locationCoordinates.longitude),
      radiusKm: "40",
    });
    const nearby = await apiRequest(`/api/shops/nearby?${query}`);
    nearbyShopIds = new Set(nearby.shops.map((s) => s.id));
    const distances = new Map(nearby.shops.map((s) => [s.id, s.distanceKm]));
    shops.forEach((s) => {
      s.distanceKm = distances.get(s.id);
    });
    return nearby;
  }

  function refreshDirectoryDom() {
    const registeredResults = visibleShops();
    const wrap = document.getElementById("directory-grid-wrap");
    const countPill = document.getElementById("directory-count-pill");
    const sourceEl = document.getElementById("directory-source-copy");
    if (wrap) wrap.innerHTML = renderDirectoryCardsMarkup(registeredResults);
    const unified = unifiedNearbyItems(registeredResults);
    const regCount = unified.length;
    const areaLabel = currentLocalAreaLabel();
    if (countPill) {
      countPill.textContent = `${regCount} ${regCount === 1 ? "studio" : "studios"}`;
    }
    if (sourceEl) {
      sourceEl.textContent = capturedLocation || locationCoordinates
        ? `Sorted nearest-first within ${discoveryFilters.maxDistanceKm || 40} km (${regCount} registered ${regCount === 1 ? "studio" : "studios"} · instant online booking).`
        : areaLabel === "All India"
          ? `Showing ${regCount} registered ${regCount === 1 ? "studio" : "studios"} across India · share GPS or pick State & District.`
          : `Showing ${regCount} registered ${regCount === 1 ? "studio" : "studios"} in ${areaLabel} · instant online booking.`;
    }
  }

  async function loadDirectoryListings(updateDomOnly = false) {
    directoryMeta = { ...directoryMeta, loading: true };
    if (updateDomOnly) refreshDirectoryDom();
    try {
      const params = new URLSearchParams();
      params.set("radiusKm", "25");
      if (locationCoordinates) {
        params.set("lat", String(locationCoordinates.latitude));
        params.set("lng", String(locationCoordinates.longitude));
      } else if (capturedLocation && Number.isFinite(Number(capturedLocation.lat)) && Number.isFinite(Number(capturedLocation.lng))) {
        params.set("lat", String(capturedLocation.lat));
        params.set("lng", String(capturedLocation.lng));
      }
      const pinVal = (capturedLocation?.pincode || (/^\d{6}$/.test(pincodeQuery.trim()) ? pincodeQuery.trim() : ""));
      if (pinVal) params.set("pincode", pinVal);
      if (!locationCoordinates && stateFilter && stateFilter !== "All India") params.set("state", stateFilter);
      const qTrim = shopSearch.trim();
      if (qTrim) params.set("q", qTrim);
      lastDirectorySearchQuery = qTrim;
      if (directorySegment && ["male", "female"].includes(directorySegment)) {
        params.set("segment", directorySegment);
      }
      const data = await apiRequest(`/api/directory/nearby?${params}`);
      directoryListings = Array.isArray(data.listings) ? data.listings : [];
      for (const item of directoryListings) {
        if (Number(item.ratingCount) > 0 && Number.isFinite(Number(item.rating))) {
          dirRatings[item.id] = { avg: Number(item.rating), count: Number(item.ratingCount) };
        }
      }
      directoryMeta = {
        liveSource: data.liveSource || "curated_fallback",
        count: Number(data.count || directoryListings.length),
        loading: false,
      };
      if (data.location && (!capturedLocation || (!capturedLocation.fullAddress && data.location.fullAddress))) {
        capturedLocation = { ...(capturedLocation || {}), ...data.location };
      }
    } catch {
      directoryMeta = { ...directoryMeta, loading: false };
    }
    if (updateDomOnly) refreshDirectoryDom();
    return directoryListings;
  }

  async function lookupIndiaLocationQuery(rawQuery) {
    const clean = String(rawQuery || "").trim();
    if (!clean) {
      capturedLocation = null;
      locationCoordinates = null;
      nearbyShopIds = null;
      pincodeQuery = "";
      districtFilter = "";
      manualAllIndiaSelected = stateFilter === "All India";
      discoveryFilters.maxDistanceKm = 0;
      clearSavedLocationPrefs();
      refreshLocationViews();
      return;
    }
    pincodeQuery = clean;
    try {
      const res = await apiRequest(`/api/location/lookup?q=${encodeURIComponent(clean)}`);
      if (!res.found) {
        showToast(res.error || "Location or 6-digit Indian pincode not found.");
        return;
      }
      capturedLocation = {
        ...res,
        lat: hasFiniteCoord(res.lat) ? Number(res.lat) : null,
        lng: hasFiniteCoord(res.lng) ? Number(res.lng) : null,
      };
      districtFilter = "";
      manualAllIndiaSelected = false;
      if (capturedLocation.state && indiaRegions.includes(capturedLocation.state)) {
        stateFilter = capturedLocation.state;
      }
      if (hasFiniteCoord(capturedLocation.lat) && hasFiniteCoord(capturedLocation.lng)) {
        locationCoordinates = {
          latitude: capturedLocation.lat,
          longitude: capturedLocation.lng,
          accuracyMeters: null,
        };
        await loadNearbyShops().catch(() => {});
        discoveryFilters.sort = "distance";
      } else {
        locationCoordinates = null;
        nearbyShopIds = null;
      }
      if (res.pincode) pincodeQuery = res.pincode;
      saveLocationPrefs();
      refreshLocationViews();
      showToast(`Location found: ${capturedLocation.fullAddress}`);
    } catch (err) {
      showToast(err.message);
    }
  }

  function requestCurrentLocation(fromLogin = false) {
    if (fromLogin && (loginRole !== "customer" || currentUser)) return;
    if (!window.isSecureContext || !navigator.geolocation) {
      const msg = "Location unavailable here. Choose a state or enter any 6-digit Indian pincode.";
      if (fromLogin) updateLoginLocationStatus(msg, "error");
      else showToast(msg);
      return;
    }
    if (fromLogin) updateLoginLocationStatus("Capturing GPS location & address…", "loading");
    else showToast("Capturing GPS location & full address…");

    const onSuccess = async (position) => {
      const lat = position.coords.latitude;
      const lng = position.coords.longitude;
      const accuracyMeters = Number.isFinite(position.coords.accuracy)
        ? Math.round(position.coords.accuracy)
        : null;
      locationCoordinates = { latitude: lat, longitude: lng, accuracyMeters };
      nearbyShopIds = null;
      placesResults = [];
      capturedLocation = {
        fullAddress: `GPS coordinates (${lat.toFixed(5)}, ${lng.toFixed(5)}) — resolving address…`,
        lat,
        lng,
        accuracyMeters,
        source: "browser-gps",
      };
      updateTopbarLocationPill();
      const helperEl = document.getElementById("location-helper");
      if (helperEl) helperEl.textContent = `📍 GPS (${lat.toFixed(4)}, ${lng.toFixed(4)}) — fetching full address…`;

      try {
        const rev = await apiRequest(`/api/location/reverse?lat=${encodeURIComponent(lat)}&lng=${encodeURIComponent(lng)}`);
        capturedLocation = {
          ...(rev.location || {}),
          lat,
          lng,
          accuracyMeters,
        };
        if (capturedLocation.pincode) pincodeQuery = capturedLocation.pincode;
        if (capturedLocation.state && indiaRegions.includes(capturedLocation.state)) {
          stateFilter = capturedLocation.state;
        }
        districtFilter = "";
        manualAllIndiaSelected = false;
      } catch {
        capturedLocation = {
          fullAddress: `GPS coordinates (${lat.toFixed(5)}, ${lng.toFixed(5)})`,
          lat,
          lng,
          accuracyMeters,
          source: "browser-gps",
        };
        manualAllIndiaSelected = false;
      }
      saveLocationPrefs();
      updateTopbarLocationPill();
      if (fromLogin && authScreenOpen && !currentUser) {
        const acc = accuracyMeters ? ` ±${accuracyMeters}m` : "";
        updateLoginLocationStatus(
          `Captured location: ${capturedLocation.fullAddress} (${lat.toFixed(5)}, ${lng.toFixed(5)}${acc}).`,
          "success",
        );
        return;
      }
      if (!currentUser || currentUser === "customer") {
        try {
          const nearby = await loadNearbyShops();
          discoveryFilters.sort = "distance";
          refreshLocationViews();
          const placeLabel =
            capturedLocation.city ||
            capturedLocation.area ||
            capturedLocation.district ||
            `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
          showToast(
            `GPS Captured: ${placeLabel}${capturedLocation.pincode ? ` · PIN ${capturedLocation.pincode}` : ""} · ${nearby.shops.length} registered ${nearby.shops.length === 1 ? "salon" : "salons"} nearby`,
          );
        } catch (err) {
          refreshLocationViews();
          showToast(err.message);
        }
      }
    };

    const showGeoError = (err) => {
      const msg =
        err?.code === 1
          ? "Location permission denied. Allow location in browser settings or enter any 6-digit Indian pincode."
          : err?.code === 3
            ? "GPS signal timed out. Try again or enter your 6-digit Indian pincode."
            : "Device location unavailable. Enable GPS/Location or enter any 6-digit Indian pincode.";
      if (fromLogin) updateLoginLocationStatus(msg, "error");
      else showToast(msg);
    };

    navigator.geolocation.getCurrentPosition(
      onSuccess,
      (err) => {
        if (err && (err.code === 2 || err.code === 3)) {
          navigator.geolocation.getCurrentPosition(onSuccess, showGeoError, {
            enableHighAccuracy: false,
            timeout: 12000,
            maximumAge: 300000,
          });
          return;
        }
        showGeoError(err);
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 },
    );
  }

  document.querySelectorAll("[data-login-role]").forEach((btn) =>
    btn.addEventListener("click", () => {
      selectLoginRole(btn.dataset.loginRole);
      document.getElementById("role-menu").open = false;
    }),
  );
  function openForgotPasswordModal(prefillOverride = "") {
    const safeOverride = typeof prefillOverride === "string" ? prefillOverride : "";
    const prefill = String(safeOverride || document.getElementById("login-email")?.value || "").trim();
    secondaryModal.innerHTML = `<form class="modal" id="forgot-reset-form">
      <div class="modal-header"><div><h2>Reset your password</h2><p>Get a 6-digit verification code on your registered Gmail address.</p></div><button class="close-button" data-close-secondary type="button" aria-label="Close">×</button></div>
      <div class="form-grid">
        <div class="field full"><label for="reset-role">Account type</label><select id="reset-role" name="role"><option value="customer" ${(currentUser || loginRole) === "customer" ? "selected" : ""}>Customer</option><option value="barber" ${(currentUser || loginRole) === "barber" ? "selected" : ""}>Barber team</option><option value="owner" ${(currentUser || loginRole) === "owner" ? "selected" : ""}>Shop owner</option></select></div>
        <div class="field full"><label for="reset-identifier">Email or Employee ID</label><div class="password-control"><input id="reset-identifier" name="identifier" required value="${escapeHtml(prefill)}" placeholder="you@gmail.com or FM-XXXX-1234" /><button class="password-toggle" type="button" id="send-reset-otp-btn">Send code</button></div><small class="promo-feedback" id="reset-otp-status"></small></div>
        <div class="field"><label for="reset-code">6-digit code from Gmail</label><input id="reset-code" name="code" inputmode="numeric" maxlength="6" pattern="\\d{6}" required placeholder="123456" /></div>
        <div class="field"><label for="reset-new-password">New password (10+ chars)</label><div class="password-control"><input id="reset-new-password" name="newPassword" type="password" required minlength="10" placeholder="New password" /><button class="password-toggle" type="button" data-password-toggle="reset-new-password" aria-pressed="false">Show</button></div></div>
      </div>
      <div class="modal-actions"><button class="button-secondary" data-close-secondary type="button">Cancel</button><button class="button-primary" type="submit">Reset password</button></div>
    </form>`;
    secondaryModal.hidden = false;
  }

  function openChangePasswordModal() {
    secondaryModal.innerHTML = `<form class="modal" id="change-password-form">
      <div class="modal-header"><div><h2>Change or reset password</h2><p>Update your account password securely, or reset via email OTP.</p></div><button class="close-button" data-close-secondary type="button" aria-label="Close">×</button></div>
      <div class="form-grid">
        <div class="field full"><label for="current-pwd-input">Current password</label><div class="password-control"><input id="current-pwd-input" name="currentPassword" type="password" required /><button class="password-toggle" type="button" data-password-toggle="current-pwd-input" aria-pressed="false">Show</button></div></div>
        <div class="field full"><label for="new-pwd-input">New password (10+ characters)</label><div class="password-control"><input id="new-pwd-input" name="newPassword" type="password" required minlength="10" /><button class="password-toggle" type="button" data-password-toggle="new-pwd-input" aria-pressed="false">Show</button></div></div>
        <div class="field full"><button class="section-link" type="button" id="switch-to-forgot-pwd">Forgot current password? Reset with Gmail OTP →</button></div>
      </div>
      <div class="modal-actions"><button class="button-secondary" data-close-secondary type="button">Cancel</button><button class="button-primary" type="submit">Update password</button></div>
    </form>`;
    secondaryModal.hidden = false;
  }
  const openChangePassword = openChangePasswordModal;

  document.getElementById("forgot-password").addEventListener("click", () => {
    openForgotPasswordModal("");
  });
  document.getElementById("theme-toggle").addEventListener("click", () => {
    applyTheme(themeMode === "dark" ? "light" : "dark");
  });
  document.getElementById("back-to-browse-btn").addEventListener("click", closeAuthScreen);
  document.getElementById("signin-cta-button")?.addEventListener("click", () => {
    openAuthScreen("customer", "signin");
  });
  document.getElementById("partner-login-button")?.addEventListener("click", () => {
    openAuthScreen("owner", "signin");
  });
  document.getElementById("mobile-account-btn").addEventListener("click", () => {
    if (!currentUser) openAuthScreen("customer", "signin");
    else if (currentUser === "customer") openProfile();
    else setView("barber");
  });
  document.getElementById("signin-mode").addEventListener("click", () => setAuthMode("signin"));
  document.getElementById("signup-mode").addEventListener("click", () => setAuthMode("signup"));
  document.getElementById("owner-signin-mode").addEventListener("click", () => setAuthMode("signin"));
  document.getElementById("owner-signup-mode").addEventListener("click", () => setAuthMode("owner-signup"));

  document.getElementById("login-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const identifier = document.getElementById("login-email").value.trim();
    const password = document.getElementById("login-password").value;
    const error = document.getElementById("login-error");
    error.classList.remove("show");
    if (!backendReady) {
      error.textContent = backendError || "Server unavailable.";
      error.classList.add("show");
      return;
    }
    const isOwnerSignup = loginRole === "owner" && authMode === "owner-signup";
    const isCustomerSignup = loginRole === "customer" && authMode === "signup";
    const looksLikeBarberId = !isOwnerSignup && !isCustomerSignup && /^FM-[A-Z0-9-]+$/i.test(identifier);
    const effectiveLoginRole = looksLikeBarberId ? "barber" : loginRole;
    if (effectiveLoginRole !== "barber" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier)) {
      error.textContent = "Enter a valid email address (or select Barber team login in ⋯ for Employee ID).";
      error.classList.add("show");
      return;
    }
    const body = isOwnerSignup
      ? {
          role: "owner",
          name: document.getElementById("owner-name").value.trim(),
          email: identifier,
          password,
        }
      : isCustomerSignup
        ? {
            role: "customer",
            name: document.getElementById("login-name").value.trim(),
            email: identifier,
            phone: document.getElementById("login-phone").value.trim(),
            password,
            gender: document.getElementById("signup-gender").value,
            preferredBarberGender: document.getElementById("signup-barber-gender").value || "any",
            location: document.getElementById("signup-location").value,
            state: document.getElementById("signup-state").value,
            referralCode: document.getElementById("signup-referral")?.value.trim() || "",
          }
        : { role: effectiveLoginRole, identifier, password };
    try {
      const result = await apiRequest(
        isOwnerSignup || isCustomerSignup ? "/api/auth/signup" : "/api/auth/login",
        { method: "POST", body },
      );
      manualAllIndiaSelected = false;
      hadSavedLoc = false;
      applyBootstrap(result);
      currentView = currentUser === "customer" ? "shops" : "barber";
      if (currentUser === "owner" && pendingClaimDirectory) ownerTab = "shop";
      selectedShopDetailId = null;
      document.getElementById("login-password").value = "";
      if (isOwnerSignup || isCustomerSignup) {
        showToast(
          result.emailDelivery === "sent"
            ? "Account created & welcome email sent!"
            : "Account created! Welcome to Fade Masters.",
        );
      }
      if (currentUser === "customer") {
        if (!locationCoordinates && !capturedLocation && (!stateFilter || stateFilter === "All India") && state.customer.state) {
          stateFilter = state.customer.state;
        }
        if (!locationCoordinates && !capturedLocation && !districtFilter && state.customer.location && stateFilter === state.customer.state) {
          districtFilter = state.customer.location;
        }
        updateTopbarLocationPill();
        if (locationCoordinates) {
          try {
            await loadNearbyShops();
          } catch {}
        }
      }
      render();
      window.scrollTo({ top: 0, behavior: "auto" });
      if (currentUser === "customer") await processPendingArrivalScan();
    } catch (requestError) {
      error.textContent = requestError.message;
      error.classList.add("show");
    }
  });

  document.getElementById("logout-button").addEventListener("click", async () => {
    stopQrScanner();
    stopKioskPolling();
    disconnectEvents();
    try {
      await apiRequest("/api/auth/logout", { method: "POST", body: {} });
      applyBootstrap(await apiRequest("/api/bootstrap"));
    } catch (err) {
      showToast(err.message);
    }
    authScreenOpen = false;
    bookingCart = { shopId: "", serviceIds: [], promoCode: "" };
    selectedShopDetailId = null;
    currentView = "shops";
    locationCoordinates = null;
    capturedLocation = null;
    pincodeQuery = "";
    stateFilter = "All India";
    districtFilter = "";
    manualAllIndiaSelected = false;
    hadSavedLoc = false;
    pendingClaimDirectory = null;
    nearbyShopIds = null;
    placesResults = [];
    clearSavedLocationPrefs();
    updateTopbarLocationPill();
    selectLoginRole("customer");
    render();
  });

  document.getElementById("account-button").addEventListener("click", () => {
    if (currentUser === "customer") openProfile();
  });

  document.getElementById("notif-button").addEventListener("click", async (e) => {
    e.stopPropagation();
    const drawer = document.getElementById("notif-drawer");
    drawer.hidden = !drawer.hidden;
    if (!drawer.hidden && (state.notifications || []).some((n) => !n.read)) {
      try {
        applyBootstrap(await apiRequest("/api/notifications/read", { method: "POST", body: {} }));
        renderNotifications();
    updateTopbarLocationPill();
      } catch {}
    }
  });

  document.getElementById("cart-clear-btn").addEventListener("click", () => {
    bookingCart = { shopId: "", serviceIds: [], promoCode: "" };
    render();
  });
  document.getElementById("cart-checkout-btn").addEventListener("click", () => {
    if (!bookingCart.shopId) return;
    if (!currentUser) {
      openAuthScreen("customer", "signup", "Sign in or create a free customer account to complete booking.");
      return;
    }
    bookingForm.dataset.requestedShop = bookingCart.shopId;
    populateBooking(bookingCart.serviceIds[0] || "", "");
  });

  document.getElementById("add-to-cart-modal-btn").addEventListener("click", () => {
    const svcId = document.getElementById("booking-service").value;
    if (svcId && !bookingCart.serviceIds.includes(svcId)) {
      bookingCart.serviceIds.push(svcId);
      renderCheckoutCart();
      updateMembershipBenefit();
      refreshCheckoutSlots(document.getElementById("booking-time").value);
    }
  });

  document.getElementById("apply-promo-btn").addEventListener("click", () => {
    bookingCart.promoCode = document.getElementById("booking-promo").value.trim().toUpperCase();
    renderCheckoutCart();
  });

  document.addEventListener("input", (event) => {
    if (event.target.id === "pincode-input") {
      pincodeQuery = event.target.value;
    }
    if (event.target.id === "shop-search" && (!currentUser || currentUser === "customer")) {
      shopSearch = event.target.value;
      clearTimeout(searchTimer);
      refreshDirectoryDom(); // instant 0ms client-side filter without losing input focus
    }
  });

  document.addEventListener("change", async (event) => {
    const uploadInput = event.target.closest("input[data-upload-target]");
    if (uploadInput && uploadInput.files?.[0]) {
      const file = uploadInput.files[0];
      if (file.size > 2 * 1024 * 1024) {
        showToast("Choose an image smaller than 2 MB.");
        return;
      }
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const res = await apiRequest("/api/uploads", {
            method: "POST",
            body: { filename: file.name, dataUrl: reader.result },
          });
          const form = uploadInput.closest("form");
          const targetName = uploadInput.dataset.uploadTarget;
          const field = form?.elements[targetName];
          if (field) field.value = res.url;
          const formPreview = form?.querySelector(`img[data-upload-preview="${CSS.escape(targetName)}"]`);
          if (formPreview) {
            formPreview.src = res.url;
            formPreview.hidden = false;
          }
          if (form?.id === "profile-form" && targetName === "photo") {
            const initEl = document.getElementById("profile-photo-initials");
            const remBtn = document.getElementById("profile-remove-photo-btn");
            if (initEl) initEl.hidden = true;
            if (remBtn) remBtn.hidden = false;
          }
          if (field?.id === "booking-ref-photo") {
            const previewEl = document.getElementById("booking-ref-preview");
            if (previewEl) {
              previewEl.src = res.url;
              previewEl.hidden = false;
            }
          }
          showToast("Image uploaded.");
        } catch (err) {
          showToast(err.message);
        }
      };
      reader.readAsDataURL(file);
      return;
    }

    if (event.target.matches("[data-shop-audience-radio]") && isOwner()) {
      const form = event.target.closest("form");
      const aud = event.target.value || "unisex";
      form?.querySelectorAll(".audience-radio-pill").forEach((lbl) => {
        const inp = lbl.querySelector("input[type='radio']");
        lbl.classList.toggle("is-checked", Boolean(inp?.checked));
      });
      const container = form?.querySelector("[data-service-split-container]");
      if (container && form?.id === "shop-form") {
        container.innerHTML = renderGenderSplitServicePicker(
          defaultServiceIdsForAudience(aud),
          [],
          "",
          aud,
        );
      } else if (container && form?.id === "shop-settings-form") {
        const shopId = String(form.elements.shop?.value || "");
        const shop = ownerShops().find((s) => s.id === shopId);
        const currentChecked = Array.from(form.querySelectorAll('input[name="services"]:checked')).map((i) => i.value);
        const customForShop = (state.customServices || []).filter((s) => s.shopId === shopId);
        container.innerHTML = renderGenderSplitServicePicker(
          currentChecked.length ? currentChecked : shop?.services || defaultServiceIdsForAudience(aud),
          customForShop,
          shopId,
          aud,
        );
      }
      return;
    }

    if (event.target.id === "owner-shop-select" && isOwner()) {
      currentOwnerShopId = event.target.value;
      selectedShopId = currentOwnerShopId || selectedShopId;
      render();
    } else if (event.target.id === "owner-mobile-nav-select" && isOwner()) {
      const [gId, sId] = String(event.target.value || "overview:overview-desk").split(":");
      if (gId && sId) {
        ownerTab = gId;
        ownerSubTab = sId;
        ownerOpenGroup = gId;
        render();
      }
    } else if (event.target.id === "barber-gender-filter" && (!currentUser || currentUser === "customer")) {
      const genderVal = event.target.value;
      if (!currentUser) {
        state.customer.preferredBarberGender = genderVal;
        renderShopDetail(shopFor(selectedShopDetailId));
        return;
      }
      try {
        applyBootstrap(
          await apiRequest("/api/customer/profile", {
            method: "PATCH",
            body: { preferredBarberGender: genderVal },
          }),
        );
        renderShopDetail(shopFor(selectedShopDetailId));
      } catch (err) {
        showToast(err.message);
      }
    } else if (event.target.id === "state-filter" && (!currentUser || currentUser === "customer")) {
      stateFilter = event.target.value;
      districtFilter = "";
      manualAllIndiaSelected = stateFilter === "All India";
      locationCoordinates = null;
      capturedLocation = null;
      nearbyShopIds = null;
      pincodeQuery = "";
      discoveryFilters.maxDistanceKm = 0;
      saveLocationPrefs();
      refreshLocationViews();
    } else if (event.target.id === "district-filter" && (!currentUser || currentUser === "customer")) {
      districtFilter = event.target.value;
      manualAllIndiaSelected = false;
      locationCoordinates = null;
      capturedLocation = null;
      nearbyShopIds = null;
      pincodeQuery = "";
      discoveryFilters.maxDistanceKm = 0;
      saveLocationPrefs();
      refreshLocationViews();
    } else if (event.target.id === "discovery-sort" && (!currentUser || currentUser === "customer")) {
      discoveryFilters.sort = event.target.value;
      renderShops();
    } else if (event.target.id === "booking-shop") {
      bookingCart = { shopId: event.target.value, serviceIds: [], promoCode: "" };
      updateBookingOptions("", "");
    } else if (
      event.target.id === "booking-barber" ||
      event.target.id === "booking-date" ||
      event.target.id === "booking-guest-count"
    ) {
      const activeShop = shopFor(document.getElementById("booking-shop").value || selectedShopId);
      if (event.target.id === "booking-barber") {
        refreshBookingServiceLabels(activeShop, event.target.value);
      }
      if (event.target.id === "booking-barber" || event.target.id === "booking-guest-count") {
        syncCheckoutFeatureControls(activeShop, barbersForShop(activeShop), document.getElementById("booking-barber")?.value || "");
      }
      renderCheckoutCart();
      updateMembershipBenefit();
      refreshCheckoutSlots(document.getElementById("booking-time").value);
    } else if (event.target.id === "booking-custom-cut") {
      if (event.target.checked) {
        if (!savedServicesBeforeCustom && bookingCart.serviceIds.length) {
          savedServicesBeforeCustom = [...bookingCart.serviceIds];
        }
        // Automatically clear single default starter cut so Custom Cut needs no extra removal click
        if (bookingCart.serviceIds.length === 1) {
          bookingCart.serviceIds = [];
        }
      } else if (!bookingCart.serviceIds.length && savedServicesBeforeCustom?.length) {
        bookingCart.serviceIds = [...savedServicesBeforeCustom];
        savedServicesBeforeCustom = null;
      } else {
        savedServicesBeforeCustom = null;
      }
      renderCheckoutCart();
      updateMembershipBenefit();
      refreshCheckoutSlots(document.getElementById("booking-time").value);
    } else if (event.target.id === "booking-group-label") {
      renderCheckoutCart();
    } else if (event.target.id === "booking-ref-photo") {
      const previewEl = document.getElementById("booking-ref-preview");
      const urlVal = safeImageUrl(event.target.value.trim());
      if (previewEl) {
        if (urlVal) {
          previewEl.src = urlVal;
          previewEl.hidden = false;
        } else {
          previewEl.hidden = true;
          previewEl.removeAttribute("src");
        }
      }
    } else if (event.target.id === "booking-benefit" || event.target.id === "booking-loyalty" || event.target.id === "booking-pack") {
      renderCheckoutCart();
    } else if (event.target.id === "booking-split-chair" || event.target.id === "booking-second-barber" || event.target.id === "booking-home-visit") {
      const splitChk = document.getElementById("booking-split-chair");
      const secondSel = document.getElementById("booking-second-barber");
      if (secondSel && splitChk) secondSel.hidden = !splitChk.checked;
      const homeChk = document.getElementById("booking-home-visit");
      const homeAddr = document.getElementById("booking-home-address");
      if (homeAddr && homeChk) {
        homeAddr.hidden = !homeChk.checked;
        homeAddr.required = Boolean(homeChk.checked);
      }
      renderCheckoutCart();
      if (event.target.id === "booking-split-chair" || event.target.id === "booking-second-barber") {
        refreshCheckoutSlots(document.getElementById("booking-time").value);
      }
    } else if (event.target.id === "booking-payment-method") {
      const note = document.getElementById("checkout-payment-note");
      note.textContent =
        event.target.value === "upi_intent"
          ? "UPI / Online preview selected: complete payment via UPI QR or at studio desk (no live money charged in prototype)."
          : "Your booking generates a 4-digit check-in PIN for the barber. Pay at the salon.";
      renderCheckoutCart();
    } else if (event.target.id === "signup-state") {
      populateDistrictSelect(event.target.value, document.getElementById("signup-location"));
    } else if (event.target.id === "profile-state-select") {
      populateDistrictSelect(event.target.value, document.getElementById("profile-location-select"));
    }
  });

  document.addEventListener("click", async (event) => {
    const scopeBtn = event.target.closest("[data-search-scope]");
    if (scopeBtn && (!currentUser || currentUser === "customer")) {
      const inputEl = document.getElementById("shop-search");
      if (inputEl) shopSearch = inputEl.value || "";
      searchScope = scopeBtn.dataset.searchScope || "all";
      render();
      document.getElementById("shop-search")?.focus();
      return;
    }
    const roleMenu = document.getElementById("role-menu");
    if (roleMenu?.open && !event.target.closest("#role-menu")) roleMenu.open = false;

    const langPickBtn = event.target.closest("[data-set-lang]");
    if (langPickBtn) {
      window.FM_I18N?.setLanguage(langPickBtn.dataset.setLang);
      render();
      return;
    }

    const activePicker = event.target.closest("details[data-lang-picker]");
    document.querySelectorAll("details[data-lang-picker][open]").forEach((el) => {
      if (el !== activePicker) el.open = false;
    });

    const notifDrawer = document.getElementById("notif-drawer");
    if (notifDrawer && !notifDrawer.hidden && !event.target.closest(".notif-wrap")) {
      notifDrawer.hidden = true;
    }

    if (event.target.closest("[data-mark-notif-read]")) {
      try {
        applyBootstrap(await apiRequest("/api/notifications/read", { method: "POST", body: {} }));
        renderNotifications();
    updateTopbarLocationPill();
      } catch {}
      return;
    }
    if (event.target.closest("[data-login-locate]")) {
      requestCurrentLocation(true);
      return;
    }
    if (event.target.closest("[data-edit-profile]") && currentUser === "customer") {
      openProfile();
      return;
    }
    if ((event.target.closest(".sidebar .profile") || event.target.closest("#session-role")) && currentUser === "customer") {
      openProfile();
      return;
    }
    if (event.target.closest("#profile-remove-photo-btn")) {
      const inp = document.getElementById("profile-photo-input");
      const prev = document.getElementById("profile-photo-preview");
      const initEl = document.getElementById("profile-photo-initials");
      const fileInp = document.getElementById("profile-photo-file");
      const remBtn = document.getElementById("profile-remove-photo-btn");
      if (inp) inp.value = "";
      if (prev) {
        prev.removeAttribute("src");
        prev.hidden = true;
      }
      if (initEl) initEl.hidden = false;
      if (fileInp) fileInp.value = "";
      if (remBtn) remBtn.hidden = true;
      return;
    }
    if (event.target.closest("#profile-change-password-btn")) {
      closeModal();
      openChangePasswordModal();
      return;
    }
    if (event.target.closest("#switch-to-forgot-pwd")) {
      openForgotPasswordModal(state.customer?.email || "");
      return;
    }
    if (event.target.closest("#profile-theme-toggle-btn")) {
      applyTheme(themeMode === "dark" ? "light" : "dark");
      const btn = document.getElementById("profile-theme-toggle-btn");
      if (btn) btn.textContent = `🌓 Theme: ${themeMode === "dark" ? "Dark" : "Light"}`;
      return;
    }
    if (event.target.closest("#profile-signout-btn")) {
      closeModal();
      document.getElementById("logout-button")?.click();
      return;
    }
    if (event.target.closest("[data-show-all-india]") && (!currentUser || currentUser === "customer")) {
      stateFilter = "All India";
      districtFilter = "";
      manualAllIndiaSelected = true;
      locationCoordinates = null;
      capturedLocation = null;
      nearbyShopIds = null;
      pincodeQuery = "";
      discoveryFilters.maxDistanceKm = 0;
      saveLocationPrefs();
      updateTopbarLocationPill();
      refreshLocationModalIfOpen();
      render();
      return;
    }
    if (event.target.closest("[data-show-state-only]") && (!currentUser || currentUser === "customer")) {
      const targetState = event.target.closest("[data-show-state-only]").dataset.showStateOnly;
      if (targetState) stateFilter = targetState;
      districtFilter = "";
      manualAllIndiaSelected = false;
      locationCoordinates = null;
      capturedLocation = null;
      nearbyShopIds = null;
      pincodeQuery = "";
      discoveryFilters.maxDistanceKm = 0;
      saveLocationPrefs();
      updateTopbarLocationPill();
      refreshLocationModalIfOpen();
      render();
      return;
    }
    if (event.target.closest("[data-close-modal]") || event.target === modal) {
      closeModal();
      return;
    }
    if (event.target.closest("[data-close-secondary]") || event.target === secondaryModal) {
      closeSecondaryModal();
      return;
    }

    const copyPinBtn = event.target.closest("[data-copy-pin]");
    if (copyPinBtn) {
      const pin = copyPinBtn.dataset.copyPin;
      navigator.clipboard?.writeText(pin).catch(() => {});
      showToast(`Check-in PIN ${pin} copied!`);
      return;
    }

    if (event.target.closest("[data-copy-barber-creds]") && lastCreatedBarberInvite) {
      const text = `Fade Masters Barber Login\nEmployee ID: ${lastCreatedBarberInvite.employeeId}\nEmail: ${lastCreatedBarberInvite.email}\nPassword: ${lastCreatedBarberInvite.temporaryPassword}`;
      navigator.clipboard?.writeText(text).catch(() => {});
      showToast(`Copied login for ${lastCreatedBarberInvite.employeeId}!`);
      return;
    }

    const slotBtn = event.target.closest("[data-select-slot]");
    if (slotBtn) {
      const t = slotBtn.dataset.selectSlot;
      document.getElementById("booking-time").value = t;
      document.querySelectorAll("[data-select-slot]").forEach((b) =>
        b.classList.toggle("active", b.dataset.selectSlot === t),
      );
      return;
    }

    const removeCartBtn = event.target.closest("[data-remove-cart-item]");
    if (removeCartBtn) {
      bookingCart.serviceIds = bookingCart.serviceIds.filter(
        (id) => id !== removeCartBtn.dataset.removeCartItem,
      );
      renderCheckoutCart();
      updateMembershipBenefit();
      refreshCheckoutSlots(document.getElementById("booking-time").value);
      return;
    }

    if (event.target.closest("#print-receipt-btn")) {
      window.print();
      return;
    }
    if (event.target.closest("[data-seed-demo]")) {
      try {
        applyBootstrap(await apiRequest("/api/demo/seed", { method: "POST", body: {} }));
        render();
        showToast("Sample Men's & Women's studios loaded! Explore live menus & ratings.");
      } catch (err) {
        showToast(err.message);
      }
      return;
    }
    if (event.target.closest("[data-open-auth-owner]")) {
      openAuthScreen("owner", "owner-signup", "Create a free owner account to list your salon on Fade Masters.");
      return;
    }

    if (event.target.closest("#pincode-lookup-btn") && (!currentUser || currentUser === "customer")) {
      const val = document.getElementById("pincode-input")?.value || "";
      await lookupIndiaLocationQuery(val);
      return;
    }

    if (event.target.closest("[data-clear-location]") && (!currentUser || currentUser === "customer")) {
      await lookupIndiaLocationQuery("");
      return;
    }

    const dirSegBtn = event.target.closest("[data-dir-segment]");
    if (dirSegBtn && (!currentUser || currentUser === "customer")) {
      directorySegment = dirSegBtn.dataset.dirSegment || "all";
      if (directorySegment === "registered") directorySegment = "all";
      document.querySelectorAll("[data-dir-segment]").forEach((b) =>
        b.classList.toggle("active", b.dataset.dirSegment === directorySegment),
      );
      refreshDirectoryDom();
      return;
    }

    const claimBtn = event.target.closest("[data-claim-directory]");
    if (claimBtn) {
      const id = claimBtn.dataset.claimDirectory;
      const listing = directoryListings.find((item) => item.id === id);
      if (!listing) return;
      pendingClaimDirectory = listing;
      if (isOwner()) {
        currentView = "barber";
        ownerTab = "shop";
        render();
        document.getElementById("shop-form")?.scrollIntoView({ behavior: "smooth" });
      } else {
        openAuthScreen(
          "owner",
          "owner-signup",
          `Claim "${listing.name}" (${listing.city}${listing.pincode ? ` · PIN ${listing.pincode}` : ""}) — sign in or create an owner account to unlock live slots, menus & receipts.`,
        );
      }
      return;
    }

    if (event.target.closest("[data-cancel-claim]") && isOwner()) {
      pendingClaimDirectory = null;
      render();
      return;
    }

    const wingSelBtn = event.target.closest("[data-wing-select]");
    if (wingSelBtn && (!currentUser || currentUser === "customer")) {
      activeSegment = wingSelBtn.dataset.wingSelect || "all";
      directorySegment = activeSegment;
      currentView = "facilities";
      render();
      window.scrollTo(0, 0);
      return;
    }

    const segBtn = event.target.closest("[data-segment]");
    if (segBtn && (!currentUser || currentUser === "customer")) {
      activeSegment = segBtn.dataset.segment || "all";
      directorySegment = activeSegment;
      discoveryCategory = "All";
      if (segBtn.hasAttribute("data-scroll-shops")) {
        selectedShopDetailId = null;
        currentView = "shops";
        render();
        document.getElementById("facilities-hub")?.scrollIntoView({ behavior: "smooth" });
      } else {
        render();
      }
      return;
    }

    const facFilterBtn = event.target.closest("[data-facility-filter]");
    if (facFilterBtn && (!currentUser || currentUser === "customer")) {
      const targetSeg = facFilterBtn.dataset.facilitySegment;
      const targetCat = facFilterBtn.dataset.facilityFilter || "All";
      if (targetSeg && ["male", "female"].includes(targetSeg)) {
        activeSegment = targetSeg;
        directorySegment = targetSeg;
      }
      discoveryCategory = targetCat;
      selectedShopDetailId = null;
      currentView = "shops";
      render();
      const targetEl = document.getElementById("facilities-hub");
      if (targetEl) targetEl.scrollIntoView({ behavior: "smooth" });
      showToast(`Showing ${activeSegment === "male" ? "Men's" : activeSegment === "female" ? "Women's" : "all"} salons with ${targetCat} facilities`);
      return;
    }

    const cartToggle = event.target.closest("[data-cart-toggle]");
    if (cartToggle && (!currentUser || currentUser === "customer")) {
      if (!currentUser) {
        openAuthScreen("customer", "signup", "Sign in or create a free customer account to add services and book.");
        return;
      }
      const svcId = cartToggle.dataset.cartToggle;
      const shopId = cartToggle.dataset.cartShop;
      if (bookingCart.shopId !== shopId) {
        bookingCart = { shopId, serviceIds: [svcId], promoCode: "" };
      } else if (bookingCart.serviceIds.includes(svcId)) {
        bookingCart.serviceIds = bookingCart.serviceIds.filter((id) => id !== svcId);
      } else {
        bookingCart.serviceIds.push(svcId);
      }
      render();
      return;
    }

    const favBtn = event.target.closest("[data-toggle-fav]");
    if (favBtn && (!currentUser || currentUser === "customer")) {
      if (!currentUser) {
        openAuthScreen("customer", "signin", "Sign in to save your favorite salons.");
        return;
      }
      const shopId = favBtn.dataset.toggleFav;
      const isFav = (state.favorites || []).includes(shopId);
      try {
        applyBootstrap(
          await apiRequest(`/api/favorites/${encodeURIComponent(shopId)}`, {
            method: isFav ? "DELETE" : "POST",
            body: {},
          }),
        );
        render();
        showToast(isFav ? "Removed from saved salons." : "Saved to favorites ♥");
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    const applyPromo = event.target.closest("[data-apply-shop-promo]");
    if (applyPromo && (!currentUser || currentUser === "customer")) {
      if (!currentUser) {
        openAuthScreen("customer", "signin", "Sign in to apply offers to your booking.");
        return;
      }
      const code = applyPromo.dataset.applyShopPromo;
      const shopId = applyPromo.dataset.promoShop;
      if (bookingCart.shopId !== shopId) {
        bookingCart = { shopId, serviceIds: [], promoCode: code };
      } else {
        bookingCart.promoCode = code;
      }
      showToast(`Promo ${code} ready for checkout!`);
      updateCartBar();
      return;
    }

    const discCat = event.target.closest("[data-discovery-cat]");
    if (discCat && (!currentUser || currentUser === "customer")) {
      discoveryCategory = discCat.dataset.discoveryCat;
      renderShops();
      return;
    }

    const scBtn = event.target.closest("[data-category-shortcut]");
    if (scBtn && (!currentUser || currentUser === "customer")) {
      const nextKey = scBtn.dataset.categoryShortcut || "";
      discoveryShortcut = nextKey && discoveryShortcut === nextKey ? "" : nextKey;
      renderShops();
      return;
    }

    const rateDirBtn = event.target.closest("[data-rate-dir]");
    if (rateDirBtn && (!currentUser || currentUser === "customer")) {
      openRateDirectoryModal(rateDirBtn.dataset.rateDir);
      return;
    }

    const reportDirBtn = event.target.closest("[data-report-dir]");
    if (reportDirBtn && (!currentUser || currentUser === "customer")) {
      const targetId = reportDirBtn.dataset.reportDir;
      const item = directoryListings.find((d) => d.id === targetId);
      openReportModal("directory", targetId, item?.name || "Directory Listing");
      return;
    }

    const reportRatingBtn = event.target.closest("[data-report-rating]");
    if (reportRatingBtn) {
      openReportModal("rating", reportRatingBtn.dataset.reportRating, "Community Review");
      return;
    }

    const pickStarBtn = event.target.closest("[data-pick-star]");
    if (pickStarBtn) {
      const chosen = Number(pickStarBtn.dataset.pickStar) || 5;
      const inp = document.getElementById("dir-rating-stars-input");
      if (inp) inp.value = String(chosen);
      document.querySelectorAll("[data-pick-star]").forEach((btn) => {
        btn.classList.toggle("active", Number(btn.dataset.pickStar) <= chosen);
      });
      return;
    }

    if (event.target.closest("#topbar-location-pill") && (!currentUser || currentUser === "customer")) {
      openLocationModal();
      return;
    }

    if (event.target.closest("[data-open-add-missing]") && (!currentUser || currentUser === "customer")) {
      openAddMissingSalonModal();
      return;
    }

    if (event.target.closest("[data-fill-missing-gps]")) {
      const form = document.getElementById("add-missing-salon-form");
      const statusEl = document.getElementById("missing-gps-status");
      if (!form) return;
      if (!window.isSecureContext || !navigator.geolocation) {
        if (statusEl) {
          statusEl.textContent = "GPS unavailable here; coordinates will auto-fill from the 6-digit pincode.";
          statusEl.dataset.state = "error";
        }
        return;
      }
      if (statusEl) {
        statusEl.textContent = "Capturing exact shop GPS…";
        statusEl.dataset.state = "loading";
      }
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          form.elements.coordinates.value = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
          try {
            const rev = await apiRequest(`/api/location/reverse?lat=${encodeURIComponent(lat)}&lng=${encodeURIComponent(lng)}`);
            const loc = rev.location || {};
            if (loc.area && !form.elements.area.value) form.elements.area.value = loc.area;
            if (loc.city && !form.elements.city.value) form.elements.city.value = loc.city;
            if (loc.state && indiaRegions.includes(loc.state)) form.elements.region.value = loc.state;
            if (loc.pincode && !form.elements.pincode.value) form.elements.pincode.value = loc.pincode;
            if (loc.fullAddress && !form.elements.address.value) form.elements.address.value = loc.fullAddress;
          } catch {}
          if (statusEl) {
            statusEl.textContent = `Shop GPS locked (${lat.toFixed(5)}, ${lng.toFixed(5)}).`;
            statusEl.dataset.state = "success";
          }
        },
        () => {
          if (statusEl) {
            statusEl.textContent = "Location permission denied. Pincode coordinates will be used instead.";
            statusEl.dataset.state = "error";
          }
        },
        { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 },
      );
      return;
    }

    const chip = event.target.closest("[data-filter-chip]");
    if (chip && (!currentUser || currentUser === "customer")) {
      const type = chip.dataset.filterChip;
      if (type === "dist5" || type === "dist15") {
        const hasOrigin =
          locationCoordinates ||
          (capturedLocation && Number.isFinite(Number(capturedLocation.lat)) && Number.isFinite(Number(capturedLocation.lng)));
        if (!hasOrigin) {
          showToast("Share GPS or enter a 6-digit pincode first to filter by distance!");
          openLocationModal();
          document.getElementById("pincode-input")?.focus();
          return;
        }
        const targetKm = type === "dist5" ? 5 : 15;
        discoveryFilters.maxDistanceKm = discoveryFilters.maxDistanceKm === targetKm ? 0 : targetKm;
      }
      if (type === "verifiedPhone") discoveryFilters.verifiedPhoneOnly = !discoveryFilters.verifiedPhoneOnly;
      if (type === "bridal") discoveryFilters.specialtyChip = discoveryFilters.specialtyChip === "bridal" ? "" : "bridal";
      if (type === "fade") discoveryFilters.specialtyChip = discoveryFilters.specialtyChip === "fade" ? "" : "fade";
      if (type === "openNow") discoveryFilters.openNow = !discoveryFilters.openNow;
      if (type === "rating4") discoveryFilters.minRating = discoveryFilters.minRating === 4 ? 0 : 4;
      if (type === "offersOnly") discoveryFilters.offersOnly = !discoveryFilters.offersOnly;
      if (type === "under300") discoveryFilters.maxPrice = discoveryFilters.maxPrice === 300 ? 0 : 300;
      if (type === "favoritesOnly") discoveryFilters.favoritesOnly = !discoveryFilters.favoritesOnly;
      renderShops();
      return;
    }

    const viewModeBtn = event.target.closest("[data-view-mode]");
    if (viewModeBtn && (!currentUser || currentUser === "customer")) {
      discoveryFilters.viewMode = viewModeBtn.dataset.viewMode;
      renderShops();
      return;
    }

    const mapPin = event.target.closest("[data-map-select]");
    if (mapPin && (!currentUser || currentUser === "customer")) {
      selectedMapShopId = mapPin.dataset.mapSelect;
      renderShops();
      return;
    }

    const fillCity = event.target.closest("[data-fill-city]");
    if (fillCity) {
      const preset = cityPresets[fillCity.dataset.fillCity];
      const form = fillCity.closest("form");
      if (preset && form) {
        form.elements.city.value = fillCity.dataset.fillCity;
        form.elements.region.value = preset.region;
        form.elements.coordinates.value = `${preset.lat}, ${preset.lng}`;
      }
      return;
    }

    const ownerGroupToggle = event.target.closest("[data-owner-group-toggle]");
    if (ownerGroupToggle && isOwner()) {
      const gid = ownerGroupToggle.dataset.ownerGroupToggle;
      ownerOpenGroup = ownerOpenGroup === gid ? "" : gid;
      render();
      return;
    }

    const ownerNavBtn = event.target.closest("[data-owner-nav]");
    if (ownerNavBtn && isOwner()) {
      const [gId, sId] = String(ownerNavBtn.dataset.ownerNav || "").split(":");
      if (gId && sId) {
        ownerTab = gId;
        ownerSubTab = sId;
        ownerOpenGroup = gId;
        render();
        window.scrollTo(0, 0);
      }
      return;
    }

    const ownerTabBtn = event.target.closest("[data-owner-tab]");
    if (ownerTabBtn && isOwner()) {
      ownerTab = ownerTabBtn.dataset.ownerTab;
      const meta = OWNER_MENU_GROUPS.find((g) => g.id === ownerTab);
      if (meta?.items?.length) ownerSubTab = meta.items[0][0];
      ownerOpenGroup = ownerTab;
      render();
      return;
    }

    const viewBtn = event.target.closest("[data-view]");
    if (viewBtn) {
      setView(viewBtn.dataset.view);
      return;
    }

    const svcCat = event.target.closest("[data-service-category]");
    if (svcCat && (!currentUser || currentUser === "customer")) {
      serviceCategory = svcCat.dataset.serviceCategory;
      renderServices();
      return;
    }

    const shopDetailBtn = event.target.closest("[data-shop-detail]");
    if (shopDetailBtn && (!currentUser || currentUser === "customer")) {
      selectedShopId = shopDetailBtn.dataset.shopDetail;
      selectedShopDetailId = selectedShopId;
      currentView = "shops";
      render();
      window.scrollTo(0, 0);
      return;
    }

    if (event.target.closest("[data-locate]") && (!currentUser || currentUser === "customer")) {
      requestCurrentLocation();
      return;
    }
    if (event.target.closest("[data-search-shops]") && (!currentUser || currentUser === "customer")) {
      shopSearch = document.getElementById("shop-search")?.value || "";
      renderShops();
      return;
    }

    const bookLookBtn = event.target.closest("[data-book-look-shop]");
    if (bookLookBtn && (!currentUser || currentUser === "customer")) {
      if (!currentUser) {
        openAuthScreen("customer", "signup", "Sign in or create a free customer account to book this exact look.");
        return;
      }
      const reqShopId = bookLookBtn.dataset.bookLookShop || selectedShopId;
      bookingForm.dataset.requestedShop = reqShopId;
      populateBooking(bookLookBtn.dataset.bookLookService || "", bookLookBtn.dataset.bookLookBarber || "", 1);
      const refLabelEl = document.getElementById("booking-ref-label");
      const refPhotoEl = document.getElementById("booking-ref-photo");
      if (refLabelEl) refLabelEl.value = bookLookBtn.dataset.bookLookLabel || "";
      if (refPhotoEl) refPhotoEl.value = bookLookBtn.dataset.bookLookPhoto || "";
      return;
    }

    const bookBtn = event.target.closest("[data-book], [data-book-barber], [data-book-shop]");
    if (bookBtn && (!currentUser || currentUser === "customer")) {
      if (!currentUser) {
        openAuthScreen("customer", "signup", "Sign in or create a free customer account to confirm your chair booking.");
        return;
      }
      const reqShopId = bookBtn.dataset.bookShop || selectedShopId;
      bookingForm.dataset.requestedShop = reqShopId;
      populateBooking(bookBtn.dataset.book || "", bookBtn.dataset.bookBarber || "", Number(bookBtn.dataset.bookGroup) || 1);
      return;
    }

    const tipBtn = event.target.closest("[data-tip-id]");
    if (tipBtn && currentUser === "customer") {
      const tipAmt = Number(tipBtn.dataset.tipAmount) || 50;
      try {
        applyBootstrap(
          await apiRequest(`/api/bookings/${encodeURIComponent(tipBtn.dataset.tipId)}/tip`, {
            method: "POST",
            body: { amount: tipAmt },
          }),
        );
        render();
        showToast(`💛 ₹${tipAmt} digital tip sent — 100% goes to your barber!`);
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    const buyPackBtn = event.target.closest("[data-buy-pack]");
    if (buyPackBtn && currentUser === "customer") {
      const shopId = buyPackBtn.dataset.buyPack;
      const serviceId = document.getElementById("shop-pack-service")?.value || "";
      if (!serviceId) return;
      try {
        const res = await apiRequest("/api/packs/buy", {
          method: "POST",
          body: { shopId, serviceId },
        });
        applyBootstrap(res);
        render();
        const createdPack = (state.visitPacks || []).find((p) => p.id === res.id);
        showToast(
          createdPack?.status === "active"
            ? "🎫 5-Visit Punch Card activated! Redeem anytime at checkout."
            : "🎫 5-Visit Pack requested! Pay at salon counter for owner approval.",
        );
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    const copyRefBtn = event.target.closest("[data-copy-referral]");
    if (copyRefBtn) {
      const code = copyRefBtn.dataset.copyReferral || "";
      navigator.clipboard?.writeText(code).catch(() => {});
      showToast(`Referral code ${code} copied — share for ₹50 each!`);
      return;
    }

    const hygieneBtn = event.target.closest("[data-hygiene-check]");
    if (hygieneBtn && (currentUser === "barber" || isOwner())) {
      try {
        applyBootstrap(
          await apiRequest(`/api/shops/${encodeURIComponent(hygieneBtn.dataset.hygieneCheck)}/hygiene-check`, {
            method: "POST",
            body: {},
          }),
        );
        render();
        showToast("🧼 Morning Hygiene & Fresh Blade Check verified for today!");
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    const openQuoteBtn = event.target.closest("[data-open-quote]");
    if (openQuoteBtn && (currentUser === "barber" || isOwner())) {
      openCustomQuoteModal(openQuoteBtn.dataset.openQuote);
      return;
    }

    const acceptQuoteBtn = event.target.closest("[data-accept-quote]");
    if (acceptQuoteBtn && currentUser === "customer") {
      try {
        applyBootstrap(
          await apiRequest(`/api/bookings/${encodeURIComponent(acceptQuoteBtn.dataset.acceptQuote)}/accept-quote`, {
            method: "POST",
            body: { paymentMethod: "at_salon" },
          }),
        );
        render();
        showToast("✓ Quote accepted! Your chair is confirmed & Check-in PIN is ready.");
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    const openPortBtn = event.target.closest("[data-open-portfolio-upload]");
    if (openPortBtn && currentUser === "barber") {
      openPortfolioUploadModal(openPortBtn.dataset.openPortfolioUpload || "");
      return;
    }

    const openOwnerPortBtn = event.target.closest("[data-open-owner-portfolio]");
    if (openOwnerPortBtn && isOwner()) {
      openPortfolioUploadModal("", null, openOwnerPortBtn.dataset.openOwnerPortfolio || currentOwnerShopId);
      return;
    }

    const editPortBtn = event.target.closest("[data-edit-portfolio]");
    if (editPortBtn && (currentUser === "barber" || isOwner())) {
      const post = (state.portfolioPosts || []).find((p) => p.id === editPortBtn.dataset.editPortfolio);
      if (post) openPortfolioUploadModal("", post, post.shopId);
      return;
    }

    if (event.target.closest("[data-clear-before-photo]")) {
      const form = event.target.closest("form");
      if (form?.elements?.beforePhoto) form.elements.beforePhoto.value = "";
      const preview = form?.querySelector('img[data-upload-preview="beforePhoto"]');
      if (preview) {
        preview.removeAttribute("src");
        preview.hidden = true;
      }
      return;
    }

    const delShopBtn = event.target.closest("[data-open-delete-shop]");
    if (delShopBtn && isOwner()) {
      const targetShop = ownerShops().find((s) => s.id === delShopBtn.dataset.openDeleteShop);
      if (targetShop) openDeleteShopModal(targetShop);
      return;
    }

    const delPortBtn = event.target.closest("[data-delete-portfolio]");
    if (delPortBtn && (currentUser === "barber" || isOwner())) {
      try {
        applyBootstrap(
          await apiRequest(`/api/portfolio/${encodeURIComponent(delPortBtn.dataset.deletePortfolio)}`, {
            method: "DELETE",
          }),
        );
        render();
        showToast("Lookbook photo removed.");
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    if (event.target.closest("#voice-style-note-btn")) {
      const btn = event.target.closest("#voice-style-note-btn");
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      const textarea = document.querySelector('#style-note-form textarea[name="styleNote"]');
      if (!SR || !textarea) {
        showToast("Voice dictation is supported in Chrome / Edge / Safari mobile browsers. Type note directly.");
        return;
      }
      const rec = new SR();
      rec.lang = "en-IN";
      rec.interimResults = false;
      btn.classList.add("is-listening");
      btn.textContent = "🎙 Listening...";
      rec.onresult = (e) => {
        const spoken = String(e.results?.[0]?.[0]?.transcript || "").trim();
        if (spoken) textarea.value = textarea.value ? `${textarea.value.trim()} · ${spoken}` : spoken;
      };
      rec.onerror = () => showToast("Could not hear clearly — try again or type note.");
      rec.onend = () => {
        btn.classList.remove("is-listening");
        btn.textContent = "🎤 Speak Note";
      };
      rec.start();
      return;
    }

    const reviewBtn = event.target.closest("[data-review-id]");
    if (reviewBtn && currentUser === "customer") {
      openReviewModal(reviewBtn.dataset.reviewId);
      return;
    }

    const reschedBtn = event.target.closest("[data-reschedule-id]");
    if (reschedBtn && currentUser === "customer") {
      openRescheduleModal(reschedBtn.dataset.rescheduleId);
      return;
    }

    const receiptBtn = event.target.closest("[data-receipt-id]");
    if (receiptBtn) {
      openReceiptModal(receiptBtn.dataset.receiptId);
      return;
    }

    const rebookBtn = event.target.closest("[data-rebook-id]");
    if (rebookBtn && currentUser === "customer") {
      const appt = state.appointments.find((a) => a.id === rebookBtn.dataset.rebookId);
      if (appt) {
        bookingCart = {
          shopId: appt.shopId,
          serviceIds: [...(appt.serviceIds || [appt.serviceId])],
          promoCode: "",
        };
        bookingForm.dataset.requestedShop = appt.shopId;
        populateBooking(bookingCart.serviceIds[0], appt.barberId);
      }
      return;
    }

    const openQrBtn = event.target.closest("[data-open-shop-qr]");
    if (openQrBtn && (currentUser === "barber" || isOwner())) {
      openShopQrPosterModal(openQrBtn.dataset.openShopQr);
      return;
    }

    const openKioskBtn = event.target.closest("[data-open-kiosk]");
    if (openKioskBtn && (currentUser === "barber" || isOwner())) {
      openCounterKioskModal(openKioskBtn.dataset.openKiosk);
      return;
    }

    const openWalkinBtn = event.target.closest("[data-open-walkin]");
    if (openWalkinBtn && (currentUser === "barber" || isOwner())) {
      openWalkinModal(openWalkinBtn.dataset.openWalkin);
      return;
    }

    const barberBufBtn = event.target.closest("[data-barber-buffer]");
    if (barberBufBtn && currentUser === "barber") {
      const minutes = Number(barberBufBtn.dataset.barberBuffer) || 0;
      try {
        applyBootstrap(
          await apiRequest(`/api/barbers/${encodeURIComponent(signedInBarberId)}/delay-buffer`, {
            method: "POST",
            body: { minutes },
          }),
        );
        render();
        showToast(minutes > 0 ? `Added +${minutes} min queue delay buffer & notified waiting customers.` : "Cleared queue delay buffer.");
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    const qrScanBtn = event.target.closest("[data-open-qr-scanner]");
    if (qrScanBtn && currentUser === "customer") {
      openQrScannerModal(qrScanBtn.dataset.openQrScanner || "");
      return;
    }

    const bumpBtn = event.target.closest("[data-bump-id]");
    if (bumpBtn && (currentUser === "barber" || isOwner())) {
      try {
        applyBootstrap(
          await apiRequest(`/api/bookings/${encodeURIComponent(bumpBtn.dataset.bumpId)}/bump-next`, {
            method: "POST",
            body: {},
          }),
        );
        render();
        showToast("Shifted customer immediately behind current active chair ↪");
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    const styleNoteBtn = event.target.closest("[data-style-note-id]");
    if (styleNoteBtn && (currentUser === "barber" || isOwner())) {
      openStyleNoteModal(styleNoteBtn.dataset.styleNoteId);
      return;
    }

    const lateRecoverBtn = event.target.closest("[data-late-recover-id]");
    if (lateRecoverBtn && currentUser === "customer") {
      const id = lateRecoverBtn.dataset.lateRecoverId;
      const appt = state.appointments.find((a) => a.id === id);
      openLateRecoveryModal({
        appointmentId: id,
        shopId: appt?.shopId || "",
        shopName: shopForAppointment(appt || {}).name,
        originalTime: appt?.time || "",
        estimatedNextTime: "Next Chair",
        error: "Ask the barber to place you right behind the active chair.",
      });
      return;
    }

    const confirmLateBtn = event.target.closest("[data-confirm-late-recover]");
    if (confirmLateBtn && currentUser === "customer") {
      const id = confirmLateBtn.dataset.confirmLateRecover;
      let token = lastScannedTokenInfo?.token || "";
      let deskCode = "";
      if (!token) {
        deskCode = String(window.prompt("Enter today's 4-digit shop code shown by your barber:") || "").trim();
        if (!deskCode) return;
      }
      try {
        applyBootstrap(
          await apiRequest(`/api/bookings/${encodeURIComponent(id)}/recover-late`, {
            method: "POST",
            body: { token, deskCode },
          }),
        );
        closeSecondaryModal();
        render();
        showToast("Priority next-chair request sent to your barber ✓");
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    const acceptRecoveryBtn = event.target.closest("[data-accept-recovery-id]");
    if (acceptRecoveryBtn && (currentUser === "barber" || isOwner())) {
      try {
        applyBootstrap(
          await apiRequest(`/api/bookings/${encodeURIComponent(acceptRecoveryBtn.dataset.acceptRecoveryId)}/accept-recovery`, {
            method: "POST",
            body: {},
          }),
        );
        render();
        showToast("Customer placed in next available chair slot ✓");
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    const resetQrBtn = event.target.closest("[data-reset-shop-qr]");
    if (resetQrBtn && isOwner()) {
      try {
        applyBootstrap(
          await apiRequest(`/api/shops/${encodeURIComponent(resetQrBtn.dataset.resetShopQr)}/reset-qr`, {
            method: "POST",
            body: {},
          }),
        );
        render();
        showToast("Shop QR rotated! Reprint a new permanent sticker for the counter.");
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    const settleCommBtn = event.target.closest("[data-settle-commission]");
    if (settleCommBtn && isOwner()) {
      const due = Number(settleCommBtn.dataset.settleCommission) || 0;
      try {
        applyBootstrap(
          await apiRequest("/api/owner/commission/settle", {
            method: "POST",
            body: { amount: due, method: "UPI / Partner Wallet" },
          }),
        );
        render();
        showToast("Platform commission settled! Pay at Salon is active ✓");
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    const copyArrivalUrlBtn = event.target.closest("[data-copy-arrival-url]");
    if (copyArrivalUrlBtn) {
      navigator.clipboard?.writeText(copyArrivalUrlBtn.dataset.copyArrivalUrl).catch(() => {});
      showToast("Shop arrival QR link copied!");
      return;
    }

    const arriveBtn = event.target.closest("[data-arrive-id]");
    if (arriveBtn && currentUser === "customer") {
      openArriveCodeModal(arriveBtn.dataset.arriveId);
      return;
    }

    const onWayBtn = event.target.closest("[data-onway-id]");
    if (onWayBtn && currentUser === "customer") {
      const id = onWayBtn.dataset.onwayId;
      const minutes = Number(onWayBtn.dataset.etaMinutes) || 5;
      try {
        applyBootstrap(
          await apiRequest(`/api/bookings/${encodeURIComponent(id)}/on-my-way`, {
            method: "POST",
            body: { minutes },
          }),
        );
        render();
        showToast(`Barber notified you're on the way (+${minutes} min).`);
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    const holdBtn = event.target.closest("[data-hold-id]");
    if (holdBtn && (currentUser === "barber" || isOwner())) {
      const id = holdBtn.dataset.holdId;
      const minutes = Number(holdBtn.dataset.holdMinutes) || 5;
      try {
        applyBootstrap(
          await apiRequest(`/api/bookings/${encodeURIComponent(id)}/hold`, {
            method: "POST",
            body: { minutes },
          }),
        );
        render();
        showToast(`Slot held for ${minutes} minutes.`);
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    const noShowBtn = event.target.closest("[data-noshow-id]");
    if (noShowBtn && (currentUser === "barber" || isOwner())) {
      const id = noShowBtn.dataset.noshowId;
      try {
        applyBootstrap(
          await apiRequest(`/api/bookings/${encodeURIComponent(id)}/no-show`, {
            method: "POST",
            body: {},
          }),
        );
        render();
        showToast("Marked as No-Show. Time slot freed for next customer.");
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    const checkinBtn = event.target.closest("[data-checkin-id]");
    if (checkinBtn && (currentUser === "barber" || isOwner())) {
      const id = checkinBtn.dataset.checkinId;
      const input = document.querySelector(`[data-pin-input="${id}"]`);
      const code = input?.value.trim() || "";
      try {
        applyBootstrap(
          await apiRequest(`/api/bookings/${encodeURIComponent(id)}/checkin`, {
            method: "POST",
            body: { code },
          }),
        );
        render();
        showToast(
          checkinBtn.dataset.arrivedCheckin
            ? "Customer moved into Chair ✓"
            : "Check-in verified! Customer session is now In Chair.",
        );
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    const action = event.target.closest("[data-action]");
    if (action) {
      const id = action.dataset.id;
      const act = action.dataset.action;
      const body =
        act === "cancel"
          ? { status: "cancelled" }
          : act === "approve"
            ? { status: "confirmed" }
            : act === "complete"
              ? { status: "completed" }
              : { paymentStatus: "paid" };
      try {
        applyBootstrap(
          await apiRequest(`/api/bookings/${encodeURIComponent(id)}`, {
            method: "PATCH",
            body,
          }),
        );
        render();
        showToast("Booking updated.");
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    const filter = event.target.closest("[data-filter]");
    if (filter && isOwner()) {
      appointmentFilter = filter.dataset.filter;
      render();
      return;
    }
    const bFilter = event.target.closest("[data-barber-filter]");
    if (bFilter && currentUser === "barber") {
      barberFilter = bFilter.dataset.barberFilter;
      render();
      return;
    }

    const membershipReq = event.target.closest("[data-membership-request]");
    if (membershipReq && currentUser === "customer") {
      try {
        applyBootstrap(
          await apiRequest("/api/memberships", {
            method: "POST",
            body: { shopId: membershipReq.dataset.membershipShop },
          }),
        );
        render();
        showToast("Membership request sent.");
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    const membershipAct = event.target.closest("[data-membership-action]");
    if (membershipAct && isOwner()) {
      try {
        applyBootstrap(
          await apiRequest(`/api/memberships/${encodeURIComponent(membershipAct.dataset.id)}`, {
            method: "PATCH",
            body: {
              status: membershipAct.dataset.membershipAction === "approve" ? "active" : "cancelled",
            },
          }),
        );
        render();
        showToast("Membership status updated.");
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    const packAct = event.target.closest("[data-pack-action]");
    if (packAct && isOwner()) {
      try {
        applyBootstrap(
          await apiRequest(`/api/packs/${encodeURIComponent(packAct.dataset.id)}`, {
            method: "PATCH",
            body: {
              status: packAct.dataset.packAction === "approve" ? "active" : "cancelled",
            },
          }),
        );
        render();
        showToast(
          packAct.dataset.packAction === "approve"
            ? "Prepaid 5-visit pack activated ✓"
            : "Prepaid pack request declined.",
        );
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    const deletePromo = event.target.closest("[data-delete-promo]");
    if (deletePromo && isOwner()) {
      try {
        applyBootstrap(
          await apiRequest(`/api/promotions/${encodeURIComponent(deletePromo.dataset.deletePromo)}`, {
            method: "DELETE",
            body: {},
          }),
        );
        render();
        showToast("Offer removed.");
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    const payrollBtn = event.target.closest("[data-payroll]");
    if (payrollBtn && isOwner()) {
      const barberId = payrollBtn.dataset.payroll;
      try {
        applyBootstrap(
          await apiRequest("/api/payroll", {
            method: "PUT",
            body: { barberId, paid: !state.payrollPaid[barberId] },
          }),
        );
        render();
        showToast("Payroll status updated.");
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    if (event.target.closest("[data-export-payroll]") && isOwner()) {
      const rows = [
        ["Barber", "Tier", "Base", "Commission", "Bonus", "Total", "Status"],
        ...ownerBarbers().map((b) => {
          const bonus = barberIncentive(b.id);
          return [
            b.name,
            b.tier || "regular",
            b.base,
            b.commission,
            bonus,
            b.base + b.commission + bonus,
            state.payrollPaid[b.id] ? "Paid" : "Ready",
          ];
        }),
      ];
      const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `fade-masters-payroll-${new Date().toISOString().slice(0, 7)}.csv`;
      a.click();
      return;
    }

    if (event.target.closest("[data-check-mail-log]") && isOwner()) {
      try {
        ownerMailDiagnostics = await apiRequest("/api/owner/email-status");
        render();
        showToast(
          ownerMailDiagnostics.configured
            ? `Loaded delivery log (${ownerMailDiagnostics.recentOutbox.length} entries).`
            : "Mail transport is not configured in server environment yet.",
        );
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    const testMailBtn = event.target.closest("[data-test-mail], [data-test-barber-mail]");
    if (testMailBtn && isOwner()) {
      const barberId = testMailBtn.dataset.testBarberMail || "";
      try {
        const res = await apiRequest("/api/owner/email-test", {
          method: "POST",
          body: barberId ? { barberId } : {},
        });
        ownerMailDiagnostics = res.diagnostics || ownerMailDiagnostics;
        render();
        showToast(
          res.status === "sent"
            ? `Test email delivered to ${res.toEmail} via ${res.driver || "mail"} ✓`
            : res.status === "failed"
              ? `Mail failed to ${res.toEmail}: ${res.error || "Check server mail config"}`
              : `Preview logged only for ${res.toEmail} (set BREVO_API_KEY or GMAIL_WEBHOOK_URL on Render).`,
        );
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    const genStaff = event.target.closest("[data-generate-staff]");
    if (genStaff && isOwner()) {
      const f = genStaff.closest("form");
      f.elements.employeeId.value = generatedEmployeeId();
      f.elements.password.value = generatedTemporaryPassword();
      return;
    }

    const removeBarber = event.target.closest("[data-remove-barber]");
    if (removeBarber && isOwner()) {
      const barber = barbers.find((b) => b.id === removeBarber.dataset.removeBarber);
      if (!barber) return;
      barber.active = false;
      for (const sid of Object.keys(state.shopStaff || {})) {
        state.shopStaff[sid] = state.shopStaff[sid].filter((id) => id !== barber.id);
      }
      saveState();
      return;
    }

    if (event.target.closest("[data-places-search]") && locationCoordinates) {
      const params = new URLSearchParams({
        lat: String(locationCoordinates.latitude),
        lng: String(locationCoordinates.longitude),
        query: "salons and barber shops",
      });
      try {
        const res = await apiRequest(`/api/discovery/places?${params}`);
        placesResults = res.results || [];
        renderShops();
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    if (event.target.closest("#send-reset-otp-btn")) {
      const role = document.getElementById("reset-role").value;
      const identifier = document.getElementById("reset-identifier").value.trim();
      const statusEl = document.getElementById("reset-otp-status");
      if (!identifier) {
        statusEl.textContent = "Enter your email or Employee ID first.";
        statusEl.dataset.state = "error";
        return;
      }
      try {
        const res = await apiRequest("/api/auth/forgot-password", {
          method: "POST",
          body: { role, identifier },
        });
        statusEl.textContent = res.message;
        statusEl.dataset.state = res.delivery === "failed" ? "error" : "success";
      } catch (err) {
        statusEl.textContent = err.message;
        statusEl.dataset.state = "error";
      }
      return;
    }

    const pwdToggle = event.target.closest("[data-password-toggle]");
    if (pwdToggle) {
      const inp = document.getElementById(pwdToggle.dataset.passwordToggle);
      const show = inp.type === "password";
      inp.type = show ? "text" : "password";
      pwdToggle.textContent = show ? "Hide" : "Show";
      pwdToggle.setAttribute("aria-pressed", String(show));
    }
  });

  document.addEventListener("submit", async (event) => {
    const form = event.target;

    if (form.id === "location-modal-form") {
      event.preventDefault();
      const val = document.getElementById("pincode-input")?.value || "";
      if (val.trim()) await lookupIndiaLocationQuery(val);
      else closeSecondaryModal();
      return;
    }

    if (form.id === "rate-directory-form") {
      event.preventDefault();
      const listingId = form.dataset.listingId;
      const data = new FormData(form);
      try {
        const res = await apiRequest("/api/directory/ratings", {
          method: "POST",
          body: {
            listingId,
            stars: Number(data.get("stars") || 5),
            comment: String(data.get("comment") || "").trim(),
          },
        });
        dirRatings[listingId] = { avg: Number(res.avg), count: Number(res.count) };
        const dirItem = directoryListings.find((d) => d.id === listingId);
        if (dirItem) {
          dirItem.rating = Number(res.avg);
          dirItem.ratingCount = Number(res.count);
        }
        closeSecondaryModal();
        refreshDirectoryDom();
        showToast(`Rated ★ ${Number(res.avg).toFixed(1)} (${res.count} ${res.count === 1 ? "review" : "reviews"})!`);
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    if (form.id === "report-target-form") {
      event.preventDefault();
      const targetType = form.dataset.reportType || "directory";
      const targetId = form.dataset.reportId || "";
      const data = new FormData(form);
      const baseReason = String(data.get("reason") || "Spam").trim();
      const extra = String(data.get("details") || "").trim();
      const reason = extra ? `${baseReason}: ${extra}` : baseReason;
      try {
        const res = await apiRequest("/api/directory/report", {
          method: "POST",
          body: { targetType, targetId, reason },
        });
        if (res.autoHidden && targetType === "directory") {
          directoryListings = directoryListings.filter((d) => d.id !== targetId);
          refreshDirectoryDom();
        }
        closeSecondaryModal();
        showToast(res.message || "Report submitted.");
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    if (form.id === "add-missing-salon-form") {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      const coords = String(data.get("coordinates") || "")
        .split(",")
        .map((v) => Number(v.trim()));
      const hasCoords =
        coords.length === 2 &&
        coords.every(Number.isFinite) &&
        Math.abs(coords[0]) <= 90 &&
        Math.abs(coords[1]) <= 180 &&
        (coords[0] !== 0 || coords[1] !== 0);
      try {
        const res = await apiRequest("/api/directory/listings", {
          method: "POST",
          body: {
            name: String(data.get("name")).trim(),
            audience: String(data.get("audience") || "all"),
            pincode: String(data.get("pincode") || "").trim(),
            area: String(data.get("area") || "").trim(),
            city: String(data.get("city") || "").trim(),
            region: String(data.get("region") || ""),
            phone: String(data.get("phone") || "").trim(),
            address: String(data.get("address") || "").trim(),
            open: String(data.get("open") || "09:30–20:30").trim(),
            photo: safeImageUrl(data.get("photo")),
            lat: hasCoords ? coords[0] : null,
            lng: hasCoords ? coords[1] : null,
          },
        });
        closeSecondaryModal();
        const added = res.listing;
        if (added?.pincode) pincodeQuery = added.pincode;
        if (added?.region && indiaRegions.includes(added.region)) stateFilter = added.region;
        if (!locationCoordinates && !capturedLocation && added?.pincode) {
          await lookupIndiaLocationQuery(added.pincode);
        } else {
          await loadDirectoryListings();
          renderShops();
        }
        showToast(res.message || `${added?.name || "Shop"} added to directory!`);
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    if (form.id === "forgot-reset-form") {
      event.preventDefault();
      const data = new FormData(form);
      try {
        const res = await apiRequest("/api/auth/reset-password", {
          method: "POST",
          body: {
            role: String(data.get("role")),
            identifier: String(data.get("identifier")).trim(),
            code: String(data.get("code")).trim(),
            newPassword: String(data.get("newPassword")),
          },
        });
        closeSecondaryModal();
        showToast(res.message);
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    if (form.id === "change-password-form") {
      event.preventDefault();
      const data = new FormData(form);
      try {
        const res = await apiRequest("/api/auth/change-password", {
          method: "POST",
          body: {
            currentPassword: String(data.get("currentPassword")),
            newPassword: String(data.get("newPassword")),
          },
        });
        closeSecondaryModal();
        showToast(res.message);
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    if (form.id === "review-form") {
      event.preventDefault();
      const data = new FormData(form);
      try {
        applyBootstrap(
          await apiRequest("/api/reviews", {
            method: "POST",
            body: {
              appointmentId: form.dataset.appointmentId,
              rating: Number(data.get("rating")),
              hygieneRating: Number(data.get("hygieneRating")),
              punctualityRating: Number(data.get("punctualityRating")),
              tags: data.getAll("tags"),
              comment: String(data.get("comment") || "").trim(),
            },
          }),
        );
        closeSecondaryModal();
        render();
        showToast("Thank you! Your verified review is live.");
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    if (form.id === "walkin-form" && (currentUser === "barber" || isOwner())) {
      event.preventDefault();
      const data = new FormData(form);
      try {
        const res = await apiRequest(`/api/shops/${encodeURIComponent(form.dataset.shopId)}/walkin`, {
          method: "POST",
          body: {
            guestName: String(data.get("guestName") || "").trim(),
            guestPhone: String(data.get("guestPhone") || "").trim(),
            barberId: String(data.get("barberId") || ""),
            serviceId: String(data.get("serviceId") || ""),
          },
        });
        applyBootstrap(res);
        closeSecondaryModal();
        render();
        showToast(`Walk-in added for ${res.time} in Live Queue ✓`);
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    if (form.id === "style-note-form" && (currentUser === "barber" || isOwner())) {
      event.preventDefault();
      const data = new FormData(form);
      try {
        applyBootstrap(
          await apiRequest(`/api/bookings/${encodeURIComponent(form.dataset.appointmentId)}`, {
            method: "PATCH",
            body: { styleNote: String(data.get("styleNote") || "").trim() },
          }),
        );
        closeSecondaryModal();
        render();
        showToast("Customer style note saved ✓");
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    if (form.id === "custom-quote-form" && (currentUser === "barber" || isOwner())) {
      event.preventDefault();
      const data = new FormData(form);
      try {
        applyBootstrap(
          await apiRequest(`/api/bookings/${encodeURIComponent(form.dataset.appointmentId)}/quote`, {
            method: "POST",
            body: {
              customPrice: Number(data.get("customPrice")),
              durationMinutes: Number(data.get("durationMinutes") || 45),
              customQuoteNote: String(data.get("customQuoteNote") || "").trim(),
            },
          }),
        );
        closeSecondaryModal();
        render();
        showToast("💰 Custom price quote sent! Waiting for customer confirmation.");
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    if (form.id === "portfolio-upload-form" && (currentUser === "barber" || isOwner())) {
      event.preventDefault();
      const data = new FormData(form);
      const editId = String(form.dataset.editPortfolioId || "").trim();
      const ownerShopId = String(form.dataset.ownerShopId || "").trim();
      const payload = {
        afterPhoto: String(data.get("afterPhoto") || "").trim(),
        beforePhoto: String(data.get("beforePhoto") || "").trim(),
        caption: String(data.get("caption") || "").trim(),
        serviceId: String(data.get("serviceId") || ""),
        appointmentId: form.dataset.appointmentId || "",
        hideFace: data.get("hideFace") === "1",
      };
      if (data.get("barberId")) payload.barberId = String(data.get("barberId"));
      try {
        const endpoint = editId
          ? `/api/portfolio/${encodeURIComponent(editId)}`
          : isOwner() && ownerShopId
            ? `/api/shops/${encodeURIComponent(ownerShopId)}/portfolio`
            : `/api/barbers/${encodeURIComponent(signedInBarberId)}/portfolio`;
        const method = editId ? "PATCH" : "POST";
        applyBootstrap(await apiRequest(endpoint, { method, body: payload }));
        closeSecondaryModal();
        render();
        showToast(editId ? "✓ Before & After look updated!" : "📸 Cut transformation published to shop Lookbook!");
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    if (form.id === "delete-shop-form" && isOwner()) {
      event.preventDefault();
      const data = new FormData(form);
      const reasons = data.getAll("reasons").map((r) => String(r).trim()).filter(Boolean);
      const details = String(data.get("details") || "").trim();
      if (!reasons.length) {
        showToast("Select at least one reason from the checklist to delete this shop.");
        return;
      }
      const shopId = String(form.dataset.deleteShopId || "");
      try {
        const res = await apiRequest(`/api/shops/${encodeURIComponent(shopId)}`, {
          method: "DELETE",
          body: { reasons, details },
        });
        applyBootstrap(res);
        currentOwnerShopId = ownerShops()[0]?.id || "";
        if (!ownerShops().length) {
          ownerTab = "shop";
          ownerSubTab = "shop-register";
          ownerOpenGroup = "shop";
        }
        closeSecondaryModal();
        render();
        showToast("Shop permanently deleted.");
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    if (form.id === "shop-pricing-rules-form" && isOwner()) {
      event.preventDefault();
      const data = new FormData(form);
      try {
        applyBootstrap(
          await apiRequest(`/api/shops/${encodeURIComponent(String(data.get("shop")))}/pricing-rules`, {
            method: "PUT",
            body: {
              tierPricingEnabled: String(data.get("tierPricingEnabled")) === "1",
              tierSurchargeSpecialist: Number(data.get("tierSurchargeSpecialist") ?? 100),
              peakTokenEnabled: String(data.get("peakTokenEnabled")) === "1",
              peakTokenAmount: Number(data.get("peakTokenAmount") ?? 50),
              homeVisitEnabled: String(data.get("homeVisitEnabled")) === "1",
              homeVisitFee: Number(data.get("homeVisitFee") ?? 299),
            },
          }),
        );
        render();
        showToast("Dynamic pricing, Peak Token & Home Visit rules saved ✓");
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    if (form.id === "shop-happyhour-form" && isOwner()) {
      event.preventDefault();
      const data = new FormData(form);
      try {
        applyBootstrap(
          await apiRequest(`/api/shops/${encodeURIComponent(String(data.get("shop")))}/happy-hour`, {
            method: "PUT",
            body: {
              enabled: String(data.get("enabled")) === "1",
              discount: Number(data.get("discount") || 20),
              start: String(data.get("start") || "12:00"),
              end: String(data.get("end") || "16:00"),
              days: data.getAll("days"),
            },
          }),
        );
        render();
        showToast("Happy Hour auto-discount settings saved!");
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    if (form.id === "billing-plan-form" && isOwner()) {
      event.preventDefault();
      const data = new FormData(form);
      try {
        applyBootstrap(
          await apiRequest("/api/owner/billing-plan", {
            method: "POST",
            body: {
              billingPlan: String(data.get("billingPlan") || "per_booking"),
            },
          }),
        );
        render();
        showToast("Partner billing plan updated!");
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    if (form.id === "arrive-code-form" && currentUser === "customer") {
      event.preventDefault();
      const data = new FormData(form);
      try {
        applyBootstrap(
          await apiRequest(
            `/api/bookings/${encodeURIComponent(form.dataset.appointmentId)}/arrive`,
            {
              method: "POST",
              body: { deskCode: String(data.get("deskCode") || "").trim() },
            },
          ),
        );
        closeSecondaryModal();
        render();
        showToast("Arrived at Shop! Your barber has been notified.");
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    if (form.id === "reschedule-form") {
      event.preventDefault();
      const data = new FormData(form);
      try {
        applyBootstrap(
          await apiRequest(
            `/api/bookings/${encodeURIComponent(form.dataset.appointmentId)}/reschedule`,
            {
              method: "POST",
              body: { date: String(data.get("date")), time: String(data.get("time")) },
            },
          ),
        );
        closeSecondaryModal();
        render();
        showToast("Booking rescheduled.");
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    if (form.id === "barber-schedule-form" && currentUser === "barber") {
      event.preventDefault();
      const data = new FormData(form);
      const offDates = String(data.get("offDates") || "")
        .split(",")
        .map((d) => d.trim())
        .filter(Boolean);
      try {
        applyBootstrap(
          await apiRequest(`/api/barbers/${encodeURIComponent(signedInBarberId)}/schedule`, {
            method: "PUT",
            body: {
              shiftStart: String(data.get("shiftStart")),
              shiftEnd: String(data.get("shiftEnd")),
              breakStart: String(data.get("breakStart") || ""),
              breakEnd: String(data.get("breakEnd") || ""),
              offDates,
            },
          }),
        );
        render();
        showToast("Your shift & break schedule has been updated.");
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    if (form.id === "shop-schedule-form" && isOwner()) {
      event.preventDefault();
      const data = new FormData(form);
      const shopId = String(data.get("shop"));
      try {
        applyBootstrap(
          await apiRequest(`/api/shops/${encodeURIComponent(shopId)}/schedule`, {
            method: "PUT",
            body: {
              openTime: String(data.get("openTime")),
              closeTime: String(data.get("closeTime")),
              closedDays: data.getAll("closedDays"),
            },
          }),
        );
        render();
        showToast("Shop schedule updated.");
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    if (form.id === "promo-form" && isOwner()) {
      event.preventDefault();
      const data = new FormData(form);
      const shopId = String(data.get("shop"));
      try {
        applyBootstrap(
          await apiRequest(`/api/shops/${encodeURIComponent(shopId)}/promotions`, {
            method: "POST",
            body: {
              name: String(data.get("name")).trim(),
              code: String(data.get("code") || "").trim(),
              discount: Number(data.get("discount")),
              minSpend: Number(data.get("minSpend") || 0),
              ends: String(data.get("ends") || ""),
              description: String(data.get("description")).trim(),
            },
          }),
        );
        render();
        showToast("Promo offer published.");
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    if (form.id === "shop-form" && isOwner()) {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      const selectedServices = data.getAll("services").map(String);
      if (!selectedServices.length) {
        showToast("Select at least one service.");
        return;
      }
      const coords = String(data.get("coordinates") || "")
        .split(",")
        .map((v) => Number(v.trim()));
      const hasCoords =
        coords.length === 2 &&
        coords.every(Number.isFinite) &&
        Math.abs(coords[0]) <= 90 &&
        Math.abs(coords[1]) <= 180;
      const shopPayload = {
        id: `shop-${Date.now()}`,
        directoryId: String(data.get("directoryId") || "").trim(),
        claimProof: String(data.get("claimProof") || "").trim(),
        name: String(data.get("name")).trim(),
        city: String(data.get("city")).trim(),
        area: String(data.get("area")).trim(),
        region: String(data.get("region")),
        pincode: String(data.get("pincode") || "").trim(),
        address: String(data.get("address")).trim(),
        phone: String(data.get("phone") || "").trim(),
        description: String(data.get("description")).trim(),
        photo: safeImageUrl(data.get("photo")),
        workPhotos: safeImageUrl(data.get("workPhoto"))
          ? [{ url: safeImageUrl(data.get("workPhoto")), caption: "Shop work" }]
          : [],
        lat: hasCoords ? coords[0] : null,
        lng: hasCoords ? coords[1] : null,
        audience: String(data.get("audience") || "unisex"),
        services: selectedServices,
      };
      try {
        const boot = await apiRequest("/api/shops", { method: "POST", body: shopPayload });
        applyBootstrap(boot);
        const createdShop = (boot.state?.shops || []).find((s) => s.id === shopPayload.id);
        pendingClaimDirectory = null;
        currentOwnerShopId = shopPayload.id;
        ownerTab = "overview";
        await loadDirectoryListings().catch(() => {});
        render();
        showToast(
          createdShop?.claimStatus === "pending_review"
            ? `${shopPayload.name} registered — claim verification is queued for review.`
            : `${shopPayload.name} is now live with all Fade Masters features unlocked!`,
        );
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    if (form.id === "shop-settings-form" && isOwner()) {
      event.preventDefault();
      const data = new FormData(form);
      const shop = ownerShops().find((i) => i.id === String(data.get("shop")));
      if (!shop) return;
      try {
        applyBootstrap(
          await apiRequest(`/api/shops/${encodeURIComponent(shop.id)}`, {
            method: "PATCH",
            body: {
              ...shop,
              name: String(data.get("name")).trim(),
              phone: String(data.get("phone") || "").trim(),
              photo: safeImageUrl(data.get("photo")),
              description: String(data.get("description")).trim(),
              audience: String(data.get("audience") || shop.audience || "unisex"),
              services: data.getAll("services").map(String),
              servicePrices: shop.servicePrices || {},
            },
          }),
        );
        render();
        showToast("Shop settings saved.");
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    if (form.id === "service-price-form" && isOwner()) {
      event.preventDefault();
      const data = new FormData(form);
      const shop = ownerShops().find((i) => i.id === String(data.get("shop")));
      const svcId = String(data.get("service"));
      if (!shop) return;
      const prices = { ...(shop.servicePrices || {}), [svcId]: Math.max(0, Number(data.get("price"))) };
      try {
        applyBootstrap(
          await apiRequest(`/api/shops/${encodeURIComponent(shop.id)}/services`, {
            method: "PUT",
            body: {
              services: shop.services,
              servicePrices: prices,
              customServices: (state.customServices || []).filter((c) => c.shopId === shop.id),
            },
          }),
        );
        render();
        showToast("Service price updated.");
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    if (form.id === "custom-service-form" && isOwner()) {
      event.preventDefault();
      const data = new FormData(form);
      const shop = ownerShops().find((i) => i.id === String(data.get("shop")));
      if (!shop) return;
      const service = {
        id: `custom-${Date.now()}`,
        shopId: shop.id,
        name: String(data.get("name")).trim(),
        category: String(data.get("category")),
        audience: String(data.get("audience") || "all"),
        price: Math.max(0, Number(data.get("price"))),
        duration: Math.min(240, Math.max(5, Number(data.get("duration")))),
        description: String(data.get("description") || "").trim() || "Custom salon service.",
      };
      const shopCustom = [...(state.customServices || []).filter((c) => c.shopId === shop.id), service];
      try {
        applyBootstrap(
          await apiRequest(`/api/shops/${encodeURIComponent(shop.id)}/services`, {
            method: "PUT",
            body: {
              services: [...new Set([...shop.services, service.id])],
              servicePrices: { ...(shop.servicePrices || {}), [service.id]: service.price },
              customServices: shopCustom,
            },
          }),
        );
        render();
        showToast(`${service.name} added to menu.`);
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    if (form.id === "staff-form" && isOwner()) {
      event.preventDefault();
      const data = new FormData(form);
      const shopId = String(data.get("shop"));
      const name = String(data.get("name")).trim();
      try {
        const result = await apiRequest(`/api/shops/${encodeURIComponent(shopId)}/barbers`, {
          method: "POST",
          body: {
            name,
            specialty: String(data.get("specialty")).trim(),
            tier: String(data.get("tier")),
            gender: String(data.get("gender") || ""),
            employeeId: String(data.get("employeeId")).trim(),
            email: String(data.get("email")).trim().toLowerCase(),
            password: String(data.get("password")).trim(),
            base: Number(data.get("base")),
            commission: Number(data.get("commission")),
            photo: safeImageUrl(data.get("photo")),
          },
        });
        applyBootstrap(result);
        invitePasswords.set(result.barber.id, result.invite.temporaryPassword);
        lastCreatedBarberInvite = {
          name: result.barber.name,
          employeeId: result.barber.employeeId,
          email: result.barber.email,
          temporaryPassword: result.invite.temporaryPassword,
        };
        render();
        showToast(
          result.invite?.delivery === "sent"
            ? `${name} added & login emailed to ${result.barber.email}!`
            : result.invite?.delivery === "failed"
              ? `${name} added (ID: ${result.barber.employeeId}), but email failed: ${result.invite.error || "Check Render mail config"}`
              : `${name} added (ID: ${result.barber.employeeId}). Configure mail keys in Render to auto-email Gmail.`,
        );
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    const editBarber = form.closest("[data-edit-barber-form]");
    if (editBarber && isOwner()) {
      event.preventDefault();
      const barberId = editBarber.dataset.editBarberForm;
      const data = new FormData(form);
      const newPassword = String(data.get("newPassword") || "").trim();
      try {
        const res = await apiRequest(`/api/barbers/${encodeURIComponent(barberId)}`, {
          method: "PATCH",
          body: {
            name: String(data.get("name") || "").trim(),
            email: String(data.get("email") || "").trim(),
            specialty: String(data.get("specialty")).trim(),
            tier: String(data.get("tier")),
            gender: String(data.get("gender") || ""),
            base: Number(data.get("base")),
            commission: Number(data.get("commission")),
            breakStart: String(data.get("breakStart") || ""),
            breakEnd: String(data.get("breakEnd") || ""),
            photo: safeImageUrl(data.get("photo")),
            ...(newPassword ? { newPassword } : {}),
          },
        });
        applyBootstrap(res);
        if (newPassword) {
          const updated = (res.state?.barbers || []).find((b) => b.id === barberId);
          if (updated) {
            invitePasswords.set(updated.id, newPassword);
            lastCreatedBarberInvite = {
              name: updated.name,
              employeeId: updated.employeeId,
              email: updated.email,
              temporaryPassword: newPassword,
            };
          }
        }
        render();
        showToast(newPassword ? "Barber details & password updated." : "Barber details updated.");
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    if (form.id === "incentive-form" && isOwner()) {
      event.preventDefault();
      const data = new FormData(form);
      state.ownerSettings[signedInOwnerId] = {
        amount: Number(data.get("amount")),
        target: Number(data.get("target")),
      };
      saveState();
      return;
    }
    if (form.id === "commission-form" && isOwner()) {
      event.preventDefault();
      state.commissionRate = Number(new FormData(form).get("rate"));
      saveState();
    }
  });

  function loadRazorpayCheckoutScript() {
    if (typeof window.Razorpay === "function") return Promise.resolve();
    return new Promise((resolve, reject) => {
      const existing = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
      if (existing) {
        existing.addEventListener("load", resolve, { once: true });
        existing.addEventListener("error", () => reject(new Error("Could not load Razorpay checkout.")), { once: true });
        return;
      }
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      script.onload = resolve;
      script.onerror = () => reject(new Error("Could not load Razorpay checkout."));
      document.head.appendChild(script);
    });
  }

  function finishCustomerBooking(res, onlinePaid = false) {
    applyBootstrap(res);
    bookingCart = { shopId: "", serviceIds: [], promoCode: "" };
    closeModal();
    setView("customer");
    if (onlinePaid) {
      showToast(
        res.emailDelivery === "sent"
          ? "Payment verified, booking confirmed & PIN emailed!"
          : "Payment verified! Check your 4-digit check-in PIN in My bookings.",
      );
      return;
    }
    showToast(
      res.emailDelivery === "sent"
        ? "Booking request sent & Check-in PIN emailed to your Gmail!"
        : "Booking request sent! Track status & check-in PIN in My bookings.",
    );
  }

  bookingForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (currentUser !== "customer") return;
    const isCustomCut = Boolean(document.getElementById("booking-custom-cut")?.checked);
    if (!isCustomCut && !bookingCart.serviceIds.length) {
      showToast("Add at least one service to your cart.");
      return;
    }
    const data = new FormData(bookingForm);
    const time = String(data.get("time") || "");
    if (!time) {
      showToast("Select an available time slot.");
      return;
    }
    const refLabel = String(data.get("referenceLabel") || "").trim();
    const refPhoto = String(data.get("referencePhoto") || "").trim();
    const cutNote = String(data.get("note") || "").trim();
    if (isCustomCut && !refPhoto && !refLabel && !cutNote) {
      showToast("Upload a cut photo or describe your desired look to request a custom quote.");
      return;
    }
    const paymentMethod = isCustomCut ? "at_salon" : String(data.get("paymentMethod") || "at_salon");
    const bookingPayload = {
      shopId: String(data.get("shop")),
      barberId: String(data.get("barber")),
      serviceIds: bookingCart.serviceIds,
      guestCount: Number(data.get("guestCount") || 1),
      groupLabel: String(data.get("groupLabel") || "").trim(),
      date: String(data.get("date")),
      time,
      promoCode: String(data.get("promoCode") || "").trim(),
      paymentMethod,
      membershipBenefit:
        String(data.get("benefit") || "") === "use" ? bookingCart.serviceIds[0] : null,
      useLoyaltyReward: String(data.get("useLoyaltyReward") || "") === "1",
      packId: String(data.get("packId") || "").trim(),
      splitChair:
        !isCustomCut &&
        Number(data.get("guestCount") || 1) === 2 &&
        Boolean(document.getElementById("booking-split-chair")?.checked),
      secondBarberId: String(data.get("secondBarberId") || "").trim(),
      isHomeVisit: Boolean(document.getElementById("booking-home-visit")?.checked),
      homeAddress: String(data.get("homeAddress") || "").trim(),
      referenceLabel: refLabel,
      referencePhoto: refPhoto,
      isCustomCut,
      note: cutNote,
    };
    try {
      if (paymentMethod === "razorpay") {
        const order = await apiRequest("/api/payments/razorpay/order", {
          method: "POST",
          body: bookingPayload,
        });
        await loadRazorpayCheckoutScript();
        const rzp = new window.Razorpay({
          key: order.keyId,
          amount: order.amountPaise,
          currency: order.currency,
          name: "Fade Masters",
          description: `Studio booking at ${order.shopName}`,
          order_id: order.orderId,
          prefill: {
            name: order.customerName,
            email: order.customerEmail,
            contact: order.customerPhone,
          },
          theme: { color: "#cd5516" },
          handler: async (rzRes) => {
            try {
              const verified = await apiRequest("/api/payments/razorpay/verify", {
                method: "POST",
                body: {
                  razorpayOrderId: rzRes.razorpay_order_id,
                  razorpayPaymentId: rzRes.razorpay_payment_id,
                  razorpaySignature: rzRes.razorpay_signature,
                },
              });
              finishCustomerBooking(verified, true);
            } catch (verifyErr) {
              showToast(verifyErr.message);
            }
          },
        });
        rzp.open();
        return;
      }
      const res = await apiRequest("/api/bookings", {
        method: "POST",
        body: bookingPayload,
      });
      finishCustomerBooking(res, false);
    } catch (err) {
      showToast(err.message);
    }
  });

  modal.addEventListener("submit", async (event) => {
    if (event.target.id !== "profile-form") return;
    event.preventDefault();
    const data = new FormData(event.target);
    try {
      applyBootstrap(
        await apiRequest("/api/customer/profile", {
          method: "PATCH",
          body: {
            name: String(data.get("name")).trim(),
            email: String(data.get("email")).trim(),
            phone: String(data.get("phone") || "").trim(),
            gender: String(data.get("gender") || ""),
            preferredBarberGender: String(data.get("barberPreference") || "any"),
            location: String(data.get("location") || ""),
            state: String(data.get("state") || "All India"),
            photo: String(data.get("photo") || "").trim(),
            ...(String(data.get("currentPassword") || "") ? { currentPassword: String(data.get("currentPassword")) } : {}),
          },
        }),
      );
      stateFilter = state.customer.state || "All India";
      districtFilter = state.customer.location || "";
      manualAllIndiaSelected = stateFilter === "All India";
      locationCoordinates = null;
      capturedLocation = null;
      nearbyShopIds = null;
      pincodeQuery = "";
      saveLocationPrefs();
      updateTopbarLocationPill();
      closeModal();
      render();
      showToast("Profile updated.");
    } catch (err) {
      showToast(err.message);
    }
  });

  const cmdkModal = document.getElementById("cmdk-modal");
  const cmdkInput = document.getElementById("cmdk-input");
  const cmdkResults = document.getElementById("cmdk-results");

  function openCmdk() {
    if (authScreenOpen && !currentUser) return;
    cmdkModal.hidden = false;
    cmdkInput.value = "";
    renderCmdk("");
    cmdkInput.focus();
    updateCartBar();
    window.FM_I18N?.applyDomTranslations();
    syncLuxury3D();
  }

  function closeCmdk() {
    cmdkModal.hidden = true;
    updateCartBar();
    window.FM_I18N?.applyDomTranslations();
    syncLuxury3D();
  }

  window.addEventListener("pagehide", () => {
    stopQrScanner();
    stopKioskPolling();
    disconnectEvents();
  });

  function renderCmdk(query) {
    const q = String(query || "").trim().toLowerCase();
    const items = [];
    if (!currentUser || currentUser === "customer") {
      if (cmdkScope === "all") {
        items.push({ kind: "View", title: "Explore Salons", sub: "Browse nearby shops, offers & map", action: "view:shops" });
        items.push({ kind: "View", title: "Men's & Women's Facilities", sub: "Explore curated grooming & beauty suites with photos", action: "view:facilities" });
        if (currentUser === "customer") {
          items.push({ kind: "View", title: "My Bookings", sub: "Live tracker & check-in PINs", action: "view:customer" });
          items.push({ kind: "Action", title: "Edit Customer Profile", sub: "Update gender, location & barber preference", action: "profile" });
        }
      }
      if (cmdkScope === "all" || cmdkScope === "shop") {
        for (const s of customerShopListings()) {
          items.push({
            kind: "Salon",
            title: s.name,
            sub: `${s.area}, ${s.city} · ★ ${s.rating || "New"}`,
            action: `shop:${s.id}`,
          });
        }
      }
      if (cmdkScope === "all" || cmdkScope === "service") {
        for (const svc of servicesForGender(services)) {
          items.push({
            kind: "Service",
            title: svc.name,
            sub: `${svc.category} · ${money(svc.price)} · ${svc.duration} min`,
            action: `service:${svc.name}`,
          });
        }
      }
    } else {
      items.push({ kind: "View", title: "Dashboard", sub: "Active orders & schedule", action: "view:barber" });
    }
    const matched = (q
      ? items.filter((i) => `${i.title} ${i.sub} ${i.kind}`.toLowerCase().includes(q))
      : items
    ).slice(0, 12);

    cmdkResults.innerHTML = matched.length
      ? matched
          .map(
            (i, idx) => `<button class="cmdk-item ${idx === 0 ? "active" : ""}" type="button" data-cmdk-action="${escapeHtml(i.action)}">
              <div><strong>${escapeHtml(i.title)}</strong><span>${escapeHtml(i.sub)}</span></div>
              <span class="cmdk-kind">${escapeHtml(i.kind)}</span>
            </button>`,
          )
          .join("")
      : `<div class="empty-state" style="padding:18px">No matching ${cmdkScope === "shop" ? "shops" : cmdkScope === "service" ? "services" : "salons or actions"}.</div>`;
  }

  function runCmdkAction(act) {
    closeCmdk();
    if (act === "view:shops") setView("shops");
    else if (act === "view:facilities") setView("facilities");
    else if (act === "view:customer") setView("customer");
    else if (act === "view:barber") setView("barber");
    else if (act === "toggle-map") {
      discoveryFilters.viewMode = discoveryFilters.viewMode === "map" ? "grid" : "map";
      setView("shops");
    } else if (act === "profile") {
      openProfile();
    } else if (act.startsWith("shop:")) {
      selectedShopId = act.slice(5);
      selectedShopDetailId = selectedShopId;
      currentView = "shops";
      render();
      window.scrollTo(0, 0);
    } else if (act.startsWith("service:")) {
      searchScope = "service";
      shopSearch = act.slice(8);
      selectedShopDetailId = null;
      currentView = "shops";
      render();
    }
  }

  const syncModalBodyLock = () => {
    document.body.classList.toggle("modal-open", !modal.hidden || !secondaryModal.hidden || !cmdkModal.hidden);
  };
  [modal, secondaryModal, cmdkModal].forEach((el) => {
    if (!el || typeof MutationObserver === "undefined") return;
    new MutationObserver(syncModalBodyLock).observe(el, { attributes: true, attributeFilter: ["hidden"] });
  });

  document.getElementById("cmdk-button").addEventListener("click", openCmdk);
  cmdkInput.addEventListener("input", () => renderCmdk(cmdkInput.value));
  cmdkModal.addEventListener("click", (e) => {
    if (e.target === cmdkModal) closeCmdk();
    const modeBtn = e.target.closest("[data-cmdk-mode]");
    if (modeBtn) {
      cmdkScope = modeBtn.dataset.cmdkMode || "all";
      cmdkModal.querySelectorAll("[data-cmdk-mode]").forEach((btn) =>
        btn.classList.toggle("active", btn.dataset.cmdkMode === cmdkScope),
      );
      cmdkInput.placeholder =
        cmdkScope === "shop"
          ? "Search salon or parlour name, city..."
          : cmdkScope === "service"
            ? "Search haircut, fade, beard, facial..."
            : "Jump to a salon, service, or action…";
      renderCmdk(cmdkInput.value);
      cmdkInput.focus();
      return;
    }
    const item = e.target.closest("[data-cmdk-action]");
    if (item) runCmdkAction(item.dataset.cmdkAction);
  });

  document.addEventListener("keydown", (event) => {
    if ((event.key === "Enter" || event.key === " ") && event.target.closest?.(".sidebar .profile.is-clickable") && currentUser === "customer") {
      event.preventDefault();
      openProfile();
      return;
    }
    if (event.key === "Enter" && event.target.id === "pincode-input" && (!currentUser || currentUser === "customer")) {
      event.preventDefault();
      lookupIndiaLocationQuery(event.target.value);
      return;
    }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      if (cmdkModal.hidden) openCmdk();
      else closeCmdk();
      return;
    }
    if (!cmdkModal.hidden && event.key === "Enter") {
      const first = cmdkResults.querySelector("[data-cmdk-action]");
      if (first) {
        event.preventDefault();
        runCmdkAction(first.dataset.cmdkAction);
      }
      return;
    }
    if (event.key === "Escape") {
      if (!cmdkModal.hidden) closeCmdk();
      if (!modal.hidden) closeModal();
      if (!secondaryModal.hidden) closeSecondaryModal();
    }
  });

  initLanguageSwitchers();
  initLobbyShowcase();
  initPremium3DDepth();
  initGlobal3DClickEffects();
  window.FadeLuxury3D?.init?.();
  render();

  try {
    const bootParams = new URLSearchParams(window.location.search);
    const qrShopId = bootParams.get("arrivalShop");
    const qrToken = bootParams.get("token");
    if (qrShopId && qrToken) {
      pendingArrivalScan = { shopId: qrShopId, token: qrToken };
    }
    hadSavedLoc = loadSavedLocationPrefs();
    applyBootstrap(await apiRequest("/api/bootstrap"));
    render();
    if (!currentUser || currentUser === "customer") {
      if (hadSavedLoc && locationCoordinates) {
        discoveryFilters.sort = "distance";
        loadNearbyShops().catch(() => {}).finally(() => render());
      }
    }
  } catch (error) {
    backendReady = false;
    backendError = error.message || "Fade Masters server is unavailable.";
  }
  function initLobbyShowcase() {
    const LOBBY_LOOKS = [
      {
        badge: "✂ CUSTOM CUT",
        spine: "FADE MASTERS",
        heading: "Your city.<br />Your style.<br />Your salon.",
        copy: "Discover independent salons and barber shops, build multi-service bookings with live slot checks, and track your visit in real time.",
        price: "₹299 · 35 min",
        sub: "Instant Quote Ready",
      },
      {
        badge: "📸 PHOTO UPLOAD",
        spine: "CUSTOM LOOK",
        heading: "Upload cut.<br />Get price.<br />Skip guesses.",
        copy: "Share a haircut or beard reference photo before booking so your barber locks in the exact style, time, and transparent ₹ quote.",
        price: "₹349 · 40 min",
        sub: "Photo-Matched Cut",
      },
      {
        badge: "🔥 ROYAL BEARD",
        spine: "RAZOR CRAFT",
        heading: "Hot towel.<br />Razor edge.<br />Zero wait.",
        copy: "Reserve sculpted beard fades, steam towel rituals, and precision line-ups with live chair availability across every pincode.",
        price: "₹249 · 25 min",
        sub: "Zero-Queue Chair",
      },
      {
        badge: "👑 VIP CLUB",
        spine: "EMBER PASS",
        heading: "Priority slot.<br />25% off.<br />VIP glow.",
        copy: "Unlock Monthly Obsidian Pass perks: guaranteed priority chairs, festive grooming bundles, and instant UPI or cash checkout.",
        price: "₹499 / mo",
        sub: "Member Priority Pass",
      },
    ];

    const shell = document.getElementById("login-shell");
    const rail = document.getElementById("lobby-look-rail");
    const heroCard = document.getElementById("lobby-hero-card");
    const heroCopy = document.querySelector(".showcase-copy");
    const spineEl = document.getElementById("lobby-spine-word");
    const badgeEl = document.getElementById("lobby-hero-badge");
    const headingEl = document.getElementById("lobby-hero-heading");
    const copyEl = document.getElementById("lobby-hero-copy");
    const priceEl = document.getElementById("lobby-hero-price");
    const subEl = document.getElementById("lobby-hero-sub");
    if (!shell || !heroCard) return;

    let activeIndex = 0;
    let swapTimer = 0;

    function selectLook(nextIdx) {
      const idx = ((Number(nextIdx) || 0) % LOBBY_LOOKS.length + LOBBY_LOOKS.length) % LOBBY_LOOKS.length;
      const item = LOBBY_LOOKS[idx];
      activeIndex = idx;
      if (rail) {
        rail.querySelectorAll(".look-rail-btn").forEach((btn) => {
          const match = Number(btn.dataset.lobbyLook) === idx;
          btn.classList.toggle("active", match);
          btn.setAttribute("aria-selected", String(match));
        });
      }
      if (swapTimer) window.clearTimeout(swapTimer);
      heroCard.classList.add("hero-swapping");
      if (heroCopy) heroCopy.classList.add("hero-swapping");
      swapTimer = window.setTimeout(() => {
        if (badgeEl) badgeEl.textContent = item.badge;
        if (spineEl) spineEl.textContent = item.spine;
        if (headingEl) headingEl.innerHTML = item.heading;
        if (copyEl) copyEl.textContent = item.copy;
        if (priceEl) priceEl.textContent = item.price;
        if (subEl) subEl.textContent = item.sub;
        heroCard.classList.remove("hero-swapping");
        if (heroCopy) heroCopy.classList.remove("hero-swapping");
      }, 150);
    }

    if (rail) {
      rail.addEventListener("click", (event) => {
        const btn = event.target.closest(".look-rail-btn");
        if (!btn) return;
        selectLook(btn.dataset.lobbyLook);
      });
    }

    heroCard.addEventListener("click", () => {
      selectLook(activeIndex + 1);
    });
    heroCard.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        selectLook(activeIndex + 1);
      }
    });
  }

  function initPremium3DDepth() {
    const finePointer = window.matchMedia
      ? window.matchMedia("(hover: hover) and (pointer: fine)").matches
      : false;
    const motionQuery = window.matchMedia
      ? window.matchMedia("(prefers-reduced-motion: reduce)")
      : null;
    if (!finePointer || (motionQuery && motionQuery.matches)) return;

    const CARD_SELECTOR = ".shop-card, .stat-card, .service-card, .membership-card, .staff-card, .showcase-feature";
    let activeCard = null;
    let rafId = 0;
    let lastEvent = null;

    function resetCard(card) {
      if (!card) return;
      card.style.removeProperty("--rx");
      card.style.removeProperty("--ry");
      card.style.removeProperty("--mx");
      card.style.removeProperty("--my");
      card.style.removeProperty("--glow-alpha");
    }

    function updateTiltFrame() {
      rafId = 0;
      const ev = lastEvent;
      if (!ev) return;

      const showcase = ev.target && ev.target.closest ? ev.target.closest(".login-showcase") : null;
      const heroCard = document.getElementById("lobby-hero-card");
      if (showcase && heroCard) {
        const sr = showcase.getBoundingClientRect();
        if (sr.width && sr.height) {
          const sx = (ev.clientX - sr.left) / sr.width - 0.5;
          const sy = (ev.clientY - sr.top) / sr.height - 0.5;
          heroCard.style.setProperty("--rx", `${(-sy * 16 + 3).toFixed(2)}deg`);
          heroCard.style.setProperty("--ry", `${(sx * 20 - 4).toFixed(2)}deg`);
          heroCard.style.setProperty("--mx", `${((sx + 0.5) * 100).toFixed(1)}%`);
          heroCard.style.setProperty("--my", `${((sy + 0.5) * 100).toFixed(1)}%`);
        }
      } else if (heroCard) {
        heroCard.style.removeProperty("--rx");
        heroCard.style.removeProperty("--ry");
        heroCard.style.removeProperty("--mx");
        heroCard.style.removeProperty("--my");
      }

      const card = ev.target && ev.target.closest ? ev.target.closest(CARD_SELECTOR) : null;
      if (activeCard && activeCard !== card) {
        resetCard(activeCard);
      }
      activeCard = card;
      if (card) {
        const rect = card.getBoundingClientRect();
        if (rect.width && rect.height) {
          const px = Math.max(0, Math.min(1, (ev.clientX - rect.left) / rect.width));
          const py = Math.max(0, Math.min(1, (ev.clientY - rect.top) / rect.height));
          const rx = (0.5 - py) * 9;
          const ry = (px - 0.5) * 11;
          card.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
          card.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
          card.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
          card.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
          card.style.setProperty("--glow-alpha", "0.22");
        }
      }
    }

    document.addEventListener(
      "pointermove",
      (event) => {
        if (motionQuery && motionQuery.matches) return;
        lastEvent = event;
        if (!rafId) rafId = window.requestAnimationFrame(updateTiltFrame);
      },
      { passive: true },
    );

    document.addEventListener(
      "pointerleave",
      () => {
        if (activeCard) {
          resetCard(activeCard);
          activeCard = null;
        }
        const heroCard = document.getElementById("lobby-hero-card");
        if (heroCard) resetCard(heroCard);
      },
      { passive: true },
    );
  }

  function initGlobal3DClickEffects() {
    const motionQuery = window.matchMedia
      ? window.matchMedia("(prefers-reduced-motion: reduce)")
      : null;

    document.addEventListener(
      "click",
      (event) => {
        if (motionQuery && motionQuery.matches) return;
        const btn = event.target && event.target.closest ? event.target.closest("button") : null;
        if (!btn || btn.disabled) return;
        if (typeof btn.animate !== "function") return;

        const rect = btn.getBoundingClientRect();
        if (!rect.width || !rect.height) return;

        const cx = event.clientX || rect.left + rect.width / 2;
        const cy = event.clientY || rect.top + rect.height / 2;
        const rx = ((cy - rect.top) / rect.height - 0.5) * -15;
        const ry = ((cx - rect.left) / rect.width - 0.5) * 15;

        btn.animate(
          [
            { transform: `perspective(420px) rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg) translateZ(-10px) scale(0.95)` },
            { transform: "perspective(420px) rotateX(0deg) rotateY(0deg) translateZ(6px) scale(1.025)" },
            { transform: "none" },
          ],
          { duration: 290, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
        );

        const card = btn.closest(".panel, .shop-card, .stat-card, .service-card, .membership-card");
        if (card && typeof card.animate === "function") {
          card.animate(
            [
              { transform: "perspective(950px) translateZ(0px)" },
              { transform: "perspective(950px) translateZ(10px) translateY(-3px)" },
              { transform: "none" },
            ],
            { duration: 310, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
          );
        }

        const ring = document.createElement("span");
        ring.className = "fx-ring-3d";
        ring.style.left = `${cx}px`;
        ring.style.top = `${cy}px`;
        document.body.appendChild(ring);
        const ringAnim = ring.animate(
          [
            { transform: "perspective(380px) rotateX(48deg) scale(0.42)", opacity: 0.96 },
            { transform: "perspective(380px) rotateX(48deg) scale(3.25)", opacity: 0 },
          ],
          { duration: 420, easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
        );
        ringAnim.onfinish = () => ring.remove();
        window.setTimeout(() => ring.remove(), 500);

        const outerRing = document.createElement("span");
        outerRing.className = "fx-ring-3d-outer";
        outerRing.style.left = `${cx}px`;
        outerRing.style.top = `${cy}px`;
        document.body.appendChild(outerRing);
        const outerAnim = outerRing.animate(
          [
            { transform: "perspective(380px) rotateX(56deg) scale(0.7)", opacity: 0.72 },
            { transform: "perspective(380px) rotateX(56deg) scale(4.4)", opacity: 0 },
          ],
          { duration: 540, easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
        );
        outerAnim.onfinish = () => outerRing.remove();
        window.setTimeout(() => outerRing.remove(), 620);

        for (let i = 0; i < 6; i += 1) {
          const spark = document.createElement("span");
          spark.className = "fx-spark-3d";
          spark.style.left = `${cx}px`;
          spark.style.top = `${cy}px`;
          document.body.appendChild(spark);
          const angle = (Math.PI * 2 * i) / 6 + (Math.random() * 0.42 - 0.21);
          const dist = 24 + Math.random() * 24;
          const dx = Math.cos(angle) * dist;
          const dy = Math.sin(angle) * dist;
          const sparkAnim = spark.animate(
            [
              { transform: "translate(0, 0) scale(1.05)", opacity: 1 },
              { transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(0.12)`, opacity: 0 },
            ],
            { duration: 400, easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
          );
          sparkAnim.onfinish = () => spark.remove();
          window.setTimeout(() => spark.remove(), 480);
        }
      },
      { passive: true },
    );
  }

  if (pendingArrivalScan) {
    if (currentUser === "customer") {
      await processPendingArrivalScan();
    } else {
      openAuthScreen("customer", "signin", "Sign in to confirm your arrival at the salon.");
    }
  } else {
    render();
  }
})();
