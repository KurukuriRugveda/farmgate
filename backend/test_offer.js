const test = async () => {
  try {
    // 1. Register a new buyer
    console.log("Registering buyer...");
    const buyerRes = await fetch('http://localhost:5000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: "Debug Buyer",
        email: `buyer_${Date.now()}@test.com`,
        password: "password123",
        role: "Buyer",
        phone: "1234567890",
        location: "Debug City"
      })
    });
    const buyerData = await buyerRes.json();
    const token = buyerData.token;
    
    if (!token) throw new Error("Registration failed: " + JSON.stringify(buyerData));

    // 2. Fetch lots
    console.log("Fetching lots...");
    const lotsRes = await fetch('http://localhost:5000/api/lots', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const lots = await lotsRes.json();
    
    if (lots.length === 0) {
      console.log("No lots found to make an offer on.");
      return;
    }
    
    const lotId = lots[0]._id;
    console.log(`Making offer on lot ${lotId}...`);
    
    // 3. Make offer
    const offerRes = await fetch('http://localhost:5000/api/offers', {
      method: 'POST',
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        lotId: lotId,
        offeredPrice: 500
      })
    });
    
    const offerData = await offerRes.json();
    if (!offerRes.ok) {
        throw new Error(JSON.stringify(offerData));
    }
    
    console.log("Success! Offer created:");
    console.log(offerData);
    
  } catch (error) {
    console.error("Test failed!");
    console.error(error.message);
  }
};

test();
