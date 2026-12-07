"use strict";

const { test, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const testDir = fs.mkdtempSync(path.join(os.tmpdir(), "fade-masters-api-"));
process.env.DB_PATH = path.join(testDir, "test.sqlite");
delete process.env.GOOGLE_MAPS_API_KEY;
const { createServer, db, setMailTransport, setGeoFetcher, pushCloudBackup, clearRateLimits } = require("./server");
const { pullBackup } = require("./scripts/cloud-sync");
const server = createServer();
let origin;

const listen = () => new Promise(resolve => server.listen(0, "127.0.0.1", () => {
  origin = `http://127.0.0.1:${server.address().port}`;
  resolve();
}));

function request(route, { method = "GET", body, cookie, headers = {} } = {}) {
  return fetch(`${origin}${route}`, {
    method,
    headers: {
      Origin: origin,
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      ...(cookie ? { Cookie: cookie } : {}),
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
}

async function json(response) {
  return response.json();
}

function sessionCookie(response) {
  return response.headers.get("set-cookie").split(";")[0];
}

test("persistent role-based marketplace API supports registered shop workflows", async () => {
  await listen();

  const health = await json(await request("/api/health"));
  assert.deepEqual(health, { ok: true, database: "sqlite" });
  const anonymous = await json(await request("/api/bootstrap"));
  assert.equal(anonymous.authenticated, false);
  assert.equal(anonymous.state.shops.length, 0);
  assert.ok(anonymous.catalog.some(service => service.id === "layercut"));
  assert.ok(anonymous.catalog.some(service => service.id === "mens_charcoal_facial" && service.photo.startsWith("/assets/images/")));
  assert.ok(anonymous.catalog.some(service => service.id === "womens_hydrafacial" && service.photo.startsWith("/assets/images/")));

  const mensPhoto = await request("/assets/images/mens-fade-haircut.jpg");
  assert.equal(mensPhoto.status, 200);
  assert.ok(mensPhoto.headers.get("content-type").includes("image/jpeg"));
  const womensPhoto = await request("/assets/images/womens-bridal-makeup.jpg");
  assert.equal(womensPhoto.status, 200);
  assert.ok(womensPhoto.headers.get("content-type").includes("image/jpeg"));

  const ownerSignup = await request("/api/auth/signup", {
    method: "POST",
    body: { role: "owner", name: "Test Owner", email: "owner@test.example", password: "OwnerPass123!" }
  });
  assert.equal(ownerSignup.status, 201);
  const ownerCookie = sessionCookie(ownerSignup);
  const ownerData = await json(ownerSignup);
  const ownerId = ownerData.user.id;

  const shop = {
    id: "shop-test-00001", ownerId, name: "Test Salon", city: "Jaipur", area: "Vaishali Nagar",
    region: "Rajasthan", address: "Test Road, Jaipur", phone: "", description: "A test salon.",
    photo: "", workPhotos: [], lat: 26.9124, lng: 75.7873, open: "Hours vary",
    services: ["layercut", "browdesign", "cleanup", "haircut"], servicePrices: {}, barberIds: []
  };
  ownerData.state.shops.push(shop);
  ownerData.state.shopStaff[shop.id] = [];
  const registration = await request("/api/state", {
    method: "PUT",
    cookie: ownerCookie,
    body: { state: ownerData.state }
  });
  assert.equal(registration.status, 200);
  assert.equal((await json(registration)).state.shops.length, 1);

  const barberResponse = await request(`/api/shops/${shop.id}/barbers`, {
    method: "POST",
    cookie: ownerCookie,
    body: {
      name: "Test Barber", email: "barber@test.example", employeeId: "FM-TEST-1001",
      password: "BarberPass123!", specialty: "Layered cuts", gender: "female",
      tier: "specialist", base: 22000, commission: 3500
    }
  });
  assert.equal(barberResponse.status, 201);
  const barberData = await json(barberResponse);
  const barberId = barberData.barber.id;
  assert.equal(barberData.invite.temporaryPassword, "BarberPass123!");
  assert.equal("password" in barberData.state.barbers[0], false);
  const storedPassword = db.prepare("SELECT password_salt,password_hash FROM users WHERE id=?").get(barberId);
  assert.notEqual(storedPassword.password_hash, "BarberPass123!");
  assert.equal(storedPassword.password_hash.length, 128);

  const customerSignup = await request("/api/auth/signup", {
    method: "POST",
    body: {
      role: "customer", name: "Test Customer", email: "customer@test.example",
      password: "CustomerPass123!", gender: "female", location: "Jaipur", state: "Rajasthan"
    }
  });
  assert.equal(customerSignup.status, 201);
  const customerCookie = sessionCookie(customerSignup);
  const customerData = await json(customerSignup);
  assert.equal(customerData.state.customer.gender, "female");

  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const booking = await request("/api/bookings", {
    method: "POST",
    cookie: customerCookie,
    body: { shopId: shop.id, barberId, serviceId: "layercut", date: tomorrow, time: "10:00" }
  });
  assert.equal(booking.status, 201);
  const bookingId = (await json(booking)).id;

  const forbiddenService = await request("/api/bookings", {
    method: "POST",
    cookie: customerCookie,
    body: { shopId: shop.id, barberId, serviceId: "haircut", date: tomorrow, time: "11:00" }
  });
  assert.equal(forbiddenService.status, 403);

  const nearby = await json(await request(`/api/shops/nearby?lat=26.9124&lng=75.7873`, { cookie: customerCookie }));
  assert.equal(nearby.shops.length, 1);
  assert.equal(nearby.shops[0].id, shop.id);
  assert.equal(nearby.shops[0].distanceKm, 0);
  const places = await json(await request("/api/discovery/places?lat=26.9124&lng=75.7873", { cookie: customerCookie }));
  assert.equal(places.available, false);
  assert.deepEqual(places.results, []);

  const barberLogin = await request("/api/auth/login", {
    method: "POST",
    body: { role: "barber", identifier: "FM-TEST-1001", password: "BarberPass123!" }
  });
  assert.equal(barberLogin.status, 200);
  const barberCookie = sessionCookie(barberLogin);
  const barberState = await json(barberLogin);
  assert.equal(barberState.user.role, "barber");
  assert.equal(barberState.state.appointments[0].status, "pending");
  barberState.state.appointments[0].status = "confirmed";
  const approved = await request("/api/state", { method: "PUT", cookie: barberCookie, body: { state: barberState.state } });
  assert.equal((await json(approved)).state.appointments[0].status, "confirmed");

  const completed = await request(`/api/bookings/${bookingId}`, {
    method: "PATCH", cookie: barberCookie, body: { status: "completed" }
  });
  assert.equal(completed.status, 200);
  const recorded = await request(`/api/bookings/${bookingId}`, {
    method: "PATCH", cookie: barberCookie, body: { paymentStatus: "paid" }
  });
  assert.equal((await json(recorded)).state.appointments[0].paymentStatus, "paid");

  const memberRequest = await request("/api/memberships", {
    method: "POST", cookie: customerCookie, body: { shopId: shop.id }
  });
  assert.equal(memberRequest.status, 201);
  const pendingMembership = (await json(memberRequest)).state.memberships[0];
  const memberApproval = await request(`/api/memberships/${pendingMembership.id}`, {
    method: "PATCH", cookie: ownerCookie, body: { status: "active" }
  });
  assert.equal((await json(memberApproval)).state.memberships[0].status, "active");

  const payroll = await request("/api/payroll", {
    method: "PUT", cookie: ownerCookie, body: { barberId, paid: true }
  });
  assert.equal((await json(payroll)).state.payrollPaid[barberId], true);
  const commission = await json(await request("/api/commission", { cookie: ownerCookie }));
  assert.equal(commission.bookings, 1);
  assert.ok(commission.estimate > 0);

  const ownerTwo = await request("/api/auth/signup", {
    method: "POST",
    body: { role: "owner", name: "Other Owner", email: "other@test.example", password: "OtherPass123!" }
  });
  const ownerTwoCookie = sessionCookie(ownerTwo);
  const denied = await request(`/api/barbers/${barberId}`, {
    method: "PATCH", cookie: ownerTwoCookie, body: { base: 50000 }
  });
  assert.equal(denied.status, 404);
  const anonymousWrite = await request("/api/state", { method: "PUT", body: { state: {} } });
  assert.equal(anonymousWrite.status, 401);

  const persisted = await json(await request("/api/bootstrap", { cookie: ownerCookie }));
  assert.equal(persisted.state.shops[0].name, "Test Salon");
  assert.equal(persisted.state.barbers[0].active, true);
  const logout = await request("/api/auth/logout", { method: "POST", cookie: ownerCookie, body: {} });
  assert.equal(logout.status, 200);
  const loggedOut = await json(await request("/api/bootstrap", { cookie: ownerCookie }));
  assert.equal(loggedOut.authenticated, false);
});

test("marketplace supports multi-service cart, promo codes, slots, checkin PIN, reviews, favorites, uploads and receipts", async () => {
  const ownerSignup = await request("/api/auth/signup", {
    method: "POST",
    body: { role: "owner", name: "Studio Owner", email: "owner2@test.example", password: "OwnerPass123!" },
  });
  assert.equal(ownerSignup.status, 201);
  const ownerCookie = sessionCookie(ownerSignup);

  const tinyPng = Buffer.from([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
    0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
    0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
    0x08, 0x06, 0x00, 0x00, 0x00, 0x1f, 0x15, 0xc4, 0x89,
  ]);
  const upload = await request("/api/uploads", {
    method: "POST",
    cookie: ownerCookie,
    body: { filename: "test.png", dataUrl: `data:image/png;base64,${tinyPng.toString("base64")}` },
  });
  assert.equal(upload.status, 201);
  const uploadedUrl = (await json(upload)).url;
  assert.ok(uploadedUrl.startsWith("/uploads/"));
  const servedImg = await request(uploadedUrl);
  assert.equal(servedImg.status, 200);

  const shopId = "shop-zomato-001";
  const createShop = await request("/api/shops", {
    method: "POST",
    cookie: ownerCookie,
    body: {
      id: shopId, name: "Royal Blades", city: "Bengaluru", area: "Indiranagar",
      region: "Karnataka", address: "100 Feet Road, Bengaluru",
      description: "Modern grooming studio.", photo: uploadedUrl,
      lat: 12.9716, lng: 77.5946, services: ["haircut", "beardshape", "faceclean"],
    },
  });
  assert.equal(createShop.status, 201);

  const schedRes = await request(`/api/shops/${shopId}/schedule`, {
    method: "PUT",
    cookie: ownerCookie,
    body: { openTime: "09:00", closeTime: "18:00", closedDays: [] },
  });
  assert.equal(schedRes.status, 200);

  const promoRes = await request(`/api/shops/${shopId}/promotions`, {
    method: "POST",
    cookie: ownerCookie,
    body: {
      name: "Welcome 20", code: "FADE20", discount: 20, minSpend: 300,
      description: "20% off combos above 300",
    },
  });
  assert.equal(promoRes.status, 201);

  const barberRes = await request(`/api/shops/${shopId}/barbers`, {
    method: "POST",
    cookie: ownerCookie,
    body: {
      name: "Kabir Verma", email: "kabir@test.example", employeeId: "FM-KABIR-01",
      password: "BarberPass123!", specialty: "Skin fades", gender: "male", tier: "specialist",
    },
  });
  assert.equal(barberRes.status, 201);
  const barberId = (await json(barberRes)).barber.id;

  const custRes = await request("/api/auth/signup", {
    method: "POST",
    body: {
      role: "customer", name: "Rohan Das", email: "rohan@test.example",
      password: "CustomerPass123!", gender: "male", location: "Bengaluru", state: "Karnataka",
    },
  });
  assert.equal(custRes.status, 201);
  const custCookie = sessionCookie(custRes);

  const favRes = await request(`/api/favorites/${shopId}`, { method: "POST", cookie: custCookie, body: {} });
  assert.equal(favRes.status, 200);
  assert.ok((await json(favRes)).state.favorites.includes(shopId));

  const searchRes = await json(await request("/api/search?q=royal&offersOnly=1&favoritesOnly=1", { cookie: custCookie }));
  assert.equal(searchRes.shops.length, 1);

  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const slotsBefore = await json(await request(`/api/shops/${shopId}/slots?barberId=${barberId}&date=${tomorrow}&duration=55`, { cookie: custCookie }));
  assert.ok(slotsBefore.slots.includes("10:00"));

  const multiBook = await request("/api/bookings", {
    method: "POST",
    cookie: custCookie,
    body: {
      shopId, barberId, serviceIds: ["haircut", "beardshape"],
      date: tomorrow, time: "10:00", promoCode: "FADE20", paymentMethod: "upi_intent",
    },
  });
  assert.equal(multiBook.status, 201);
  const multiJson = await json(multiBook);
  const bookingId = multiJson.id;
  const createdBooking = multiJson.state.appointments.find((a) => a.id === bookingId);
  assert.equal(createdBooking.serviceIds.length, 2);
  assert.equal(createdBooking.subtotal, 448);
  assert.equal(createdBooking.discountAmount, 90);
  assert.equal(createdBooking.price, 358);
  assert.equal(createdBooking.checkinCode.length, 4);

  const slotsAfter = await json(await request(`/api/shops/${shopId}/slots?barberId=${barberId}&date=${tomorrow}&duration=35`, { cookie: custCookie }));
  assert.equal(slotsAfter.slots.includes("10:00"), false);
  assert.equal(slotsAfter.slots.includes("10:30"), false);
  assert.equal(slotsAfter.slots.includes("11:00"), true);

  const barberLogin = await request("/api/auth/login", {
    method: "POST",
    body: { role: "barber", identifier: "FM-KABIR-01", password: "BarberPass123!" },
  });
  const barberCookie = sessionCookie(barberLogin);

  await request(`/api/bookings/${bookingId}`, {
    method: "PATCH", cookie: barberCookie, body: { status: "confirmed" },
  });
  const badPin = await request(`/api/bookings/${bookingId}/checkin`, {
    method: "POST", cookie: barberCookie, body: { code: "0000" },
  });
  assert.equal(badPin.status, 400);

  const goodPin = await request(`/api/bookings/${bookingId}/checkin`, {
    method: "POST", cookie: barberCookie, body: { code: createdBooking.checkinCode },
  });
  assert.equal(goodPin.status, 200);
  assert.equal((await json(goodPin)).state.appointments.find((a) => a.id === bookingId).status, "in_progress");

  const done = await request(`/api/bookings/${bookingId}`, {
    method: "PATCH", cookie: barberCookie, body: { status: "completed" },
  });
  assert.equal(done.status, 200);

  const reviewRes = await request("/api/reviews", {
    method: "POST",
    cookie: custCookie,
    body: { appointmentId: bookingId, rating: 5, hygieneRating: 5, punctualityRating: 5, tags: ["Clean tools"], comment: "Super clean fade!" },
  });
  assert.equal(reviewRes.status, 201);
  const reviewData = await json(reviewRes);
  const ratedShop = reviewData.state.shops.find((s) => s.id === shopId);
  assert.equal(ratedShop.rating, "5.0");
  assert.equal(ratedShop.reviews, 1);

  const receiptRes = await json(await request(`/api/bookings/${bookingId}/receipt`, { cookie: custCookie }));
  assert.equal(receiptRes.receipt.total, 358);
  assert.equal(receiptRes.receipt.items.length, 2);
});

test("automatic email notifications send welcome, barber credentials, password reset OTP, and change confirmation", async () => {
  const sentEmails = [];
  setMailTransport(async (mail) => {
    sentEmails.push(mail);
  });
  try {
    const ownerSignup = await request("/api/auth/signup", {
      method: "POST",
      body: { role: "owner", name: "Mail Owner", email: "mailowner@gmail.com", password: "OwnerPass123!" },
    });
    assert.equal(ownerSignup.status, 201);
    const ownerJson = await json(ownerSignup);
    assert.equal(ownerJson.emailDelivery, "sent");
    const ownerCookie = sessionCookie(ownerSignup);
    assert.ok(sentEmails.some((m) => m.to === "mailowner@gmail.com" && m.kind === "welcome"));

    const shopId = "shop-mail-001";
    const shopCreateRes = await request("/api/shops", {
      method: "POST",
      cookie: ownerCookie,
      body: {
        id: shopId, name: "Mail Salon", city: "Mumbai", area: "Bandra",
        region: "Maharashtra", address: "Hill Road, Mumbai",
        description: "Salon with email automation.", services: ["haircut"],
      },
    });
    assert.equal(shopCreateRes.status, 201);

    const barberInvite = await request(`/api/shops/${shopId}/barbers`, {
      method: "POST",
      cookie: ownerCookie,
      body: {
        name: "Aman Barber", email: "amanbarber@gmail.com", employeeId: "FM-AMAN-8888",
        password: "TempBarber99!", specialty: "Skin fades", gender: "male", tier: "regular",
      },
    });
    assert.equal(barberInvite.status, 201);
    const barberInviteJson = await json(barberInvite);
    assert.equal(barberInviteJson.invite.delivery, "sent");
    const inviteMail = sentEmails.find((m) => m.to === "amanbarber@gmail.com" && m.kind === "barber_invite");
    assert.ok(inviteMail);
    assert.ok(inviteMail.text.includes("FM-AMAN-8888"));
    assert.ok(inviteMail.text.includes("TempBarber99!"));

    const custSignup = await request("/api/auth/signup", {
      method: "POST",
      body: {
        role: "customer", name: "Neha", email: "neha@gmail.com",
        password: "NehaPass123!", gender: "female", location: "Mumbai", state: "Maharashtra",
      },
    });
    assert.equal(custSignup.status, 201);
    assert.ok(sentEmails.some((m) => m.to === "neha@gmail.com" && m.kind === "welcome"));

    const forgotRes = await request("/api/auth/forgot-password", {
      method: "POST",
      body: { role: "customer", identifier: "neha@gmail.com" },
    });
    assert.equal(forgotRes.status, 200);
    const resetMail = sentEmails.find((m) => m.to === "neha@gmail.com" && m.kind === "password_reset");
    assert.ok(resetMail);
    const otpMatch = resetMail.text.match(/\b(\d{6})\b/);
    assert.ok(otpMatch);
    const otp = otpMatch[1];

    const badReset = await request("/api/auth/reset-password", {
      method: "POST",
      body: { role: "customer", identifier: "neha@gmail.com", code: "000000", newPassword: "NewNehaPass123!" },
    });
    assert.equal(badReset.status, 400);

    const goodReset = await request("/api/auth/reset-password", {
      method: "POST",
      body: { role: "customer", identifier: "neha@gmail.com", code: otp, newPassword: "NewNehaPass123!" },
    });
    assert.equal(goodReset.status, 200);

    const newLogin = await request("/api/auth/login", {
      method: "POST",
      body: { role: "customer", identifier: "neha@gmail.com", password: "NewNehaPass123!" },
    });
    assert.equal(newLogin.status, 200);
    const newCookie = sessionCookie(newLogin);

    const changePwd = await request("/api/auth/change-password", {
      method: "POST",
      cookie: newCookie,
      body: { currentPassword: "NewNehaPass123!", newPassword: "FinalNehaPass123!" },
    });
    assert.equal(changePwd.status, 200);
    assert.ok(sentEmails.some((m) => m.to === "neha@gmail.com" && m.kind === "password_changed"));

    const finalLogin = await request("/api/auth/login", {
      method: "POST",
      body: { role: "customer", identifier: "neha@gmail.com", password: "FinalNehaPass123!" },
    });
    assert.equal(finalLogin.status, 200);
  } finally {
    setMailTransport(null);
  }
});

test("booking emails, barber break blocks, live shop ETA, anonymous GPS & demo seeder", async () => {
  const { execFileSync } = require("node:child_process");
  const demoDir = fs.mkdtempSync(path.join(os.tmpdir(), "fade-masters-demo-"));
  try {
    const out = execFileSync(
      process.execPath,
      [
        "-e",
        `const assert = require('node:assert/strict');
         const { createServer, db } = require('./server');
         const s = createServer();
         s.listen(0, '127.0.0.1', async () => {
           const base = 'http://127.0.0.1:' + s.address().port;
           const res = await fetch(base + '/api/demo/seed', { method: 'POST', headers: { Origin: base, 'Content-Type': 'application/json' }, body: '{}' });
           assert.equal(res.status, 200);
           const data = await res.json();
           assert.equal(data.state.shops.length, 2);
           assert.ok(data.state.shops[0].availability.nextSlotLabel);
           const gps = await fetch(base + '/api/shops/nearby?lat=12.9784&lng=77.6408&radiusKm=40');
           assert.equal(gps.status, 200);
           const gpsJson = await gps.json();
           assert.equal(gpsJson.shops.length, 1);
           await new Promise(r => s.close(r));
           db.close();
         });`,
      ],
      {
        cwd: __dirname,
        env: { ...process.env, DB_PATH: path.join(demoDir, "demo.sqlite") },
        encoding: "utf8",
      },
    );
    assert.equal(typeof out, "string");
  } finally {
    fs.rmSync(demoDir, { recursive: true, force: true });
  }

  const sentEmails = [];
  setMailTransport(async (mail) => {
    sentEmails.push(mail);
  });
  try {
    const ownerRes = await request("/api/auth/signup", {
      method: "POST",
      body: { role: "owner", name: "Break Owner", email: "breakowner@gmail.com", password: "OwnerPass123!" },
    });
    const ownerCookie = sessionCookie(ownerRes);
    const shopId = "shop-eta-001";
    await request("/api/shops", {
      method: "POST",
      cookie: ownerCookie,
      body: {
        id: shopId, name: "ETA Studio", city: "Pune", area: "Koregaon Park",
        region: "Maharashtra", address: "Lane 7, Pune",
        description: "Studio with break & email testing.", lat: 18.5362, lng: 73.894,
        services: ["haircut", "mens_charcoal_facial"],
      },
    });
    const barberRes = await request(`/api/shops/${shopId}/barbers`, {
      method: "POST",
      cookie: ownerCookie,
      body: {
        name: "Dev Stylist", email: "devbarber@gmail.com", employeeId: "FM-DEV-7777",
        password: "BarberPass123!", specialty: "Fades", gender: "male", tier: "specialist",
      },
    });
    const barberId = (await json(barberRes)).barber.id;

    const barberLogin = await request("/api/auth/login", {
      method: "POST",
      body: { role: "barber", identifier: "FM-DEV-7777", password: "BarberPass123!" },
    });
    const barberCookie = sessionCookie(barberLogin);

    const schedRes = await request(`/api/barbers/${barberId}/schedule`, {
      method: "PUT",
      cookie: barberCookie,
      body: { shiftStart: "09:00", shiftEnd: "20:30", breakStart: "13:00", breakEnd: "14:00", offDates: [] },
    });
    assert.equal(schedRes.status, 200);

    const custRes = await request("/api/auth/signup", {
      method: "POST",
      body: { role: "customer", name: "Arjun Nair", email: "arjun@gmail.com", password: "CustomerPass123!", gender: "male", state: "Maharashtra" },
    });
    const custCookie = sessionCookie(custRes);

    const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
    const slotsJson = await json(await request(`/api/shops/${shopId}/slots?barberId=${barberId}&date=${tomorrow}&duration=30`, { cookie: custCookie }));
    assert.equal(slotsJson.slots.includes("13:00"), false);
    assert.equal(slotsJson.slots.includes("13:30"), false);
    assert.equal(slotsJson.slots.includes("14:00"), true);

    const bookRes = await request("/api/bookings", {
      method: "POST",
      cookie: custCookie,
      body: { shopId, barberId, serviceIds: ["mens_charcoal_facial"], date: tomorrow, time: "15:00" },
    });
    assert.equal(bookRes.status, 201);
    const bookJson = await json(bookRes);
    assert.equal(bookJson.emailDelivery, "sent");
    assert.ok(sentEmails.some((m) => m.to === "arjun@gmail.com" && m.kind === "booking_created"));
    assert.ok(sentEmails.some((m) => m.to === "devbarber@gmail.com" && m.kind === "booking_alert"));

    await request(`/api/bookings/${bookJson.id}`, {
      method: "PATCH", cookie: barberCookie, body: { status: "confirmed" },
    });
    assert.ok(sentEmails.some((m) => m.to === "arjun@gmail.com" && m.kind === "booking_confirmed"));

    const anonEta = await json(await request("/api/bootstrap"));
    const etaShop = anonEta.state.shops.find((s) => s.id === shopId);
    assert.ok(etaShop.availability && etaShop.availability.nextSlotLabel);
  } finally {
    setMailTransport(null);
  }
});

test("Pan-India pincode lookup, GPS reverse address, Women's Beauty Parlours & shop claiming", async () => {
  setGeoFetcher(async (url) => {
    if (String(url).includes("api.postalpincode.in/pincode/721101")) {
      return [
        {
          Status: "Success",
          PostOffice: [
            {
              Name: "Midnapore Head Post Office",
              District: "Paschim Medinipur",
              State: "West Bengal",
              Block: "Midnapore",
            },
            {
              Name: "Keranitola S.O",
              District: "Paschim Medinipur",
              State: "West Bengal",
              Block: "Midnapore",
            },
          ],
        },
      ];
    }
    if (String(url).includes("nominatim.openstreetmap.org/reverse")) {
      return {
        display_name: "Keranitola Road, Midnapore, Paschim Medinipur, West Bengal, 721101, India",
        address: {
          road: "Keranitola Road",
          suburb: "Keranitola",
          city: "Midnapore",
          state_district: "Paschim Medinipur",
          state: "West Bengal",
          postcode: "721101",
        },
      };
    }
    if (String(url).includes("nominatim.openstreetmap.org/search")) {
      return [
        {
          lat: "22.4257",
          lon: "87.3199",
          display_name: "Midnapore, Paschim Medinipur, West Bengal, 721101, India",
          address: {
            city: "Midnapore",
            state_district: "Paschim Medinipur",
            state: "West Bengal",
            postcode: "721101",
          },
        },
      ];
    }
    if (String(url).includes("overpass")) {
      return {
        elements: [
          {
            type: "node",
            id: 9012345,
            lat: 22.4265,
            lon: 87.3212,
            tags: {
              name: "Mayuri Ladies Beauty Parlour",
              shop: "beauty",
              "addr:street": "Keranitola Main Road",
              "addr:city": "Midnapore",
              "addr:postcode": "721101",
              opening_hours: "10:00-20:30",
              phone: "+91 9434001122",
            },
          },
          {
            type: "node",
            id: 9012346,
            lat: 22.4241,
            lon: 87.3188,
            tags: {
              name: "Royal Gent's Hair Studio",
              shop: "hairdresser",
              male: "yes",
              "addr:street": "Ring Road",
              "addr:city": "Midnapore",
              "addr:postcode": "721101",
            },
          },
        ],
      };
    }
    return null;
  });

  try {
    const revRes = await request("/api/location/reverse?lat=22.4257&lng=87.3199");
    assert.equal(revRes.status, 200);
    const revJson = await json(revRes);
    assert.equal(revJson.location.pincode, "721101");
    assert.equal(revJson.location.state, "West Bengal");
    assert.match(revJson.location.fullAddress, /Keranitola Road/i);

    const pinRes = await request("/api/location/lookup?q=721101");
    assert.equal(pinRes.status, 200);
    const pinJson = await json(pinRes);
    assert.equal(pinJson.found, true);
    assert.equal(pinJson.pincode, "721101");
    assert.equal(pinJson.state, "West Bengal");
    assert.ok(pinJson.postOffices.includes("Midnapore Head Post Office"));

    const dirRes = await request("/api/directory/nearby?lat=22.4257&lng=87.3199&pincode=721101&segment=female");
    assert.equal(dirRes.status, 200);
    const dirJson = await json(dirRes);
    assert.equal(dirJson.liveSource, "openstreetmap");
    const parlour = dirJson.listings.find((l) => l.name === "Mayuri Ladies Beauty Parlour");
    assert.ok(parlour, "Expected Women's Beauty Parlour from OSM directory");
    assert.equal(parlour.registered, false);
    assert.equal(parlour.bookable, false);
    assert.equal(parlour.audience, "female");
    assert.equal(parlour.typeLabel, "Women's Beauty Parlour");
    assert.ok(parlour.photo, "Expected local fallback photo on directory listing");

    const ownerRes = await request("/api/auth/signup", {
      method: "POST",
      body: {
        role: "owner",
        name: "Mayuri Owner",
        email: "mayuriowner@example.in",
        password: "OwnerPassword123",
      },
    });
    assert.equal(ownerRes.status, 201);
    const ownerCookie = sessionCookie(ownerRes);

    const claimRes = await request("/api/shops", {
      method: "POST",
      cookie: ownerCookie,
      body: {
        id: "shop-midnapore-1",
        directoryId: parlour.id,
        name: parlour.name,
        city: "Midnapore",
        area: "Keranitola",
        region: "West Bengal",
        pincode: "721101",
        address: parlour.address,
        description: "Full-service Women's Beauty Parlour & Bridal Lounge in Midnapore.",
        photo: parlour.photo,
        lat: parlour.lat,
        lng: parlour.lng,
        services: ["womens_hydrafacial", "layercut", "threading"],
      },
    });
    assert.equal(claimRes.status, 201);
    const claimBoot = await json(claimRes);
    const createdShop = claimBoot.state.shops.find((s) => s.id === "shop-midnapore-1");
    assert.equal(createdShop.pincode, "721101");
    assert.equal(createdShop.directoryId, parlour.id);

    const afterDirRes = await request("/api/directory/nearby?lat=22.4257&lng=87.3199&pincode=721101&segment=female");
    const afterDirJson = await json(afterDirRes);
    assert.ok(
      !afterDirJson.listings.some((l) => l.id === parlour.id),
      "Claimed parlour must be removed from unregistered directory listings",
    );
  } finally {
    setGeoFetcher(null);
  }
});

test("Community missing local salon/parlour submission in town pincode 713408, duplicate check, shortest directions & claim", async () => {
  setGeoFetcher(async (url) => {
    if (String(url).includes("api.postalpincode.in/pincode/713408")) {
      return [
        {
          Status: "Success",
          PostOffice: [{ Name: "Jamalpur (Bardhaman)", District: "Purba Bardhaman", State: "West Bengal", Block: "Jamalpur" }],
        },
      ];
    }
    if (String(url).includes("nominatim.openstreetmap.org/search")) {
      return [{ lat: "23.0764", lon: "87.98646", display_name: "Jamalpur, Purba Bardhaman, West Bengal, 713408, India" }];
    }
    return null;
  });

  try {
    const addRes = await request("/api/directory/listings", {
      method: "POST",
      body: {
        name: "Jamalpur Ladies Beauty Parlour",
        audience: "female",
        pincode: "713408",
        area: "Jamalpur Bazar",
        city: "Jamalpur",
        region: "West Bengal",
        address: "Main Bus Stand Road, Jamalpur, Purba Bardhaman 713408",
        phone: "+91 9830011223",
        open: "09:00–20:30",
        lat: 23.0769,
        lng: 87.9871,
      },
    });
    assert.equal(addRes.status, 201);
    const added = (await json(addRes)).listing;
    assert.equal(added.source, "community");
    assert.equal(added.registered, false);
    assert.equal(added.audience, "female");
    assert.match(added.mapsUrl, /destination=23\.0769%2C87\.9871/);

    const dupRes = await request("/api/directory/listings", {
      method: "POST",
      body: {
        name: "Jamalpur Ladies Beauty Parlour",
        audience: "female",
        pincode: "713408",
        area: "Jamalpur Bazar",
        city: "Jamalpur",
        region: "West Bengal",
        address: "Bus Stand, Jamalpur 713408",
      },
    });
    assert.equal(dupRes.status, 409);

    const nearbyRes = await request("/api/directory/nearby?lat=23.0764&lng=87.98646&pincode=713408");
    assert.equal(nearbyRes.status, 200);
    const nearbyJson = await json(nearbyRes);
    const found = nearbyJson.listings.find((l) => l.id === added.id);
    assert.ok(found, "Community-submitted 713408 parlour should appear in nearby directory");
    assert.ok(found.distanceKm <= 1);

    const rateRes = await request("/api/directory/ratings", {
      method: "POST",
      body: {
        listingId: added.id,
        stars: 5,
        comment: "Very neat parlour near bus stand!",
      },
    });
    assert.equal(rateRes.status, 200);
    const rateJson = await json(rateRes);
    assert.equal(rateJson.avg, 5);
    assert.equal(rateJson.count, 1);

    const nearbyAfterRate = await json(await request("/api/directory/nearby?lat=23.0764&lng=87.98646&pincode=713408"));
    const ratedFound = nearbyAfterRate.listings.find((l) => l.id === added.id);
    assert.equal(ratedFound.rating, 5);
    assert.equal(ratedFound.ratingCount, 1);

    const listRatingsRes = await json(await request(`/api/directory/ratings?listingId=${encodeURIComponent(added.id)}`));
    assert.equal(listRatingsRes.ratings.length, 1);
    assert.equal(listRatingsRes.ratings[0].comment, "Very neat parlour near bus stand!");
  } finally {
    setGeoFetcher(null);
  }
});

test("Production hardening: security headers, gzip compression, SEO assets, malformed origin rejection & prod seed guard", async () => {
  const health = await request("/api/health");
  assert.equal(health.status, 200);
  assert.equal(health.headers.get("x-frame-options"), "DENY");
  assert.equal(health.headers.get("x-content-type-options"), "nosniff");
  assert.match(health.headers.get("permissions-policy") || "", /geolocation=\(self\)/);
  const healthBody = await json(health);
  assert.equal(healthBody.ok, true);
  assert.equal(healthBody.database, "sqlite");

  const headHealth = await fetch(`${origin}/api/health`, { method: "HEAD" });
  assert.equal(headHealth.status, 200);

  const home = await request("/");
  assert.equal(home.status, 200);
  assert.match(home.headers.get("content-security-policy") || "", /default-src 'self'/);
  assert.ok(home.headers.get("etag"));

  const gzJs = await fetch(`${origin}/js/app.js`, { headers: { "Accept-Encoding": "gzip" } });
  assert.equal(gzJs.status, 200);
  assert.equal(gzJs.headers.get("content-encoding"), "gzip");

  for (const assetPath of ["/robots.txt", "/sitemap.xml", "/favicon.ico"]) {
    const res = await request(assetPath);
    assert.equal(res.status, 200, `${assetPath} should return 200`);
  }
  const robotsText = await (await request("/robots.txt")).text();
  assert.match(robotsText, /Disallow: \/api\//);

  const badOrigin = await fetch(`${origin}/api/auth/logout`, {
    method: "POST",
    headers: { Origin: "not a valid url", "Content-Type": "application/json" },
    body: "{}",
  });
  assert.equal(badOrigin.status, 403);

  const evilOrigin = await fetch(`${origin}/api/auth/logout`, {
    method: "POST",
    headers: { Origin: "https://evil.example", "Content-Type": "application/json" },
    body: "{}",
  });
  assert.equal(evilOrigin.status, 403);

  const prevNodeEnv = process.env.NODE_ENV;
  const prevAllowDemo = process.env.ALLOW_DEMO_SEED;
  try {
    process.env.NODE_ENV = "production";
    delete process.env.ALLOW_DEMO_SEED;
    const bootProd = await json(await request("/api/bootstrap"));
    assert.equal(bootProd.demoSeedEnabled, false);
    const blockedSeed = await request("/api/demo/seed", { method: "POST", body: {} });
    assert.equal(blockedSeed.status, 403);

    const httpsCookieLogin = await request("/api/auth/signup", {
      method: "POST",
      body: {
        role: "customer",
        name: "Prod Cookie User",
        email: "prodcookie@example.in",
        password: "StrongProdPass123!",
        gender: "female",
        state: "West Bengal",
      },
    });
    assert.equal(httpsCookieLogin.status, 201);
    const rawCookie = httpsCookieLogin.headers.get("set-cookie") || "";
    assert.match(rawCookie, /HttpOnly/i);
    assert.match(rawCookie, /SameSite=Strict/i);
    assert.match(rawCookie, /;\s*Secure/i);
  } finally {
    if (prevNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = prevNodeEnv;
    if (prevAllowDemo === undefined) delete process.env.ALLOW_DEMO_SEED;
    else process.env.ALLOW_DEMO_SEED = prevAllowDemo;
  }
});

test("Free cloud backup sync pushes valid SQLite snapshot and restores cleanly on cold boot", async () => {
  const http = require("node:http");
  let storedSnapshot = null;
  let seenAuth = "";
  const mockStore = http.createServer(async (req, res) => {
    seenAuth = req.headers.authorization || "";
    if (req.method === "PUT" || req.method === "POST") {
      const chunks = [];
      for await (const c of req) chunks.push(c);
      storedSnapshot = Buffer.concat(chunks);
      res.writeHead(200);
      res.end("ok");
      return;
    }
    if (req.method === "GET") {
      if (!storedSnapshot) {
        res.writeHead(404);
        res.end("not found");
        return;
      }
      res.writeHead(200, { "Content-Type": "application/octet-stream" });
      res.end(storedSnapshot);
      return;
    }
    res.writeHead(405);
    res.end();
  });

  await new Promise((r) => mockStore.listen(0, "127.0.0.1", r));
  const storePort = mockStore.address().port;
  const prevUrl = process.env.CLOUD_BACKUP_URL;
  const prevTok = process.env.CLOUD_BACKUP_TOKEN;
  const prevDbPath = process.env.DB_PATH;
  const restoreTarget = path.join(testDir, "restored.sqlite");

  try {
    process.env.CLOUD_BACKUP_URL = `http://127.0.0.1:${storePort}/fade-masters.sqlite`;
    process.env.CLOUD_BACKUP_TOKEN = "secret-sync-token";
    const ok = await pushCloudBackup();
    assert.equal(ok, true);
    assert.equal(seenAuth, "Bearer secret-sync-token");
    assert.ok(storedSnapshot && storedSnapshot.subarray(0, 15).toString("ascii") === "SQLite format 3");

    process.env.DB_PATH = restoreTarget;
    await pullBackup();
    assert.equal(fs.existsSync(restoreTarget), true);
    assert.equal(fs.readFileSync(restoreTarget).subarray(0, 15).toString("ascii"), "SQLite format 3");
  } finally {
    if (prevUrl === undefined) delete process.env.CLOUD_BACKUP_URL;
    else process.env.CLOUD_BACKUP_URL = prevUrl;
    if (prevTok === undefined) delete process.env.CLOUD_BACKUP_TOKEN;
    else process.env.CLOUD_BACKUP_TOKEN = prevTok;
    process.env.DB_PATH = prevDbPath;
    await new Promise((r) => mockStore.close(r));
  }
});

test("Reverse geocoding resolves full Indian location via Photon & BigDataCloud when Nominatim fails", async () => {
  setGeoFetcher(async (url) => {
    const u = String(url);
    if (u.includes("nominatim.openstreetmap.org/reverse")) {
      throw new Error("HTTP 429 Too Many Requests");
    }
    if (u.includes("photon.komoot.io/reverse")) {
      return {
        type: "FeatureCollection",
        features: [
          {
            properties: {
              name: "Raina Road",
              city: "Jamalpur",
              county: "Purba Bardhaman",
              state: "West Bengal",
              postcode: "713408",
            },
          },
        ],
      };
    }
    if (u.includes("bigdatacloud.net")) {
      return {
        city: "Jamalpur",
        locality: "Jamalpur",
        principalSubdivision: "West Bengal",
      };
    }
    if (u.includes("api.postalpincode.in/pincode/713408")) {
      return [
        {
          Status: "Success",
          PostOffice: [{ Name: "Jamalpur Bazar", Block: "Jamalpur", District: "Purba Bardhaman", State: "West Bengal" }],
        },
      ];
    }
    return null;
  });
  try {
    const rev = await json(await request("/api/location/reverse?lat=23.07645&lng=87.98649"));
    assert.equal(rev.location.pincode, "713408");
    assert.equal(rev.location.state, "West Bengal");
    assert.equal(rev.location.city, "Jamalpur");
    assert.match(rev.location.fullAddress, /Jamalpur/);
    assert.match(rev.location.fullAddress, /713408/);
    assert.ok(rev.location.postOffices.includes("Jamalpur Bazar"));
  } finally {
    setGeoFetcher(null);
  }
});

test("Directory returns same-state fallback when OSM is sparse and blends Google Places when key is configured", async () => {
  const prevKey = process.env.GOOGLE_MAPS_API_KEY;
  delete process.env.GOOGLE_MAPS_API_KEY;
  setGeoFetcher(async (url) => {
    if (String(url).includes("photon.komoot.io/reverse")) {
      return { type: "FeatureCollection", features: [{ properties: { city: "Jamalpur", state: "West Bengal", postcode: "713408" } }] };
    }
    return null;
  });
  try {
    const sparseRes = await json(await request("/api/directory/nearby?lat=23.07645&lng=87.98649"));
    assert.ok(sparseRes.listings.length > 0, "Should never return 0 listings when same-state fallback exists");
    assert.ok(sparseRes.listings.some((l) => l.region === "West Bengal"));

    process.env.GOOGLE_MAPS_API_KEY = "test-places-key";
    setGeoFetcher(async (url) => {
      if (String(url).includes("places.googleapis.com/v1/places:searchText")) {
        return {
          places: [
            {
              id: "ChIJTestLocalSalon",
              displayName: { text: "Riya Ladies Beauty Parlour 5km" },
              formattedAddress: "Station Road, Jamalpur, West Bengal 713408",
              location: { latitude: 23.078, longitude: 87.989 },
              rating: 4.6,
              userRatingCount: 18,
              nationalPhoneNumber: "+91 9830099887",
            },
          ],
        };
      }
      if (String(url).includes("photon.komoot.io/reverse")) {
        return { type: "FeatureCollection", features: [{ properties: { city: "Jamalpur", state: "West Bengal", postcode: "713408" } }] };
      }
      return null;
    });

    const gRes = await json(await request("/api/directory/nearby?lat=23.0791&lng=87.9891"));
    const gp = gRes.listings.find((l) => l.source === "google_places");
    assert.ok(gp, "Google Places 5 km shop should appear in directory when key is set");
    assert.equal(gp.audience, "female");
    assert.equal(gp.rating, 4.6);
    assert.ok(gp.distanceKm <= 1);
  } finally {
    if (prevKey === undefined) delete process.env.GOOGLE_MAPS_API_KEY;
    else process.env.GOOGLE_MAPS_API_KEY = prevKey;
    setGeoFetcher(null);
  }
});

test("HTTPS Gmail webhook and Brevo API email transports work over port 443 without SMTP", async () => {
  const http = require("node:http");
  const received = [];
  const mockWebhook = http.createServer(async (req, res) => {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    received.push(JSON.parse(Buffer.concat(chunks).toString("utf8")));
    res.writeHead(200);
    res.end("ok");
  });
  await new Promise((r) => mockWebhook.listen(0, "127.0.0.1", r));
  const port = mockWebhook.address().port;
  const prevHook = process.env.GMAIL_WEBHOOK_URL;
  const prevTok = process.env.GMAIL_WEBHOOK_TOKEN;
  try {
    process.env.GMAIL_WEBHOOK_URL = `http://127.0.0.1:${port}/send`;
    process.env.GMAIL_WEBHOOK_TOKEN = "hook-secret";
    const signup = await request("/api/auth/signup", {
      method: "POST",
      body: {
        role: "customer",
        name: "Email Webhook User",
        email: "hookuser@example.in",
        password: "StrongWebhookPass123!",
        gender: "male",
        state: "West Bengal",
      },
    });
    assert.equal(signup.status, 201);
    const body = await json(signup);
    assert.equal(body.emailDelivery, "sent");
    assert.equal(received.length, 1);
    assert.equal(received[0].token, "hook-secret");
    assert.equal(received[0].to, "hookuser@example.in");
  } finally {
    if (prevHook === undefined) delete process.env.GMAIL_WEBHOOK_URL;
    else process.env.GMAIL_WEBHOOK_URL = prevHook;
    if (prevTok === undefined) delete process.env.GMAIL_WEBHOOK_TOKEN;
    else process.env.GMAIL_WEBHOOK_TOKEN = prevTok;
    await new Promise((r) => mockWebhook.close(r));
  }
});

test("cloud photo uploads persist to object storage and restore transparently after local wipe", async () => {
  const http = require("node:http");
  const objects = new Map();
  const mockCloud = http.createServer(async (req, res) => {
    const key = req.url;
    if (req.method === "PUT" || req.method === "POST") {
      assert.equal(req.headers.authorization, "Bearer cloud-photo-token");
      assert.equal(req.headers.apikey, "cloud-photo-token");
      const chunks = [];
      for await (const c of req) chunks.push(c);
      objects.set(key, Buffer.concat(chunks));
      res.writeHead(200);
      res.end("stored");
      return;
    }
    if (req.method === "GET" && objects.has(key)) {
      res.writeHead(200, { "Content-Type": "image/png" });
      res.end(objects.get(key));
      return;
    }
    res.writeHead(404);
    res.end("not found");
  });
  await new Promise((r) => mockCloud.listen(0, "127.0.0.1", r));
  const port = mockCloud.address().port;
  const prevUrl = process.env.CLOUD_BACKUP_URL;
  const prevTok = process.env.CLOUD_BACKUP_TOKEN;
  try {
    process.env.CLOUD_BACKUP_URL = `http://127.0.0.1:${port}/bucket/test.sqlite`;
    process.env.CLOUD_BACKUP_TOKEN = "cloud-photo-token";

    const ownerSignin = await request("/api/auth/login", {
      method: "POST",
      body: {
        role: "owner",
        identifier: "owner@test.example",
        password: "OwnerPass123!",
      },
    });
    assert.equal(ownerSignin.status, 200);
    const cookie = sessionCookie(ownerSignin);

    const pngBase64 =
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
    const upRes = await request("/api/uploads", {
      method: "POST",
      cookie,
      body: { dataUrl: `data:image/png;base64,${pngBase64}` },
    });
    assert.equal(upRes.status, 201);
    const upBody = await json(upRes);
    assert.ok(upBody.url.startsWith("/uploads/img-"));
    assert.equal(upBody.cloudPersisted, true);

    const fileName = path.basename(upBody.url);
    const localFile = path.join(testDir, "uploads", fileName);
    assert.ok(fs.existsSync(localFile));
    assert.ok(objects.has(`/bucket/uploads/${fileName}`));

    // Simulate Render Free ephemeral disk reset
    fs.unlinkSync(localFile);
    assert.ok(!fs.existsSync(localFile));

    const fetchRestored = await fetch(`${origin}${upBody.url}`);
    assert.equal(fetchRestored.status, 200);
    assert.equal(fetchRestored.headers.get("content-type"), "image/png");
    const bytes = Buffer.from(await fetchRestored.arrayBuffer());
    assert.deepEqual(bytes, Buffer.from(pngBase64, "base64"));
    assert.ok(fs.existsSync(localFile), "Restored cloud photo should re-cache locally");
  } finally {
    if (prevUrl === undefined) delete process.env.CLOUD_BACKUP_URL;
    else process.env.CLOUD_BACKUP_URL = prevUrl;
    if (prevTok === undefined) delete process.env.CLOUD_BACKUP_TOKEN;
    else process.env.CLOUD_BACKUP_TOKEN = prevTok;
    await new Promise((r) => mockCloud.close(r));
  }
});

test("owner claim blocks duplicates and flags phone mismatches without proof as pending_review", async () => {
  const ownerRes = await request("/api/auth/login", {
    method: "POST",
    body: {
      role: "owner",
      identifier: "owner@test.example",
      password: "OwnerPass123!",
    },
  });
  assert.equal(ownerRes.status, 200);
  const ownerCookie = sessionCookie(ownerRes);

  // Create listing with listed phone, then claim with mismatched phone and no proof -> pending_review
  const add1 = await json(
    await request("/api/directory/listings", {
      method: "POST",
      body: {
        name: "Phone Mismatch Salon",
        area: "Sector 5",
        city: "Kolkata",
        region: "West Bengal",
        pincode: "700091",
        address: "Sector 5, Salt Lake, Kolkata",
        phone: "+91 9830011223",
      },
    }),
  );
  const mismatchClaim = await request("/api/shops", {
    method: "POST",
    cookie: ownerCookie,
    body: {
      id: "shop-mismatch-claim",
      directoryId: add1.listing.id,
      name: "Phone Mismatch Salon",
      city: "Kolkata",
      area: "Sector 5",
      region: "West Bengal",
      pincode: "700091",
      address: "Sector 5, Salt Lake, Kolkata",
      phone: "+91 9999988888",
      description: "Owner registering with a different phone",
      services: ["haircut"],
    },
  });
  assert.equal(mismatchClaim.status, 201);
  const boot1 = await json(mismatchClaim);
  const shop1 = boot1.state.shops.find((s) => s.id === "shop-mismatch-claim");
  assert.equal(shop1.claimStatus, "pending_review");

  // Duplicate claim on the already-claimed add1.listing.id must be rejected with 409 Conflict
  const dupRes = await request("/api/shops", {
    method: "POST",
    cookie: ownerCookie,
    body: {
      id: "shop-dup-claim",
      directoryId: add1.listing.id,
      name: "Dup Parlour",
      city: "Kolkata",
      area: "Sector 5",
      region: "West Bengal",
      address: "Sector 5, Kolkata",
      description: "Attempt duplicate claim",
      services: ["haircut"],
    },
  });
  assert.equal(dupRes.status, 409);

  // Create another listing and claim with matching 10-digit phone -> verified
  const add2 = await json(
    await request("/api/directory/listings", {
      method: "POST",
      body: {
        name: "Phone Match Parlour",
        area: "Sector 5",
        city: "Kolkata",
        region: "West Bengal",
        pincode: "700091",
        address: "GN Block, Kolkata",
        phone: "+91 9830044556",
      },
    }),
  );
  const matchClaim = await request("/api/shops", {
    method: "POST",
    cookie: ownerCookie,
    body: {
      id: "shop-match-claim",
      directoryId: add2.listing.id,
      name: "Phone Match Parlour",
      city: "Kolkata",
      area: "Sector 5",
      region: "West Bengal",
      pincode: "700091",
      address: "GN Block, Kolkata",
      phone: "09830044556",
      description: "Owner verified via listed phone",
      services: ["haircut"],
    },
  });
  assert.equal(matchClaim.status, 201);
  const boot2 = await json(matchClaim);
  const shop2 = boot2.state.shops.find((s) => s.id === "shop-match-claim");
  assert.equal(shop2.claimStatus, "verified");
});

test("community reporting auto-hides spam at 3 reports and admin/submitter controls restore or delete", async () => {
  const prevAdminKey = process.env.ADMIN_KEY;
  process.env.ADMIN_KEY = "super-secret-admin-key";
  setGeoFetcher(async (url) => {
    if (String(url).includes("api.postalpincode.in/pincode/700091")) {
      return [{ Status: "Success", PostOffice: [{ Name: "Salt Lake Sector 5", District: "Kolkata", State: "West Bengal", Block: "Bidhannagar" }] }];
    }
    return null;
  });
  try {
    const u1 = await request("/api/auth/login", {
      method: "POST",
      body: {
        role: "customer",
        identifier: "customer@test.example",
        password: "CustomerPass123!",
      },
    });
    assert.equal(u1.status, 200);
    const c1 = sessionCookie(u1);
    const u2 = await request("/api/auth/login", {
      method: "POST",
      body: {
        role: "customer",
        identifier: "rohan@test.example",
        password: "CustomerPass123!",
      },
    });
    assert.equal(u2.status, 200);
    const c2 = sessionCookie(u2);
    const u3 = await request("/api/auth/login", {
      method: "POST",
      body: {
        role: "customer",
        identifier: "hookuser@example.in",
        password: "StrongWebhookPass123!",
      },
    });
    assert.equal(u3.status, 200);
    const c3 = sessionCookie(u3);

    const added = await json(
      await request("/api/directory/listings", {
        method: "POST",
        cookie: c1,
        body: {
          name: "Spam Test Parlour 700091",
          area: "Salt Lake",
          city: "Kolkata",
          region: "West Bengal",
          pincode: "700091",
          address: "Salt Lake Sec 5, Kolkata",
        },
      }),
    );
    const dirId = added.listing.id;

    // Report 1 succeeds; duplicate by same user returns 409
    const r1 = await request("/api/directory/report", {
      method: "POST",
      cookie: c1,
      body: { targetType: "directory", targetId: dirId, reason: "Fake or spam entry" },
    });
    assert.equal(r1.status, 201);
    assert.equal((await json(r1)).autoHidden, false);

    const r1Dup = await request("/api/directory/report", {
      method: "POST",
      cookie: c1,
      body: { targetType: "directory", targetId: dirId, reason: "Duplicate report" },
    });
    assert.equal(r1Dup.status, 409);

    // Report 2 & 3 -> 3rd report auto-hides listing
    assert.equal(
      (
        await request("/api/directory/report", {
          method: "POST",
          cookie: c2,
          body: { targetType: "directory", targetId: dirId, reason: "Fake listing" },
        })
      ).status,
      201,
    );
    const r3 = await json(
      await request("/api/directory/report", {
        method: "POST",
        cookie: c3,
        body: { targetType: "directory", targetId: dirId, reason: "Spam" },
      }),
    );
    assert.equal(r3.autoHidden, true);

    const hiddenFeed = await json(await request("/api/directory/nearby?pincode=700091"));
    assert.ok(!hiddenFeed.listings.some((l) => l.id === dirId), "Auto-hidden listing must not appear in nearby feed");

    // Admin endpoint rejects unauthorized calls, allows key-authenticated restore
    const noAdmin = await request("/api/admin/reports");
    assert.equal(noAdmin.status, 403);

    const adminList = await json(
      await fetch(`${origin}/api/admin/reports`, {
        headers: { "x-admin-key": "super-secret-admin-key" },
      }),
    );
    const repRow = adminList.reports.find((r) => r.target_id === dirId);
    assert.ok(repRow);

    const restoreRes = await fetch(`${origin}/api/admin/reports/${encodeURIComponent(repRow.id)}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-admin-key": "super-secret-admin-key",
        Origin: origin,
      },
      body: JSON.stringify({ action: "restore" }),
    });
    assert.equal(restoreRes.status, 200);

    const restoredFeed = await json(await request("/api/directory/nearby?pincode=700091"));
    assert.ok(restoredFeed.listings.some((l) => l.id === dirId), "Admin restore should make listing visible again");

    // Submitter delete: u2 rejected (403), original submitter u1 succeeds (200)
    const wrongDel = await request(`/api/directory/listings/${encodeURIComponent(dirId)}`, {
      method: "DELETE",
      cookie: c2,
    });
    assert.equal(wrongDel.status, 403);
    const ownerDel = await request(`/api/directory/listings/${encodeURIComponent(dirId)}`, {
      method: "DELETE",
      cookie: c1,
    });
    assert.equal(ownerDel.status, 200);
  } finally {
    setGeoFetcher(null);
    if (prevAdminKey === undefined) delete process.env.ADMIN_KEY;
    else process.env.ADMIN_KEY = prevAdminKey;
  }
});

test("Razorpay order creation enforces server-side pricing and verifies HMAC-SHA256 signatures", async () => {
  const crypto = require("node:crypto");
  const prevKeyId = process.env.RAZORPAY_KEY_ID;
  const prevSecret = process.env.RAZORPAY_KEY_SECRET;
  try {
    process.env.RAZORPAY_KEY_ID = "rzp_test_fade123";
    process.env.RAZORPAY_KEY_SECRET = "rzp_secret_fade456";

    const ownerSignup = await request("/api/auth/login", {
      method: "POST",
      body: {
        role: "owner",
        identifier: "owner@test.example",
        password: "OwnerPass123!",
      },
    });
    assert.equal(ownerSignup.status, 200);
    const oCookie = sessionCookie(ownerSignup);

    await request("/api/shops", {
      method: "POST",
      cookie: oCookie,
      body: {
        id: "shop-rz-studio",
        name: "Razorpay Gold Salon",
        city: "Kolkata",
        area: "Park Street",
        region: "West Bengal",
        pincode: "700016",
        address: "12 Park Street, Kolkata",
        description: "Online payment enabled salon",
        services: ["haircut"],
      },
    });
    const barberRes = await json(
      await request("/api/shops/shop-rz-studio/barbers", {
        method: "POST",
        cookie: oCookie,
        body: {
          name: "Aarav Stylist",
          email: "aarav.rz@example.in",
          employeeId: "FM-RZ-01",
          password: "RzBarberPass123!",
          gender: "male",
          specialty: "Fades",
          tier: "specialist",
        },
      }),
    );

    const custSignup = await request("/api/auth/login", {
      method: "POST",
      body: {
        role: "customer",
        identifier: "rohan@test.example",
        password: "CustomerPass123!",
      },
    });
    assert.equal(custSignup.status, 200);
    const cCookie = sessionCookie(custSignup);

    const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
    setGeoFetcher(async (url, opts) => {
      if (String(url) === "https://api.razorpay.com/v1/orders") {
        const sent = JSON.parse(opts.body);
        assert.ok(sent.amount >= 10000, "Server should charge full haircut amount in paise");
        return { id: "order_TestRz999", amount: sent.amount, currency: "INR" };
      }
      return null;
    });

    const orderRes = await request("/api/payments/razorpay/order", {
      method: "POST",
      cookie: cCookie,
      body: {
        shopId: "shop-rz-studio",
        barberId: barberRes.barber.id,
        serviceIds: ["haircut"],
        date: tomorrow,
        time: "11:00",
        price: 1, // tampered client price must be ignored
      },
    });
    assert.equal(orderRes.status, 201);
    const order = await json(orderRes);
    assert.equal(order.orderId, "order_TestRz999");
    assert.equal(order.keyId, "rzp_test_fade123");
    assert.ok(order.amountRupees >= 100);

    // Invalid signature must fail 400
    const badVerify = await request("/api/payments/razorpay/verify", {
      method: "POST",
      cookie: cCookie,
      body: {
        razorpayOrderId: "order_TestRz999",
        razorpayPaymentId: "pay_TestRz999",
        razorpaySignature: "0000deadbeef11112222333344445555666677778888",
      },
    });
    assert.equal(badVerify.status, 400);

    const validSig = crypto
      .createHmac("sha256", "rzp_secret_fade456")
      .update("order_TestRz999|pay_TestRz999")
      .digest("hex");
    const goodVerify = await request("/api/payments/razorpay/verify", {
      method: "POST",
      cookie: cCookie,
      body: {
        razorpayOrderId: "order_TestRz999",
        razorpayPaymentId: "pay_TestRz999",
        razorpaySignature: validSig,
      },
    });
    assert.equal(goodVerify.status, 201);
    const verified = await json(goodVerify);
    const appt = verified.state.appointments.find((a) => a.id === verified.id);
    assert.ok(appt);
    assert.equal(appt.paymentMethod, "razorpay");
    assert.equal(appt.paymentStatus, "paid");
    assert.equal(appt.paymentRef, "pay_TestRz999");
  } finally {
    setGeoFetcher(null);
    if (prevKeyId === undefined) delete process.env.RAZORPAY_KEY_ID;
    else process.env.RAZORPAY_KEY_ID = prevKeyId;
    if (prevSecret === undefined) delete process.env.RAZORPAY_KEY_SECRET;
    else process.env.RAZORPAY_KEY_SECRET = prevSecret;
  }
});

test("Pan-India 12-language pack serves cleanly and Wedding Squad group booking computes duration, 10% discount, slot blocking & receipt", async () => {
  const i18nRes = await request("/js/i18n.js");
  assert.equal(i18nRes.status, 200);
  const i18nSrc = await i18nRes.text();
  for (const code of ["en", "hi", "bn", "mr", "ta", "te", "kn", "ml", "gu", "pa", "or", "as"]) {
    assert.ok(i18nSrc.includes(`code: "${code}"`), `Missing Pan-India language pack: ${code}`);
  }

  const custLogin = await request("/api/auth/login", {
    method: "POST",
    body: {
      role: "customer",
      identifier: "rohan@test.example",
      password: "CustomerPass123!",
    },
  });
  assert.equal(custLogin.status, 200);
  const cCookie = sessionCookie(custLogin);
  const boot = await json(custLogin);
  const rzShop = boot.state.shops.find((s) => s.id === "shop-rz-studio");
  assert.ok(rzShop && rzShop.barberIds.length > 0);
  const barberId = rzShop.barberIds[0];

  const dayAfter = new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10);
  const groupRes = await request("/api/bookings", {
    method: "POST",
    cookie: cCookie,
    body: {
      shopId: "shop-rz-studio",
      barberId,
      serviceIds: ["haircut"],
      guestCount: 4,
      groupLabel: "Dulha / Groom Squad",
      date: dayAfter,
      time: "12:00",
      paymentMethod: "at_salon",
    },
  });
  assert.equal(groupRes.status, 201);
  const booked = await json(groupRes);
  const appt = booked.state.appointments.find((a) => a.id === booked.id);
  assert.ok(appt);
  assert.equal(appt.guestCount, 4);
  assert.equal(appt.groupLabel, "Dulha / Groom Squad");
  assert.equal(appt.promoCode, "SQUAD4");
  assert.equal(appt.durationMinutes, 4 * (booked.catalog.find((s) => s.id === "haircut")?.duration || 30));
  assert.equal(appt.discountAmount, Math.round(appt.subtotal * 0.1));
  assert.equal(appt.price, appt.subtotal - appt.discountAmount);

  // Confirm multi-hour group booking blocks intermediate slots
  const slotsAfter = await json(
    await request(`/api/shops/shop-rz-studio/slots?barberId=${barberId}&date=${dayAfter}&duration=30`, {
      cookie: cCookie,
    }),
  );
  assert.ok(!slotsAfter.slots.includes("12:00"));
  assert.ok(!slotsAfter.slots.includes("12:30"));

  const receiptRes = await json(
    await request(`/api/bookings/${encodeURIComponent(booked.id)}/receipt`, { cookie: cCookie }),
  );
  assert.equal(receiptRes.receipt.guestCount, 4);
  assert.equal(receiptRes.receipt.groupLabel, "Dulha / Groom Squad");
});

test("barber ID login handles wrong-role hints without lockouts and owner password reset unlocks & updates login", async () => {
  const ownerRes = await request("/api/auth/login", {
    method: "POST",
    body: {
      role: "owner",
      identifier: "owner@test.example",
      password: "OwnerPass123!",
    },
  });
  assert.equal(ownerRes.status, 200);
  const oCookie = sessionCookie(ownerRes);

  const created = await json(
    await request("/api/shops/shop-rz-studio/barbers", {
      method: "POST",
      cookie: oCookie,
      body: {
        name: "Dev Barber",
        email: "devbarber@example.in",
        employeeId: "FM-DEV-8899",
        password: "BarberInitialPass12!",
        gender: "male",
        specialty: "Precision Fades",
        tier: "regular",
      },
    }),
  );
  assert.equal(created.barber.employeeId, "FM-DEV-8899");

  // Typing FM-... on Owner role gives 400 hint and never triggers 429 lockout even after 9 tries
  for (let i = 0; i < 9; i += 1) {
    const wrongRole = await request("/api/auth/login", {
      method: "POST",
      body: {
        role: "owner",
        identifier: "FM-DEV-8899",
        password: "BarberInitialPass12!",
      },
    });
    assert.equal(wrongRole.status, 400);
  }

  // Case-insensitive Employee ID sign-in succeeds cleanly on Barber role
  const okLogin = await request("/api/auth/login", {
    method: "POST",
    body: {
      role: "barber",
      identifier: "fm-dev-8899",
      password: "BarberInitialPass12!",
    },
  });
  assert.equal(okLogin.status, 200);
  assert.equal((await json(okLogin)).user.role, "barber");

  // Trigger lockout (8 wrong passwords) then verify owner reset unlocks & rotates password cleanly
  for (let i = 0; i < 8; i += 1) {
    await request("/api/auth/login", {
      method: "POST",
      body: {
        role: "barber",
        identifier: "FM-DEV-8899",
        password: "WrongBarberPassword!",
      },
    });
  }
  const lockedRes = await request("/api/auth/login", {
    method: "POST",
    body: {
      role: "barber",
      identifier: "FM-DEV-8899",
      password: "BarberInitialPass12!",
    },
  });
  assert.equal(lockedRes.status, 429);

  const patchRes = await request(`/api/barbers/${encodeURIComponent(created.barber.id)}`, {
    method: "PATCH",
    cookie: oCookie,
    body: {
      name: "Dev Master Barber",
      specialty: "Skin Fades",
      tier: "specialist",
      newPassword: "NewBarberResetPass123!",
    },
  });
  assert.equal(patchRes.status, 200);

  const unlockedLogin = await request("/api/auth/login", {
    method: "POST",
    body: {
      role: "barber",
      identifier: "FM-DEV-8899",
      password: "NewBarberResetPass123!",
    },
  });
  assert.equal(unlockedLogin.status, 200);
  assert.equal((await json(unlockedLogin)).user.name, "Dev Master Barber");
});

test("Shop QR & daily Counter Code arrival, On-My-Way, Barber Hold/No-Show controls & 1-tap Start Chair", async () => {
  const ownerRes = await request("/api/auth/login", {
    method: "POST",
    body: { role: "owner", identifier: "owner@test.example", password: "OwnerPass123!" },
  });
  assert.equal(ownerRes.status, 200);
  const oBoot = await json(ownerRes);

  const shopCodeInfo = oBoot.state.shopCheckinCodes?.["shop-rz-studio"];
  assert.ok(shopCodeInfo && /^\d{4}$/.test(shopCodeInfo.deskCode) && shopCodeInfo.qrToken);

  const barberLogin = await request("/api/auth/login", {
    method: "POST",
    body: { role: "barber", identifier: "FM-DEV-8899", password: "NewBarberResetPass123!" },
  });
  assert.equal(barberLogin.status, 200);
  const bCookie = sessionCookie(barberLogin);
  const bBoot = await json(barberLogin);
  assert.ok(bBoot.state.shopCheckinCodes?.["shop-rz-studio"]);

  const custRes = await request("/api/auth/login", {
    method: "POST",
    body: { role: "customer", identifier: "rohan@test.example", password: "CustomerPass123!" },
  });
  assert.equal(custRes.status, 200);
  const cCookie = sessionCookie(custRes);
  const cBoot = await json(custRes);
  // Customer must never see shop secrets/codes in bootstrap
  assert.equal(Object.keys(cBoot.state.shopCheckinCodes || {}).length, 0);

  const barberId = bBoot.user.id;
  let openDate = "";
  let openSlots = [];
  for (let offset = 1; offset <= 7; offset += 1) {
    const candidateDate = new Date(Date.now() + offset * 86400000).toISOString().slice(0, 10);
    const slotRes = await json(
      await request(`/api/shops/shop-rz-studio/slots?barberId=${barberId}&date=${candidateDate}&duration=30`, {
        cookie: cCookie,
      }),
    );
    if ((slotRes.slots || []).length >= 8) {
      openDate = candidateDate;
      openSlots = slotRes.slots;
      break;
    }
  }
  assert.ok(openDate && openSlots.length >= 8);

  const bookARes = await request("/api/bookings", {
    method: "POST",
    cookie: cCookie,
    body: { shopId: "shop-rz-studio", barberId, serviceIds: ["haircut"], date: openDate, time: openSlots[0], paymentMethod: "at_salon" },
  });
  assert.equal(bookARes.status, 201);
  const bookA = await json(bookARes);

  const bookBRes = await request("/api/bookings", {
    method: "POST",
    cookie: cCookie,
    body: { shopId: "shop-rz-studio", barberId, serviceIds: ["haircut"], date: openDate, time: openSlots[4], paymentMethod: "at_salon" },
  });
  assert.equal(bookBRes.status, 201);
  const bookB = await json(bookBRes);

  // Confirm both appointments as barber
  assert.equal((await request(`/api/bookings/${bookA.id}`, { method: "PATCH", cookie: bCookie, body: { status: "confirmed" } })).status, 200);
  assert.equal((await request(`/api/bookings/${bookB.id}`, { method: "PATCH", cookie: bCookie, body: { status: "confirmed" } })).status, 200);

  // Wrong code & wrong QR token rejected with 400
  const badCode = await request(`/api/bookings/${bookA.id}/arrive`, {
    method: "POST",
    cookie: cCookie,
    body: { deskCode: shopCodeInfo.deskCode === "0000" ? "1111" : "0000" },
  });
  assert.equal(badCode.status, 400);

  const badQr = await request("/api/bookings/arrive-by-shop", {
    method: "POST",
    cookie: cCookie,
    body: { shopId: "shop-rz-studio", token: "wrong-qr-token" },
  });
  assert.equal(badQr.status, 400);

  // Customer sends On My Way (+5m) for bookB while Barber places bookB on 10m hold
  const onWay = await json(
    await request(`/api/bookings/${bookB.id}/on-my-way`, {
      method: "POST",
      cookie: cCookie,
      body: { minutes: 5 },
    }),
  );
  assert.equal(onWay.state.appointments.find((a) => a.id === bookB.id).etaDelayMinutes, 5);

  const held = await json(
    await request(`/api/bookings/${bookB.id}/hold`, {
      method: "POST",
      cookie: bCookie,
      body: { minutes: 10 },
    }),
  );
  assert.equal(held.state.appointments.find((a) => a.id === bookB.id).holdMinutes, 10);
  assert.ok(held.state.appointments.find((a) => a.id === bookB.id).holdUntil);

  // Customer arrives at shop via rotating Shop QR URL -> clears hold, marks arrivedAt, allows 1-tap Start Chair without PIN
  const qrArrived = await json(
    await request("/api/bookings/arrive-by-shop", {
      method: "POST",
      cookie: cCookie,
      body: { shopId: "shop-rz-studio", token: shopCodeInfo.qrToken },
    }),
  );
  const arrivedRow = qrArrived.state.appointments.find((a) => a.id === bookA.id);
  assert.ok(arrivedRow.arrivedAt);
  assert.equal(arrivedRow.arrivalMethod, "qr");

  // Queue info shows bookB is 1 ahead behind bookA
  const bookBRow = qrArrived.state.appointments.find((a) => a.id === bookB.id);
  assert.ok(bookBRow.queueInfo && bookBRow.queueInfo.aheadCount >= 1);

  // Barber starts chair in 1 tap without passing 4-digit PIN
  const startChair = await request(`/api/bookings/${bookA.id}/checkin`, {
    method: "POST",
    cookie: bCookie,
    body: {},
  });
  assert.equal(startChair.status, 200);
  const startedData = await json(startChair);
  assert.equal(startedData.state.appointments.find((a) => a.id === bookA.id).status, "in_progress");

  // Barber marks unarrived bookB as No-Show -> cancels & frees openSlots[4]
  const noShowRes = await json(
    await request(`/api/bookings/${bookB.id}/no-show`, {
      method: "POST",
      cookie: bCookie,
      body: {},
    }),
  );
  const freedRow = noShowRes.state.appointments.find((a) => a.id === bookB.id);
  assert.equal(freedRow.status, "cancelled");
  assert.equal(freedRow.noShow, true);

  // Verify daily deskCode works via /arrive endpoint on a booking at the freed slot
  const bookCRes = await request("/api/bookings", {
    method: "POST",
    cookie: cCookie,
    body: { shopId: "shop-rz-studio", barberId, serviceIds: ["haircut"], date: openDate, time: openSlots[4], paymentMethod: "at_salon" },
  });
  assert.equal(bookCRes.status, 201);
  const bookC = await json(bookCRes);
  await request(`/api/bookings/${bookC.id}`, { method: "PATCH", cookie: bCookie, body: { status: "confirmed" } });
  const deskRes = await json(
    await request(`/api/bookings/${bookC.id}/arrive`, {
      method: "POST",
      cookie: cCookie,
      body: { deskCode: shopCodeInfo.deskCode },
    }),
  );
  assert.equal(deskRes.state.appointments.find((a) => a.id === bookC.id).arrivalMethod, "desk_code");
});

test("Historical barber service averages compute after 3+ completions and expose Express/Detail tags", async () => {
  const barberLogin = await request("/api/auth/login", {
    method: "POST",
    body: { role: "barber", identifier: "FM-DEV-8899", password: "NewBarberResetPass123!" },
  });
  const bCookie = sessionCookie(barberLogin);
  const bBoot = await json(barberLogin);
  const barberId = bBoot.user.id;

  const custRes = await request("/api/auth/login", {
    method: "POST",
    body: { role: "customer", identifier: "rohan@test.example", password: "CustomerPass123!" },
  });
  const cCookie = sessionCookie(custRes);
  const svc = bBoot.catalog.find((s) => s.id === "haircut") || bBoot.catalog[0];

  let openDate = "";
  let openSlots = [];
  for (let offset = 3; offset <= 10; offset += 1) {
    const candidateDate = new Date(Date.now() + offset * 86400000).toISOString().slice(0, 10);
    const slotRes = await json(
      await request(`/api/shops/shop-rz-studio/slots?barberId=${barberId}&date=${candidateDate}&duration=${svc.duration}`, {
        cookie: cCookie,
      }),
    );
    if ((slotRes.slots || []).length >= 10) {
      openDate = candidateDate;
      openSlots = slotRes.slots;
      break;
    }
  }
  assert.ok(openDate && openSlots.length >= 10);

  const times = [openSlots[0], openSlots[4], openSlots[8]];
  let latestBoot = null;
  for (let i = 0; i < times.length; i += 1) {
    const bookedRes = await request("/api/bookings", {
      method: "POST",
      cookie: cCookie,
      body: { shopId: "shop-rz-studio", barberId, serviceIds: [svc.id], date: openDate, time: times[i], paymentMethod: "at_salon" },
    });
    assert.equal(bookedRes.status, 201);
    const booked = await json(bookedRes);
    await request(`/api/bookings/${booked.id}`, { method: "PATCH", cookie: bCookie, body: { status: "confirmed" } });
    const row = db.prepare("SELECT checkin_code FROM appointments WHERE id = ?").get(booked.id);
    assert.ok(row && row.checkin_code);
    await request(`/api/bookings/${booked.id}/checkin`, {
      method: "POST",
      cookie: bCookie,
      body: { code: row.checkin_code },
    });
    // Backdate checked_in_at by 12 minutes so actual duration computes ~12 min vs listed >=20 min
    const twelveMinsAgo = new Date(Date.now() - 12 * 60000).toISOString();
    db.prepare("UPDATE appointments SET checked_in_at = ? WHERE id = ?").run(twelveMinsAgo, booked.id);

    const compRes = await json(
      await request(`/api/bookings/${booked.id}`, {
        method: "PATCH",
        cookie: bCookie,
        body: { status: "completed" },
      }),
    );
    latestBoot = compRes;
    if (i < 2) {
      assert.equal(compRes.state.barberServiceStats[`${barberId}::${svc.id}`], undefined);
    }
  }

  const stat = latestBoot.state.barberServiceStats[`${barberId}::${svc.id}`];
  assert.ok(stat, "Expected barberServiceStats after 3 completed visits");
  assert.equal(stat.sampleCount, 3);
  assert.ok(stat.avgMinutes >= 11 && stat.avgMinutes <= 14, `Expected ~12 min avg, got ${stat.avgMinutes}`);
  assert.equal(stat.speedTag, "express");

  const summary = latestBoot.state.barberSpeedSummary[barberId];
  assert.ok(summary && summary.sampleCount === 3 && summary.speedTag === "express");
});

test("Bump-next late customer behind active chair, Walk-in queue, +15m delay buffer, late QR recovery, Style Note & Kiosk", async () => {
  const ownerRes = await request("/api/auth/login", {
    method: "POST",
    body: { role: "owner", identifier: "owner@test.example", password: "OwnerPass123!" },
  });
  const oCookie = sessionCookie(ownerRes);
  const oBoot = await json(ownerRes);
  const initialQrToken = oBoot.state.shopCheckinCodes["shop-rz-studio"].qrToken;

  const barberLogin = await request("/api/auth/login", {
    method: "POST",
    body: { role: "barber", identifier: "FM-DEV-8899", password: "NewBarberResetPass123!" },
  });
  const bCookie = sessionCookie(barberLogin);
  const bBoot = await json(barberLogin);
  const barberId = bBoot.user.id;

  const custRes = await request("/api/auth/login", {
    method: "POST",
    body: { role: "customer", identifier: "rohan@test.example", password: "CustomerPass123!" },
  });
  const cCookie = sessionCookie(custRes);

  // Use a guaranteed today-compatible or future open day for bump-next + walkin + style note
  let openDate = "";
  let openSlots = [];
  for (let offset = 1; offset <= 10; offset += 1) {
    const candidateDate = new Date(Date.now() + offset * 86400000).toISOString().slice(0, 10);
    const slotRes = await json(
      await request(`/api/shops/shop-rz-studio/slots?barberId=${barberId}&date=${candidateDate}&duration=30`, {
        cookie: cCookie,
      }),
    );
    if ((slotRes.slots || []).length >= 8) {
      openDate = candidateDate;
      openSlots = slotRes.slots;
      break;
    }
  }
  assert.ok(openDate && openSlots.length >= 8);

  const lateBook = await json(
    await request("/api/bookings", {
      method: "POST",
      cookie: cCookie,
      body: { shopId: "shop-rz-studio", barberId, serviceIds: ["haircut"], date: openDate, time: openSlots[0], paymentMethod: "at_salon" },
    }),
  );
  const nextBook = await json(
    await request("/api/bookings", {
      method: "POST",
      cookie: cCookie,
      body: { shopId: "shop-rz-studio", barberId, serviceIds: ["haircut"], date: openDate, time: openSlots[4], paymentMethod: "at_salon" },
    }),
  );
  await request(`/api/bookings/${lateBook.id}`, { method: "PATCH", cookie: bCookie, body: { status: "confirmed" } });
  await request(`/api/bookings/${nextBook.id}`, { method: "PATCH", cookie: bCookie, body: { status: "confirmed" } });

  // Barber checks in nextBook early because lateBook customer didn't arrive on time
  const rowNext = db.prepare("SELECT checkin_code FROM appointments WHERE id = ?").get(nextBook.id);
  await request(`/api/bookings/${nextBook.id}/checkin`, { method: "POST", cookie: bCookie, body: { code: rowNext.checkin_code } });

  // Barber shifts lateBook immediately behind active chair
  const bumped = await json(
    await request(`/api/bookings/${lateBook.id}/bump-next`, { method: "POST", cookie: bCookie, body: {} }),
  );
  const bumpedAppt = bumped.state.appointments.find((a) => a.id === lateBook.id);
  assert.equal(bumpedAppt.status, "confirmed");
  assert.equal(bumpedAppt.bumpedFromTime, openSlots[0]);
  assert.ok(bumpedAppt.time > openSlots[0]);

  // Save style memory note on completed/in_progress session
  const styleSaved = await json(
    await request(`/api/bookings/${nextBook.id}`, {
      method: "PATCH",
      cookie: bCookie,
      body: { status: "completed", styleNote: "#1.5 mid skin fade, sharp beard" },
    }),
  );
  assert.equal(styleSaved.state.appointments.find((a) => a.id === nextBook.id).styleNote, "#1.5 mid skin fade, sharp beard");

  // Barber adds +15m queue delay buffer & Walk-In Guest
  const bufRes = await json(
    await request(`/api/barbers/${barberId}/delay-buffer`, { method: "POST", cookie: bCookie, body: { minutes: 15 } }),
  );
  assert.equal(bufRes.user.delayBufferMinutes, 15);

  const walkRes = await json(
    await request("/api/shops/shop-rz-studio/walkin", {
      method: "POST",
      cookie: bCookie,
      body: { guestName: "Suresh Walkin", guestPhone: "9876543210", barberId, serviceId: "haircut" },
    }),
  );
  assert.equal(walkRes.state.appointments.find((a) => a.id === walkRes.id).isWalkin, true);

  // Kiosk endpoint validates token and rejects wrong token
  const badKiosk = await request(`/api/kiosk?shopId=shop-rz-studio&token=invalid-token`);
  assert.equal(badKiosk.status, 403);
  const okKiosk = await request(`/api/kiosk?shopId=shop-rz-studio&token=${encodeURIComponent(initialQrToken)}`);
  assert.equal(okKiosk.status, 200);
  const kioskData = await json(okKiosk);
  assert.equal(kioskData.shopName, "Razorpay Gold Salon");
  assert.ok(Array.isArray(kioskData.queue) && kioskData.queue.some((q) => q.isWalkin));

  // Late Recovery flow: simulate a missed today no_show booking -> arrive-by-shop returns 409 recoveryEligible -> recover-late -> accept-recovery
  const today = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, "0")}-${String(new Date().getDate()).padStart(2, "0")}`;
  const recBookRes = await json(
    await request("/api/shops/shop-rz-studio/walkin", {
      method: "POST",
      cookie: cCookie,
      body: { token: initialQrToken, barberId, serviceId: "haircut" },
    }),
  );
  db.prepare("UPDATE appointments SET date=?, time='09:05', status='cancelled', no_show=1, arrived_at=NULL WHERE id=?").run(today, recBookRes.id);
  const tryArrive = await request("/api/bookings/arrive-by-shop", {
    method: "POST",
    cookie: cCookie,
    body: { shopId: "shop-rz-studio", token: initialQrToken },
  });
  assert.equal(tryArrive.status, 409);
  const recPrompt = await json(tryArrive);
  assert.equal(recPrompt.recoveryEligible, true);
  assert.equal(recPrompt.appointmentId, recBookRes.id);

  await request(`/api/bookings/${recBookRes.id}/recover-late`, {
    method: "POST",
    cookie: cCookie,
    body: { token: initialQrToken },
  });
  const accepted = await json(
    await request(`/api/bookings/${recBookRes.id}/accept-recovery`, {
      method: "POST",
      cookie: bCookie,
      body: {},
    }),
  );
  const recoveredAppt = accepted.state.appointments.find((a) => a.id === recBookRes.id);
  assert.equal(recoveredAppt.status, "confirmed");
  assert.equal(recoveredAppt.lateRecoveryStatus, "recovered");

  // Rotate Shop QR invalidates old QR token
  const rotated = await json(
    await request("/api/shops/shop-rz-studio/reset-qr", { method: "POST", cookie: oCookie, body: {} }),
  );
  assert.notEqual(rotated.state.shopCheckinCodes["shop-rz-studio"].qrToken, initialQrToken);
});

test("Partner Commission Ledger, Credit-Limit Auto-Pause, Settlement, Pro Pass, Happy Hour & Loyalty Rewards", async () => {
  const ownerRes = await request("/api/auth/login", {
    method: "POST",
    body: { role: "owner", identifier: "owner@test.example", password: "OwnerPass123!" },
  });
  const oCookie = sessionCookie(ownerRes);
  const oBoot = await json(ownerRes);

  const custRes = await request("/api/auth/login", {
    method: "POST",
    body: { role: "customer", identifier: "rohan@test.example", password: "CustomerPass123!" },
  });
  const cCookie = sessionCookie(custRes);

  const barberLogin = await request("/api/auth/login", {
    method: "POST",
    body: { role: "barber", identifier: "FM-DEV-8899", password: "NewBarberResetPass123!" },
  });
  const bCookie = sessionCookie(barberLogin);
  const bBoot = await json(barberLogin);
  const barberId = bBoot.user.id;

  const prevAdminKey = process.env.ADMIN_KEY;
  process.env.ADMIN_KEY = "test-billing-admin-key";
  try {
    // Unauthorized owner attempt to change commission rate/creditLimit via PUT /api/state or billing-plan without admin key is ignored/rejected
    await request("/api/owner/billing-plan", {
      method: "POST",
      cookie: oCookie,
      body: { billingPlan: "per_booking", rate: 1, creditLimit: 10000 },
    });
    const nonAdminBilling = await json(await request("/api/owner/billing", { cookie: oCookie }));
    assert.equal(nonAdminBilling.ownerBilling.rate, 3);
    assert.equal(nonAdminBilling.ownerBilling.creditLimit, 500);

    // Admin sets credit limit to ₹100 with 5% rate and test pause when Pay-at-Shop commission exceeds ₹100
    await request("/api/owner/billing-plan", {
      method: "POST",
      cookie: oCookie,
      headers: { "x-admin-key": "test-billing-admin-key" },
      body: { billingPlan: "per_booking", rate: 5, creditLimit: 100 },
    });

    // Insert an unpaid overdue cash_fee above ₹100 limit and check booking block for at_salon
    db.prepare(
      "INSERT INTO commission_ledger (id,owner_id,shop_id,appointment_id,entry_type,amount,note,created_at) VALUES (?,?,?,?,?,?,?,?)",
    ).run("led_test_overlimit", oBoot.user.id, "shop-rz-studio", "", "cash_fee", 150, "Test Pay-at-Shop dues", new Date().toISOString());

    let openDate = "";
    let openSlots = [];
    for (let offset = 1; offset <= 10; offset += 1) {
      const candidateDate = new Date(Date.now() + offset * 86400000).toISOString().slice(0, 10);
      const dayName = new Date(`${candidateDate}T12:00:00`).toLocaleDateString("en-US", { weekday: "short" }).toLowerCase();
      const slotRes = await json(
        await request(`/api/shops/shop-rz-studio/slots?barberId=${barberId}&date=${candidateDate}&duration=30`, { cookie: cCookie }),
      );
      if (["tue", "wed", "thu"].includes(dayName) && (slotRes.slots || []).includes("13:00")) {
        openDate = candidateDate;
        openSlots = slotRes.slots;
        break;
      }
      if (!openDate && (slotRes.slots || []).length >= 2) {
        openDate = candidateDate;
        openSlots = slotRes.slots;
      }
    }
    assert.ok(openDate && openSlots.length >= 2);

    const blockedCash = await request("/api/bookings", {
      method: "POST",
      cookie: cCookie,
      body: { shopId: "shop-rz-studio", barberId, serviceIds: ["haircut"], date: openDate, time: openSlots[0], paymentMethod: "at_salon" },
    });
    assert.equal(blockedCash.status, 400);

    // Customer can still book via online upi_intent preview even when Pay at Salon is paused
    const onlineAllowed = await request("/api/bookings", {
      method: "POST",
      cookie: cCookie,
      body: { shopId: "shop-rz-studio", barberId, serviceIds: ["haircut"], date: openDate, time: openSlots[0], paymentMethod: "upi_intent" },
    });
    assert.equal(onlineAllowed.status, 201);

    // Unverified owner self-settlement is rejected with 403; verified admin settlement succeeds
    const billingBefore = await json(await request("/api/owner/billing", { cookie: oCookie }));
    assert.equal(billingBefore.ownerBilling.payAtSalonPaused, true);

    const unverifiedSettle = await request("/api/owner/commission/settle", { method: "POST", cookie: oCookie, body: {} });
    assert.equal(unverifiedSettle.status, 403);

    const settled = await json(
      await request("/api/owner/commission/settle", {
        method: "POST",
        cookie: oCookie,
        headers: { "x-admin-key": "test-billing-admin-key" },
        body: {},
      }),
    );
    assert.equal(settled.state.ownerBilling.payAtSalonPaused, false);

    const bookingDay = new Date(`${openDate}T12:00:00`).toLocaleDateString("en-US", { weekday: "short" }).toLowerCase();
    const hhTime = openSlots.includes("13:00") ? "13:00" : openSlots[1];
    await request("/api/shops/shop-rz-studio/happy-hour", {
      method: "PUT",
      cookie: oCookie,
      body: { enabled: true, discount: 20, days: [bookingDay], start: "09:00", end: "20:00" },
    });

    // Give customer 100 loyalty points cleanly and verify -₹50 deduction + Happy Hour stacking
    db.prepare("UPDATE users SET loyalty_points = 100 WHERE email = ?").run("rohan@test.example");
    const hhLoyaltyBook = await json(
      await request("/api/bookings", {
        method: "POST",
        cookie: cCookie,
        body: { shopId: "shop-rz-studio", barberId, serviceIds: ["haircut"], date: openDate, time: hhTime, paymentMethod: "at_salon", useLoyaltyReward: true },
      }),
    );
    const hhRow = hhLoyaltyBook.state.appointments.find((a) => a.id === hhLoyaltyBook.id);
    assert.ok(hhRow.happyHourDiscount > 0, "Expected Happy Hour discount applied");
    assert.equal(hhRow.loyaltyDiscountUsed, 50);
    assert.equal(hhLoyaltyBook.user.loyaltyPoints, 0);

    // Unverified owner Pro Pass upgrade fails with 403; admin-approved Pro Monthly Pass succeeds
    const unverifiedPro = await request("/api/owner/billing-plan", {
      method: "POST",
      cookie: oCookie,
      body: { billingPlan: "monthly_pro" },
    });
    assert.equal(unverifiedPro.status, 403);

    const proRes = await json(
      await request("/api/owner/billing-plan", {
        method: "POST",
        cookie: oCookie,
        headers: { "x-admin-key": "test-billing-admin-key" },
        body: { billingPlan: "monthly_pro", rate: 3, creditLimit: 500 },
      }),
    );
    assert.equal(proRes.state.ownerBilling.billingPlan, "monthly_pro");
    assert.equal(proRes.state.ownerBilling.rate, 0);
  } finally {
    if (prevAdminKey === undefined) delete process.env.ADMIN_KEY;
    else process.env.ADMIN_KEY = prevAdminKey;
  }
});

async function testSignup(role, name, email, password, extra = {}) {
  const res = await request("/api/auth/signup", {
    method: "POST",
    body: { role, name, email, password, ...extra },
  });
  const body = await json(res);
  assert.equal(res.status, 201, `Expected 201 signup for ${email}: ${JSON.stringify(body)}`);
  return { cookie: sessionCookie(res), body };
}

async function testLogin(role, identifier, password) {
  const res = await request("/api/auth/login", {
    method: "POST",
    body: { role, identifier, password },
  });
  assert.equal(res.status, 200);
  return sessionCookie(res);
}

async function testCreateShop(ownerCookie, ownerBoot, id, name) {
  const nextState = structuredClone(ownerBoot.state);
  nextState.shops.push({
    id,
    ownerId: ownerBoot.user.id,
    name,
    city: "Jaipur",
    area: "Vaishali Nagar",
    region: "Rajasthan",
    address: "Saket Market, Jaipur",
    phone: "9811002233",
    description: `${name} flagship studio.`,
    photo: "",
    workPhotos: [],
    lat: 26.9124,
    lng: 75.7873,
    open: "09:00–21:00",
    openTime: "09:00",
    closeTime: "21:00",
    closedDays: [],
    services: ["haircut", "beardshape", "layercut"],
    servicePrices: {},
    barberIds: [],
  });
  nextState.shopStaff[id] = [];
  const res = await request("/api/state", { method: "PUT", cookie: ownerCookie, body: { state: nextState } });
  const body = await json(res);
  assert.equal(res.status, 200, `Expected 200 shop create for ${id}: ${JSON.stringify(body)}`);
  return body.state;
}

async function testCreateBarber(ownerCookie, shopId, name, email, password, opts = {}) {
  const employeeId = `FM-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
  const res = await request(`/api/shops/${shopId}/barbers`, {
    method: "POST",
    cookie: ownerCookie,
    body: {
      name,
      email,
      employeeId,
      password,
      specialty: "Skin Fades",
      gender: opts.gender !== undefined ? opts.gender : "male",
      tier: opts.tier || "regular",
      base: 18000,
      commission: 3000,
    },
  });
  const body = await json(res);
  assert.equal(res.status, 201, `Expected 201 barber for ${email}: ${JSON.stringify(body)}`);
  return body.barber;
}

test("22. Double-sided referral, 1-tap tip jar, EOD register & overdue nudge", async () => {
  clearRateLimits();
  const { cookie: oCookie, body: oBoot } = await testSignup("owner", "EOD Refer Owner", "eod.owner@test.example", "StrongPass1!");
  await testCreateShop(oCookie, oBoot, "shop-eod-ref", "EOD Studio");
  const barber = await testCreateBarber(oCookie, "shop-eod-ref", "EOD Barber", "eod.barber@test.example", "BarberPass1!");
  const bCookie = await testLogin("barber", barber.employeeId, "BarberPass1!");

  const { cookie: refCookie, body: refBoot } = await testSignup("customer", "Referrer Raj", "raj.ref@test.example", "CustomerPass1!", {
    gender: "male",
    location: "Delhi NCR",
  });
  const refCode = refBoot.user.referralCode;
  assert.ok(refCode && refCode.length >= 6, "Referrer must get unique referral code");

  const { cookie: friendCookie, body: friendBoot } = await testSignup("customer", "Referred Amit", "amit.ref@test.example", "CustomerPass1!", {
    gender: "male",
    location: "Delhi NCR",
    referralCode: refCode,
  });
  assert.equal(friendBoot.user.loyaltyPoints, 0, "Points must NOT unlock before first QR/chair verified visit");

  const today = new Date().toISOString().slice(0, 10);
  const slotRes = await json(await request(`/api/shops/shop-eod-ref/slots?barberId=${barber.id}&date=${today}&duration=30`, { cookie: friendCookie }));
  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const pickDate = (slotRes.slots || []).length ? today : tomorrow;
  const pickSlots = (slotRes.slots || []).length
    ? slotRes.slots
    : (await json(await request(`/api/shops/shop-eod-ref/slots?barberId=${barber.id}&date=${tomorrow}&duration=30`, { cookie: friendCookie }))).slots;
  assert.ok(pickSlots.length > 0);

  const bookRes = await json(await request("/api/bookings", {
    method: "POST",
    cookie: friendCookie,
    body: { shopId: "shop-eod-ref", barberId: barber.id, serviceIds: ["haircut"], date: pickDate, time: pickSlots[0], paymentMethod: "at_salon" },
  }));
  const appt = bookRes.state.appointments.find((a) => a.id === bookRes.id);

  await request(`/api/bookings/${bookRes.id}`, { method: "PATCH", cookie: bCookie, body: { status: "confirmed" } });
  await request(`/api/bookings/${bookRes.id}/checkin`, { method: "POST", cookie: bCookie, body: { code: appt.checkinCode } });
  const completedRes = await json(await request(`/api/bookings/${bookRes.id}`, {
    method: "PATCH",
    cookie: bCookie,
    body: { status: "completed", paymentStatus: "paid" },
  }));
  assert.ok(completedRes.state, `Expected state on complete: ${JSON.stringify(completedRes)}`);
  assert.equal(completedRes.state.appointments.find((a) => a.id === bookRes.id).status, "completed");

  const friendAfter = await json(await request("/api/bootstrap", { cookie: friendCookie }));
  const refAfter = await json(await request("/api/bootstrap", { cookie: refCookie }));
  assert.ok(friendAfter.user.loyaltyPoints >= 120, "Referred customer gets +20 visit pts + +100 referral pts");
  assert.ok(refAfter.user.loyaltyPoints >= 100, "Referrer gets +100 pts after friend completes verified cut");

  // 1-Tap Digital Tip Jar
  const tipRes = await json(await request(`/api/bookings/${bookRes.id}/tip`, { method: "POST", cookie: friendCookie, body: { amount: 50 } }));
  const tippedAppt = tipRes.state.appointments.find((a) => a.id === bookRes.id);
  assert.equal(tippedAppt.tipAmount, 50);

  // Overdue trim nudge (simulate 30 days ago completion)
  const oldDate = new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);
  db.prepare("UPDATE appointments SET date=? WHERE id=?").run(oldDate, bookRes.id);
  const friendNudge = await json(await request("/api/bootstrap", { cookie: friendCookie }));
  assert.ok(friendNudge.state.overdueNudge && friendNudge.state.overdueNudge.daysSince >= 25, "Customer sees 25+ day overdue nudge");
  const barberOverdue = await json(await request("/api/bootstrap", { cookie: bCookie }));
  assert.ok((barberOverdue.state.overdueClients || []).some((c) => c.customerName === "Referred Amit"), "Barber sees overdue regular");

  // EOD Register
  db.prepare("UPDATE appointments SET date=? WHERE id=?").run(today, bookRes.id);
  const eodRes = await json(await request(`/api/owner/eod-register?date=${today}`, { cookie: oCookie }));
  assert.equal(eodRes.eodRegister.tipsTotal, 50);
  assert.ok(eodRes.eodRegister.cashCollected >= 199);
});

test("23. Split-Chair 2-barber express, Prepaid 5-Visit Pack, Tier & Home Visit", async () => {
  const { cookie: oCookie, body: oBoot } = await testSignup("owner", "Dynamic Owner", "dyn.owner@test.example", "StrongPass1!");
  await testCreateShop(oCookie, oBoot, "shop-dyn-pack", "Dyn Studio");
  const barber1 = await testCreateBarber(oCookie, "shop-dyn-pack", "Senior Vicky", "vicky.dyn@test.example", "BarberPass1!", { tier: "specialist" });
  const barber2 = await testCreateBarber(oCookie, "shop-dyn-pack", "Regular Sam", "sam.dyn@test.example", "BarberPass1!", { tier: "regular" });

  await request("/api/shops/shop-dyn-pack/pricing-rules", {
    method: "PUT",
    cookie: oCookie,
    body: { tierPricingEnabled: true, tierSurchargeSpecialist: 100, peakTokenEnabled: true, peakTokenAmount: 50, homeVisitEnabled: true, homeVisitFee: 299 },
  });

  const { cookie: cCookie } = await testSignup("customer", "Pack Buyer", "pack.buyer@test.example", "CustomerPass1!", { gender: "male", location: "Delhi NCR" });
  const packRes = await json(await request("/api/packs/buy", { method: "POST", cookie: cCookie, body: { shopId: "shop-dyn-pack", serviceId: "haircut" } }));
  const pack = packRes.state.visitPacks.find((p) => p.id === packRes.id);
  assert.ok(pack);
  assert.equal(pack.status, "pending", "Unverified pack buy must start pending owner/payment approval");
  assert.equal(pack.totalVisits, 5);
  assert.equal(pack.remainingVisits, 5);

  const date1 = new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10);
  const slots1 = (await json(await request(`/api/shops/shop-dyn-pack/slots?barberId=${barber1.id}&date=${date1}&duration=30`, { cookie: cCookie }))).slots;
  const pickSlot = slots1.find((s) => s >= "17:00") || slots1[0];

  // Unapproved pending pack cannot be redeemed yet (must fail 400)
  const pendingAttempt = await request("/api/bookings", {
    method: "POST",
    cookie: cCookie,
    body: {
      shopId: "shop-dyn-pack",
      barberId: barber1.id,
      serviceIds: ["haircut"],
      date: date1,
      time: pickSlot,
      packId: pack.id,
    },
  });
  assert.equal(pendingAttempt.status, 400);

  // Owner confirms counter payment -> pack becomes active
  const approvedPackRes = await request(`/api/packs/${pack.id}`, {
    method: "PATCH",
    cookie: oCookie,
    body: { status: "active" },
  });
  assert.equal(approvedPackRes.status, 200);

  // Redeem Pack + Tier Specialist + Home Visit + Reference Look
  const packBook = await json(await request("/api/bookings", {
    method: "POST",
    cookie: cCookie,
    body: {
      shopId: "shop-dyn-pack",
      barberId: barber1.id,
      serviceIds: ["haircut"],
      date: date1,
      time: pickSlot,
      packId: pack.id,
      isHomeVisit: true,
      homeAddress: "Flat 402, Saket Block D, New Delhi",
      referenceLabel: "Low Drop Fade",
      referencePhoto: "https://example.com/look.jpg",
    },
  }));
  const bookedPackAppt = packBook.state.appointments.find((a) => a.id === packBook.id);
  assert.equal(bookedPackAppt.packId, pack.id);
  assert.equal(bookedPackAppt.isHomeVisit, true);
  assert.equal(bookedPackAppt.referenceLabel, "Low Drop Fade");
  assert.equal(packBook.state.visitPacks.find((p) => p.id === pack.id).remainingVisits, 4);

  // Split-Chair simultaneous 2 barbers at the next date + verify Tier Surcharge on specialist without pack
  const date2 = new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10);
  const s1 = (await json(await request(`/api/shops/shop-dyn-pack/slots?barberId=${barber1.id}&date=${date2}&duration=30`, { cookie: cCookie }))).slots;
  const s2 = (await json(await request(`/api/shops/shop-dyn-pack/slots?barberId=${barber2.id}&date=${date2}&duration=30`, { cookie: cCookie }))).slots;
  const commonSlot = s1.find((t) => s2.includes(t));
  assert.ok(commonSlot);

  const splitRes = await json(await request("/api/bookings", {
    method: "POST",
    cookie: cCookie,
    body: {
      shopId: "shop-dyn-pack",
      barberId: barber1.id,
      secondBarberId: barber2.id,
      guestCount: 2,
      splitChair: true,
      serviceIds: ["haircut"],
      date: date2,
      time: commonSlot,
      paymentMethod: "at_salon",
    },
  }));
  const specAppt = splitRes.state.appointments.find((a) => a.id === splitRes.id);
  assert.ok(specAppt.splitGroupId, "Expected shared splitGroupId");
  const childTwin = splitRes.state.appointments.filter((a) => a.splitGroupId === specAppt.splitGroupId);
  assert.equal(childTwin.length, 2, "Split-Chair creates paired simultaneous bookings across 2 barbers");
  assert.equal(childTwin[0].time, childTwin[1].time);
  assert.notEqual(childTwin[0].barberId, childTwin[1].barberId);
  assert.equal(specAppt.tierSurcharge, 100, "Specialist Seat 1 gets ₹100 surcharge while Regular Seat 2 gets ₹0");
  const seat2Appt = childTwin.find((a) => a.id !== splitRes.id);
  assert.equal(seat2Appt.tierSurcharge, 0);
});

test("24. Hygiene verified check & Barber Before/After Portfolio CRUD + auth", async () => {
  const { cookie: oCookie, body: oBoot } = await testSignup("owner", "Portfolio Owner", "port.owner@test.example", "StrongPass1!");
  await testCreateShop(oCookie, oBoot, "shop-port-hyg", "Portfolio Studio");
  const barber = await testCreateBarber(oCookie, "shop-port-hyg", "Look Barber", "look.barber@test.example", "BarberPass1!");
  const bCookie = await testLogin("barber", barber.employeeId, "BarberPass1!");
  const { cookie: cCookie } = await testSignup("customer", "Look Viewer", "viewer@test.example", "CustomerPass1!", { gender: "male", location: "Delhi NCR" });

  // Customer cannot trigger hygiene check
  const cHyg = await request("/api/shops/shop-port-hyg/hygiene-check", { method: "POST", cookie: cCookie, body: {} });
  assert.equal(cHyg.status, 403);

  const bHyg = await json(await request("/api/shops/shop-port-hyg/hygiene-check", { method: "POST", cookie: bCookie, body: {} }));
  assert.equal(bHyg.state.shops.find((s) => s.id === "shop-port-hyg").hygieneVerifiedToday, true);

  // Portfolio post upload + face blur flag
  const portRes = await json(await request(`/api/barbers/${barber.id}/portfolio`, {
    method: "POST",
    cookie: bCookie,
    body: {
      afterPhoto: "https://example.com/after-cut.jpg",
      beforePhoto: "https://example.com/before-cut.jpg",
      caption: "Razor Sharp Burst Fade",
      serviceId: "haircut",
      hideFace: true,
    },
  }));
  const portPost = portRes.state.portfolioPosts.find((p) => p.id === portRes.id);
  assert.ok(portPost);
  assert.equal(portPost.hideFace, true);

  // Customer cannot delete portfolio item
  const cDel = await request(`/api/portfolio/${portPost.id}`, { method: "DELETE", cookie: cCookie });
  assert.equal(cDel.status, 403);

  const bDel = await json(await request(`/api/portfolio/${portPost.id}`, { method: "DELETE", cookie: bCookie }));
  assert.ok(!bDel.state.portfolioPosts.some((p) => p.id === portPost.id));
});

test("25. Custom Cut uploaded photo -> Barber quotes price -> Customer accepts OR declines", async () => {
  const { cookie: oCookie, body: oBoot } = await testSignup("owner", "Custom Cut Owner", "custom.owner@test.example", "StrongPass1!");
  await testCreateShop(oCookie, oBoot, "shop-custom-cut", "Custom Fade Studio");
  const barber = await testCreateBarber(oCookie, "shop-custom-cut", "Quote Barber", "quote.barber@test.example", "BarberPass1!");
  const bCookie = await testLogin("barber", barber.employeeId, "BarberPass1!");
  const { cookie: cCookie } = await testSignup("customer", "Custom Client", "custom.client@test.example", "CustomerPass1!", {
    gender: "male",
    location: "Jaipur",
  });

  // Customer uploads a valid 1x1 PNG photo of the cut they want
  const png1x1 = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";
  const uploadRes = await json(await request("/api/uploads", {
    method: "POST",
    cookie: cCookie,
    body: { filename: "my-custom-cut.png", dataUrl: png1x1 },
  }));
  assert.ok(uploadRes.url && uploadRes.url.startsWith("/uploads/"));

  const bookDate = new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10);
  const slots = (await json(await request(`/api/shops/shop-custom-cut/slots?barberId=${barber.id}&date=${bookDate}&duration=45`, { cookie: cCookie }))).slots;
  assert.ok(slots.length >= 3);

  // Booking 1: Customer accepts quote -> confirms -> completes at quoted price ₹650
  const req1 = await json(await request("/api/bookings", {
    method: "POST",
    cookie: cCookie,
    body: {
      shopId: "shop-custom-cut",
      barberId: barber.id,
      serviceIds: ["haircut"],
      date: bookDate,
      time: slots[0],
      isCustomCut: true,
      referencePhoto: uploadRes.url,
      referenceLabel: "Burst Taper + Razor Design",
    },
  }));
  const appt1 = req1.state.appointments.find((a) => a.id === req1.id);
  assert.equal(appt1.isCustomCut, true);
  assert.equal(appt1.customPriceStatus, "awaiting_quote");
  assert.equal(appt1.price, 0);

  // Barber cannot blindly confirm without quoting custom price
  const blindConfirm = await request(`/api/bookings/${req1.id}`, {
    method: "PATCH",
    cookie: bCookie,
    body: { status: "confirmed" },
  });
  assert.equal(blindConfirm.status, 400);

  // Barber quotes ₹650
  const quoted1 = await json(await request(`/api/bookings/${req1.id}/quote`, {
    method: "POST",
    cookie: bCookie,
    body: { customPrice: 650, durationMinutes: 45, customQuoteNote: "Includes scissor taper + side art" },
  }));
  const quotedAppt = quoted1.state.appointments.find((a) => a.id === req1.id);
  assert.equal(quotedAppt.status, "pending");
  assert.equal(quotedAppt.customPriceStatus, "quoted_pending_customer");
  assert.equal(quotedAppt.price, 650);

  // Barber cannot check in before customer accepts
  const earlyCheckin = await request(`/api/bookings/${req1.id}/checkin`, {
    method: "POST",
    cookie: bCookie,
    body: { code: quotedAppt.checkinCode },
  });
  assert.equal(earlyCheckin.status, 400);

  // Customer accepts custom quote
  const accepted1 = await json(await request(`/api/bookings/${req1.id}/accept-quote`, {
    method: "POST",
    cookie: cCookie,
    body: { paymentMethod: "at_salon" },
  }));
  const acceptedAppt = accepted1.state.appointments.find((a) => a.id === req1.id);
  assert.equal(acceptedAppt.status, "confirmed");
  assert.equal(acceptedAppt.customPriceStatus, "accepted");
  assert.equal(acceptedAppt.price, 650);

  // Check in & complete
  await request(`/api/bookings/${req1.id}/checkin`, { method: "POST", cookie: bCookie, body: { code: acceptedAppt.checkinCode } });
  const done1 = await json(await request(`/api/bookings/${req1.id}`, { method: "PATCH", cookie: bCookie, body: { status: "completed", paymentStatus: "paid" } }));
  assert.equal(done1.state.appointments.find((a) => a.id === req1.id).status, "completed");

  // Booking 2: Customer declines ₹999 quote -> cancels & slot freed
  const slot2 = slots[2];
  const req2 = await json(await request("/api/bookings", {
    method: "POST",
    cookie: cCookie,
    body: {
      shopId: "shop-custom-cut",
      barberId: barber.id,
      serviceIds: ["haircut"],
      date: bookDate,
      time: slot2,
      isCustomCut: true,
      referencePhoto: uploadRes.url,
      referenceLabel: "Full Blonde Transformation",
    },
  }));
  assert.ok(req2.id, `Expected req2 created: ${JSON.stringify(req2)}`);
  await request(`/api/bookings/${req2.id}/quote`, {
    method: "POST",
    cookie: bCookie,
    body: { customPrice: 999, customQuoteNote: "Complex color + cut" },
  });
  const declined = await json(await request(`/api/bookings/${req2.id}`, {
    method: "PATCH",
    cookie: cCookie,
    body: { status: "cancelled" },
  }));
  const declinedAppt = declined.state.appointments.find((a) => a.id === req2.id);
  assert.equal(declinedAppt.status, "cancelled");
  assert.equal(declinedAppt.customPriceStatus, "declined");
  const freedSlots = (await json(await request(`/api/shops/shop-custom-cut/slots?barberId=${barber.id}&date=${bookDate}&duration=45`, { cookie: cCookie }))).slots;
  assert.ok(freedSlots.includes(slot2), "Slot must reopen after customer declines quote");
});

test("26. Random new customers with barber preference or 'unspecified' gender can book shops cleanly", async () => {
  clearRateLimits();
  const { cookie: oCookie, body: oBoot } = await testSignup("owner", "Ganesh Owner", "ganesh.owner@test.example", "StrongPass1!");
  await testCreateShop(oCookie, oBoot, "shop-ganesh-fix", "ganesh sallon");
  // Barber created without specifying gender (default in Owner Console)
  const barber = await testCreateBarber(oCookie, "shop-ganesh-fix", "Suresh Hair", "suresh.ganesh@test.example", "BarberPass1!", { gender: "" });

  // Random user 1: male with strict preferredBarberGender="male"
  const { cookie: custPrefCookie } = await testSignup("customer", "Random One", "rand1@test.example", "CustomerPass1!", {
    gender: "male",
    preferredBarberGender: "male",
    location: "West Bengal",
  });
  // Random user 2: gender="unspecified" ("Prefer not to say")
  const { cookie: custUnspecCookie } = await testSignup("customer", "Random Two", "rand2@test.example", "CustomerPass1!", {
    gender: "unspecified",
    preferredBarberGender: "female",
    location: "West Bengal",
  });

  const bookDate = new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10);
  const slots = (await json(await request(`/api/shops/shop-ganesh-fix/slots?barberId=${barber.id}&date=${bookDate}&duration=45`, { cookie: custPrefCookie }))).slots;
  assert.ok(slots.length >= 2);

  const b1 = await request("/api/bookings", {
    method: "POST",
    cookie: custPrefCookie,
    body: { shopId: "shop-ganesh-fix", barberId: barber.id, serviceIds: ["beardshape"], date: bookDate, time: slots[0], paymentMethod: "at_salon" },
  });
  assert.equal(b1.status, 201, "Customer with barber preference should NOT be blocked when shop barber gender is unshared");

  const b2 = await request("/api/bookings", {
    method: "POST",
    cookie: custUnspecCookie,
    body: { shopId: "shop-ganesh-fix", barberId: barber.id, serviceIds: ["haircut"], date: bookDate, time: slots[1], paymentMethod: "at_salon" },
  });
  assert.equal(b2.status, 201, "Customer with 'unspecified' gender should be able to book active salon services");
});

test("27. Pure Custom Cut booking works with empty serviceIds, quotes cleanly, and renders receipt", async () => {
  clearRateLimits();
  const { cookie: oCookie, body: oBoot } = await testSignup("owner", "Pure Custom Owner", "purecustom.owner@test.example", "StrongPass1!");
  await testCreateShop(oCookie, oBoot, "shop-pure-custom", "Pure Custom Studio");
  const barber = await testCreateBarber(oCookie, "shop-pure-custom", "Raju Fade", "raju.pure@test.example", "BarberPass1!");
  const bCookie = await testLogin("barber", "raju.pure@test.example", "BarberPass1!");
  const { cookie: cCookie } = await testSignup("customer", "Pure Custom Guest", "pure.guest@test.example", "CustomerPass1!", {
    gender: "male",
    location: "West Bengal",
  });

  const pngBase64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
  const up = await json(await request("/api/uploads", { method: "POST", cookie: cCookie, body: { dataUrl: `data:image/png;base64,${pngBase64}` } }));
  assert.ok(up.url);

  const bookDate = new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10);
  const slots = (await json(await request(`/api/shops/shop-pure-custom/slots?barberId=${barber.id}&date=${bookDate}&duration=45`, { cookie: cCookie }))).slots;
  assert.ok(slots.length >= 1);

  const created = await json(await request("/api/bookings", {
    method: "POST",
    cookie: cCookie,
    body: {
      shopId: "shop-pure-custom",
      barberId: barber.id,
      serviceIds: [],
      date: bookDate,
      time: slots[0],
      isCustomCut: true,
      referencePhoto: up.url,
      referenceLabel: "Wolf Cut Texture",
    },
  }));
  assert.ok(created.id, `Pure custom cut with empty serviceIds should succeed: ${JSON.stringify(created)}`);

  const quoted = await json(await request(`/api/bookings/${created.id}/quote`, {
    method: "POST",
    cookie: bCookie,
    body: { customPrice: 500, customQuoteNote: "Includes scissor layering + wash" },
  }));
  assert.ok(quoted.state, `Expected quote state response, got: ${JSON.stringify(quoted)}`);
  const qAppt = quoted.state.appointments.find((a) => a.id === created.id);
  assert.equal(qAppt.price, 500);
  assert.equal(qAppt.customPriceStatus, "quoted_pending_customer");

  const accepted = await json(await request(`/api/bookings/${created.id}/accept-quote`, {
    method: "POST",
    cookie: cCookie,
    body: { paymentMethod: "at_salon" },
  }));
  const aAppt = accepted.state.appointments.find((a) => a.id === created.id);
  assert.equal(aAppt.status, "confirmed");
  assert.equal(aAppt.price, 500);

  const receiptRes = await request(`/api/bookings/${created.id}/receipt`, { cookie: cCookie });
  assert.equal(receiptRes.status, 200);
  const receiptHtml = await receiptRes.text();
  assert.ok(receiptHtml.includes("Wolf Cut Texture"), "Receipt should display custom cut label");
  assert.ok(receiptHtml.includes("500"), "Receipt should show quoted custom price");
});

test("28. Defensive security hardening protects barber PII, email changes, CSP, and malformed cookies", async () => {
  // Public bootstrap omits private barber fields (email, employeeId, pay base/commission)
  const guestBoot = await json(await request("/api/bootstrap"));
  assert.ok(guestBoot.state.barbers.length >= 1);
  for (const b of guestBoot.state.barbers) {
    assert.equal(b.email, undefined);
    assert.equal(b.employeeId, undefined);
    assert.equal(b.base, undefined);
    assert.equal(b.commission, undefined);
    assert.ok(b.name && b.id);
  }
  for (const rev of guestBoot.state.reviews) {
    assert.equal(rev.appointmentId, "");
  }

  // Malformed percent-encoded cookie does not throw 500
  const badCookieRes = await request("/api/bootstrap", { cookie: "fm_session=%E0%A4%A; other=1" });
  assert.equal(badCookieRes.status, 200);

  // Strict CSP without script-src-attr 'unsafe-inline'
  const indexRes = await request("/");
  assert.equal(indexRes.status, 200);
  const csp = indexRes.headers.get("content-security-policy") || "";
  assert.ok(csp.includes("script-src 'self'"), "Expected script-src CSP");
  assert.ok(!csp.includes("script-src-attr 'unsafe-inline'"), "Must not permit script-src-attr unsafe-inline");

  // Customer email change requires currentPassword, handles conflicts cleanly (409), and rejects http:// photo
  const { cookie: cCookie, body: cBoot } = await testSignup("customer", "Sec Tester", "sectester@test.example", "SecPass123!", { gender: "male", location: "Delhi NCR" });
  const badPhoto = await request("/api/customer/profile", {
    method: "PATCH",
    cookie: cCookie,
    body: { photo: "http://insecure.example/avatar.jpg" },
  });
  assert.equal(badPhoto.status, 400);

  const noPwdEmail = await request("/api/customer/profile", {
    method: "PATCH",
    cookie: cCookie,
    body: { email: "sectester.new@test.example" },
  });
  assert.equal(noPwdEmail.status, 401);

  const conflictEmail = await request("/api/customer/profile", {
    method: "PATCH",
    cookie: cCookie,
    body: { email: "rohan@test.example", currentPassword: "SecPass123!" },
  });
  assert.equal(conflictEmail.status, 409);

  const okEmailRes = await request("/api/customer/profile", {
    method: "PATCH",
    cookie: cCookie,
    body: { email: "sectester.new@test.example", currentPassword: "SecPass123!" },
  });
  assert.equal(okEmailRes.status, 200);
  const updatedCookie = sessionCookie(okEmailRes);
  assert.ok(updatedCookie);

  // Old session was rotated when email changed
  const oldSessionCheck = await json(await request("/api/bootstrap", { cookie: cCookie }));
  assert.equal(oldSessionCheck.authenticated, false);

  // PUT /api/state cannot overwrite owner commission_rate
  const { cookie: oCookie, body: oBoot } = await testSignup("owner", "Sec Owner", "secowner@test.example", "SecOwner123!");
  const forgedState = { ...oBoot.state, commissionRate: 1 };
  const stateRes = await json(await request("/api/state", { method: "PUT", cookie: oCookie, body: { state: forgedState } }));
  assert.equal(stateRes.state.commissionRate, 3);
  assert.equal(cBoot.user.role, "customer");
});

test("29. Barber email notifications cover split-chair, quote acceptance, failure isolation, email updates, and webhook errors", async () => {
  const { cookie: oCookie, body: oBoot } = await testSignup("owner", "Mail Owner", "mail.owner@test.example", "MailOwner123!");
  await testCreateShop(oCookie, oBoot, "shop-mail-lab", "Mail Lab Salon");
  const b1 = await testCreateBarber(oCookie, "shop-mail-lab", "Barber Alpha", "alpha.old@test.example", "BarberPass1!");
  const b2 = await testCreateBarber(oCookie, "shop-mail-lab", "Barber Beta", "beta@test.example", "BarberPass1!");
  const { cookie: cCookie } = await testSignup("customer", "Mail Guest", "mail.guest@test.example", "GuestPass123!", { gender: "male", location: "New Delhi" });

  // Owner updates Barber Alpha email via PATCH /api/barbers/:id
  const updatedBarber = await request(`/api/barbers/${b1.id}`, {
    method: "PATCH",
    cookie: oCookie,
    body: { email: "alpha.new@test.example" },
  });
  assert.equal(updatedBarber.status, 200);

  const sent = [];
  let failCustomerMail = true;
  setMailTransport(async (msg) => {
    if (failCustomerMail && msg.to === "mail.guest@test.example") {
      throw new Error("Simulated customer recipient bounce");
    }
    sent.push(msg);
  });

  try {
    const bookDate = new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10);
    const slots = (await json(await request(`/api/shops/shop-mail-lab/slots?barberId=${b1.id}&date=${bookDate}&duration=30`, { cookie: cCookie }))).slots;
    assert.ok(slots.length >= 2);

    // Split-Chair booking -> even if customer email bounces, BOTH Barber Alpha (new email) & Barber Beta receive booking_alert!
    const splitRes = await json(await request("/api/bookings", {
      method: "POST",
      cookie: cCookie,
      body: {
        shopId: "shop-mail-lab",
        barberId: b1.id,
        secondBarberId: b2.id,
        splitChair: true,
        guestCount: 2,
        serviceIds: ["haircut"],
        date: bookDate,
        time: slots[0],
        paymentMethod: "at_salon",
      },
    }));
    assert.equal(splitRes.emailDelivery, "failed");
    assert.equal(splitRes.barberEmailDelivery, "sent");
    assert.ok(sent.some((m) => m.to === "alpha.new@test.example" && m.kind === "booking_alert"), "Barber Alpha new email must receive booking_alert");
    assert.ok(sent.some((m) => m.to === "beta@test.example" && m.kind === "booking_alert"), "Split-Chair Barber Beta must receive booking_alert");
    assert.ok(sent.some((m) => m.to === "mail.owner@test.example" && m.kind === "booking_owner_alert"), "Owner must receive booking_owner_alert");

    // Quote acceptance notifies barber by email too
    failCustomerMail = false;
    sent.length = 0;
    const b1Cookie = await testLogin("barber", b1.employeeId, "BarberPass1!");
    const customDate = new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10);
    const customSlots = (await json(await request(`/api/shops/shop-mail-lab/slots?barberId=${b1.id}&date=${customDate}&duration=45`, { cookie: cCookie }))).slots;
    assert.ok(customSlots.length >= 1);
    const customBooking = await json(await request("/api/bookings", {
      method: "POST",
      cookie: cCookie,
      body: {
        shopId: "shop-mail-lab",
        barberId: b1.id,
        serviceIds: [],
        date: customDate,
        time: customSlots[0],
        isCustomCut: true,
        referenceLabel: "Burst Taper",
      },
    }));
    assert.ok(customBooking.id, `Expected custom booking id, got: ${JSON.stringify(customBooking)}`);
    await request(`/api/bookings/${customBooking.id}/quote`, {
      method: "POST",
      cookie: b1Cookie,
      body: { customPrice: 450, customQuoteNote: "Includes styling" },
    });
    sent.length = 0;
    const acceptRes = await request(`/api/bookings/${customBooking.id}/accept-quote`, {
      method: "POST",
      cookie: cCookie,
      body: { paymentMethod: "at_salon" },
    });
    assert.equal(acceptRes.status, 200);
    assert.ok(sent.some((m) => m.to === "mail.guest@test.example" && m.kind === "booking_confirmed"));
    assert.ok(sent.some((m) => m.to === "alpha.new@test.example" && m.kind === "booking_alert" && m.subject.includes("Quote Accepted")));

    // Owner mail diagnostics & test endpoint
    const custDenied = await request("/api/owner/email-status", { cookie: cCookie });
    assert.equal(custDenied.status, 403);
    const diag = await json(await request("/api/owner/email-status", { cookie: oCookie }));
    assert.equal(diag.configured, true);
    assert.ok(diag.recentOutbox.some((r) => r.toEmail === "alpha.new@test.example" && r.status === "sent"));
    const testSend = await json(await request("/api/owner/email-test", { method: "POST", cookie: oCookie, body: { barberId: b1.id } }));
    assert.equal(testSend.status, "sent");
    assert.equal(testSend.toEmail, "alpha.new@test.example");
  } finally {
    setMailTransport(null);
  }

  // Google Apps Script HTTP 200 HTML error page must be detected as failed (never falsely logged 'sent')
  const http = require("node:http");
  const mockWebhook = http.createServer((req, res) => {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end("<!doctype html><html><body>Authorization is required to perform that action.</body></html>");
  });
  await new Promise((r) => mockWebhook.listen(0, "127.0.0.1", r));
  const prevWebhook = process.env.GMAIL_WEBHOOK_URL;
  process.env.GMAIL_WEBHOOK_URL = `http://127.0.0.1:${mockWebhook.address().port}/exec`;
  try {
    const testHookRes = await json(await request("/api/owner/email-test", { method: "POST", cookie: oCookie, body: {} }));
    assert.equal(testHookRes.status, "failed");
    assert.ok(testHookRes.error.includes("HTML/script error"));
  } finally {
    if (prevWebhook === undefined) delete process.env.GMAIL_WEBHOOK_URL;
    else process.env.GMAIL_WEBHOOK_URL = prevWebhook;
    await new Promise((r) => mockWebhook.close(r));
  }
});

test("30. Before/After portfolio edit/delete, shop audience (male/female/unisex), and reason-gated shop deletion work", async () => {
  const own = await request("/api/auth/signup", {
    method: "POST",
    body: {
      role: "owner",
      name: "Aud Owner",
      email: "aud.owner@test.example",
      password: "OwnerPassword123!",
      location: "Kolkata",
      state: "West Bengal",
    },
  });
  assert.equal(own.status, 201);
  const oCookie = sessionCookie(own);

  const tinyPng = Buffer.from([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
    0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
    0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
    0x08, 0x06, 0x00, 0x00, 0x00, 0x1f, 0x15, 0xc4, 0x89,
  ]).toString("base64");
  const up = await json(await request("/api/uploads", {
    method: "POST",
    cookie: oCookie,
    body: { filename: "cut.png", dataUrl: `data:image/png;base64,${tinyPng}` },
  }));
  const imgUrl = up.url;

  const shopId = "shop-aud-delete-01";
  const cRes = await json(await request("/api/shops", {
    method: "POST",
    cookie: oCookie,
    body: {
      id: shopId,
      name: "Alpha Groom Studio",
      city: "Kolkata",
      area: "Salt Lake",
      region: "West Bengal",
      address: "Sector 5, Salt Lake",
      description: "Precision grooming.",
      photo: imgUrl,
      audience: "male",
      services: ["haircut", "beardshape"],
    },
  }));
  const created = cRes.state.shops.find((s) => s.id === shopId);
  assert.equal(created.audience, "male");

  const uRes = await json(await request(`/api/shops/${shopId}`, {
    method: "PATCH",
    cookie: oCookie,
    body: { ...created, audience: "female", services: ["layercut", "bridaltrial"] },
  }));
  assert.equal(uRes.state.shops.find((s) => s.id === shopId).audience, "female");

  const portCreate = await request(`/api/shops/${shopId}/portfolio`, {
    method: "POST",
    cookie: oCookie,
    body: {
      beforePhoto: imgUrl,
      afterPhoto: imgUrl,
      caption: "Initial Fade Look",
      serviceId: "layercut",
      hideFace: false,
    },
  });
  assert.equal(portCreate.status, 201);
  const pJson = await json(portCreate);
  const postId = pJson.id;

  const portEdit = await request(`/api/portfolio/${postId}`, {
    method: "PATCH",
    cookie: oCookie,
    body: {
      beforePhoto: "",
      afterPhoto: imgUrl,
      caption: "Updated Sharp Fade Look",
      serviceId: "haircut",
      hideFace: true,
    },
  });
  assert.equal(portEdit.status, 200);
  const eJson = await json(portEdit);
  const editedPost = eJson.state.portfolioPosts.find((p) => p.id === postId);
  assert.equal(editedPost.caption, "Updated Sharp Fade Look");
  assert.equal(editedPost.beforePhoto, "");
  assert.equal(editedPost.hideFace, true);

  const portDel = await request(`/api/portfolio/${postId}`, { method: "DELETE", cookie: oCookie });
  assert.equal(portDel.status, 200);
  assert.equal((await json(portDel)).state.portfolioPosts.some((p) => p.id === postId), false);

  const delMissingReason = await request(`/api/shops/${shopId}`, {
    method: "DELETE",
    cookie: oCookie,
    body: { reasons: [] },
  });
  assert.equal(delMissingReason.status, 400);

  const delOk = await request(`/api/shops/${shopId}`, {
    method: "DELETE",
    cookie: oCookie,
    body: { reasons: ["Duplicate or test shop listing"], details: "Closing test branch." },
  });
  assert.equal(delOk.status, 200);
  const dJson = await json(delOk);
  assert.equal(dJson.state.shops.some((s) => s.id === shopId), false);
});

after(async () => {
  setGeoFetcher(null);
  setMailTransport(null);
  if (server.listening) await new Promise(resolve => server.close(resolve));
  db.close();
  fs.rmSync(testDir, { recursive: true, force: true });
});
